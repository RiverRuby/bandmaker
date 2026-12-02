/**
 * Alert rules for AI Gateway credits: text every $10 step down, then "almost
 * out" at $5 and $2, then "out". Each threshold alerts once; a top-up re-arms
 * the thresholds above the new balance. Pure functions — no I/O.
 */
export const CREDIT_THRESHOLDS = [50, 40, 30, 20, 10, 5, 2, 0] as const;

const TOP_UP_URL = "https://vercel.com/cursive/~/ai";

export interface AlertState {
  /** Lowest threshold already alerted for, or null when above every threshold. */
  alerted: number | null;
  balance: number;
  checkedAt: string;
}

export interface Credits {
  balance: number;
  totalUsed: number;
}

/** Lowest threshold the balance is at or below, or null if above all of them. */
export function lowestCrossed(balance: number): number | null {
  const crossed = CREDIT_THRESHOLDS.filter((t) => balance <= t);
  return crossed.length ? Math.min(...crossed) : null;
}

/** Whether to alert now, and which threshold to remember as alerted. */
export function decide(
  balance: number,
  previous: Pick<AlertState, "alerted"> | null,
): { alertFor: number | null; next: number | null } {
  const crossed = lowestCrossed(balance);
  const prior = previous?.alerted ?? null;
  // Topped up above the last alerted threshold: re-arm without texting.
  if (crossed === null || (prior !== null && crossed > prior)) {
    return { alertFor: null, next: crossed };
  }
  if (prior === null || crossed < prior) return { alertFor: crossed, next: crossed };
  return { alertFor: null, next: prior };
}

export function alertText(threshold: number, credits: Credits): string {
  const bal = `$${credits.balance.toFixed(2)}`;
  if (threshold === 0) {
    return `Bandmaker: AI Gateway credits are OUT (${bal}). Replies to musicians will fail until you top up: ${TOP_UP_URL}`;
  }
  if (threshold <= 5) {
    return `Bandmaker: AI Gateway credits almost out, ${bal} left. Top up: ${TOP_UP_URL}`;
  }
  return `Bandmaker: AI Gateway credits dropped below $${threshold} (${bal} left, $${credits.totalUsed.toFixed(2)} used). ${TOP_UP_URL}`;
}
