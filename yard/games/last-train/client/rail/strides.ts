// A figure that runs in four painted drawings of one stride: gathered in the air, pushing off, stretched in the air, and
// landing (cut and laid on one ground by art/strides.py). A figure with a row in strides.json runs this way. Its head and
// its back keep their place, and each drawing's legs bend back under it with the ground, so that a foot set down stands.

import type { Texture } from "pixi.js";
import { Container } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import { Sheet } from "./horse.ts";
import { CRUISE } from "./parts.ts";
import ROWS from "./strides.json" with { type: "json" };

/** A cut: where the drawing is in the sheet, where its rim is beside it, both one size, and where they lie in the idle painting, `px` of whose px go to one of theirs. */
type Cut = readonly [x: number, y: number, rim: number, w: number, h: number, left: number, top: number];
/**
 * `loop`: the rope one swings over his head, a drawing of its own, and `hand` where it leaves his hand. `throw`: him as he has
 * thrown it, laid in his attack painting, and `fist` where it leaves his hand there.
 */
export type Stride = {
  readonly of: readonly [number, number];
  readonly wide: number;
  readonly tall: number;
  readonly px: number;
  readonly cuts: readonly Cut[];
  readonly loop?: Cut;
  readonly hand?: readonly [number, number];
  readonly throw?: Cut;
  readonly fist?: readonly [number, number];
};
export const strideOf = (id: string): Stride | undefined => (ROWS as unknown as Readonly<Record<string, Stride>>)[id];

/** How a loop over the head is held: turned about the hand, and how wide and how high it is of what is painted. */
export type Loop = { readonly turn: number; readonly wide: number; readonly high: number };

/** One stride, in ms of `Travel.stride`. */
export const STRIDE_MS = 420;
/** Which drawing is seen, and until when in the stride: pushing off, stretched, landing, gathered. */
const SHOWN = [[1, 0.3], [2, 0.5], [3, 0.8], [0, 1]] as const;
const STRETCHED = 2;
/** How fast the ground under a foe passes at the cruise, in px of the page for each ms: nearer to us than the rails are. */
export const PASSES = CRUISE * 1.33;
/** The furthest a foot swings to either side of where it is painted, as a share of how wide the figure is. */
const SWINGS = 0.08;
/** The legs bend from here down, as a share of the figure's height from its top. */
const BENDS = 0.6;
/** The points of the net a drawing is bent by. */
const NET = { cols: 1, rows: 14 } as const;
const TURN = Math.PI * 2;

const frac = (u: number): number => u - Math.floor(u);

/** At `u` of a stride: the drawing, by its place on the sheet. */
export function drawingAt(u: number): number {
  const at = frac(u);
  return SHOWN.find(([, until]) => at < until)![0];
}

/**
 * How far behind where it is painted (ahead, to the left: less than 0) a foot is at `u` of a stride, in px of the page, of a
 * figure `wide` px wide there. A drawing's foot stands still in it, so while one is on the ground it goes back with the
 * ground, and in the air it comes forward again.
 */
export function swingAt(u: number, wide: number): number {
  const at = frac(u);
  const [from, to, back] = at < 0.3 ? [0, 0.3, true] : at < 0.5 ? [0.3, 0.5, false] : at < 0.8 ? [0.5, 0.8, true] : [0.8, 1, false];
  const far = Math.min(SWINGS * wide, (PASSES * 0.3 * STRIDE_MS) / 2);
  const v = ((at - from) / (to - from)) * 2 - 1;
  return back ? far * v : -far * v;
}

/** How much of its foot's swing a point `down` of the figure's height goes with: none of it above the legs. */
export const bentAt = (down: number): number => Math.min(1, Math.max(0, (down - BENDS) / (1 - BENDS))) ** 2;

/** Where in its stride a figure is, in strides: each has its own step. */
export const strideAt = (stride: number, salt: number): number => stride / (STRIDE_MS * (0.97 + 0.06 * frac(salt * 7.31))) + frac(salt * 0.73);

/** The loop as it goes round over the head, once in two strides: its far end rises and falls, and it opens and closes. */
export function whirl(u: number): Loop {
  const a = (u / 2) * TURN;
  return { turn: 0.075 * Math.sin(a), wide: 1 + 0.05 * Math.cos(a), high: 1.1 + 0.4 * Math.cos(a) };
}

/** What the drawings are laid by: `k`, px of the page to one of the painting's; whether it is off the ground in a leap; whether it has just thrown; and the loop, where that is not the stride's (`whirl`), null while it is out of his hand. */
export type How = { readonly k: number; readonly aloft: boolean; readonly threw: boolean; readonly loop: Loop | null | undefined };

/** Lay the drawings in the idle painting's px; the call shows the one of that moment. */
export function strides(row: Stride, texture: Texture, group: Container, salt: number): (stride: number, how: How) => void {
  const lay = (into: Container, [x, y, rim, w, h, left, top]: Cut): readonly Sheet[] =>
    ([[rim, INK.steel], [x, DRAW.white]] as const).map(([from, tint]) => {
      const s = new Sheet(texture, [from, y, w, h, left, top, row.px], NET.cols, NET.rows);
      s.mesh.tint = tint;
      into.addChild(s.mesh);
      return s;
    });
  // It hangs behind his hat, and turns about his hand.
  const loose = new Container();
  if (row.loop !== undefined) {
    for (const s of lay(loose, row.loop)) s.lay(() => {});
    loose.pivot.set(...row.hand!);
    loose.position.set(...row.hand!);
    group.addChild(loose);
  }
  const drawn = row.cuts.map((c) => lay(group, c));
  const threw = row.throw === undefined ? [] : lay(group, row.throw);
  for (const s of threw) s.lay(() => {});
  const ground = Math.max(...row.cuts.map((c) => c[6] + c[4] * row.px));
  return (at, { k, aloft, threw: has, loop }) => {
    const u = strideAt(at, salt);
    // In a leap it is stretched out, and no foot has ground to go back with.
    const shown = has ? -1 : aloft ? STRETCHED : drawingAt(u);
    const by = aloft ? 0 : swingAt(u, row.wide * k) / k;
    for (const [i, pair] of drawn.entries())
      for (const s of pair) {
        s.mesh.visible = i === shown;
        if (i === shown) s.lay((x, y, to) => void (to.x = x + by * bentAt(1 - (ground - y) / row.tall)));
      }
    for (const s of threw) s.mesh.visible = has;
    const held = has ? null : loop === undefined ? whirl(u) : loop;
    loose.visible = held !== null;
    if (held !== null) {
      loose.rotation = held.turn;
      loose.scale.set(held.wide, held.high);
    }
  };
}
