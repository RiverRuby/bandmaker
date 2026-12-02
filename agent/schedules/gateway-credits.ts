import { defineSchedule } from "eve/schedules";

import { checkGatewayCredits } from "../lib/credit-alert";

// Every 15 minutes: text the operator when AI Gateway credits cross a threshold.
// Pure code, no model call, so the check itself costs nothing in credits.
export default defineSchedule({
  cron: "*/15 * * * *",
  run({ waitUntil }) {
    waitUntil(checkGatewayCredits());
  },
});
