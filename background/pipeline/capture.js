export function captureRaw(info) {
  return {
    timestamp: Date.now(),
    raw: JSON.parse(JSON.stringify(info))
  };
}
