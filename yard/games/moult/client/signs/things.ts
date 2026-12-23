// What stands for a thing the painter has not made yet, in his manner: a jar, a tag on its cord, and on a card what the card does.

import { L, k, o, sign, w } from "./brush.ts";
import type { Paint } from "./brush.ts";
import { pot } from "./own.ts";
import { paintOf } from "./signs.ts";

const page = (size: { readonly w: number; readonly h: number }, box: string, edge: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(size.w)}" height="${Math.round(size.h)}" viewBox="${box}" preserveAspectRatio="xMidYMid meet" style="--e:${edge}">${body}</svg>`;
type Size = { readonly w: number; readonly h: number };
const POTS: readonly Paint[] = ["blue", "green", "ochre", "umber"];

/** A jar until it is painted: `mark` is on its belly, `n` chooses its glaze. */
export const jarOf = (mark: string, n: number) => (size: Size): string => page(size, "0 0 24 24", 5.5, sign(pot(POTS[n % POTS.length]!)) + `<g transform="translate(7.6 9.9) scale(.37)" style="--e:9">${paintOf(mark)}</g>`);

/** A tag on its cord, and `mark`, what the thing is about, painted on it. */
export const tagOf = (mark: string, turn: number) => (size: Size): string => page(size, "-1.4 -1.4 26.8 26.8", 5, `<g transform="rotate(${turn} 12 12)">${sign(
  w("umber", 8, 48, 26, 32, 8, 50, 3, 64, 10, 48, 26), k("bone", 28, 18, 68, 18, 84, 34, 84, 94, 12, 94, 12, 34), o("ink", 48, 29, 3), L(4, 22, 38, 22, 84, 74, 84, 74, 38),
)}<g transform="translate(6.2 9.4) scale(.48)" style="--e:8">${paintOf(mark)}</g></g>`);

/** What a card does, alone in its miniature. */
export const emblemOf = (mark: string) => (size: Size): string => page(size, "0 0 48 24", 5, `<g transform="translate(14.4 2.4) scale(.8)">${paintOf(mark)}</g>`);
