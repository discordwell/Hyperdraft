// What she has, spends and does, the piles, the stops of the map (glyphs.tsx `DRAWN`).

import { L, at, both, dot, fold, k, l, m, o, sign, w, z } from "./brush.ts";
import type { Paint } from "./brush.ts";

/** One jaw of the claw, at the left, its teeth in. */
export const jaw = (paint: Paint, dark: Paint): string => m(paint, 43, 90, 43, 90, 19, 80, 6, 58, 7, 34, 20, 14, 38, 5, 38, 5, 31, 18, 29, 31, 32, 38, 32, 38, 43, 34, 43, 34, 38, 48, 38, 48, 43, 58, 43, 58, 38, 68, 38, 68)
  + fold(dark, 34, 80, 20, 70, 13, 54, 14, 40, 21, 56, 32, 70);
/** The shell from behind, and what is drawn on it. */
const BACK = [6, 36, 6, 36, 14, 15, 34, 6, 62, 6, 82, 15, 90, 36, 90, 36, 87, 60, 76, 78, 48, 91, 48, 91, 20, 78, 9, 60];
/** Half of a shell nobody is in, hollow side in. */
export const husk = (paint: Paint = "blue"): string => m(paint, 40, 7, 40, 7, 19, 15, 6, 36, 8, 62, 22, 82, 40, 90, 40, 90, 32, 74, 28, 56, 30, 30) + l(30, 32, 20, 33, 11, 39) + l(29, 58, 20, 60, 12, 66);
const parted = m("blue", 27, 14, 27, 14, 10, 28, 5, 50, 11, 76, 27, 90, 27, 90, 22, 70, 21, 40) + l(21, 50, 14, 51, 8, 55);
/** Her arm with the claw on, the thick finger and the thin one; `lip`, the edge the plate has. */
export const claw = (paint: Paint, lip: Paint, cuff: Paint = paint): string => k(cuff, 34, 74, 62, 74, 66, 98, 32, 98)
  + m(paint, 36, 84, 36, 84, 32, 72, 12, 58, 6, 38, 16, 16, 44, 3, 44, 3, 39, 14, 46, 19, 41, 27, 49, 31, 46, 38, 53, 44, 53, 44, 58, 32, 63, 20, 74, 8, 74, 8, 88, 28, 86, 48, 74, 64, 62, 74, 60, 84, 60, 84)
  + z(lip, 4, 34, 13, 21, 22, 14, 38, 18, 52) + z(lip, 4, 78, 26, 78, 42, 70, 56);
/** The same, held up in front of her. */
export const CLAW = at(20, -14, 0.9, 22, claw("blue", "ochre"));
/** A hand that points to the right with its long finger, about its middle, 96 long: how a scribe says "this", "there" and "mind". */
export const hand = (cuff: Paint = "blue"): string => m("bone", -28, -17, -28, -17, -12, -21, 2, -31, 13, -31, 15, -22, 6, -14, 6, -14, 24, -15, 42, -14, 48, -6, 42, 2, 22, 3, 22, 3, 24, 12, 19, 16, 19, 16, 18, 25, 10, 28, -8, 29, -28, 22, -28, 22)
  + l(21, 3, 8, 2, -1, 0) + l(19, 16, 8, 16, -2, 14) + k(cuff, -47, -22, -30, -26, -25, 27, -44, 30);
/** The same, short and thick, to stand small beside a thing. */
export const nudge = (cuff: Paint = "blue"): string => m("bone", -24, -20, -24, -20, -10, -24, 2, -35, 14, -33, 13, -20, 13, -20, 34, -20, 45, -9, 34, 2, 20, 2, 20, 2, 20, 18, 8, 28, -8, 29, -24, 24, -24, 24) + l(20, 2, 8, 2, -2, 0) + k(cuff, -45, -24, -26, -28, -22, 28, -42, 30);
/** A thumb and a finger closed on what lies at 0, 0, the hand to the right of it. */
export const pinch = (cuff: Paint = "blue"): string => m("bone", -13, -5, -6, -15, 10, -25, 28, -24, 28, -24, 28, 17, 28, 17, 12, 20, -4, 16, -12, 6, -6, 1, 5, -2, 5, -2, -4, 1) + l(26, -5, 16, -8, 7, -3) + l(26, 7, 17, 7, 11, 10) + k(cuff, 28, -28, 46, -30, 48, 20, 28, 22);
/** Leaves folded one in another, lying. */
const leaf = (y: number): string => m("bone", 14, y, 14, y, 88, y, 88, y, 86, y + 15, 86, y + 15, 14, y + 15, 14, y + 15, 6, y + 8);
const arch = (x: number): string => m("ochre", x, 91, x, 91, x, 36, x + 8, 15, x + 21, 6, x + 34, 15, x + 42, 36, x + 42, 91, x + 42, 91) + m("umber2", x + 13, 91, x + 13, 91, x + 13, 42, x + 21, 25, x + 29, 42, x + 29, 91, x + 29, 91);
export const drop = (paint: Paint, x: number, y: number, size: number): string => at(x, y, size, 0, m(paint, 0, -34, 0, -34, 14, -10, 21, 8, 14, 25, 0, 31, -14, 25, -21, 8, -14, -10));

