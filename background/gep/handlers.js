export function handleUpdate(info) {
  const update = {};
  if (info.store) update.store = info.store;
  if (info.board) update.board = info.board;
  if (info.bench) update.bench = info.bench;
  if (info.me) update.me = info.me;

  // Augments are optional; if GEP doesn't provide them, this will just never appear.
  if (info.augments) update.augments = info.augments;

  return Object.keys(update).length ? update : null;
}
