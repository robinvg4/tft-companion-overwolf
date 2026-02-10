import { computeTraitCounts } from "./traits.js";
import { boardPowerScore } from "./boardPower.js";

export function bestReplacementForBuy(snapshot, features, buyUnit, staticData) {
  // Try:
  // 1) If board has empty slot (not represented in GEP), treat as no replace
  // 2) Else try replacing each board unit and pick best delta
  const current = features.boardPower;

  let best = { replace: null, delta: -Infinity, nextPower: current };

  const board = snapshot.board || [];
  if (board.length === 0) {
    return { replace: null, delta: 0, nextPower: current };
  }

  for (const candidate of board) {
    const nextBoard = board.filter(x => x !== candidate).concat([buyUnit]);
    const nextTraits = computeTraitCounts(nextBoard);
    const nextPower = boardPowerScore(nextBoard, nextTraits, staticData);
    const delta = nextPower - current;

    if (delta > best.delta) {
      best = { replace: candidate.name, delta, nextPower };
    }
  }

  return best;
}
