// What of the stage can be seen yet: the page's own picture stands till then. The sea's script is here some while before its
// first picture is (pages/title.tsx), and a place some page has on it is put together later still (skin/places.ts).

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

/**
 * How long the title's picture of Pip had hovered, in ms, as Pip on the sea takes its place: Pip goes on from there. "The
 * moth stands still for twenty seconds and then jumps into movement" (a stranger, 2026-12-24).
 */
let hovered: { readonly ms: number } | null = null;
export const takesUp = (ms: number): void => { hovered = { ms }; };
export const tookUp = (): { readonly ms: number } | null => hovered;

let places: ReadonlySet<string> = new Set();
const asks = new Set<() => void>();
/** The places that can be stood in now (skin/places.ts). */
export function drewPlaces(now: readonly string[]): void {
  if (now.length === places.size && now.every((p) => places.has(p))) return;
  places = new Set(now);
  for (const ask of asks) ask();
}
export const placeDrawn = (place: string): boolean => places.has(place);
export function onPlacesDrawn(tell: () => void): () => void {
  asks.add(tell);
  return () => asks.delete(tell);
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
