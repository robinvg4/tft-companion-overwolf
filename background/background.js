// /background/background.js
console.log("[BG] Background window LOADED");

/* ================================
   HEARTBEAT
================================ */
setInterval(() => console.log("[BG] Heartbeat"), 5000);

/* ================================
   OPEN DESKTOP WINDOW
================================ */
function openDesktop() {
  console.log("[BG] Opening desktop window…");
  overwolf.windows.obtainDeclaredWindow("desktop", (res) => {
    console.log("[BG] obtainDeclaredWindow(desktop):", JSON.stringify(res));
    if (!res?.success) {
      console.error("[BG] Failed to obtain desktop window. Retrying…");
      setTimeout(openDesktop, 1000);
      return;
    }
    overwolf.windows.restore("desktop", (r) =>
      console.log("[BG] restore(desktop):", JSON.stringify(r))
    );
  });
}
setTimeout(openDesktop, 300);

/* ================================
   STATE + HELPERS
================================ */
let gepStarted = false;
let pollTimer = null;

let state = {
  shop: [],
  round: null,
  gold: null,
  health: null,
  xp: null,
};

function sendToDesktop(type, payload) {
  // 4-arg signature:
  // overwolf.windows.sendMessage(windowId, messageId, messageContent, callback)
  const messageId = "bg_to_desktop";
  const content = { type, payload };

  overwolf.windows.sendMessage("desktop", messageId, content, (res) => {
    // Optional debug:
    // console.log("[BG] sendMessage:", JSON.stringify(res));
  });
}

function safeJsonParse(maybeJson) {
  if (maybeJson == null) return null;
  if (typeof maybeJson === "object") return maybeJson;
  if (typeof maybeJson !== "string") return maybeJson;

  try {
    return JSON.parse(maybeJson);
  } catch {
    return maybeJson;
  }
}

function extractShop(shopPiecesRaw) {
  const parsed = safeJsonParse(shopPiecesRaw);
  if (!parsed || typeof parsed !== "object") return [];

  return Object.values(parsed)
    .map((slot) => slot?.name)
    .filter(Boolean);
}

function extractRound(roundTypeRaw) {
  const parsed = safeJsonParse(roundTypeRaw);
  if (parsed && typeof parsed === "object") {
    return parsed.stage || parsed.name || null;
  }
  return typeof parsed === "string" ? parsed : null;
}

function mergeAndSend(partial) {
  state = { ...state, ...partial };
  sendToDesktop("state", state);
}

/* ================================
   GEP SUBSCRIPTION
================================ */
function startGep() {
  if (gepStarted) return;
  gepStarted = true;

  console.log("[BG] startGep()");

  const features = [
    "gep_internal",
    "match_info",
    "me",
    "store",
    "board",
    "bench",
    "carousel",
  ];

  overwolf.games.events.onInfoUpdates2.removeListener(onInfoUpdates);
  overwolf.games.events.onInfoUpdates2.addListener(onInfoUpdates);

  overwolf.games.events.onNewEvents.removeListener(onNewEvents);
  overwolf.games.events.onNewEvents.addListener(onNewEvents);

  overwolf.games.events.onError.removeListener(onGepError);
  overwolf.games.events.onError.addListener(onGepError);

  overwolf.games.events.setRequiredFeatures(features, (res) => {
    console.log("[BG] setRequiredFeatures:", JSON.stringify(res));

    // Status ping for your desktop.js
    sendToDesktop("status", { ok: true, supportedFeatures: res?.supportedFeatures });

    // Initial snapshot
    overwolf.games.events.getInfo((info) => {
      console.log("[BG] getInfo snapshot:", JSON.stringify(info));
      if (info?.success && info.res) applySnapshot(info.res);
    });

    // Poll fallback (reliable for TFT)
    startPolling();
  });
}

function stopGep() {
  gepStarted = false;
  stopPolling();
}

/* ================================
   APPLY DATA
================================ */
function applySnapshot(res) {
  const next = {};

  if (res.store?.shop_pieces != null) {
    next.shop = extractShop(res.store.shop_pieces);
  }

  if (res.match_info?.round_type != null) {
    next.round = extractRound(res.match_info.round_type);
  }

  if (res.me) {
    if (res.me.gold != null) next.gold = safeJsonParse(res.me.gold);
    if (res.me.health != null) next.health = safeJsonParse(res.me.health);
    if (res.me.xp != null) next.xp = safeJsonParse(res.me.xp);
  }

  if (Object.keys(next).length > 0) {
    mergeAndSend(next);
  }
}

/* ================================
   DELTA UPDATES (if they fire)
================================ */
function onInfoUpdates(update) {
  const info = update?.info;
  if (!info) return;

  const next = {};

  if (info.store?.shop_pieces != null) {
    next.shop = extractShop(info.store.shop_pieces);
  }

  if (info.match_info?.round_type != null) {
    next.round = extractRound(info.match_info.round_type);
  }

  if (info.me) {
    if (info.me.gold != null) next.gold = safeJsonParse(info.me.gold);
    if (info.me.health != null) next.health = safeJsonParse(info.me.health);
    if (info.me.xp != null) next.xp = safeJsonParse(info.me.xp);
  }

  if (Object.keys(next).length > 0) {
    mergeAndSend(next);
  }
}

function onNewEvents(ev) {
  // Not needed for your UI; keep for debugging if you want:
  // console.log("[BG] onNewEvents:", JSON.stringify(ev));
}

function onGepError(err) {
  console.error("[BG] GEP error:", JSON.stringify(err));
}

/* ================================
   POLLING FALLBACK
================================ */
function startPolling() {
  if (pollTimer) return;
  console.log("[BG] Polling started");

  let lastHash = null;

  pollTimer = setInterval(() => {
    overwolf.games.events.getInfo((info) => {
      if (!info?.success || !info.res) return;

      const hashObj = {
        shop: info.res.store?.shop_pieces ?? null,
        round: info.res.match_info?.round_type ?? null,
        gold: info.res.me?.gold ?? null,
        health: info.res.me?.health ?? null,
        xp: info.res.me?.xp ?? null,
      };
      const hash = JSON.stringify(hashObj);

      if (hash !== lastHash) {
        lastHash = hash;
        applySnapshot(info.res);
      }
    });
  }, 750);
}

function stopPolling() {
  if (!pollTimer) return замет;
  clearInterval(pollTimer);
  pollTimer = null;
  console.log("[BG] Polling stopped");
}

/* ================================
   GAME DETECTION
================================ */
function tryStartIfTftRunning() {
  overwolf.games.getRunningGameInfo((res) => {
    // Some versions return {success, gameInfo}, others flatten.
    const gi = res?.gameInfo || res;
    if (!gi?.isRunning) return;

    const cmd = gi.commandLine || "";
    if (!cmd.includes("-Product=TFT")) return;

    startGep();
  });
}

// Listen for changes
overwolf.games.onGameInfoUpdated.addListener((e) => {
  const gi = e?.gameInfo;
  if (gi?.isRunning) {
    const cmd = gi.commandLine || "";
    if (cmd.includes("-Product=TFT")) startGep();
  }

  if (gi && !gi.isRunning && e.runningChanged) {
    stopGep();
  }
});

// Poll fallback for detection
setInterval(tryStartIfTftRunning, 3000);
