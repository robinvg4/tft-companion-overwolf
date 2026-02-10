export function confidence(score) {
  return Math.min(1, score / 100);
}
