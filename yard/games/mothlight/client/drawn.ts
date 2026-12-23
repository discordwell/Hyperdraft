// Whether the sea itself has been seen yet: its script is here some while before its first picture is, and the page's own
// picture of it stands till then (pages/title.tsx).

let drawn = false;
const told = new Set<() => void>();

export const seaDrawn = (): boolean => drawn;
/** The sea's first whole picture is on the page. */
export function drewSea(): void {
  if (drawn) return;
  drawn = true;
  for (const tell of told) tell();
}
export function onSeaDrawn(tell: () => void): () => void {
  told.add(tell);
  return () => told.delete(tell);
}

/** Whether the sea has what a run won ends on made ready (skin/scenes/end.ts): the last page stands on it then, and else on its painting. */
let homely = false;
const homes = new Set<() => void>();
export const homeStands = (): boolean => homely;
export function standsHome(now: boolean): void {
  if (now === homely) return;
  homely = now;
  for (const tell of homes) tell();
}
export function onHome(tell: () => void): () => void {
  homes.add(tell);
  return () => homes.delete(tell);
}
