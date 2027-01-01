// The multiplier in words: what it is made of, and what a card brings to it. A piece is as large as the number on the page
// grows by it. The rules say what the multiplier is made of before each card of the line and after it (landing.ts `timesWas`),
// and with a card of her hand played (tried.ts); a piece is what lies between two of those as the page writes them, so that
// what the pieces say adds up to what the multiplier says. Nothing here has a number of its own.

import { andList } from "../../../../packages/core/src/index.ts";
import type { TimesPart } from "../types.ts";
import { KIND_WORD, numberWord } from "./say.ts";

/** Its first `digits` figures, cut and not rounded up: 999,999 is never written as a million. */
export const cut = (x: number, digits: number): string => {
  const places = Math.max(0, digits - String(Math.floor(x)).length);
  return String(Math.floor(x * 10 ** places + 1e-6) / 10 ** places);
};
export const power = (x: number): string => x.toExponential(1).replace("e+", "e");

/**
 * A number of the line as the screen writes it, six signs at most however big it grows: two places at most and none it
 * does not need, whole from a thousand on, and from a hundred thousand its first three figures ("123K", "19.4M", "1.63T").
 */
export function figure(x: number): string {
  const at = Math.abs(x);
  if (at < 1000) return String(Number(x.toFixed(2)));
  if (at < 100_000) return String(Math.round(x));
  if (at >= 1e15) return power(x);
  const thousands = Math.floor(Math.log10(at) / 3);
  return `${x < 0 ? "-" : ""}${cut(at / 1000 ** thousands, 3)}${"KMBT"[thousands - 1]}`;
}

/** What cards of hers add by their own words, and nothing on the bar does: it is told by the card, and not by what it counts. */
type OfCards = "cards" | "styles" | "hand";
export const ofCards = (what: TimesPart["what"]): what is OfCards => what === "cards" || what === "styles" || what === "hand";
const PART_WORD: Readonly<Record<Exclude<TimesPart["what"], OfCards | "most">, { readonly one: string; readonly many: string }>> = { tricks: { one: "trick", many: "tricks" }, spin: KIND_WORD.spin, kinds: { one: "kind", many: "kinds" }, grip: { one: "Grip", many: "Grip" }, flips: KIND_WORD.flip, rides: { one: "ride", many: "rides" }, crowd: { one: "for the crowd", many: "for the crowd" }, closing: { one: "closing in", many: "closing in" }, plain: { one: "plain card", many: "plain cards" }, hour: { one: "o'clock", many: "o'clock" } };

/** The multiplier's parts in words, what a card or a part of hers gives by its name: "1, four tricks +1, two spins +0.5, three kinds +1, Steeze +14". */
export const partsSaid = (parts: readonly TimesPart[]): string =>
  [
    "1",
    ...parts.flatMap((p) => {
      if (p.what === "most") return [`and no more than ${p.n}${p.from?.[0] === undefined ? "" : ` with ${p.from[0].name}`}`];
      const from = p.from ?? [], anybody = p.adds - from.reduce((n, g) => n + g.adds, 0);
      const of = ofCards(p.what) ? "cards" : `${numberWord(p.n)} ${p.n === 1 ? PART_WORD[p.what].one : PART_WORD[p.what].many}`;
      return [...(Math.abs(anybody) > 1e-9 ? [`${of} +${figure(anybody)}`] : []), ...from.map((g) => `${g.name} +${figure(g.adds)}`)];
    }),
  ].join(", ");

/** `adds`: by how much the number she reads goes up, or down. `why`: of what that is, in words: "0.25 for the trick and 0.5 for your second kind". */
export type Piece = { readonly adds: number; readonly why: string };

const timesOf = (parts: readonly TimesPart[]): number => parts.reduce((sum, p) => sum + p.adds, 1);
/** A multiplier as large as the page writes it (`figure`). */
export const written = (n: number): number => (Math.abs(n) < 1000 ? Number(n.toFixed(2)) : Math.abs(n) < 100_000 ? Math.round(n) : n);
/** How much the number she reads goes up from one multiplier to the next. */
export const growsBy = (was: number, then: number): number => Number((written(then) - written(was)).toFixed(2));
const NTH = ["", "first", "second", "third", "fourth"] as const;
/** Four spins and the multiplier leaps (`LineTuning.seven20`), whatever else lies there. */
const LEAPS = 4;
const minus = (n: number): string => figure(n).replace("-", "\u2212");

/** What the rules add of a part for anybody, by what of it is new: several spins at once are said together, and the fourth by its number, for it is what leaps. */
function newOf(what: TimesPart["what"], was: number, n: number): string {
  const more = n - was;
  if (more < 0) return "for what comes off your line";
  if (what === "tricks") return more === 1 ? "for the trick" : `for ${numberWord(more)} tricks`;
  if (what === "spin") return was < LEAPS && n >= LEAPS ? "for your fourth spin" : more === 1 ? "for the spin" : `for ${numberWord(more)} spins`;
  // One kind alone adds nothing for that, and is no part of the sum.
  if (what === "kinds") return n - Math.max(1, was) === 1 ? `for your ${NTH[n]} kind` : `for ${numberWord(n)} kinds`;
  return what === "crowd" ? "for the crowd" : what === "hour" ? "for the hour" : "for the place";
}

/** The piece between two makings of the multiplier. */
export function pieceOf(was: readonly TimesPart[], then: readonly TimesPart[]): Piece {
  const why = [...new Set([...was, ...then].map((p) => p.what))].flatMap((what): string[] => {
    const [a, b] = [was, then].map((all) => all.find((p) => p.what === what)), by = (b?.adds ?? 0) - (a?.adds ?? 0);
    if (what === "most") return Math.abs(by) < 1e-9 ? [] : [`${minus(by)}, since it goes no higher than ${(b ?? a)!.n}`];
    const given = (p: TimesPart | undefined, name: string): number => (p?.from ?? []).reduce((n, g) => n + (g.name === name ? g.adds : 0), 0);
    const names = [...new Set([...(a?.from ?? []), ...(b?.from ?? [])].map((g) => g.name))].map((name) => ({ name, by: given(b, name) - given(a, name) }));
    const anybody = by - names.reduce((n, x) => n + x.by, 0);
    return [...(Math.abs(anybody) < 1e-9 ? [] : [`${minus(anybody)} ${newOf(what, a?.n ?? 0, b?.n ?? 0)}`]), ...names.flatMap((x) => (Math.abs(x.by) < 1e-9 ? [] : [`${minus(x.by)} for ${x.name}`]))];
  });
  return { adds: growsBy(timesOf(was), timesOf(then)), why: andList(why) };
}
