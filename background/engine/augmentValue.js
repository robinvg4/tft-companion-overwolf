export function augmentBonus(snapshot, staticData, settings) {
  const selected = snapshot.augments?.selected || [];
  if (!selected.length) return { bonus: 0, reasons: [] };

  // v1: add a small power bonus + explanation.
  // Later: map augments to trait boosts / econ / roll odds.
  const bonus = Math.min(12, selected.length * 4);

  return {
    bonus,
    reasons: [`Augment bonus applied (+${bonus})`]
  };
}
