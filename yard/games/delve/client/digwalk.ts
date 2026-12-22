// Where Wren stands at an event that is dug (2026-12-22; dig.tsx): beside the block she breaks, in open space, and in the
// hole of a block she broke from over it. Read off the blocks broken in order, so a page opened again has her in her place.

import type { Site } from "../mechanics/course/digsite.ts";
import { beside } from "../mechanics/course/digsite.ts";

export type Side = "left" | "right" | "over" | "under";

/** One swing: the cells she walks through to it, the last the one she swings from, and where she is once the block is gone. */
export type Step = { readonly path: readonly number[]; readonly side: Side; readonly end: number };

const sideOf = (w: number, from: number, at: number): Side => (from === at - 1 ? "left" : from === at + 1 ? "right" : from === at - w ? "over" : "under");
/** She swings best at what stands before her, then at what is under her feet, last over her head. */
const RANK: Readonly<Record<Side, number>> = { left: 0, right: 0, over: 1, under: 2 };

/** The ways from `from` through open space: each cell and the cell before it. */
function flood(site: Pick<Site, "w" | "h">, open: (at: number) => boolean, from: number): ReadonlyMap<number, number | null> {
  const came = new Map<number, number | null>([[from, null]]);
  for (const at of came.keys()) for (const next of beside(site, at)) if (open(next) && !came.has(next)) came.set(next, at);
  return came;
}

export function stepTo(site: Pick<Site, "w" | "h">, open: (at: number) => boolean, from: number, at: number): Step {
  const came = flood(site, open, from);
  const way = (to: number): number[] => { const back = came.get(to) ?? null; return back === null ? [to] : [...way(back), to]; };
  const cells = beside(site, at).filter((x) => open(x));
  const best = cells
    .map((x) => ({ side: sideOf(site.w, x, at), path: came.has(x) ? way(x) : [x] }))
    .sort((a, b) => RANK[a.side] - RANK[b.side] || a.path.length - b.path.length)[0];
  if (best === undefined) return { path: [from], side: "left", end: from };
  return { ...best, end: best.side === "over" ? at : best.path.at(-1)! };
}

/** The block that stands out as the page opens: gold no sleeper hears broken, at her feet's height; else any she reaches. */
export function firstBlock(site: Site, reach: readonly number[]): number | null {
  const heard = new Set(site.sleepers.flatMap((s) => s.hears));
  const by = (f: (at: number) => boolean) => [...reach].reverse().find(f);
  return by((at) => site.kinds[at] === "gold" && !heard.has(at)) ?? by((at) => site.kinds[at] === "gold") ?? by(() => true) ?? null;
}

/** Where she stands with these blocks broken, in order; at first beside the block that stands out. `open`: open space with so many of them broken. */
export function standsAt(site: Site, open: (at: number, dug: readonly number[]) => boolean, first: number | null, dug: readonly number[]): number {
  const at0 = (x: number) => open(x, []);
  const start = first === null ? site.kinds.indexOf("open") : stepTo(site, at0, beside(site, first).find(at0) ?? site.kinds.indexOf("open"), first).path.at(-1)!;
  return dug.reduce((from, at, i) => stepTo(site, (x) => open(x, dug.slice(0, i)), from, at).end, start);
}
