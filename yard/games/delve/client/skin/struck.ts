// What a blow does to Wren where she stands (2026-12-23, as asked: "their blow (from the front, from behind, up through the
// block)" has a contact and a consequence too). She was lit white for a moment and stood as she had stood, whether a wolf
// nipped her or the Bear came down on her with all its weight. Now she is thrown the way the blow goes, as far as what
// comes through to her says, catches herself, and has herself in hand again. In an act of hers she is struck as actor.ts has it.

import { poseAt, type Motion } from "./motions.ts";
import { REST, between, type Body } from "./wren.ts";

/**
 * A blow that Guard holds a part of (2026-12-23, as asked: "Blue blocks burst off, "−6" with the shield; 120 ms later the
 * small white −2. Two sounds"): it was one white number, as if nothing had been held. Guard's part is first, and what went
 * through comes this much later, ms.
 */
export const THROUGH = 120;

/** Where a blow comes from; `held`: her Guard and her walls took all of it. */
export type From = "front" | "behind" | "under" | "held";

const out = (u: number) => 1-(1-u)**3, fall = (u: number) => u**2.2;
/** Each is at its first pose on the frame the blow lands, and at 1 in her own stance. */
const THROWS: Readonly<Record<From, Motion>> = {
  // Back on her heel with her head thrown up and her arms out; her knees give, and she comes up over them again.
  front: { keys: [
    [0, { x: -3, lean: -16, twist: -14, nod: -14, hx: 7, hy: 18, ta: -24, gx: -11, gy: 18, shut: 1, bx: -5, fy: 2 }],
    [.18, { x: -7, y: -1, lean: -30, twist: -22, nod: -22, hx: 3, hy: 23, ta: -58, gx: -15, gy: 23, bx: -13, by: 0, fx: -1, fy: 6, ft: 6 }, out],
    [.4, { x: -8, y: -4, lean: -14, nod: 6, hx: 6, hy: 13, ta: -30, gx: -12, gy: 12, bx: -13, fx: -3, fy: 0, ft: 0 }, fall],
    [.56, { x: -6, y: -5, lean: 10, twist: 6, nod: 12, hx: 11, hy: 9, ta: 4, shut: 1 }],
    [.72, { y: -3, lean: 8, nod: 4, shut: 0, bx: -9 }],
    [1, REST],
  ] },
  // Forward over her front foot, which goes out under her; her arms fly up behind; she looks round at what it was.
  behind: { keys: [
    [0, { x: 3, lean: 18, twist: 12, nod: -12, hx: 4, hy: 19, ta: -30, gx: -12, gy: 19, shut: 1, fx: 5, by: 2 }],
    [.18, { x: 8, y: -1, lean: 36, twist: 20, nod: -22, hx: 0, hy: 24, ta: -66, gx: -17, gy: 22, fx: 14, fy: 3, by: 6, bt: 8 }, out],
    [.4, { x: 9, y: -5, lean: 24, nod: 10, hx: 12, hy: 9, ta: 20, gx: -4, gy: 8, fx: 14, fy: 0, by: 0, bt: 0 }, fall],
    [.58, { x: 7, y: -4, lean: 6, look: 0, shut: 1 }],
    [.72, { x: 5, y: -2, lean: -4, look: -70, shut: 0, fx: 8 }],
    [.86, { look: -60 }],
    [1, REST],
  ] },
  // Off the ground with both feet, and down on her knees.
  under: { keys: [
    [0, { y: 5, lean: 4, nod: -18, hx: 8, hy: 22, ta: -20, gx: -10, gy: 22, shut: 1, fy: 4, by: 3 }],
    [.24, { y: 13, x: -2, lean: -8, nod: -26, hx: 6, hy: 29, ta: -40, gx: -13, gy: 28, fx: 4, fy: 17, ft: 12, bx: -5, by: 13, bt: 10 }, out],
    [.46, { y: -7, x: -2, lean: 20, nod: 16, hx: 13, hy: 6, ta: 30, gx: -5, gy: 5, fx: 5, fy: 0, ft: 0, bx: -7, by: 0, bt: 0 }, fall],
    [.62, { y: -6, lean: 24, nod: 18, shut: 1 }],
    [.78, { y: -3, lean: 10, shut: 0 }],
    [1, REST],
  ] },
  // What she has built takes it, and she leans into it from behind.
  held: { keys: [
    [0, { x: -1, y: -2, lean: 8, twist: -8, nod: 6, hx: 12, hy: 17, ta: 14, gx: 4, gy: 16, bx: -4 }],
    [.24, { x: -4, y: -4, lean: 14, twist: -12, nod: 10, hx: 11, hy: 18, gx: 5, gy: 17, bx: -9 }, out],
    [.5, { x: -3, y: -3, lean: 12, bx: -9 }],
    [1, REST],
  ] },
};

