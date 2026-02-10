import { traitBonusScore } from "./traits.js";

export function unitBaseScore(unit) {
  // Deterministic baseline: cost * 10, star multiplier
  const cost = unit.cost || 0;
  const stars = unit.stars || 1;
  const starMult = stars === 1 ? 1 : (stars === 2 ? 1.8 : 3.2);
  return cost * 10 * starMult;
}

export function itemBonusScore(unit, staticData) {
  // v1: simple per-item flat bonuses if you add item data later
  // Keep deterministic and explainable
  const items = unit.items || [];
  let score = 0;
  for (const it of items) score += 2; // placeholder
  return score;
}

export function boardPowerScore(board, traitCounts, staticData) {
  let score = 0;
  for (const u of board) {
    score += unitBaseScore(u);
    score += itemBonusScore(u, staticData);
  }
  score += traitBonusScore(traitCounts, staticData);
  return Math.round(score);
}
