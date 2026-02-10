// Phase 2: simple comp matching (Blitz-style templates)
// Uses Jaccard similarity on "coreUnits" + trait overlap.
export function matchComps(snapshot, staticData) {
  const comps = staticData?.comps || [];
  const boardNames = new Set((snapshot.board || []).map(x => x.name));

  const results = comps.map(c => {
    const core = new Set(c.coreUnits || []);
    const have = intersectionSize(boardNames, core);
    const union = boardNames.size + core.size - have;
    const unitScore = union === 0 ? 0 : have / union;

    return {
      compId: c.id,
      name: c.name,
      unitScore,
      tags: c.tags || [],
      notes: c.notes || ""
    };
  });

  results.sort((a, b) => b.unitScore - a.unitScore);
  return results.slice(0, 3);
}

function intersectionSize(a, b) {
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return n;
}
