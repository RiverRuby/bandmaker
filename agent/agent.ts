import { defineAgent } from "eve";

// One configurable multimodal model via AI Gateway (see SPEC.md "Stack decision").
// Swap via BANDMAKER_MODEL after fixture evals; don't hardcode elsewhere.
export default defineAgent({
  // Participant-facing: no shell, file, web or subagent tools (SPEC.md).
  defaultTools: false,
  model: process.env.BANDMAKER_MODEL ?? "google/gemini-3.5-flash",
});