/** A drug jar with its cover tied down. */
export const pot = (glaze: Paint): string => m("bone", 28, 26, 28, 26, 68, 26, 68, 26, 64, 34, 80, 44, 80, 76, 74, 92, 74, 92, 22, 92, 22, 92, 16, 76, 16, 44, 32, 34)
  + k(glaze, 17, 78, 79, 78, 75, 91, 21, 91) + m("ochre", 24, 24, 24, 24, 30, 8, 48, 4, 66, 8, 72, 24, 72, 24) + l(26, 20, 48, 23, 70, 20);

const PEARL = o("pearl", 48, 35, 27) + fold("pearl2", 72, 30, 74, 45, 63, 57, 46, 59, 58, 50, 66, 41) + dot("spark", 38, 25, 7, 6);

/** Three that stand again in the signs of what waits on her (beasts.ts): a cell with its coin, a fist, a thing that slides past. */
export const ENERGY = [k("ochre", 48, 4, 88, 26, 87, 70, 48, 92, 8, 69, 9, 26), k("slate", 48, 21, 72, 35, 71, 62, 48, 75, 24, 61, 25, 35), dot("bone", 41, 40, 8, 7), fold("slate2", 68, 40, 67, 60, 48, 71, 34, 64, 50, 60, 60, 52), l(48, 6, 48, 20), l(48, 76, 48, 90), l(11, 27, 25, 35), l(86, 27, 72, 35), l(11, 68, 25, 61), l(85, 69, 71, 61)].join("");
export const FIST = [m("bone", 28, 26, 28, 26, 48, 12, 72, 13, 88, 24, 90, 46, 86, 68, 70, 80, 46, 80, 28, 72, 28, 72), l(88, 36, 74, 36, 62, 40), l(89, 52, 74, 52, 62, 54), l(84, 67, 74, 66, 64, 66), k("blue", 6, 20, 28, 20, 28, 78, 6, 78)].join("");
export const SLIPS = [w("slate", 21, 8, 74, 26, 84, 42, 70, 46, 48, 58, 32, 78, 34), m("slate", 66, 22, 66, 22, 80, 18, 92, 30, 91, 42, 74, 46, 66, 44), dot("ink", 80, 30, 5), l(18, 74, 32, 74, 38, 58), l(92, 36, 82, 38)].join("");

