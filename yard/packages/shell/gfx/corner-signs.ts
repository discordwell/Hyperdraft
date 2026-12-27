// The signs in the corner of a run's page, by where they stand: read by input/corner.spec.ts and by the run on a page
// (loops/page-run.ts).

/** Where a sign's box begins and ends, in px of the window. */
export type Sign = { readonly name: string; readonly x: number; readonly y: number; readonly right: number };

const spread = (ns: readonly number[]): number => Math.max(...ns) - Math.min(...ns);
/** One under the other, where their tops are further apart than their left edges; else side by side. */
const column = (signs: readonly Sign[]): boolean => spread(signs.map((s) => s.y)) > spread(signs.map((s) => s.x));

/** Their names as they are read: a column from the top down, a row from left to right. */
export const inOrder = (signs: readonly Sign[]): readonly string[] => [...signs].sort((a, b) => (column(signs) ? a.y - b.y : a.x - b.x)).map((s) => s.name);

/** The owner, 2026-12-24: deck, map, wiki and menu stand at the top right, in that order; the speaker before the menu since 2026-12-27. A page without a map or a wiki has no sign for it. */
const ORDER = ["deck", "map", "rules", "sound", "settings"];
/** How far from an edge is still at it, in px. */
const NEAR = 40;

/** What is amiss with the corner of a page that begins at `top` and ends at `right`. */
export function cornerFaults(signs: readonly Sign[], page: { readonly top: number; readonly right: number }): string[] {
  const names = inOrder(signs), wanted = ORDER.filter((n) => names.includes(n) || n === "deck" || n === "settings");
  const top = Math.round(Math.min(...signs.map((s) => s.y)) - page.top), from = Math.round(page.right - Math.max(...signs.map((s) => s.right)));
  return [...(names.join() === wanted.join() ? [] : [`they stand ${names.join(", ")}`]), ...(top > NEAR || from > NEAR ? [`they stand ${from} px from the right edge and ${top} px from the top`] : [])];
}
