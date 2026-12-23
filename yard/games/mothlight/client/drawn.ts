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
