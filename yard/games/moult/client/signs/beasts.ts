// What the beasts do, the rules each has and what stands on it now (stage/marks.ts), and what waits on her (stage/waits.ts).

import { L, at, both, dot, fold, k, l, m, o, sign, w, z } from "./brush.ts";
import type { Paint } from "./brush.ts";
import { CLAW, ENERGY, FIST, SLIPS, claw, drop, hand, husk, nudge } from "./own.ts";

/** A small beetle on its back, or on its feet, from the side. */
const legs = (...p: readonly (readonly number[])[]): string => p.map((x) => L(8, ...x)).join("");
const bag = (x: number, size = 1): string => at(x, 0, size, 0, m("ochre", -12, 30, -12, 30, -18, 8, -18, 8, 18, 8, 18, 8, 12, 30, 12, 30, 28, 48, 32, 68, 20, 88, -20, 88, -32, 68, -28, 48) + l(-13, 30, 13, 30));
/** A shell on its end, whole. */
const egg = (x: number, paint: Paint = "umber"): string => m(paint, x, 10, x + 18, 24, x + 22, 48, x + 16, 74, x, 87, x - 16, 74, x - 22, 48, x - 18, 24);
const arch = (paint: Paint, inside: Paint): string => m(paint, 8, 91, 8, 91, 8, 44, 22, 14, 48, 5, 74, 14, 88, 44, 88, 91, 88, 91) + m(inside, 24, 91, 24, 91, 24, 48, 34, 28, 48, 22, 62, 28, 72, 48, 72, 91, 72, 91);
/** A head from the side, its hair on, looking to the right. */
const head = (x: number, y: number, r: number): string => at(x, y, r / 14, 0, m("bone", -11, -4, -5, -13, 6, -13, 12, -5, 12, -5, 17, 3, 17, 3, 11, 5, 9, 13, -2, 15, -11, 8) + m("umber", -14, 10, -14, 10, -17, -6, -8, -17, 5, -18, 12, -10, 12, -10, 1, -7, -3, 1, -3, 1, -5, 10, -5, 10) + dot("ink", 7, -2, 2.4));
/** A face from before. */
const face = (x: number, y: number, r: number): string => at(x, y, r / 24, 0, m("bone", -21, -8, -12, -23, 12, -23, 21, -8, 17, 12, 0, 25, -17, 12) + l(-14, -6, -5, -6) + l(5, -6, 14, -6) + dot("ink", -9, -1, 3.4) + dot("ink", 10, -1, 3.4) + l(0, -4, 3, 7, -3, 8) + l(-6, 15, 7, 15));
/** What flies up where a thing is struck or bursts. */
const star = (paint: Paint, x: number, y: number, r: number): string => k(paint, ...Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 2 * Math.PI, d = i % 2 === 0 ? r : r * 0.52; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }).flat());
/** A speech scroll, the end of it curled. */
const scroll = (paint: Paint): string => m("umber", 78, 12, 78, 12, 92, 16, 90, 34, 78, 34, 78, 34) + m(paint, 16, 24, 40, 28, 62, 16, 80, 10, 86, 16, 80, 26, 80, 26, 82, 56, 82, 56, 62, 62, 40, 74, 12, 70, 12, 70) + m("umber", 12, 70, 12, 70, 4, 74, 6, 88, 18, 84, 22, 71, 22, 71);
/** A bell that hangs from its beam. */
const bell = (paint: Paint): string => k("umber", 20, 5, 76, 5, 76, 18, 20, 18) + L(8, 50, 74, 54, 90) + dot("ink", 55, 87, 8) + at(48, 18, 1, 9, m(paint, -9, 0, -9, 0, 9, 0, 9, 0, 18, 16, 21, 40, 36, 58, 36, 58, -36, 58, -36, 58, -21, 40, -18, 16) + l(-26, 45, 0, 48, 26, 45));
/** One round of the knot, lying across; and the other over and under it. */
const round = (deg: number, ...p: number[]): string => at(48, 48, 1, deg, L(23, ...p) + z("blue", 10, ...p));
const LOOP = [-40, 0, -36, -13, 0, -15, 36, -13, 40, 0, 36, 13, 0, 15, -36, 13, -40, 0, -36, -13];
const knot = round(45, ...LOOP) + round(-45, ...LOOP) + round(45, -26, -14, 0, -15, 6, -15) + round(45, -6, 15, 0, 15, 26, 14);
const over0 = (s: string): string => `<g transform="scale(-1 1)">${s}</g>`;
const SHELL = [10, 40, 10, 40, 18, 18, 48, 6, 78, 18, 86, 40, 86, 40] as const, UNDER = [12, 54, 12, 54, 84, 54, 84, 54, 74, 78, 48, 91, 22, 78] as const;

const WHOLE = m("blue", 48, 5, 74, 14, 89, 48, 74, 82, 48, 92, 22, 82, 7, 48, 22, 14) + l(48, 6, 48, 90);
const TAIL = (paint: Paint): string => w(paint, 11, 58, 68, 78, 52, 82, 30, 72, 9) + m(paint, 36, 91, 36, 91, 42, 70, 58, 58, 78, 62, 90, 76, 91, 91, 91, 91);

/** A piece of leaf, cut clean to its size: what she names, and what she has named. */
const LEAF = sign(m("green", 48, 4, 74, 18, 86, 46, 76, 76, 48, 92, 20, 76, 10, 46, 22, 18), z("ochre", 7, 48, 14, 48, 84), z("ochre", 5, 48, 40, 60, 34, 70, 24), z("ochre", 5, 48, 40, 36, 34, 26, 24), z("ochre", 5, 48, 62, 62, 56, 74, 46), z("ochre", 5, 48, 62, 34, 56, 22, 46));

/** A hook, and a ring of hers hung on it. */
const HOOK = sign(w("umber", 11, 46, 3, 46, 26), w("umber", 11, 46, 24, 66, 28, 66, 46, 48, 50, 34, 44, 33, 36), `<circle cx="50" cy="68" r="19" fill="none" stroke="#20282b" stroke-width="17"/><circle cx="50" cy="68" r="19" fill="none" stroke="#d9a441" stroke-width="9"/>`, dot("blue", 50, 88, 9));