export const OWN: Readonly<Record<string, string>> = {
  // Two halves of a claw, shutting.
  hit: sign(both(jaw("red", "red2"))),
  guard: sign(m("blue", ...BACK), fold("blue2", 84, 40, 82, 60, 72, 74, 50, 86, 66, 66, 72, 42), z("ochre", 4, 16, 32, 30, 27, 48, 25, 66, 27, 80, 32), z("ochre", 4, 18, 56, 31, 51, 48, 49, 65, 51, 78, 56), l(8, 40, 28, 33, 48, 31, 68, 33, 88, 40), l(12, 63, 30, 57, 48, 55, 66, 57, 84, 63)),
  health: sign(m("green", 48, 90, 48, 90, 24, 66, 7, 44, 7, 24, 20, 10, 38, 12, 48, 28, 48, 28, 58, 12, 76, 10, 89, 24, 89, 44, 72, 66), fold("green2", 84, 30, 82, 44, 66, 64, 50, 80, 62, 60, 74, 42)),
  // A stone in its gold setting.
  energy: sign(ENERGY),
  // A pearl in the lower half of its oyster; and the pearl alone, on its way to the purse.
  gold: sign(m("oyster2", 2, 48, 3, 34, 14, 25, 30, 27, 66, 28, 86, 30, 95, 46, 80, 60, 48, 64, 16, 61), PEARL,
    m("oyster", 1, 46, 1, 46, 12, 54, 25, 55, 36, 62, 49, 59, 61, 63, 72, 56, 84, 54, 96, 43, 96, 43, 92, 65, 78, 82, 60, 90, 46, 92, 31, 90, 15, 81, 4, 66),
    z("pearl2", 4, 24, 65, 29, 75, 37, 83), z("pearl2", 4, 48, 68, 48, 77, 48, 85), z("pearl2", 4, 73, 65, 67, 75, 59, 83)),
  pearl: sign(at(-17, 0, 1.36, 0, PEARL)),
  // Her fist, out of its cuff.
  grit: sign(FIST),
  // The halves of it apart, and she comes up between.
  moult: sign(both(parted), m("bone", 48, 5, 48, 5, 61, 20, 62, 34, 56, 46, 61, 62, 57, 78, 48, 91, 48, 91, 39, 78, 35, 62, 40, 46, 34, 34, 35, 20)),
  cast: sign(both(husk())),
  stand: sign(at(7, 0, 0.85, 0, both(husk())), k("ochre", 8, 78, 88, 78, 88, 91, 8, 91)),
  // Her arm with the claw on.
  limb: sign(CLAW),
  // A snail that has no house.
  soft: sign(L(7, 74, 46, 66, 22) + L(7, 80, 46, 88, 24), dot("ink", 66, 21, 6), dot("ink", 88, 23, 6), m("bone", 3, 88, 14, 76, 28, 62, 44, 56, 58, 60, 66, 46, 78, 42, 90, 50, 90, 66, 82, 78, 80, 90, 80, 90, 20, 90), l(24, 76, 40, 70, 56, 74)),
  exposed: sign(m("slate", 8, 14, 8, 14, 48, 6, 48, 6, 88, 14, 88, 14, 88, 46, 76, 72, 48, 91, 48, 91, 20, 72, 8, 46), L(10, 56, 8, 56, 8, 44, 30, 44, 30, 60, 46, 60, 46, 40, 64, 40, 64, 47, 86), l(58, 45, 74, 42), l(43, 31, 26, 34), l(42, 63, 28, 60)),
  // The claw gone grey, that hangs.
  shaken: sign(w("blue", 26, 6, 16, 38, 18), at(114, 66, 0.82, 150, claw("slate", "slate2", "blue"))),
  bleeding: sign(drop("green", 34, 36, 0.92), drop("green", 70, 64, 0.72)),
  act: sign(k("ochre", 18, 34, 31, 48, 18, 62, 5, 48), k("ochre", 48, 34, 61, 48, 48, 62, 35, 48), k("ochre", 78, 34, 91, 48, 78, 62, 65, 48)),
  // Feelers up.
  smell: sign(both(L(8, 40, 66, 30, 50, 24, 30) + at(22, 30, 1, -24, m("ochre", 0, 6, -12, -8, -10, -26, 0, -22, 10, -26, 12, -8))), m("umber", 14, 91, 14, 91, 18, 70, 32, 58, 48, 56, 64, 58, 78, 70, 82, 91, 82, 91), both(o("slate", 25, 74, 9, 12)), l(48, 60, 48, 88)),
  // An eel: it is through your hands.
  slip: sign(SLIPS),
  // Shut round a post.
  grip: sign(k("ochre", 32, 4, 54, 4, 54, 92, 32, 92), m("umber", 91, 32, 91, 64, 74, 78, 44, 82, 10, 70, 10, 70, 40, 65, 62, 58, 65, 48, 62, 38, 40, 30, 10, 26, 10, 26, 44, 13, 74, 18)),
  arrive: sign(arch(52), at(32, 52, 0.64, 0, nudge("umber"))),
  // Its soles, on the way out: with the hand of the one that comes in the two were told apart by which side it stood on.
  flee: sign(arch(2), ...[[62, 70], [84, 30]].map(([x, y]) => at(x!, y!, 1, 16, m("umber", -7, 18, -9, 4, -6, -4, -9, -14, -3, -24, 6, -22, 9, -12, 6, -2, 7, 8, 5, 19)))),
  upgrade: sign(both(w("ochre", 17, 22, 92, 30, 4)), w("ochre", 14, 14, 76, 82, 76), w("ochre", 14, 20, 49, 76, 49), w("ochre", 14, 24, 23, 72, 23)),
  deck: sign(k("bone", 20, 18, 90, 14, 90, 86, 24, 91), k("umber", 8, 8, 78, 5, 80, 79, 10, 84), l(20, 8, 22, 82), k("ochre", 50, 30, 64, 43, 51, 58, 37, 45), k("ochre", 72, 20, 92, 19, 92, 30, 72, 31), k("ochre", 72, 58, 92, 57, 92, 68, 72, 69)),
  // The top one taken; one put down.
  draw: sign(leaf(79), leaf(66), at(8, 56, 1, -24, m("bone", 4, -7, 4, -7, 62, -7, 62, -7, 62, 7, 62, 7, 4, 7, 4, 7, -4, 0)), at(60, 31, 0.76, -10, pinch("blue"))),
  discard: sign(leaf(76), leaf(60), at(46, 30, 0.68, 90, nudge("umber"))),
  // A leaf torn across.
  goes: sign(k("bone", 12, 6, 84, 6, 84, 34, 66, 46, 50, 36, 32, 48, 12, 40), k("bone", 12, 58, 32, 64, 50, 52, 66, 62, 84, 50, 84, 90, 12, 90), l(26, 20, 70, 20), l(26, 76, 70, 76)),
  junk: sign(m("umber", 8, 40, 14, 20, 32, 12, 48, 22, 48, 42, 30, 50), m("umber", 56, 42, 74, 34, 89, 46, 86, 66, 68, 72, 54, 60), m("umber", 18, 68, 34, 58, 50, 66, 52, 84, 34, 91, 18, 84)),
  // What has taken root: it stays.
  habit: sign(w("umber", 11, 46, 92, 46, 66, 50, 40), m("green", 50, 42, 34, 32, 36, 14, 52, 3, 64, 18, 64, 34), m("green", 45, 70, 26, 74, 8, 62, 5, 42, 24, 42, 40, 54), m("green", 50, 64, 56, 46, 74, 38, 91, 42, 86, 60, 70, 70), l(50, 36, 51, 16), l(38, 62, 16, 51), l(58, 60, 80, 48)),
  // A tag on its cord.
  relic: sign(w("umber", 9, 48, 30, 34, 12, 50, 6, 62, 14, 48, 30), k("bone", 30, 24, 66, 24, 80, 42, 80, 91, 16, 91, 16, 42), o("ink", 48, 38, 3), l(30, 60, 66, 60), l(30, 74, 56, 74)),
  // A stag's head, from before it.
  hard: sign(both(m("ochre", 42, 62, 42, 62, 18, 50, 7, 28, 17, 5, 17, 5, 22, 22, 30, 28, 30, 28, 36, 12, 36, 12, 40, 34, 48, 48, 48, 48)), m("umber", 28, 66, 28, 66, 48, 54, 68, 66, 68, 66, 74, 80, 48, 91, 48, 91, 22, 80), dot("ink", 37, 74, 5), dot("ink", 59, 74, 5)),
  // Somebody in a hat.
  event: sign(m("green", 48, 62, 76, 68, 90, 92, 90, 92, 6, 92, 6, 92, 20, 68), m("bone", 27, 36, 27, 36, 69, 36, 69, 36, 68, 56, 58, 70, 48, 73, 38, 70, 28, 56), l(36, 45, 44, 45), l(54, 45, 62, 45), dot("ink", 41, 50, 3.6), dot("ink", 58, 50, 3.6), l(50, 47, 53, 57, 47, 58), l(42, 64, 54, 64), m("umber", 28, 30, 28, 30, 32, 11, 48, 4, 64, 11, 68, 30, 68, 30, 91, 32, 80, 43, 48, 41, 16, 43, 5, 32)),
  // Scales.
  shop: sign(k("ochre", 42, 8, 54, 8, 54, 76, 72, 80, 72, 91, 24, 91, 24, 80, 42, 76), l(19, 26, 8, 52), l(19, 26, 30, 52), l(77, 26, 66, 52), l(77, 26, 88, 52), w("ochre", 13, 12, 22, 48, 18, 84, 22), m("ochre", 4, 52, 4, 52, 34, 52, 34, 52, 28, 64, 10, 64), m("ochre", 62, 52, 62, 52, 92, 52, 92, 52, 86, 64, 68, 64)),
  // A fire.
  rest: sign(m("ochre", 50, 4, 50, 4, 62, 20, 76, 34, 78, 54, 66, 72, 48, 76, 28, 72, 18, 54, 22, 38, 32, 26, 32, 26, 38, 36, 38, 36, 50, 22), fold("bone", 49, 44, 58, 56, 56, 66, 48, 70, 40, 66, 38, 56), w("umber", 17, 9, 74, 87, 88), w("umber", 17, 87, 74, 9, 88)),
  // An oyster on its deep shell, the lid up, and something in it (the lead, 2026-12-23: the chest of the map is an oyster).
  chest: sign(m("bone", 15, 57, 15, 57, 21, 35, 41, 17, 64, 9, 64, 9, 74, 19, 64, 36, 46, 48, 28, 58), m("slate", 5, 60, 5, 60, 3, 42, 12, 35, 12, 35, 15, 20, 31, 18, 31, 18, 39, 5, 54, 9, 54, 9, 64, 2, 73, 6, 73, 6, 70, 15, 48, 23, 29, 38, 19, 60, 19, 60), m("bone", 9, 60, 9, 60, 34, 50, 66, 48, 90, 53, 90, 53, 72, 72, 28, 72), k("ochre", 56, 44, 73, 42, 75, 60, 57, 61), m("umber", 4, 56, 4, 56, 24, 69, 50, 72, 74, 67, 92, 52, 92, 52, 93, 67, 83, 73, 83, 73, 82, 84, 66, 85, 66, 85, 54, 93, 37, 88, 37, 88, 18, 89, 13, 76, 13, 76, 4, 70), l(20, 79, 48, 83, 74, 77)),
  // A beetle, from above.
  last: sign(both(L(8, 34, 42, 20, 32, 8, 34) + L(8, 30, 58, 16, 58, 6, 66) + L(8, 32, 72, 20, 78, 14, 91)), both(L(8, 40, 14, 30, 8, 32, 4)), m("slate", 48, 36, 68, 40, 74, 62, 66, 82, 48, 91, 30, 82, 22, 62, 28, 40), m("slate", 28, 38, 28, 38, 32, 20, 48, 14, 64, 20, 68, 38, 68, 38), l(48, 40, 48, 88)),
  // As a pen asks.
  unknown: sign(L(17, 26, 34, 30, 16, 50, 9, 68, 20, 65, 38, 50, 48, 47, 64), k("ink", 47, 73, 58, 82, 47, 92, 37, 83)),
  // The act, as a tree with its roundels.
  map: sign(w("umber", 13, 50, 90, 46, 64, 48, 34), w("umber", 9, 47, 74, 34, 66, 20, 48), w("umber", 9, 47, 70, 62, 66, 76, 50), o("ochre", 48, 20, 17), o("blue", 17, 40, 15), o("ochre", 79, 42, 15), m("green", 6, 92, 6, 92, 16, 82, 34, 84, 48, 79, 64, 84, 80, 81, 91, 92, 91, 92)),
  down: sign(at(48, 48, 0.95, 90, hand("umber"))),
  dig: sign(at(48, 36, 0.76, 90, nudge("umber")), m("green", 5, 91, 5, 91, 10, 78, 30, 76, 48, 83, 66, 76, 86, 78, 91, 91, 91, 91)),
  // The sole of a foot.
  left: sign(m("umber", 40, 34, 62, 34, 70, 50, 62, 64, 62, 80, 50, 92, 36, 82, 38, 66, 28, 50), dot("ink", 26, 29, 6), dot("ink", 37, 19, 6), dot("ink", 50, 14, 6.5), dot("ink", 64, 14, 7.5), dot("ink", 79, 22, 9)),
  potion: sign(pot("blue"), z("blue", 9, 26, 56, 70, 56)),
  // The key of the house: the settings.
  key: sign(w("ochre", 15, 46, 34, 90, 78), w("ochre", 13, 66, 56, 54, 72), w("ochre", 13, 80, 68, 68, 84), o("ochre", 29, 27, 23), o("bone", 28, 26, 8)),
  // It goes back.
  undo: sign(at(48, 48, 1, 0, `<g transform="scale(-1 1)">${hand("blue")}</g>`)),
  // The shell with room on it for a number.
  worn: sign(m("blue", ...BACK), fold("blue2", 84, 40, 82, 60, 72, 74, 50, 86, 66, 66, 72, 42)),
  // An empty stool: nothing in this game stands for anything by light (the lead, 2026-12-23).
  waits: sign(w("umber", 11, 30, 46, 19, 89), w("umber", 11, 66, 46, 77, 89), w("umber", 11, 48, 46, 48, 80), l(27, 67, 69, 67), m("ochre", 7, 40, 12, 30, 30, 26, 66, 26, 84, 30, 89, 40, 82, 50, 64, 54, 32, 54, 14, 50)),
};
