// What a hunt leaves in its water once it is won: the one that was beaten, where and how it fell, and its canvases, for the
// page after it, which is the same water (stilled.tsx). A page opened again has no hunt behind it: there he lies where he
// would have come to lie.

import { figureOf } from "../../skin/roster.ts";
import { OWN_END, goesOf, huntOf } from "../ends.ts";
import { FIG } from "../shape.tsx";
import type { Cast, Figure } from "./cast.ts";
import { figureOfActor, order } from "./draw.ts";
import type { End } from "./end.ts";
import { bedded, laidAt } from "./end.ts";
import type { Measure } from "./measure.ts";
import type { Scene } from "./scene.ts";
import type { Sea } from "./sea.ts";
import { sizeOf } from "./size.ts";

/** A hunt's 3D: its animals on their canvas, and the place they are in. */
export type Solid = { readonly animals: Cast & { readonly canvas: HTMLCanvasElement }; readonly place: Sea };
/** One that was beaten: as it fell, and what its drawing wears of what its rule counted. */
export type Beaten = { readonly art: string; readonly h: number; readonly end: End; readonly n: number | null };
type Left = { readonly hunt: string; readonly W: number; readonly H: number; /** The hunt's own, and what its sea was drawn at. */ readonly clock: number; readonly sea: number; readonly beaten: Beaten; /** Everyone else who was in it, she among them. */ readonly others: readonly Figure[]; readonly solid: Solid | null };

let left: Left | null = null;

/** Says what a hunt leaves as its page goes. Its canvases are given up where no page takes them over at once. */
export function leaves(s: Scene | null, sea: number, solid: Solid | null): void {
  const give = (): void => (solid?.animals.destroy(), solid?.place.destroy());
  const foe = s?.board.hunter ?? null, a = s === null || foe === null ? undefined : s.actor(foe.fig);
  if (s === null || foe === null || a === undefined || a.end === null || s.actor(FIG.hero)?.end != null) return give();
  const mine: Left = {
    hunt: huntOf(foe.foe.enemy as string), W: s.m.W, H: s.m.H, clock: s.calm ? Infinity : s.clock, sea,
    beaten: { art: a.art, h: a.size.h, end: a.end, n: a.count?.n ?? null },
    others: order(s).filter((x) => x !== a && !x.gone && x.on === null).map((x) => figureOfActor(x, s)),
    solid,
  };
  left = mine;
  queueMicrotask(() => {
    if (left !== mine || solid === null) return;
    left = { ...mine, solid: null };
    give();
  });
}

/** Takes over what the hunt of this name left; null where none did, or in a window of another size. */
export function takes(hunt: string, m: Measure): Left | null {
  const had = left;
  if (had === null || had.hunt !== hunt || had.W !== m.W || had.H !== m.H) return null;
  // Taken once: who comes back to this page finds only him.
  left = { ...had, clock: Infinity, others: [], solid: null };
  return had;
}

/** The one that was beaten in this hunt, where nobody saw it fall. */
export function lainIn(hunt: string, m: Measure): Beaten {
  const foe = `hunter_${hunt.replaceAll("-", "_")}`, art = figureOf("foe", foe), own = OWN_END[foe], goes = goesOf(foe);
  const { w, h } = sizeOf(art, hunt.startsWith("boss-") ? "boss" : "hunter"), to = bedded(goes, own, { x: m.hunter.x, h }, m);
  return { art, h, n: own?.n ?? null, end: { goes, at: 0, hold: 0, secs: 0.01, rest: 0.01, from: to, to, long: w, nose: w * 0.46, seed: 0, ...(own?.each === undefined ? {} : { each: own.each }) } };
}

/** How it lies, `clock` by the clock its end is told in. */
export function lying({ art, h, end, n }: Beaten, clock: number): { readonly figure: Figure; readonly lids: number } {
  const l = laidAt(end, clock);
  return {
    lids: l.lids,
    figure: {
      id: "beaten", art, x: l.x, y: l.y, h, rot: l.rot, f: -1, roll: l.roll, light: l.light, pale: l.pale, eye: true,
      motion: { t: 0, breath: 0, strike: l.strike, coil: 0, recoil: l.recoil, sink: l.sink, leave: l.leave, held: 0, ...(n === null ? {} : { n, then: n }) },
      ...(l.apart > 0 ? { apart: { k: l.apart, long: end.long, up: end.goes === "up", ...(end.each === undefined ? {} : { flat: end.each }) } } : {}),
    },
  };
}