/** The quiet moves (glyphs.tsx `MOVES`). */
const MOVES: Readonly<Record<string, string>> = {
  // The hit's own jaws thrown wide, and no colour on them yet.
  winds: sign(both(m("bone", 44, 91, 44, 91, 20, 84, 5, 62, 5, 34, 16, 6, 16, 6, 20, 28, 24, 40, 24, 40, 36, 42, 36, 42, 30, 52, 30, 52, 42, 62, 42, 62, 44, 72, 44, 72) + z("red", 6, 17, 22, 17, 40, 24, 56, 35, 74))),
  lies: sign(BEETLE_DOWN()),
  // A man down, on one arm.
  tumbles: sign(k("green", 5, 78, 91, 78, 91, 91, 5, 91), w("umber", 14, 34, 44, 22, 58, 20, 74), w("umber", 16, 58, 60, 76, 46, 88, 70), w("green", 23, 34, 42, 50, 52, 62, 62), at(22, 24, 1, -30, head(0, 0, 14))),
  // Jaws to, and empty.
  spent: sign(both(m("slate", 44, 90, 44, 90, 18, 80, 6, 58, 7, 34, 20, 14, 44, 5, 44, 5, 44, 5)), z("ink", 8, 48, 6, 40, 20, 56, 32, 40, 46, 56, 60, 40, 74, 48, 90)),
  // One, and one behind it.
  body: sign(at(26, -2, 1, 0, egg(38, "slate")), egg(30)),
  names: LEAF,
  // One ring, and what grows on it.
  regrows: sign(L(8, 48, 36, 36, 20, 48, 5), L(8, 48, 60, 36, 76, 48, 91), m("umber", 26, 48, 32, 32, 54, 30, 68, 48, 54, 66, 32, 64), z("green", 11, 66, 18, 90, 18), z("green", 11, 78, 6, 78, 30)),
  // The ball, and which way it goes.
  rolls: sign(o("umber", 60, 60, 31), z("ochre", 6, 46, 48, 58, 44, 70, 50), z("ochre", 6, 48, 74, 62, 78, 74, 70), L(9, 74, 14, 46, 8, 20, 26), k("ochre", 26, 6, 26, 6, 32, 34, 5, 34)),
  // Eyes on their stalks.
  feelers: sign(L(7, 40, 56, 34, 28, 5, 8), L(7, 56, 56, 62, 28, 91, 8), m("umber", 14, 91, 14, 91, 20, 70, 34, 58, 48, 55, 62, 58, 76, 70, 82, 91, 82, 91), l(48, 58, 48, 88)),
  watches: sign(both(w("umber", 15, 34, 90, 30, 62, 28, 44) + m("slate", 27, 10, 40, 18, 42, 32, 28, 46, 14, 32, 16, 18) + dot("ink", 28, 26, 7, 9)), w("umber", 15, 20, 84, 76, 84)),
  // A beetle from above, and the half of it that is meant.
  back: sign(both(L(7, 40, 14, 30, 6)), m("bone", 14, 38, 14, 38, 24, 18, 48, 10, 72, 18, 82, 38, 82, 38, 48, 34), m("blue", 12, 48, 12, 48, 48, 42, 84, 48, 84, 48, 76, 76, 48, 92, 20, 76), l(48, 44, 48, 90)),
  front: sign(both(L(7, 40, 14, 30, 6)), m("blue", 14, 38, 14, 38, 24, 18, 48, 10, 72, 18, 82, 38, 82, 38, 48, 34), m("bone", 12, 48, 12, 48, 48, 42, 84, 48, 84, 48, 76, 76, 48, 92, 20, 76), l(48, 44, 48, 90)),
  // Jaws on the edge of it.
  strips: sign(m("blue", 5, 36, 5, 36, 14, 12, 34, 6, 54, 12, 62, 36, 62, 36, 56, 72, 34, 91, 12, 72), l(8, 38, 34, 32, 60, 38), l(12, 62, 34, 56, 55, 62), m("red", 92, 14, 92, 14, 70, 12, 52, 26, 44, 44, 44, 44, 60, 42, 72, 34, 92, 38, 92, 38), m("red", 92, 84, 92, 84, 70, 86, 52, 74, 44, 56, 44, 56, 60, 58, 72, 64, 92, 60, 92, 60)),
  trips: sign(L(8, 6, 90, 90, 90), at(46, 44, 1, 24, k("bone", -26, -36, 26, -36, 26, 36, -26, 36) + k("red", -16, -26, -2, -26, -2, -12, -16, -12) + l(-14, 6, 14, 6) + l(-14, 20, 6, 20))),
  // A dart, point down.
  out: sign(L(8, 84, 10, 46, 50), k("red", 8, 90, 22, 42, 54, 74), k("ochre", 70, 12, 90, 5, 86, 27, 74, 34, 62, 22)),
  // Rolled up, its feelers out.
  still: sign(L(8, 74, 60, 86, 52, 94, 38), L(8, 72, 70, 86, 72, 94, 62), m("umber", 40, 12, 62, 16, 76, 34, 77, 52, 70, 74, 54, 88, 34, 88, 14, 76, 5, 54, 9, 32, 22, 18), l(66, 60, 56, 40, 60, 17), l(62, 58, 40, 36, 38, 13), l(60, 60, 30, 46, 10, 34), l(60, 62, 34, 66, 9, 66), l(62, 66, 46, 78, 34, 87)),
  // An ear.
  listens: sign(m("bone", 22, 44, 22, 20, 44, 5, 68, 10, 82, 32, 76, 54, 62, 66, 56, 84, 40, 91, 26, 84, 26, 84, 34, 70, 32, 56), L(6, 36, 42, 40, 24, 56, 22, 64, 36, 56, 48, 46, 54, 46, 66)),
  // A boot, and who it meets.
  blunders: sign(m("umber", 10, 5, 10, 5, 38, 5, 38, 5, 38, 48, 58, 56, 66, 72, 66, 72, 6, 72, 6, 72, 12, 44), l(12, 20, 36, 20), legs([72, 78, 66, 92], [82, 78, 82, 92], [90, 74, 95, 88], [80, 62, 76, 44]), m("slate", 66, 72, 76, 58, 90, 60, 94, 72, 84, 82, 72, 81), L(8, 4, 91, 50, 91)),
  rakes: sign(w("ochre", 13, 48, 10, 48, 56), w("umber", 16, 12, 60, 84, 60), ...[14, 36, 60, 82].map((x) => L(10, x, 66, x, 88))),
  // At its bowl.
  busy: sign(m("bone", 26, 44, 16, 26, 30, 10, 42, 20, 40, 44), m("ochre", 44, 44, 50, 22, 70, 16, 78, 32, 66, 46), m("umber", 5, 46, 5, 46, 91, 46, 91, 46, 84, 74, 62, 90, 34, 90, 12, 74)),
};
function BEETLE_DOWN(): string {
  return legs([28, 54, 26, 32, 10, 22], [48, 52, 46, 28, 36, 8], [66, 52, 72, 30, 88, 16]) + m("umber", 14, 62, 26, 48, 50, 44, 76, 50, 88, 66, 78, 80, 50, 84, 24, 78) + o("ochre", 13, 66, 9) + L(8, 5, 91, 91, 91);
}

