export function validateSnapshot(s) {
  const errors = [];

  if (!s.stage.phase) errors.push("Missing stage.phase");
  if (s.economy.gold < 0) errors.push("Gold < 0");
  if (!Array.isArray(s.shop)) errors.push("Shop not array");
  if (!Array.isArray(s.board)) errors.push("Board not array");

  for (const u of s.shop) {
    if (!u.name) errors.push("Shop unit missing name");
  }
  for (const u of s.board) {
    if (!u.name) errors.push("Board unit missing name");
    if (typeof u.stars !== "number") errors.push(`Invalid stars for ${u.name}`);
  }

  return { valid: errors.length === 0, errors };
}
