export const state = {
  snapshot: null,
  features: null
};

export function setState(partial) {
  Object.assign(state, partial);
}
