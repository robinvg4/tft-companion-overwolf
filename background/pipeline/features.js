import { computeTraitCounts } from "../engine/traits.js";
import { boardPowerScore } from "../engine/boardPower.js";

export function computeFeatures(snapshot, staticData) {
  const traitCounts = computeTraitCounts(snapshot.board);
  const boardPower = boardPowerScore(snapshot.board, traitCounts, staticData);

  return {
    traitCounts,
    boardPower
  };
}
