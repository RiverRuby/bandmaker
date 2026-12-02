import { createiMessageAdapter } from "@photon-ai/chat-adapter-imessage";
import { connectPhotonCredentials } from "@vercel/connect/eve";
import { get, put } from "@vercel/blob";
import { getVercelOidcToken } from "@vercel/oidc";

import { type AlertState, type Credits, alertText, decide } from "./credit-thresholds";

/** Last alerted threshold, kept in the private Blob store between runs. */
const STATE_PATH = "ops/credit-alert-state.json";

export async function fetchGatewayCredits(): Promise<Credits> {
  const token = await getVercelOidcToken();
  const res = await fetch("https://ai-gateway.vercel.sh/v1/credits", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`AI Gateway credits request failed: ${res.status}`);
  const body = (await res.json()) as { balance: string; total_used: string };
  return { balance: Number(body.balance), totalUsed: Number(body.total_used) };
}

async function readState(): Promise<AlertState | null> {
  const result = await get(STATE_PATH, { access: "private", useCache: false });
  if (!result?.stream) return null;
  return (await new Response(result.stream).json()) as AlertState;
}

async function writeState(state: AlertState): Promise<void> {
  await put(STATE_PATH, JSON.stringify(state), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

/** Texts OPS_ALERT_PHONE from Bandmaker's Photon line (send-only, no inbound stream). */
export async function sendOperatorText(text: string): Promise<void> {
  const phone = process.env.OPS_ALERT_PHONE;
  if (!phone) throw new Error("OPS_ALERT_PHONE is not set");
  const adapter = createiMessageAdapter({
    credentials: connectPhotonCredentials("photon/bandmaker"),
  });
  try {
    const threadId = await adapter.openDM(phone);
    await adapter.postMessage(threadId, text);
  } finally {
    await adapter.app?.stop();
  }
}

export async function checkGatewayCredits(): Promise<void> {
  const credits = await fetchGatewayCredits();
  const previous = await readState();
  const { alertFor, next } = decide(credits.balance, previous);
  if (alertFor !== null) await sendOperatorText(alertText(alertFor, credits));
  // Persist only after a successful send, so a failed send retries next run.
  await writeState({ alerted: next, balance: credits.balance, checkedAt: new Date().toISOString() });
  console.log("[credit-alert]", { balance: credits.balance, alertFor, next });
}
