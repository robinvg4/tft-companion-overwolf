import { loadJson } from "../../shared/io.js";

export async function loadDataFiles() {
  const patch = "dev"; // you can set this from your pipeline later
  const champions = await loadJson("data/champions.json", {});
  const traitsBreakpoints = await loadJson("data/traits.json", {});
  const comps = await loadJson("data/comps.json", []);
  const items = await loadJson("data/items.json", {});

  return { patch, champions, traitsBreakpoints, comps, items };
}
