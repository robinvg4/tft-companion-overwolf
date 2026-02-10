console.log("[DESKTOP] Loaded");

const elStatus = document.getElementById("status");
const elRound = document.getElementById("round");
const elGold = document.getElementById("gold");
const elHp = document.getElementById("hp");
const elXp = document.getElementById("xp");
const elShop = document.getElementById("shop");
const elHint = document.getElementById("hint");

function renderShop(shop) {
  if (!elShop) return;

  if (!shop || !shop.length) {
    elShop.innerHTML = "";
    elHint.textContent =
      "Shop empty. This usually means the game mode isn't providing store.shop_pieces OR GEP isn’t delivering store in your session.";
    return;
  }

  elHint.textContent = "";
  elShop.innerHTML = shop
    .slice(0, 5)
    .map((c) => `<div class="shopCard"><span>${escapeHtml(prettyName(c))}</span></div>`)
    .join("");
}

function prettyName(name) {
  // TFT16_Illaoi -> Illaoi (keeps set prefix removed)
  if (!name) return "—";
  return name.replace(/^TFT\d+_/, "").replace(/^TFT_/, "").replace(/_/g, " ");
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderState(state) {
  // state = {shop, round, gold, health, xp}
  if (elStatus) elStatus.textContent = "Receiving data ✅";

  if (elRound) elRound.textContent = state.round ?? "—";
  if (elGold) elGold.textContent = (state.gold ?? "—").toString();
  if (elHp) elHp.textContent = (state.health ?? "—").toString();

  if (elXp) {
    if (state.xp && typeof state.xp === "object") {
      elXp.textContent =
        `Level: ${state.xp.level}\n` +
        `XP: ${state.xp.current_xp}/${state.xp.xp_max}`;
    } else {
      elXp.textContent = "—";
    }
  }

  renderShop(state.shop || []);
}

// Listen for messages from background
overwolf.windows.onMessageReceived.addListener((message) => {
  // NOTE: message has shape {id, content} sometimes; Overwolf can differ by version.
  // Our background sends: { type, payload } as the message "content".
  const content = message?.content || message;

  console.log("[DESKTOP] Message received:", content);

  if (content?.type === "status") {
    elStatus.textContent = "GEP connected (status received)";
    return;
  }

  if (content?.type === "state") {
    renderState(content.payload || {});
    return;
  }
});

// Local test button so you can see the UI works even if GEP doesn’t
document.getElementById("btnTest")?.addEventListener("click", () => {
  renderState({
    round: "2-1",
    gold: 20,
    health: 86,
    xp: { level: 4, current_xp: 2, xp_max: 10 },
    shop: ["TFT16_Illaoi", "TFT16_Briar", "TFT16_KogMaw", "TFT16_Blitzcrank", "TFT16_Viego"]
  });
});
