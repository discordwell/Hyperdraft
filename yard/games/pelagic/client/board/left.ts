// What a hunt leaves in its water once it is won: the one that was beaten, where and how it fell, and nobody where it went
// away alive; and its canvases, for the page after it, which is the same water (stilled.tsx). A page opened again has no hunt behind it: there he lies where he
// would have come to lie.

import { FIGHTS } from "../../content/keys.ts";
import { figureOf } from "../../skin/roster.ts";
import { OWN_END, goesOf, huntOf } from "../ends.ts";
import { FIG } from "../shape.tsx";
import { mawOf } from "./boss.ts";
import type { Cast, Figure } from "./cast.ts";
import { figureOfActor, figuresNow, order } from "./draw.ts";
import type { End } from "./end.ts";
import { bedded, laidAt } from "./end.ts";
import type { Measure } from "./measure.ts";
import type { Scene } from "./scene.ts";
import { inInk } from "./scene.ts";
import type { Sea } from "./sea.ts";
import { sizeOf } from "./size.ts";
import { animal } from "./stand.ts";

/** A hunt's 3D: its animals on their canvas, and the place they are in. */
export type Solid = { readonly animals: Cast & { readonly canvas: HTMLCanvasElement }; readonly place: Sea };
/** One that was beaten: the figure it is on its hunt's canvas, as it fell, and what its drawing wears of what its rule counted. */
export type Beaten = { readonly id: string; readonly art: string; readonly h: number; readonly end: End; readonly n: number | null };
type Left = { readonly hunt: string; readonly W: number; readonly H: number; /** The hunt's own, and what its sea was drawn at. */ readonly clock: number; readonly sea: number; /** Null for one that went away alive. */ readonly beaten: Beaten | null; /** She and her own. */ readonly hers: readonly Figure[]; /** Its kin that are not out of sight yet, and itself where it is on its way out. */ readonly kin: readonly Figure[]; /** Those it had in it, who come out of its mouth. */ readonly held: readonly Figure[]; /** Maren had Whisk out of it as it fell, and he rides on her head. */ readonly whisk: boolean; readonly solid: Solid | null; /** What was painted last of its water, under its animals and over them. */ readonly paints: readonly HTMLCanvasElement[] };

let left: Left | null = null;

/** Says what a hunt leaves as its page goes. Its canvases are given up where no page takes them over at once. */
export function leaves(s: Scene | null, sea: number, solid: Solid | null, paints: readonly HTMLCanvasElement[]): void {
  const give = (): void => (solid?.animals.destroy(), solid?.place.destroy());
  const foe = s?.board.hunter ?? null, a = s === null || foe === null ? undefined : s.actor(foe.fig);
  if (s === null || foe === null || a === undefined || (a.end === null && !s.past.dead.has(a.id)) || s.actor(FIG.hero)?.end != null) return give();
  // One made of her ink is painted, and goes with the paint.
  const maw = mawOf(s, a), stay = order(s).filter((x) => (x !== a || a.end === null) && !x.gone && !inInk(x));
  const mine: Left = {
    hunt: huntOf(foe.foe.enemy as string), W: s.m.W, H: s.m.H, clock: s.calm ? Infinity : s.clock, sea,
    beaten: a.end === null ? null : { id: a.id, art: a.art, h: a.size.h, end: a.end, n: a.count?.n ?? null },
    hers: stay.filter((x) => x.side === "hers").map((x) => figureOfActor(x, s)),
    kin: stay.filter((x) => x.side !== "hers" && x.x - x.w / 2 < s.m.W).map((x) => figureOfActor(x, s)),
    held: figuresNow(s).flatMap(({ within, ...f }) => (within === undefined || f.id.startsWith("soon") ? [] : [{ ...f, x: maw.x + within.x, y: maw.y + within.y }])),
    whisk: s.boss.parting?.whisk ?? s.boss.hold.freed !== null,
    solid, paints,
  };
  left = mine;
  queueMicrotask(() => {
    if (left !== mine) return;
    left = { ...mine, solid: null, paints: [] };
    give();
  });
}

/** Takes over what the hunt of this name left; null where none did, or in a window of another size. */
export function takes(hunt: string, m: Measure): Left | null {
  const had = left;
  if (had === null || had.hunt !== hunt || had.W !== m.W || had.H !== m.H) return null;
  // Taken once: who comes back to this page finds only him.
  left = { ...had, clock: Infinity, hers: [], kin: [], held: [], solid: null, paints: [] };
  return had;
}

/** The one that was beaten in this hunt, where nobody saw it fall. */
export function lainIn(hunt: string, m: Measure): Beaten {
  const foe = `hunter_${hunt.replaceAll("-", "_")}`, art = figureOf("foe", foe), own = OWN_END[foe], goes = goesOf(foe);
  const { w, h } = sizeOf(art, hunt.startsWith("boss-") ? "boss" : "hunter"), to = bedded(goes, own, { x: m.hunter.x, h }, m);
  return { id: "beaten", art, h, n: own?.n ?? null, end: { goes, at: 0, hold: 0, secs: 0.01, rest: 0.01, from: to, to, long: w, nose: w * 0.46, seed: 0, ...(own?.each === undefined ? {} : { each: own.each }) } };
}

/** Who lies in the water of the hunt this run won last, on a page that did not see it fall: nobody where no hunt was won, and nobody where its hunter went away alive. */
export const lainAfter = ({ won, away }: { readonly won: string | null; readonly away: boolean }, m: Measure): Beaten | null => (won === null || away || !FIGHTS.some((f) => f.key === won) ? null : lainIn(won, m));

/** How it lies, `clock` by the clock its end is told in. */
export function lying({ id, art, h, end, n }: Beaten, clock: number): { readonly figure: Figure; readonly lids: number } {
  const l = laidAt(end, clock);
  return {
    lids: l.lids,
    figure: {
      id, art, x: l.x, y: l.y, h, rot: l.rot, f: -1, roll: l.roll, light: l.light, pale: l.pale, eye: true,
      motion: { t: 0, breath: 0, ...(animal(art) === "holdfast" ? { turn: 1 } : {}), strike: l.strike, coil: 0, recoil: l.recoil, sink: l.sink, leave: l.leave, held: 0, ...(n === null ? {} : { n, then: n }) },
      ...(l.apart > 0 ? { apart: { k: l.apart, long: end.long, up: end.goes === "up", ...(end.each === undefined ? {} : { flat: end.each }) } } : {}),
    },
  };
}