const RULES: Readonly<Record<string, string>> = {
  // The sand has run down: a long fight.
  drags: sign(m("bone", 24, 16, 24, 16, 72, 16, 72, 16, 68, 34, 53, 48, 68, 62, 72, 80, 72, 80, 24, 80, 24, 80, 28, 62, 43, 48, 28, 34), fold("ochre", 32, 78, 32, 78, 36, 68, 48, 58, 60, 68, 64, 78, 64, 78), z("ochre", 4, 48, 46, 48, 62), k("umber", 14, 5, 82, 5, 82, 18, 14, 18), k("umber", 14, 78, 82, 78, 82, 91, 14, 91)),
  // A beetle that runs head first against a wall of Shell. On its back it is `lies`: one sign stood for both, and said of one that charged that it lay there.
  topples: sign(k("blue", 72, 5, 90, 5, 90, 91, 72, 91), l(74, 34, 88, 34), l(74, 62, 88, 62), at(38, 54, 1, -24, L(8, -14, 12, -22, 34) + L(8, 2, 14, 2, 38) + L(8, 16, 10, 26, 32) + m("umber", -32, 8, -26, -14, -4, -24, 18, -18, 30, -2, 28, 12, 0, 18) + l(-8, -22, -12, 16) + o("ochre", 27, 3, 9))),
  // Jaws set wide, a hair between them.
  springs: sign(L(5, 48, 4, 48, 66), both(m("slate", 44, 91, 44, 91, 14, 66, 5, 40, 14, 12, 14, 12, 24, 40, 44, 62, 44, 62)), dot("red", 48, 8, 6)),
  // Husks in a heap.
  bodies: sign(...[[48, 24], [26, 68], [70, 68]].map(([x, y]) => at(x!, y!, 1, 0, m("umber", 0, -20, 16, -12, 20, 4, 12, 18, 0, 21, -12, 18, -20, 4, -16, -12) + l(0, -18, 0, 20) + l(-16, -7, 0, -10, 16, -7)))),
  // A pot on the boil.
  heats: sign(L(8, 26, 38, 20, 28, 30, 18, 24, 6), L(8, 48, 38, 42, 28, 54, 18, 48, 6), L(8, 70, 38, 64, 28, 76, 18, 70, 6), m("red", 7, 48, 7, 48, 89, 48, 89, 48, 82, 74, 62, 90, 34, 90, 14, 74)),
  measures: LEAF,
  carries: HOOK, loosens: HOOK,
  // Four rings of a long body from above, and the legs of each.
  pairs: sign(...[17, 38, 59, 80].map((x) => L(7, x, 40, x - 7, 24, x - 1, 7) + L(7, x, 56, x - 7, 72, x - 1, 89)), ...[80, 59, 38, 17].map((x) => m("umber", x - 12, 48, x - 9, 35, x + 4, 33, x + 12, 48, x + 4, 63, x - 9, 61))),
  // A great ball with straw in it.
  ball: sign(o("umber", 48, 48, 42), z("ochre", 7, 24, 32, 40, 26, 54, 34), z("ochre", 7, 58, 58, 72, 54, 80, 44), z("ochre", 7, 26, 62, 40, 70, 56, 74)),
  // A grave.
  buries: sign(k("ochre", 41, 5, 55, 5, 55, 18, 70, 18, 70, 32, 55, 32, 55, 66, 41, 66, 41, 32, 26, 32, 26, 18, 41, 18), m("green", 5, 91, 5, 91, 18, 66, 48, 54, 78, 66, 91, 91, 91, 91)),
  // Six legs and a hold.
  stays: sign(legs([34, 34, 16, 26, 10, 8], [32, 54, 6, 54], [34, 72, 16, 80, 12, 92], [62, 34, 80, 26, 86, 8], [64, 54, 90, 54], [62, 72, 80, 80, 84, 92]), m("umber", 48, 16, 66, 28, 70, 54, 62, 78, 48, 88, 34, 78, 26, 54, 30, 28), l(48, 36, 48, 86), l(30, 34, 66, 34)),
  // One down, two up.
  smells: sign(m("ochre", 4, 91, 4, 91, 18, 62, 34, 30, 46, 18, 58, 28, 76, 60, 92, 91, 92, 91), m("ink", 34, 91, 34, 91, 36, 72, 48, 62, 60, 72, 62, 91, 62, 91), ...[[24, 74], [37, 44], [70, 66]].map(([x, y]) => dot("ink", x!, y!, 5, 6) + dot("ink", x! + 5, y! - 9, 3.6) + l(x! - 9, y! - 4, x! + 9, y! + 4) + l(x! - 8, y! + 5, x! + 9, y! - 6))),
  // A long snout through a slit.
  reaches: sign(L(8, 30, 28, 40, 12, 26, 5), L(10, 32, 42, 58, 44, 78, 54, 90, 72), m("umber", 4, 50, 8, 30, 24, 24, 38, 36, 36, 52, 24, 64, 10, 64), dot("bone", 27, 40, 6), dot("ink", 28, 40, 3), k("blue", 46, 5, 62, 5, 62, 32, 46, 32), k("blue", 46, 62, 62, 62, 62, 91, 46, 91)),
  // Somebody small in a big shell.
  dresses: sign(m("blue", 48, 5, 76, 14, 91, 42, 80, 74, 48, 92, 16, 74, 5, 42, 20, 14), face(48, 48, 27)),
  // Jaws at the bottom of it.
  pit: sign(m("ochre", 4, 14, 4, 14, 18, 16, 38, 66, 38, 66, 38, 91, 38, 91, 4, 91, 4, 91), m("ochre", 92, 14, 92, 14, 78, 16, 58, 66, 58, 66, 58, 91, 58, 91, 92, 91, 92, 91), k("umber", 36, 74, 60, 74, 60, 91, 36, 91), both(m("slate", 47, 78, 47, 78, 34, 62, 32, 40, 40, 26, 40, 26, 41, 44, 47, 56, 47, 56))),
  halves: sign(m("blue", 7, 40, 7, 40, 16, 16, 48, 5, 80, 16, 89, 40, 89, 40, 76, 34, 62, 42, 48, 34, 34, 42, 20, 34), m("blue", 7, 60, 7, 60, 20, 54, 34, 62, 48, 54, 62, 62, 76, 54, 89, 60, 89, 60, 78, 82, 48, 91, 18, 82)),
  // One shaft with two heads.
  either: sign(w("umber", 13, 48, 92, 48, 62), w("umber", 12, 48, 70, 30, 56, 22, 34), w("umber", 12, 48, 70, 66, 56, 74, 34), both(m("red", 20, 4, 20, 4, 34, 22, 30, 42, 30, 42, 14, 42, 14, 42, 8, 24))),
  // Up on the horns, and head down off them.
  throws: sign(w("umber", 17, 14, 12, 12, 48, 30, 78, 48, 82, 66, 78, 84, 48, 82, 12), w("bone", 11, 40, 28, 30, 6), w("bone", 11, 54, 28, 64, 8), w("green", 24, 47, 24, 48, 48), at(47, 58, 0.86, 180, head(0, 0, 14))),
  // A tongue with teeth.
  rasps: sign(k("bone", 8, 14, 88, 14, 88, 40, 78, 60, 68, 40, 58, 60, 48, 40, 38, 60, 28, 40, 18, 60, 8, 40), k("umber", 6, 74, 90, 74, 90, 90, 6, 90)),
  // A round door shut.
  lid: sign(o("slate", 48, 48, 42), L(7, 48, 48, 56, 44, 56, 58, 40, 62, 32, 46, 42, 28, 64, 30, 72, 52, 60, 72)),
  // A limb, and where it came off.
  limbs: sign(at(-4, 2, 0.86, 0, CLAW), L(8, 76, 72, 91, 88), L(8, 91, 72, 76, 88)),
  // Jaws to on a limb's end.
  // The same as `limbs`, for it is the same: it had pincers of its own.
  nips: sign(at(-4, 2, 0.86, 0, CLAW), L(8, 76, 72, 91, 88), L(8, 91, 72, 76, 88)),
  // The end of a wasp, and its drill through a plate.
  lays: sign(k("blue", 4, 62, 92, 62, 92, 80, 4, 80), L(9, 58, 36, 60, 60, 54, 93), m("ochre", 6, 22, 14, 8, 34, 4, 54, 12, 64, 28, 60, 46, 60, 46, 40, 42, 16, 38), l(28, 5, 22, 20, 26, 39), l(46, 8, 40, 24, 43, 42)),
  // A flat thing, and a drop over it.
  gorges: sign(drop("green", 48, 34, 0.86), m("umber", 5, 78, 24, 67, 48, 65, 72, 67, 91, 78, 72, 88, 48, 91, 24, 88)),
  // A buckle, and the strap out of it.
  undoes: sign(k("umber", 50, 36, 78, 36, 91, 48, 78, 60, 50, 60), k("ochre", 6, 18, 48, 18, 48, 78, 6, 78), k("bone", 19, 32, 35, 32, 35, 64, 19, 64), L(8, 8, 48, 40, 48), dot("ink", 68, 48, 5)),
  // A leaf, and what holds it down.
  glues: sign(k("bone", 20, 5, 76, 5, 76, 56, 20, 56), l(32, 20, 64, 20), l(32, 33, 56, 33), m("ochre", 10, 54, 10, 54, 86, 54, 86, 54, 87, 78, 76, 80, 70, 68, 60, 72, 58, 90, 44, 91, 38, 70, 28, 70, 24, 82, 12, 80)),
  // A top, spinning.
  dodges: sign(L(7, 6, 60, 10, 74, 28, 82), L(7, 90, 34, 86, 22, 72, 14), w("umber", 13, 48, 6, 48, 26), m("ochre", 14, 34, 14, 34, 48, 22, 82, 34, 82, 34, 78, 54, 60, 70, 48, 92, 48, 92, 36, 70, 18, 54), l(16, 46, 48, 52, 80, 46), fold("ochre2", 76, 50, 60, 66, 50, 84, 52, 62)),
  // The body, and the head off it.
  walks: sign(legs([34, 50, 14, 40, 14, 24], [32, 64, 8, 66], [36, 76, 18, 90], [62, 50, 82, 44, 90, 30], [64, 64, 90, 70], [60, 76, 78, 90]), m("umber", 32, 42, 32, 42, 66, 40, 66, 40, 70, 66, 48, 90, 27, 66), l(48, 46, 48, 86), o("ochre", 70, 16, 12)),
  sham: sign(at(20, -14, 0.9, 22, claw("bone", "bone2") + m("ochre", 36, 84, 36, 84, 32, 72, 12, 58, 6, 38, 16, 16, 44, 3, 44, 3, 39, 14, 36, 40, 44, 84, 44, 84))),
  // Bent over its eggs.
  broods: sign(m("umber", 6, 74, 6, 74, 8, 36, 26, 10, 48, 5, 70, 10, 88, 36, 90, 74, 90, 74, 76, 74, 76, 74, 68, 44, 48, 34, 28, 44, 20, 74, 20, 74), o("bone", 48, 52, 11, 13), o("bone", 34, 76, 11, 13), o("bone", 62, 76, 11, 13)),
  // A fist, and what comes after it.
  bangs: sign(star("ochre", 64, 48, 31), k("umber", 4, 28, 18, 28, 18, 70, 4, 70), m("red", 18, 24, 18, 24, 40, 20, 52, 30, 54, 48, 52, 66, 40, 78, 18, 74, 18, 74), l(53, 38, 38, 38), l(54, 55, 38, 55)),
  // An arm drawn back, and the card that hangs on it by a thread.
  hair: sign(w("umber", 17, 5, 82, 46, 82, 46, 82, 46, 40), m("red", 26, 22, 30, 6, 48, 4, 66, 8, 68, 26, 62, 42, 46, 44, 30, 40), l(48, 8, 48, 22), l(58, 9, 58, 23), L(5, 66, 18, 82, 56), k("bone", 68, 56, 94, 56, 94, 91, 68, 91)),
  // By size.
  queues: sign(...([[74, 46, 0.62], [48, 28, 0.8], [20, 8, 1]] as const).map(([x, y, s]) => at(x, y, s, 0, m("green", -17, 83 / s - y / s + 4, -17, 83 / s - y / s + 4, -17, 42, 0, 28, 17, 42, 17, 83 / s - y / s + 4, 17, 83 / s - y / s + 4) + head(0, 16, 14)))),
  // The ceiling.
  knocks: sign(k("umber", 5, 5, 91, 5, 91, 24, 66, 24, 56, 34, 46, 24, 5, 24), m("slate", 14, 42, 30, 36, 38, 52, 24, 62, 12, 56), m("slate", 56, 46, 78, 44, 84, 62, 66, 70, 54, 60), m("slate", 34, 74, 48, 68, 56, 82, 44, 91, 32, 88)),
  // A door to.
  door: sign(k("ochre", 12, 6, 84, 6, 84, 91, 12, 91), k("umber", 26, 20, 70, 20, 70, 91, 26, 91), dot("ink", 59, 56, 5), l(48, 24, 48, 88)),
  // A leaf between two claws.
  robs: sign(k("bone", 28, 26, 68, 26, 68, 91, 28, 91), l(38, 44, 58, 44), l(38, 58, 58, 58), l(38, 72, 50, 72), both(m("umber", 44, 5, 44, 5, 16, 14, 6, 38, 12, 66, 12, 66, 24, 64, 24, 64, 26, 40, 32, 28, 44, 24, 44, 24))),
  // The copper, and the fire under it.
  cooks: sign(...[22, 48, 74].map((x) => m("red", x, 58, x + 11, 76, x + 7, 91, x - 7, 91, x - 11, 76)), m("ochre", 14, 20, 14, 20, 82, 20, 82, 20, 80, 46, 64, 58, 32, 58, 16, 46), k("umber", 6, 8, 90, 8, 90, 24, 6, 24)),
  // Drops, and what they do to a plate.
  sours: sign(drop("green", 28, 26, 0.68), drop("green", 66, 26, 0.68), k("blue", 6, 54, 6, 54, 16, 54, 22, 68, 34, 68, 40, 54, 54, 54, 60, 68, 72, 68, 78, 54, 90, 54, 90, 90, 6, 90)),
  // Struck on the back, and what comes out of its tail.
  squirts: sign(at(6, 4, 0.94, 0, TAIL("umber")), star("red", 34, 72, 23), drop("green", 48, 28, 0.6), drop("green", 18, 24, 0.6)),
  // A drop, and what drinks it.
  drinks: sign(drop("green", 38, 56, 1.1), w("umber", 13, 90, 8, 46, 60)),
  // An eye, and then on.
  courses: sign(m("bone", 5, 28, 5, 28, 26, 10, 48, 5, 70, 10, 91, 28, 91, 28, 70, 46, 48, 51, 26, 46), dot("ink", 48, 28, 12), at(50, 74, 0.62, 0, nudge("umber"))),
  // A head in a doorway.
  doors: sign(arch("ochre", "umber2"), face(48, 60, 22)),
  // A crossbow, strung.
  loads: sign(w("umber", 15, 48, 92, 48, 30), w("ochre", 13, 6, 46, 18, 26, 48, 18, 78, 26, 90, 46), L(5, 8, 48, 48, 64, 88, 48), k("slate", 40, 18, 48, 2, 56, 18, 48, 24)),
  // A match, lit.
  lit: sign(w("umber", 13, 48, 92, 48, 56), m("red", 48, 4, 48, 4, 64, 24, 72, 44, 62, 62, 48, 66, 34, 62, 24, 44, 32, 24), m("ochre", 48, 28, 48, 28, 58, 44, 56, 56, 48, 60, 40, 56, 38, 44)),
  // Shears.
  barbers: sign(w("slate", 15, 34, 62, 72, 8), w("slate", 15, 62, 62, 24, 8), o("umber", 24, 74, 16), o("umber", 72, 74, 16), dot("bone", 24, 74, 7), dot("bone", 72, 74, 7), dot("ink", 48, 41, 4)),
  // A needle, and the thread out of it.
  sews: sign(z("red", 9, 78, 22, 91, 42, 66, 54, 76, 70, 70, 88, 42, 88), k("slate", 72, 5, 91, 24, 6, 91), dot("ink", 75, 21, 5)),
  // A spoon.
  tastes: sign(w("umber", 13, 88, 90, 46, 44), m("umber", 8, 12, 24, 4, 44, 14, 56, 34, 54, 50, 40, 54, 20, 44, 8, 28), fold("umber2", 18, 16, 32, 14, 46, 30, 46, 44, 30, 40, 18, 28)),
  // An axe.
  heads: sign(k("umber", 38, 5, 53, 5, 53, 91, 38, 91), m("red", 53, 14, 53, 14, 72, 16, 88, 6, 88, 6, 92, 34, 84, 62, 84, 62, 72, 50, 53, 48, 53, 48), k("slate", 22, 16, 38, 16, 38, 44, 22, 44)),
  // A thick shell, and what has got hold of it.
  begs: sign(m("blue", 44, 4, 68, 12, 82, 42, 70, 74, 44, 86, 18, 74, 6, 42, 20, 12), l(44, 5, 44, 84), L(8, 58, 52, 42, 46), L(8, 58, 68, 40, 70), L(8, 80, 50, 92, 38), L(8, 82, 70, 93, 80), o("umber", 69, 62, 17, 23), l(56, 56, 82, 56), l(55, 68, 83, 68)),
  // A plate before a bag.
  minds: sign(bag(58, 0.98), m("blue", 26, 5, 26, 5, 6, 26, 4, 50, 10, 76, 28, 91, 28, 91, 28, 74, 20, 50, 28, 26)),
  // A bag that puts down roots.
  roots: sign(L(8, 48, 40, 48, 91), L(8, 40, 44, 34, 66, 14, 90), L(8, 56, 44, 62, 66, 82, 90), L(7, 42, 66, 34, 90), L(7, 54, 66, 62, 90), m("ochre", 48, 5, 72, 14, 78, 32, 66, 48, 48, 52, 30, 48, 18, 32, 24, 14)),
  // Two of them, stinging arms up.
  pair: sign(...[25, 71].map((x) => [-17, -6, 6, 17].map((d) => w("bone", 9, x + d * 0.6, 50, x + d, 30, x + d * 1.15, 12)).join("") + m("green", x - 15, 46, x - 15, 46, x + 15, 46, x + 15, 46, x + 14, 70, x + 19, 91, x + 19, 91, x - 19, 91, x - 19, 91, x - 14, 70))),
  // A great foot, down.
  scratches: sign(m("blue", 40, 5, 40, 5, 80, 5, 80, 5, 80, 66, 80, 66, 7, 66, 7, 66, 12, 50, 40, 42), l(42, 24, 78, 24), k("umber", 5, 76, 91, 76, 91, 91, 5, 91)),
  // A mouth, and the tongue out of it.
  orders: sign(m("umber", 6, 32, 6, 32, 26, 12, 48, 18, 70, 12, 90, 32, 90, 32, 76, 52, 48, 58, 20, 52), m("ochre", 32, 34, 32, 34, 64, 34, 64, 34, 66, 74, 48, 91, 30, 74), l(48, 44, 48, 72)),
  // Somebody larger, up out of it.
  climbsOut: sign(m("green", 20, 66, 20, 66, 26, 44, 48, 38, 70, 44, 76, 66, 76, 66), head(46, 22, 15), m("blue", 5, 48, 5, 48, 20, 66, 76, 66, 91, 48, 91, 48, 88, 91, 88, 91, 8, 91, 8, 91)),
  // Three in one coat of plate.
  suit: sign(m("slate", 9, 8, 9, 8, 32, 8, 32, 8, 48, 22, 64, 8, 64, 8, 87, 8, 87, 8, 84, 48, 70, 76, 48, 91, 26, 76, 12, 48), o("bone", 31, 38, 8), o("bone", 65, 38, 8), o("bone", 48, 62, 8)),
  // Three handles.
  levers: sign(...[18, 43, 68].map((x) => L(8, x, 80, x + 12, 20) + o("ochre", x + 12, 17, 10)), k("umber", 6, 74, 90, 74, 90, 91, 6, 91)),
  // A small man under a great shell.
  wears: sign(m("green", 24, 91, 24, 91, 28, 78, 48, 72, 68, 78, 72, 91, 72, 91), head(46, 60, 14), m("blue", 6, 48, 6, 48, 10, 22, 28, 8, 48, 5, 68, 8, 86, 22, 90, 48, 90, 48, 48, 42), l(10, 30, 48, 24, 86, 30)),
  // A hare.
  runs: sign(m("ochre", 6, 58, 6, 50, 14, 48, 24, 40, 46, 40, 62, 44, 72, 34, 70, 20, 60, 4, 60, 4, 74, 12, 80, 26, 92, 36, 91, 46, 78, 52, 72, 58, 86, 68, 94, 80, 94, 80, 82, 78, 66, 68, 46, 66, 30, 72, 20, 88, 20, 88, 6, 88, 6, 88, 16, 74, 18, 62), dot("ink", 80, 38, 3.6), l(24, 60, 32, 52, 42, 54)),
  copies: sign(...[26, 70].map((x) => m("blue", x - 20, 91, x - 20, 91, x - 16, 58, x, 46, x + 16, 58, x + 20, 91, x + 20, 91) + head(x, 25, 17))),
  // A card, and the card that answers it.
  follows: sign(k("bone", 6, 22, 40, 10, 58, 66, 24, 78), l(18, 32, 38, 25), l(23, 46, 43, 39), k("red", 42, 34, 78, 26, 90, 82, 54, 90), l(54, 46, 74, 42), l(57, 60, 77, 56)),
  // A hand held out, and the shell that goes into it.
  offers: sign(at(24, 0, 0.5, 0, WHOLE), m("bone", 8, 60, 8, 60, 30, 58, 44, 66, 62, 64, 70, 62, 84, 50, 92, 56, 86, 70, 64, 88, 32, 90, 8, 86, 8, 86) + l(40, 76, 56, 76, 68, 66), k("umber", 2, 56, 18, 56, 18, 90, 2, 90)),
  // The boathook, in at the one place where her shell is open.
  knows: sign(WHOLE, m("ink", 40, 34, 40, 34, 56, 24, 64, 38, 52, 54, 52, 54), w("umber", 10, 3, 93, 30, 62, 50, 40), star("red", 52, 38, 17), w("bone", 8, 38, 54, 53, 37)),
  // The sand has still to run down.
  inTurns: sign(m("bone", 24, 16, 24, 16, 72, 16, 72, 16, 68, 34, 53, 48, 68, 62, 72, 80, 72, 80, 24, 80, 24, 80, 28, 62, 43, 48, 28, 34), fold("ochre", 28, 24, 28, 24, 68, 24, 68, 24, 64, 34, 48, 47, 32, 34), z("ochre", 4, 48, 46, 48, 66), k("umber", 14, 5, 82, 5, 82, 18, 14, 18), k("umber", 14, 78, 82, 78, 82, 91, 14, 91)),
  // A break, and the stitches over it.
  mended: sign(m("blue", 10, 8, 10, 8, 86, 8, 86, 8, 86, 88, 86, 88, 10, 88, 10, 88), l(50, 10, 40, 34, 54, 56, 44, 86), L(7, 30, 26, 64, 26), L(7, 30, 48, 64, 48), L(7, 30, 70, 64, 70)),
};