export type Struck = { readonly from: From; readonly t: number; readonly ms: number; /** How much of the throw, 0 to 1. */ readonly much: number };
/** What a blow that lands at `t` with `amount` through to her does, in the stage's own time, which Fast runs through twice as fast. */
export function throwsHer(from: From, amount: number, t: number): Struck {
  const much = from === "held" ? .8 : .36+.64*Math.min(1, amount/18);
  return { from, t, much, ms: from === "held" ? 280 : 340+260*much };
}
/** The way a blow that comes through to her throws her: `toward` as its beat has it, `heaved` up through her block. */
export const wayOf = (toward: number | undefined, heaved: boolean): Exclude<From, "held"> => toward === 1 ? "behind" : heaved ? "under" : "front";
/** Her body at `now`, or null once she stands again as she stood. */
export function struckBody(s: Struck | null, now: number): Body | null {
  return s === null || now < s.t || now >= s.t+s.ms ? null : between(REST, poseAt(THROWS[s.from], (now-s.t)/s.ms), s.much);
}

/**
 * The blow that takes her last health (2026-12-23, as asked of a run's end: "the blow, the fall, a beat of quiet"): she got
 * up from it, walked home and stood there with no health. It throws her down the way it goes, and she lies there.
 */
const FELLS: Readonly<Record<Exclude<From, "held">, Motion>> = {
  // Off her feet and on to her back, her heels up after her.
  front: { keys: [
    [0, { x: -3, lean: -16, twist: -14, nod: -14, hx: 7, hy: 18, ta: -24, gx: -11, gy: 18, shut: 1, bx: -5, fy: 2 }],
    [.24, { x: -7, y: 4, roll: -26, lean: -16, nod: -20, hx: 4, hy: 25, ta: -60, gx: -14, gy: 22, fx: -4, fy: 9, ft: 10, bx: -10, by: 4 }, out],
    [.52, { x: -7, y: -8, roll: -88, lean: -6, nod: 8, hx: 6, hy: 22, ta: -30, gx: -12, gy: 16, fx: -1, fy: -3, ft: 0, bx: -7, by: -7 }, fall],
    [.64, { x: -8, y: -6, roll: -94, nod: -6, fx: 1, fy: -2, bx: -7, by: -4 }, out],
    [.8, { x: -8, y: -8, roll: -90, nod: 4, hx: 8, hy: 20, ta: -8, gx: -10, gy: 9, fx: -7, fy: -7, bx: -9, by: -8 }, fall],
    [1, { nod: 9, lean: 0, twist: -6, gx: -9, gy: 7, shut: 1 }],
  ] },
  // On to her hands, and down on her face.
  behind: { keys: [
    [0, { x: 3, lean: 18, twist: 12, nod: -12, hx: 4, hy: 19, ta: -30, gx: -12, gy: 19, shut: 1, fx: 5, by: 2 }],
    [.24, { x: 7, y: 3, roll: 26, lean: 26, nod: -18, hx: 12, hy: 20, ta: 20, gx: -4, gy: 22, fx: 7, fy: 3, bx: 0, by: 7, bt: 8 }, out],
    [.52, { x: 11, y: -4, roll: 88, lean: 6, nod: -6, hx: 4, hy: 24, ta: -60, gx: -9, gy: 18, fx: 11, fy: -3, bx: 5, by: 1, bt: 0 }, fall],
    [.64, { x: 12, y: -2, roll: 94, nod: 6, fx: 11, fy: 0, bx: 3, by: 2 }, out],
    [.8, { x: 12, y: -4, roll: 90, nod: 0, hx: 3, hy: 24, ta: -80, fx: 13, fy: -4, bx: 11, by: -3, gx: -9, gy: 10 }, fall],
    [1, { nod: 7, lean: 0, twist: 4, gx: -8, gy: 8, shut: 1 }],
  ] },
  // Up with the block, and down on her back with nothing under her.
  under: { keys: [
    [0, { y: 5, lean: 4, nod: -18, hx: 8, hy: 22, ta: -20, gx: -10, gy: 22, shut: 1, fy: 4, by: 3 }],
    [.3, { y: 17, x: -4, roll: -38, lean: -8, nod: -24, hx: 6, hy: 27, ta: -40, gx: -13, gy: 25, fx: 2, fy: 20, ft: 12, bx: -7, by: 16, bt: 10 }, out],
    [.58, { y: -8, x: -5, roll: -88, lean: -4, nod: 10, hx: 6, hy: 22, ta: -30, gx: -12, gy: 16, fx: 1, fy: -3, ft: 0, bx: -5, by: -7, bt: 0 }, fall],
    [.7, { y: -5, x: -6, roll: -94, nod: -6, fx: 3, fy: -2, by: -3 }, out],
    [.84, { y: -8, x: -6, roll: -90, nod: 4, hx: 8, hy: 20, ta: -8, gx: -10, gy: 9, fx: -5, fy: -7, bx: -7, by: -8 }, fall],
    [1, { nod: 9, lean: 0, twist: -6, gx: -9, gy: 7, shut: 1 }],
  ] },
};
/** How long she takes to lie there, ms, how far into it she meets the ground, and the room she needs to the picture's edge behind her, of her height. */
export const LIES = { ms: 820, down: .52, room: .87 } as const;
export type Fallen = { readonly from: Exclude<From, "held">; readonly t: number; readonly ms: number };
/** Her body at `now` from the blow that fells her on: once she lies there she stays so. */
export const fallenBody = (s: Fallen, now: number): Body => poseAt(FELLS[s.from], Math.min(1, Math.max(0, now-s.t)/s.ms));
