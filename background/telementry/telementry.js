let sessionId = null;
let patch = "dev";

export function startSession(currentPatch) {
  patch = currentPatch || "dev";
  sessionId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  telemetryWriteRecord({ kind: "session_start", patch, sessionId, t: Date.now() });
}

export function telemetryWriteRecord(record) {
  if (!sessionId) return;

  const line = JSON.stringify({ ...record, sessionId, t: Date.now() }) + "\n";
  const path = `telemetry/tft_${patch}_${sessionId}.jsonl`;

  // Ensure folder exists (Overwolf sandbox storage)
  overwolf.io.mkdir("telemetry", () => {
    overwolf.io.writeFile(
      path,
      line,
      { append: true }, // important
      res => {
        // quiet; you can log on failure
      }
    );
  });
}
