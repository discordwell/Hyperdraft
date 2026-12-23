// What stands for a thing the painter has not made yet, in his manner: a jar, a relic's first letter, and on a card what the card does.

import { PAINTS, fold, k, l, m, sign, z } from "./brush.ts";
import type { Paint } from "./brush.ts";
import { CAPITALS } from "./letters.ts";
import { paintOf } from "./signs.ts";

const page = (size: { readonly w: number; readonly h: number }, box: string, edge: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(size.w)}" height="${Math.round(size.h)}" viewBox="${box}" preserveAspectRatio="xMidYMid meet" style="--e:${edge}">${body}</svg>`;
type Size = { readonly w: number; readonly h: number };

/** The darker tone a colour has in a fold. */
const DARK: Readonly<Partial<Record<Paint, Paint>>> = { blue: "blue2", green: "green2", ochre: "ochre2", umber: "umber2", slate: "slate2", bone: "bone2", red: "red2" };
/** A jar until it is painted: full to the neck of what is `of` that colour, its cover tied down, and `mark` on the label on its belly. */
export const jarOf = (mark: string, of: Paint) => (size: Size): string => page(size, "0 0 24 24", 5, sign(
  m(of, 28, 25, 28, 25, 68, 25, 68, 25, 65, 33, 82, 43, 83, 76, 76, 93, 76, 93, 20, 93, 20, 93, 13, 76, 14, 43, 31, 33),
  fold(DARK[of] ?? of, 79, 44, 80, 76, 74, 90, 74, 90, 62, 90, 62, 90, 72, 74, 71, 46), z("bone", 4, 21, 50, 19, 62, 21, 74),
  k("bone", 27, 44, 69, 43, 70, 83, 27, 84),
  m(of === "ochre" || of === "bone" ? "umber" : "ochre", 23, 24, 23, 24, 29, 8, 48, 3, 67, 8, 73, 24, 73, 24), l(25, 19, 48, 23, 71, 19), l(40, 6, 38, 20), l(57, 6, 60, 20),
) + `<g transform="translate(7.3 11.3) scale(.4)" style="--e:8">${paintOf(mark)}</g>`);

/** A name's first letter, blue on the bare leaf. */
export const letterOf = (name: string) => (size: Size): string => page(size, "0 0 96 96", 5, `<path d="${CAPITALS[name.charAt(0).toUpperCase()] ?? ""}" fill="${PAINTS.blue}"/>`);

/** What a card does, alone in its miniature. */
export const emblemOf = (mark: string) => (size: Size): string => page(size, "0 0 48 24", 5, `<g transform="translate(14.4 2.4) scale(.8)">${paintOf(mark)}</g>`);
