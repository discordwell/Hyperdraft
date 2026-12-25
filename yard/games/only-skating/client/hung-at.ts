// Where the four pieces of the park are at the Deep End as Lord Alabaster has them hung over it (skin/spots/hung.ts draws
// them, hung.tsx says what each is worth), as shares of the stage: the ring a piece hangs by, over the pool and, once it
// has come loose, over her; and how far across it stands once it has come down. Left to right in the order of the kinds.

import { KINDS, type Kind } from "../mechanics/types.ts";
import type { Share } from "./shape.tsx";

export type PieceAt = { readonly hangs: Share; /** How far across the stage it hangs over her. */ readonly over: number; readonly stands: number };
export const PIECES: Readonly<Record<Kind, PieceAt>> = {
  spin: { hangs: { x: 0.372, y: 0.2 }, over: 0.05, stands: 0.36 },
  grind: { hangs: { x: 0.492, y: 0.24 }, over: 0.125, stands: 0.487 },
  hands: { hangs: { x: 0.612, y: 0.2 }, over: 0.2, stands: 0.614 },
  flip: { hangs: { x: 0.732, y: 0.24 }, over: 0.275, stands: 0.741 },
};
/** How far under its ring a piece's foot is, how high it stands in the pool, and where the pool's bottom is, as shares of the stage's height. */
export const TALL = 0.236;
export const STANDS_TALL = 0.15;
export const FLOOR = 0.746;
/** How much larger a piece stands in the pool, nearer than it hung. */
export const STANDS = 1.16;
/** The thing of the place (`SpotTrickView.things`) that says whether anybody stands beside him: 1 with them, 0 with him alone. */
export const ASIDE = "aside";
export const besideHim = (l: { readonly foes: readonly unknown[] }): boolean => l.foes.length > 1;
/**
 * Where each is with anybody beside him: they stand from the middle of the stage to its end, so all four are between her and
 * him, smaller. A desk has the height for two rows of them, a phone for one, in the pool as far back as the signs at their feet leave free. Regression (2026-12-24, a
 * first-time player): the stairs hung and stood right behind him, on a phone from the first turn to the last, and the ramp
 * lay behind the Bailiffs.
 */
const ASIDES = {
  desk: { size: 0.72, hangs: [{ x: 0.3, y: 0.33 }, { x: 0.352, y: 0.13 }, { x: 0.404, y: 0.33 }, { x: 0.456, y: 0.13 }], stands: [0.315, 0.367, 0.42, 0.472], floors: [FLOOR, FLOOR - 0.09, FLOOR, FLOOR - 0.09] },
  phone: { size: 0.66, hangs: [0.337, 0.389, 0.441, 0.493].map((x) => ({ x, y: 0.25 })), stands: [0.337, 0.389, 0.441, 0.493], floors: [0.63, 0.63, 0.63, 0.63] },
} as const;
/** A piece's own places on a stage `aspect` times as wide as it is high: the ring it hangs by and how large it hangs there; where it first comes down in the pool, where it stands there and on what, and how large. `aside`: how far it has made room for whoever stands beside him, 0 to 1. */
export type PieceIs = { readonly hangs: Share; readonly size: number; readonly comes: number; readonly stands: number; readonly floor: number; readonly stood: number };
export function pieceIs(kind: Kind, aspect: number, aside: number): PieceIs {
  const at = PIECES[kind], to = ASIDES[aspect < 3 ? "desk" : "phone"], i = KINDS.indexOf(kind), by = (a: number, b: number): number => a + (b - a) * aside;
  const stands = by(at.stands, to.stands[i]!);
  return {
    hangs: { x: by(at.hangs.x, to.hangs[i]!.x), y: by(at.hangs.y, to.hangs[i]!.y) },
    size: by(1, to.size),
    comes: stands - (at.stands - COMES_DOWN[kind].x) * by(1, 0.5),
    stands,
    floor: by(FLOOR, to.floors[i]!),
    stood: by(STANDS, to.size),
  };
}
/**
 * Where the feet of those that hang over her are, on a stage `aspect` times as wide as it is high: all in one row between
 * the place's sign and her head, with room under them for what each will hit her for. Only a phone's stage is wider than
 * three times its height: she is smaller on it, and what is written is not.
 */
export const overHer = (aspect: number): number => (aspect < 3 ? 0.283 : 0.33 - 0.022 * Math.max(0, aspect - 3.9));
/** How wide a piece is, as a share of the stage's height. */
const WIDE = 0.33;
/**
 * How large they hang there, on a stage `aspect` times as wide as it is high: so that all four at once hang side by side.
 * Regression (2026-12-24): three of them over her were one dark heap at the page's edge, behind the sign.
 */
export const overScale = (aspect: number): number => Math.min(0.85, ((PIECES.grind.over - PIECES.spin.over) * aspect) / WIDE);
/**
 * A piece's fall, ms at Normal: from the jerk on its chain until it lies still in the pool; when in it it is on her,
 * as his blow is for the first of them (beats.tsx `BLOW_COMES`).
 */
export const FALL = { ms: 1900, strikes: 790 } as const;
/** Where in the pool each comes down first and when, and when it lies flat: those that stand far from her go over once on the way there. In ms of its fall. */
export const COMES_DOWN: Readonly<Record<Kind, { readonly x: number; readonly lands: number; readonly flat: number; readonly over: boolean }>> = {
  spin: { x: 0.338, lands: 1130, flat: 1300, over: false },
  grind: { x: 0.42, lands: 1160, flat: 1290, over: false },
  hands: { x: 0.44, lands: 1150, flat: 1700, over: true },
  flip: { x: 0.57, lands: 1180, flat: 1780, over: true },
};
/**
 * What stands in the pool hauled back up as he gets up, ms at Normal: until all of it hangs again, from when on he may
 * act; how much longer it swings; and, for one piece, until its chain has it, and until that is taut and it leaves the ground.
 */
export const HAULS_MS = 1100, SWINGS_ON = 900;
export const HAUL = { hooks: 260, lifts: 420, takes: 580, apart: 45 } as const;
/** The cart of sand that hangs over her at the Deep End (skin/spots/deep.ts), ms at Normal: from its tipping until it hangs level again, and when in it the sand is on her, as the health it costs goes. */
export const SAND_CART = { ms: 2300, strikes: 665 } as const;
