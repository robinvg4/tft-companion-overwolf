import { bestReplacementForBuy } from "./replaceLogic.js";
import { matchComps } from "./compMatch.js";

/**
 * Returns one UI-ready recommendation object.
 * - deterministic
 * - explainable
 * - safe if augments are missing
 */
export function recommend(snapshot, features, staticData, settings) {
  if (!snapshot?.shop?.length) {
    return {
      type: "RECOMMENDATION",
      action: "WAIT",
      message: "Waiting for shop…"
    };
  }

  const currentPower = features.boardPower;

  // Phase 2: comp matching
  const compMatches = matchComps(snapshot, staticData);
  const forced = settings.forceCompId
    ? (staticData.comps || []).find(c => c.id === settings.forceCompId)
    : null;

  // Augment bonus (very lightweight v1)
  const { bonus: augmentBonus, reasons: augmentReasons } = augmentBonusHeuristic(snapshot);

  // Score every shop unit by best simulated replace delta
  const scored = snapshot.shop.map(shopUnit => {
    const buyUnit = toBoardUnit(shopUnit, staticData);

    const replaceResult = bestReplacementForBuy(snapshot, features, buyUnit, staticData);

    // Base delta = power after best replace - current
    let shapedDelta = replaceResult.delta;

    // Tempo/greed shaping
    if (settings.tempo) shapedDelta *= 1.10;
    if (settings.greed) shapedDelta *= 0.90;

    // Forced comp shaping
    if (forced && forced.coreUnits?.includes(shopUnit.name)) shapedDelta += 8;

    // Augment shaping
    shapedDelta += augmentBonus;

    const reasons = buildReasons(snapshot, shopUnit, replaceResult, compMatches, forced)
      .concat(augmentReasons);

    return {
      champ: shopUnit.name,
      replace: replaceResult.replace,
      delta: Math.round(shapedDelta),
      nextPower: replaceResult.nextPower,
      confidence: confidenceFromDelta(shapedDelta),
      reasons
    };
  });

  scored.sort((a, b) => b.delta - a.delta);
  const best = scored[0];

  if (!best || best.delta <= 1) {
    return {
      type: "RECOMMENDATION",
      action: "HOLD",
      message: "No meaningful powerspike in this shop.",
      currentPower,
      compMatches
    };
  }

  return {
    type: "RECOMMENDATION",
    action: "BUY",
    champ: best.champ,
    replace: best.replace,
    delta: best.delta,
    currentPower,
    nextPower: best.nextPower,
    confidence: best.confidence,
    reasons: best.reasons,
    compMatches
  };
}

function toBoardUnit(shopUnit, staticData) {
  const meta = staticData?.champions?.[shopUnit.name];
  return {
    name: shopUnit.name,
    cost: shopUnit.cost ?? meta?.cost ?? 0,
    traits: shopUnit.traits ?? meta?.traits ?? [],
    stars: 1,
    items: []
  };
}

function buildReasons(snapshot, shopUnit, replaceResult, compMatches, forced) {
  const reasons = [];

  if (replaceResult.replace) reasons.push(`Replace ${replaceResult.replace} for immediate power`);
  reasons.push(`Estimated powerspike: +${Math.max(0, replaceResult.delta)} power`);

  const tr = shopUnit.traits || [];
  if (tr.length) reasons.push(`Synergy traits: ${tr.slice(0, 2).join(", ")}`);

  if (forced) reasons.push(`Forced comp bias: ${forced.name}`);

  if (compMatches?.length) {
    const top = compMatches[0];
    if (top.unitScore >= 0.25) {
      reasons.push(`Trending into: ${top.name} (${Math.round(top.unitScore * 100)}%)`);
    }
  }

  // Simple stage hint
  const phase = snapshot.stage?.phase || "";
  if (phase.startsWith("3")) reasons.push("Stage 3: tempo spikes are high value");
  if (phase.startsWith("4")) reasons.push("Stage 4: stabilize if weak");

  return reasons;
}

function confidenceFromDelta(delta) {
  if (delta <= 0) return 0.2;
  if (delta < 5) return 0.35;
  if (delta < 15) return 0.6;
  if (delta < 30) return 0.8;
  return 0.92;
}

/**
 * Very conservative augment integration:
 * If selected augments exist, add a small bonus and explanation.
 * This avoids making wrong claims if GEP is partial.
 */
function augmentBonusHeuristic(snapshot) {
  const selected = snapshot.augments?.selected || [];
  if (!selected.length) return { bonus: 0, reasons: [] };

  const bonus = Math.min(12, selected.length * 4);
  return {
    bonus,
    reasons: [`Augments detected: ${selected.slice(0, 2).join(", ")} (+${bonus} bias)`]
  };
}