const STATES: Readonly<Record<string, string>> = {
  // A blade on the stone.
  edge: sign(k("slate", 6, 56, 56, 10, 90, 6, 86, 26, 66, 48, 26, 64), k("umber", 6, 74, 90, 74, 90, 90, 6, 90)),
  // Nothing under it to hit.
  flat: sign(k("umber", 10, 10, 86, 10, 86, 24, 10, 24), m("bone", 5, 48, 24, 38, 48, 36, 72, 38, 91, 48, 72, 58, 48, 60, 24, 58), k("umber", 10, 72, 86, 72, 86, 86, 10, 86)),
  full: sign(legs([26, 34, 8, 22], [20, 56, 4, 56], [26, 76, 8, 90], [70, 34, 88, 22], [76, 56, 92, 56], [70, 76, 88, 90]), o("green", 48, 56, 31, 33), k("umber", 38, 6, 58, 6, 58, 24, 38, 24), l(36, 44, 34, 56, 38, 68)),
  // An arrow, in.
  lands: sign(L(9, 48, 24, 48, 80), m("red", 44, 4, 44, 4, 26, 10, 26, 34, 26, 34, 44, 44, 44, 44), m("red", 52, 4, 52, 4, 70, 10, 70, 34, 70, 34, 52, 44, 52, 44), m("umber", 5, 92, 5, 92, 12, 74, 32, 66, 48, 72, 64, 66, 84, 74, 91, 92, 91, 92)),
  shamClaw: sign(at(20, -14, 0.9, 22, claw("bone", "bone2"))),
  realClaw: sign(at(20, -14, 0.9, 22, claw("red", "red2"))),
  // Four, and the stroke through them.
  counted: sign(...[18, 38, 58, 78].map((x) => L(10, x, 14, x, 82)), z("red", 10, 6, 70, 90, 26)),
  dry: sign(drop("bone", 48, 52, 1.36), z("red", 11, 12, 86, 84, 10)),
  thirsty: sign(drop("bone", 48, 50, 1.4)),
  // Its tail up, and nothing out of it yet; and what has come out at the root of it.
  unhit: sign(TAIL("bone")),
  sprayed: sign(TAIL("umber"), drop("green", 44, 42, 0.62), drop("green", 17, 26, 0.52), drop("green", 17, 66, 0.62)),
  // The tail up, and a shell under it with vinegar on it.
  tailUp: sign(at(-26, 2, 0.95, 0, TAIL("umber")) + at(44, 34, 0.58, 0, WHOLE) + drop("green", 72, 60, 0.5)),
  sees: sign(L(7, 12, 22, 40, 8, 78, 14), m("bone", 4, 52, 4, 52, 24, 34, 48, 28, 72, 34, 92, 50, 92, 50, 72, 70, 48, 77, 24, 70), o("ochre", 48, 51, 17), dot("ink", 48, 51, 9)),
  shutDoor: sign(m("umber", 12, 91, 12, 91, 12, 44, 24, 16, 48, 6, 72, 16, 84, 44, 84, 91, 84, 91), l(48, 8, 48, 90), k("slate", 12, 40, 38, 38, 38, 46, 12, 48), k("slate", 12, 70, 38, 68, 38, 76, 12, 78), dot("ink", 64, 54, 7), L(8, 64, 54, 64, 70)),
  // A door that stands open.
  openDoor: sign(arch("ochre", "bone"), k("umber", 24, 34, 46, 46, 46, 93, 24, 91), dot("ink", 39, 68, 4)),
  // A leaf bitten; a leaf crossed off.
  hungry: sign(m("bone", 16, 6, 16, 6, 44, 6, 44, 6, 44, 20, 56, 24, 56, 24, 56, 38, 70, 38, 70, 38, 72, 48, 82, 48, 82, 48, 82, 91, 82, 91, 16, 91, 16, 91), l(28, 58, 68, 58), l(28, 74, 60, 74)),
  fed: sign(k("bone", 14, 6, 82, 6, 82, 91, 14, 91), l(28, 24, 68, 24), l(28, 40, 68, 40), l(28, 56, 68, 56), l(28, 72, 56, 72), L(10, 6, 20, 90, 78), L(10, 88, 14, 8, 84)),
  // The bowl, and a bone picked clean.
  sated: sign(m("umber", 5, 46, 5, 46, 91, 46, 91, 46, 84, 74, 62, 90, 34, 90, 12, 74), w("bone", 12, 20, 32, 76, 16), o("bone", 15, 25, 8), o("bone", 21, 39, 8), o("bone", 75, 9, 8), o("bone", 81, 23, 8)),
  // A shell, and the thread down its back.
  sewn: sign(WHOLE, z("red", 10, 32, 18, 32, 18, 64, 30, 64, 30, 32, 44, 32, 44, 64, 57, 64, 57, 32, 71, 32, 71, 62, 82)),
  // It sits on her arm and has its legs round it.
  fast: sign(k("blue", 5, 52, 91, 52, 91, 80, 5, 80), ...[22, 48, 74].map((x) => L(8, 48 + (x - 48) * 0.7, 42, x, 56, x, 86)), m("umber", 14, 42, 26, 22, 48, 14, 70, 22, 82, 42, 66, 54, 48, 57, 30, 54), l(48, 18, 48, 54)),
  // It is in her.
  inYou: sign(m("bone", 12, 91, 12, 91, 14, 48, 34, 36, 62, 36, 82, 48, 84, 91, 84, 91), head(48, 18, 14), legs([40, 62, 28, 56], [40, 74, 26, 78], [56, 62, 68, 56], [56, 74, 70, 78]), o("red", 48, 68, 10, 14)),
  bare: sign(...[4, 50].map((x) => m("bone", x + 1, 40, x + 6, 28, x + 12, 34, x + 17, 24, x + 22, 32, x + 28, 24, x + 32, 34, x + 38, 30, x + 41, 42, x + 40, 66, x + 32, 82, x + 32, 82, x + 10, 82, x + 10, 82, x + 2, 66) + l(x + 12, 36, x + 12, 50) + l(x + 22, 34, x + 22, 50) + l(x + 32, 36, x + 32, 48) + l(x + 8, 60, x + 22, 58, x + 30, 64))),
  // The sole that comes down there.
  leg: sign(m("red", 40, 34, 62, 34, 70, 50, 62, 64, 62, 80, 50, 93, 36, 82, 38, 66, 28, 50), o("red", 24, 30, 7), o("red", 36, 17, 7), o("red", 51, 11, 8), o("red", 68, 12, 9), o("red", 84, 24, 10)),
  // What it says, on a scroll; and the scroll still rolled.
  order: sign(scroll("bone"), l(24, 42, 42, 44, 70, 32), l(24, 56, 42, 57, 68, 46)),
  orderStill: sign(at(48, 48, 1, -24, k("bone", -40, -15, 40, -15, 40, 15, -40, 15) + o("umber", 40, 0, 8, 16) + o("bone", -40, 0, 8, 16) + k("ochre", -10, -17, 4, -17, 4, 17, -10, 17))),
  knees: sign(w("umber", 16, 40, 62, 68, 64, 72, 90), w("umber", 16, 40, 62, 36, 84, 10, 87), w("green", 26, 40, 34, 40, 64), w("bone", 11, 46, 42, 68, 38, 78, 26), head(40, 16, 13)),
  toCast: sign(at(19, 2, 0.8, 0, both(husk())), at(27, 72, 0.7, 0, nudge("umber"))),
  toNext: sign(at(-8, -3, 1.06, 0, egg(68)), at(27, 72, 0.7, 0, nudge("umber"))),
  // So many shells one behind the other.
  shellsLeft: sign(at(-16, 12, 0.8, 0, egg(40)), at(46, 12, 0.8, 0, egg(40)), egg(48, "bone")),
  // A shell, and the line no blow gets under.
  strikesFirst: sign(egg(48, "bone"), m("umber", 28, 62, 28, 62, 48, 60, 68, 62, 68, 62, 62, 76, 48, 87, 34, 76), L(9, 8, 62, 88, 62)),
  // Parted down the middle.
  half: sign(m("blue", 12, 14, 12, 14, 48, 8, 48, 8, 48, 8, 48, 92, 48, 92, 20, 74, 12, 48), m("bone", 48, 8, 48, 8, 84, 14, 84, 14, 84, 48, 76, 74, 48, 92, 48, 92)),
  shutIn: sign(o("bone", 48, 48, 30, 40), L(9, 34, 14, 34, 82), L(9, 48, 8, 48, 88), L(9, 62, 14, 62, 82), z("blue", 9, 20, 34, 76, 34), z("blue", 9, 20, 62, 76, 62)),
  // A serpent with its own tail in its mouth.
  turned: sign(L(25, 60, 17, 34, 14, 14, 34, 12, 62, 32, 84, 60, 84, 82, 64, 82, 44), z("green", 12, 60, 17, 34, 14, 14, 34, 12, 62, 32, 84, 60, 84, 82, 64, 82, 44), m("green", 58, 4, 58, 4, 76, 8, 94, 24, 95, 42, 95, 42, 82, 38, 76, 48, 76, 48, 66, 38, 58, 28), dot("bone", 77, 23, 5), dot("ink", 78, 23, 2.6)),
  // She has it before her.
  inFront: sign(at(30, 0, 0.92, 0, m("blue", -22, 98, -22, 98, -18, 58, 0, 44, 18, 58, 24, 98, 24, 98) + head(0, 24, 17)), legs([58, 52, 46, 42], [58, 66, 44, 68], [60, 80, 50, 91], [82, 52, 92, 42], [84, 66, 94, 66], [82, 80, 92, 91]), m("umber", 70, 36, 84, 46, 88, 66, 80, 84, 70, 91, 60, 84, 53, 66, 56, 46), l(70, 46, 70, 88), l(58, 50, 82, 50)),
  // A spear through the plate; and one that goes over what she shed.
  past: sign(k("blue", 38, 5, 56, 5, 56, 34, 38, 34), k("blue", 38, 62, 56, 62, 56, 91, 38, 91), w("umber", 12, 4, 48, 66, 48), m("red", 62, 30, 62, 30, 94, 48, 94, 48, 62, 66, 62, 66, 68, 48)),
  over: sign(at(24, 42, 0.52, 0, both(husk())), w("umber", 12, 4, 22, 64, 22), m("red", 58, 5, 58, 5, 93, 24, 93, 24, 58, 40, 58, 40, 65, 22)),
  // The bag, gone off.
  // Health that goes straight, and no blow: nothing of an attack's red claws is in it.
  bursts: sign(at(44, 50, 0.92, -9, m("green", 0, -24, 0, -24, -10, -38, -28, -40, -41, -28, -41, -8, -24, 14, 0, 38, 0, 38, 8, 22, 8, 22, -8, 8, -8, 8, 7, -8, 7, -8)), at(56, 48, 0.92, 9, m("green", 2, -24, 2, -24, 12, -38, 30, -40, 41, -28, 41, -8, 26, 14, 6, 32, 6, 32, 14, 18, 14, 18, 0, 6, 0, 6, 12, -8, 12, -8) + fold("green2", 36, -22, 36, -8, 22, 12, 12, 22, 24, 6)), drop("green", 48, 84, 0.34)),
};
const WAITS: Readonly<Record<string, string>> = {
  // Two stones put by, for the shell they make.
  wEyes: sign(m("blue", 6, 36, 6, 36, 14, 18, 32, 10, 50, 18, 58, 36, 58, 36, 52, 66, 32, 82, 12, 66), l(8, 38, 32, 32, 56, 38), l(12, 58, 32, 52, 53, 58), o("bone", 76, 30, 17), o("bone", 76, 70, 17), fold("slate", 86, 28, 86, 40, 72, 43, 80, 36), fold("slate", 86, 68, 86, 80, 72, 83, 80, 76)),
  // The shell she climbs out of, and the energy that comes of it; the blow that slides past, and the fist it makes.
  wWind: sign(m("blue", 6, 36, 6, 36, 14, 18, 32, 10, 50, 18, 58, 36, 58, 36, 52, 66, 32, 82, 12, 66), l(8, 38, 32, 32, 56, 38), l(12, 58, 32, 52, 53, 58), at(66, 60, 0.62, 0, `<g transform="translate(-48 -48)">${ENERGY}</g>`)),
  wMissed: sign(at(36, 30, 0.66, 0, `<g transform="translate(-48 -48)">${SLIPS}</g>`), at(58, 68, 0.62, 0, `<g transform="translate(-48 -48)">${FIST}</g>`)),
  // The hand that says it, twice.
  wAgain: sign(at(42, 26, 0.74, 0, nudge("red")), at(56, 70, 0.74, 0, nudge("red"))),
  wTwice: sign(...[8, 52].map((x) => m("red", x, 90, x, 90, x + 6, 40, x + 8, 5, x + 8, 5, x + 32, 26, x + 28, 60, x + 20, 90, x + 20, 90))),
  // A knife where the limb was.
  wBetter: sign(k("slate", 50, 40, 82, 6, 91, 26, 62, 54), w("umber", 20, 14, 82, 40, 56), w("ochre", 11, 34, 34, 64, 64)),
  wRope: sign(m("blue", 34, 5, 56, 14, 64, 44, 56, 78, 34, 91, 12, 78, 5, 44, 12, 14), w("ochre", 13, 8, 38, 34, 44, 62, 36, 90, 20), w("ochre", 13, 8, 56, 34, 62, 62, 56, 90, 74)),
  // A knot with no end.
  wBed: sign(k("umber", 6, 18, 17, 18, 17, 86, 6, 86), k("umber", 80, 58, 91, 58, 91, 86, 80, 86), k("blue", 12, 52, 90, 52, 90, 72, 12, 72), m("bone", 20, 36, 34, 32, 50, 36, 52, 46, 48, 53, 20, 53, 18, 44), l(56, 52, 56, 72)),
  wBoundless: sign(knot),
  wNext: sign(at(50, 50, 0.92, 0, hand("blue"))),
  // The bell goes for it.
  wDue: sign(bell("red")),
  // The same, a turn before it goes.
  wOwed: sign(bell("slate")),
  // A shield put by.
  wChin: sign(m("blue", 14, 18, 14, 18, 48, 6, 48, 6, 82, 18, 82, 18, 82, 48, 70, 74, 48, 91, 26, 74, 14, 48), z("red", 11, 8, 88, 88, 8)),
  // A cord drawn in about it.
  wTight: sign(m("blue", 14, 8, 14, 8, 48, 14, 82, 8, 82, 8, 84, 30, 66, 48, 84, 66, 82, 90, 82, 90, 48, 84, 14, 90, 14, 90, 12, 66, 30, 48, 12, 30), w("red", 17, 22, 48, 74, 48), l(26, 20, 34, 34), l(70, 20, 62, 34), l(26, 76, 34, 62), l(70, 76, 62, 62)),
  // A leaf kept in the fist.
  wHeld: sign(k("bone", 24, 5, 74, 5, 74, 62, 24, 62), l(36, 18, 62, 18), l(36, 30, 56, 30), m("bone", 14, 52, 28, 42, 50, 46, 72, 42, 84, 54, 82, 72, 66, 84, 66, 91, 66, 91, 32, 91, 32, 91, 30, 84, 16, 72), l(34, 48, 34, 64), l(50, 48, 50, 66), l(66, 48, 66, 64)),
};
export const BEASTS: Readonly<Record<string, string>> = { ...MOVES, ...RULES, ...STATES, ...WAITS };

