export function computeTraitCounts(boardUnits) {
  const counts = {};
  for (const u of boardUnits) {
    for (const t of (u.traits || [])) {
      counts[t] = (counts[t] || 0) + 1;
    }
  }
  return counts;
}

export function traitBonusScore(traitCounts, staticData) {
  const breakpoints = staticData?.traitsBreakpoints || {};
  let score = 0;

  for (const [trait, count] of Object.entries(traitCounts)) {
    const bp = breakpoints[trait];
    if (!bp || !Array.isArray(bp.thresholds)) continue;

    // score: award points for the highest reached breakpoint
    let reached = 0;
    for (const th of bp.thresholds) {
      if (count >= th.count) reached = Math.max(reached, th.score);
    }
    score += reached;
  }
  return score;
}
