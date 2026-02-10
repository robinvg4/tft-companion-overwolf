export function explainSpike(state, buy, replace) {
  const reasons = [];

  if (replace) reasons.push(`Replaces weaker unit (${replace})`);
  reasons.push("Immediate board strength increase");

  if (state.stage?.startsWith("3")) {
    reasons.push("Strong Stage 3 tempo spike");
  }

  return reasons;
}
