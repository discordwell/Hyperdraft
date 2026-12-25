// What a card brings to the multiplier: a piece of it, as large as the number on the page grows by it. The rules say what
// the multiplier is made of before each card of the line and after it (line/landing.ts `timesWas`), and with a card of her
// hand played (would.ts); a piece is what lies between two of those as the page writes them, so that what the pieces say
// adds up to what the multiplier says. Nothing here has a number of its own.

import { andList } from "../../../packages/core/src/index.ts";
import { timesOf } from "../mechanics/line/bar.ts";
import { numberWord } from "../mechanics/line/words.ts";
import type { LineView, TimesPart } from "../mechanics/types.ts";
import type { Kind } from "./shape.tsx";
import { figure } from "./sum.tsx";

/** `adds`: by how much the number she reads goes up, or down. `why`: of what that is, in words: "0.25 for the trick and 0.5 for your second kind". */
export type Piece = { readonly adds: number; readonly why: string };

/** A multiplier as large as the page writes it (sum.tsx `figure`). */
const written = (n: number): number => (Math.abs(n) < 1000 ? Number(n.toFixed(2)) : Math.abs(n) < 100_000 ? Math.round(n) : n);
/** How much the number she reads goes up from one multiplier to the next. */
export const growsBy = (was: number, then: number): number => Number((written(then) - written(was)).toFixed(2));
const NTH = ["", "first", "second", "third", "fourth"] as const;
/** Four spins and the multiplier leaps (`LineTuning.seven20`), whatever else lies there. */
const LEAPS = 4;
const minus = (n: number): string => figure(n).replace("-", "\u2212");

/** What the rules add of a part for anybody, by what of it is new: several spins at once are said together, and the fourth by its number, for it is what leaps. */
function newOf(what: TimesPart["what"], was: number, n: number): string {
  const more = n - was;
  if (more < 0) return "for what comes off the bar";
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

/** What the multiplier stood at before the first card of the line, and what each brought, in the line's order. */
export function broughtBy(times: Pick<LineView["times"], "parts" | "was">): { readonly from: number; readonly by: readonly Piece[] } {
  const { parts, was } = times;
  return { from: written(timesOf(was[0] ?? parts)), by: was.map((x, i) => pieceOf(x, was[i + 1] ?? parts)) };
}

/** What a card of her hand brings if she plays it: its piece, null where it brings none or nobody can know, and the kinds it brings to their four. `anew`: it is another than the one it would bring now, for the card she looks at comes first. */
export type Bring = { readonly piece: Piece | null; readonly four: readonly Kind[]; readonly anew?: true };
export type Brings = ReadonlyMap<number, Bring>;
