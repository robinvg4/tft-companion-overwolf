// background/gep/subscribe.js

export function subscribeToGEP(onUpdate) {
  console.log("[GEP] subscribeToGEP called");

  // 1. Listen for GEP info updates
  overwolf.games.events.onInfoUpdates2.addListener(info => {
    console.log("📡 GEP INFO UPDATE RECEIVED");
    console.log(JSON.stringify(info, null, 2));

    if (onUpdate) {
      onUpdate(info);
    }
  });

  // 2. Listen for GEP events (round_start, match_start, etc.)
  overwolf.games.events.onNewEvents.addListener(events => {
    console.log("📡 GEP EVENTS RECEIVED");
    console.log(JSON.stringify(events, null, 2));

    if (onUpdate) {
      onUpdate({ events });
    }
  });

  // 3. Explicitly request TFT features
  overwolf.games.events.setRequiredFeatures(
    [
      "gep_internal",
      "game_info",
      "match_info",
      "me",
      "roster",
      "store",
      "board",
      "bench",
      "carousel",
      "live_client_data"
      // ❌ augments intentionally NOT included (Riot TOS)
    ],
    result => {
      console.log("[GEP] setRequiredFeatures result:", result);

      if (!result || result.status !== "success") {
        console.error("[GEP] Failed to set required features", result);
      } else {
        console.log("[GEP] Successfully set required features");
      }
    }
  );
}
