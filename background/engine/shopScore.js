import { scoreShop } from "./shopScore.js";
import { decideReplace } from "./replaceLogic.js";
import { explainSpike } from "./powerSpike.js";

export function recommend(state, settings) {
  if (!state.shop?.length) return null;

  const scored = scoreShop(state, settings);
  if (!scored.length) return { action: "HOLD" };

  const best = scored[0];
  const replace = decideReplace(state, best);
  const explanation = explainSpike(state, best, replace);

  return {
    type: "RECOMMENDATION",
    action: "BUY",
    champ: best.champ,
    replace,
    score: best.score,
    confidence: Math.min(1, best.score / 100),
    explanation
  };
}
