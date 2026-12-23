// What stands for a thing the painter has not made yet, in his manner: a jar, a tag on its cord, and on a card what the card does.

import { L, at, k, l, m, o, sign, w } from "./brush.ts";
import type { Paint } from "./brush.ts";
import { paintOf } from "./signs.ts";

const page = (size: { readonly w: number; readonly h: number }, box: string, edge: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(size.w)}" height="${Math.round(size.h)}" viewBox="${box}" preserveAspectRatio="xMidYMid meet" style="--e:${edge}">${body}</svg>`;
type Size = { readonly w: number; readonly h: number };
const POTS: readonly Paint[] = ["blue", "green", "ochre", "umber"];

/** A drug jar with its cover tied down: `mark` is painted on its belly, `n` chooses its glaze. */
export const jarOf = (mark: string, n: number) => (size: Size): string => page(size, "0 0 24 24", 5.5, sign(
  m("bone", 28, 26, 28, 26, 68, 26, 68, 26, 64, 34, 80, 44, 80, 76, 74, 92, 74, 92, 22, 92, 22, 92, 16, 76, 16, 44, 32, 34),
  k(POTS[n % POTS.length]!, 17, 78, 79, 78, 75, 91, 21, 91),
  m("ochre", 24, 24, 24, 24, 30, 8, 48, 4, 66, 8, 72, 24, 72, 24), l(26, 20, 48, 23, 70, 20),
) + `<g transform="translate(7.6 9.9) scale(.37)" style="--e:9">${paintOf(mark)}</g>`);

/** A tag on its cord, and `mark`, what the thing is about, painted on it. */
export const tagOf = (mark: string, turn: number) => (size: Size): string => page(size, "0 0 24 24", 5, `<g transform="rotate(${turn} 12 12)">${sign(
  w("umber", 8, 48, 26, 32, 8, 50, 3, 64, 10, 48, 26), k("bone", 28, 18, 68, 18, 84, 34, 84, 94, 12, 94, 12, 34), o("ink", 48, 29, 3), L(4, 22, 38, 22, 84, 74, 84, 74, 38),
)}<g transform="translate(6.2 9.4) scale(.48)" style="--e:8">${paintOf(mark)}</g></g>`);

/** What a card does, alone in its miniature. */
export const emblemOf = (mark: string) => (size: Size): string => page(size, "0 0 48 24", 5, `<g transform="translate(14.4 2.4) scale(.8)">${paintOf(mark)}</g>`);
