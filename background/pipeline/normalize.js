export function normalizeGEP(raw, staticData) {
  const info = raw.raw;

  const snap = {
    meta: {
      timestamp: raw.timestamp,
      patch: staticData?.patch ?? null
    },

    economy: {
      gold: info.me?.gold ?? 0,
      level: info.me?.level ?? 1
    },

    stage: {
      phase: info.me?.stage ?? null
    },

    augments: {
      // Keep it flexible because different GEP builds may name these differently.
      selected: normalizeAugmentsSelected(info.augments),
      offered: normalizeAugmentsOffered(info.augments),
      raw: info.augments ?? null
    },

    shop: (info.store || []).map(c => ({
      id: c.id ?? null,
      name: c.name ?? "Unknown",
      cost: typeof c.cost === "number" ? c.cost : (staticData?.champions?.[c.name]?.cost ?? 0),
      traits: c.traits ?? (staticData?.champions?.[c.name]?.traits ?? []),
      raw: c
    })),

    board: (info.board || []).map(c => ({
      id: c.id ?? null,
      name: c.name ?? "Unknown",
      cost: typeof c.cost === "number" ? c.cost : (staticData?.champions?.[c.name]?.cost ?? 0),
      traits: c.traits ?? (staticData?.champions?.[c.name]?.traits ?? []),
      stars: c.starLevel ?? 1,
      items: c.items ?? [],
      raw: c
    })),

    bench: (info.bench || []).map(c => ({
      id: c.id ?? null,
      name: c.name ?? "Unknown",
      cost: typeof c.cost === "number" ? c.cost : (staticData?.champions?.[c.name]?.cost ?? 0),
      traits: c.traits ?? (staticData?.champions?.[c.name]?.traits ?? []),
      stars: c.starLevel ?? 1,
      items: c.items ?? [],
      raw: c
    }))
  };

  return snap;
}

function normalizeAugmentsSelected(aug) {
  if (!aug) return [];

  // Common patterns:
  // - aug.selected
  // - aug.chosen
  // - aug.augment_selected
  const arr =
    aug.selected ??
    aug.chosen ??
    aug.augment_selected ??
    null;

  if (!arr) return [];

  // Normalize into string names/ids where possible
  if (Array.isArray(arr)) return arr.map(x => (typeof x === "string" ? x : (x?.name ?? x?.id ?? "Unknown")));
  return [];
}

function normalizeAugmentsOffered(aug) {
  if (!aug) return [];

  const arr =
    aug.offered ??
    aug.options ??
    aug.augment_offered ??
    null;

  if (!arr) return [];

  if (Array.isArray(arr)) return arr.map(x => (typeof x === "string" ? x : (x?.name ?? x?.id ?? "Unknown")));
  return [];
}
