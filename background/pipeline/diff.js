export function diffKey(snapshot) {
  // Stable key that changes only when meaningful state changes.
  // This avoids writing 2000 lines for nothing.
  return JSON.stringify({
    stage: snapshot.stage.phase,
    gold: snapshot.economy.gold,
    level: snapshot.economy.level,
    shop: snapshot.shop.map(x => x.name),
    board: snapshot.board.map(x => `${x.name}:${x.stars}:${(x.items||[]).join(",")}`),
    bench: snapshot.bench.map(x => `${x.name}:${x.stars}`),
    aug: snapshot.augments?.selected ?? []
  });
}
