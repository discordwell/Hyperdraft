// The signs over a row of foes: each foe's over its own head, none over another's and none over a face. A foe with two blows
// has the other one beside its signs; where the row has no room for that its signs move closer, then the other blow goes into a
// second row over them, then pictures alone say how she ends the turn, and only then are all of them drawn smaller. In the tank room two men's signs lay over one another, and
// in every room with such men on their foreheads (2026-12-23).

import type { Intent, IntentChip, Rect } from "../../../packages/shell/src/game.ts";

/** What a sign says in words over its number, or alone; and a blow that will find nobody, in place of its number (fight.tsx `NEXT_CSS`). */
export const MISSES = "misses";
export const SAYS: Readonly<Record<string, string>> = { winds: "not yet", looks: "not yet", behind: "not yet", ropes: "not yet", feelers: "not yet", lies: "on its back", busy: "eating", still: "no move", goes: "leaves", past: "past Shell", over: "past the cast" };

type Form = "desk" | "phone";
/** The sizes of signs on the page, px, a hair more than measured there: one with its picture alone, one with a number, each figure of it, and the 2× before it. */
const SIGN = { bare: 46, number: 48, figure: 15, times: 20, high: 35 };
/** Of one that says something: its edges, the size of its words, its height. */
const WORDS = { desk: { edges: 20, px: 16, high: 46 }, phone: { edges: 12, px: 13, high: 39 } } as const;
const words = (says: string, form: Form): number => WORDS[form].edges + WORDS[form].px * (0.45 * says.length + 0.8 * (says.match(/[mw]/g)?.length ?? 0));
/** What stands before the signs of a foe with two blows, how she ends the turn: its picture, and with it the word; and what `u` over 1 adds to a sign. */
export const WAY = 26;
const MORE = 9, said = (soft: boolean, form: Form): number => ({ desk: 16, phone: 13 })[form] * (soft ? 1.8 : 3.6);
/** The other blow: its pictures, each figure of its numbers, its height; its word stands between them. */
const OTHER = { desk: { bare: 73, figure: 10.5, high: 33 }, phone: { bare: 55, figure: 9, high: 22 } } as const;
/** Between two signs of one foe, with room and without; and between its two rows. */
const GAP = 6, CLOSE = 3;

/** Between the signs of two foes. */
const APART = { desk: 14, phone: 8 } as const;
/** So much of a foe's signs is at each side of its head at the least. */
const OVER = 12;
/** So far they come down where there is no room above: to its hair. */
const DOWN = 10;
/** As they begin they swell by so much, where there is room. */
export const SWELLS = 1.3;

/** What gives way first, at each size. */
const WAYS: readonly Way[] = [{ close: false, other: "beside", told: "both" }, { close: true, other: "beside", told: "both" }, ...(["both", "other", "none"] as const).map((told): Way => ({ close: true, other: "over", told }))];
const SCALES = Array.from({ length: 10 }, (_, i) => 1 - i * 0.04);

/** What stands over a foe: where its head is, and the lowest edge of its signs over it. */
export type Over = { readonly id: string; readonly x: number; readonly foot: number; readonly intent: Intent; /** The blow it makes if she ends the turn the other way. */ readonly other: Intent | null; /** How large they are drawn (`IntentRow`), where it has two blows. */ readonly two: number | null; /** The one that comes is for a turn she ends Soft. */ readonly bare: boolean };
/** Between two signs, where they are close. */
export const gapOf = (at: Stands, u: number): number => (at.close ? CLOSE : GAP) * u;
/** Where they stand: the middle of the lower row, its foot, how large; whether they are close together, and where the other blow is; and how much larger they could be. */
export type Stands = { readonly x: number; readonly foot: number; readonly scale: number; readonly close: boolean; readonly other: "beside" | "over"; /** How she ends the turn is said in words, and not in pictures alone: before both its blows, only before the other one, before neither. */ readonly told: "both" | "other" | "none"; /** So far over the foot the second row begins, before they are made smaller. */ readonly second: number; readonly most: number };
export type Sky = { readonly from: number; readonly to: number; readonly top: number };

const figures = (n: number | null): number => (n === null ? 0 : String(n).length);
const wide = (c: IntentChip, form: Form): number => SAYS[c.glyph] !== undefined ? words(SAYS[c.glyph]!, form) : c.n === null ? SIGN.bare + (c.glyph === "hit" ? 9 * MISSES.length : 0) : SIGN.number + SIGN.figure * figures(c.n) + (c.times > 1 ? SIGN.times : 0);

/** A foe's signs at full size: how far they go to each side of the middle of its own, and up; how wide its own are, and how high. */
type Way = Pick<Stands, "close" | "other" | "told">;
type Block = { readonly left: number; readonly right: number; readonly high: number; readonly own: number; readonly row: number };
function blockOf(o: Over, { close, other, told }: Way, form: Form): Block {
  const u = o.two ?? 1, gap = (close ? CLOSE : GAP) * u, more = MORE * (u - 1), its = OTHER[form];
  const row = [...(o.two === null ? [] : [Math.max(WAY * u, told === "both" ? said(o.bare, form) + 8 : 0) - more]), ...(o.intent.unread ? [SIGN.bare] : o.intent.chips.map((c) => wide(c, form))).map((w) => w + more)], own = row.reduce((n, w) => n + w, gap * (row.length - 1));
  const high = (o.intent.chips.some((c) => SAYS[c.glyph] !== undefined) ? WORDS[form].high : SIGN.high) + more;
  if (o.other === null) return { left: own / 2, right: own / 2, high, own, row: high };
  const across = o.other.chips.reduce((n, c, i) => n + (i === 0 ? its.bare : its.bare / 2) + its.figure * figures(c.n), told === "none" ? 0 : said(!o.bare, form) + 5);
  return other === "beside" ? { left: own / 2, right: own / 2 + gap + across, high, own, row: high } : { left: own / 2, right: Math.max(own / 2, across - own / 2), high: high + CLOSE + its.high, own, row: high };
}

/** Each as near as can be to where it would be, in their order, none nearer to the next than `apart`; null where they do not go in between `from` and `to`. */
export function spread(at: readonly number[], left: readonly number[], right: readonly number[], from: number, to: number, apart: number): readonly number[] | null {
  const off = at.map((_, i) => at.slice(0, i).reduce((n, _, k) => n + right[k]! + apart + left[k + 1]!, 0)), lo = from + left[0]!, hi = to - right.at(-1)! - off.at(-1)!;
  if (lo > hi) return null;
  // The nearest that never go back: whoever would pass the next stands with it where both have moved as far.
  const runs: { sum: number; n: number }[] = [];
  for (const [i, x] of at.entries()) {
    runs.push({ sum: x - off[i]!, n: 1 });
    for (let b = runs.at(-1)!, a = runs.at(-2); a !== undefined && a.sum / a.n > b.sum / b.n; b = runs.at(-1)!, a = runs.at(-2)) runs.splice(-2, 2, { sum: a.sum + b.sum, n: a.n + b.n });
  }
  return runs.flatMap((r) => Array.from({ length: r.n }, () => Math.max(lo, Math.min(hi, r.sum / r.n)))).map((z, i) => z + off[i]!);
}

/** Where the signs of all of a row stand, under `sky.top` and between its sides. */
export function overHeads(all: readonly Over[], sky: Sky, phone = false): ReadonlyMap<string, Stands> {
  const row = [...all].sort((a, b) => a.x - b.x), form = phone ? "phone" : "desk";
  const ways = SCALES.flatMap((scale) => WAYS.map((way) => {
    const blocks = row.map((o) => blockOf(o, way, form)), foot = row.map((o, i) => Math.max(o.foot, sky.top + blocks[i]!.high * scale));
    const meets = (i: number, k: number): boolean => foot[i]! > foot[k]! - blocks[k]!.high * scale && foot[k]! > foot[i]! - blocks[i]!.high * scale;
    // Those at one height share it, and a low one is not in the way of a tall one's.
    const x: number[] = [], groups = row.reduce<number[][]>((sets, _, i) => { const mine = sets.filter((g) => g.some((k) => meets(i, k))); return [...sets.filter((g) => !mine.includes(g)), [...mine.flat(), i].sort((a, b) => a - b)]; }, []);
    let fits = foot.every((y, i) => y <= row[i]!.foot + DOWN);
    for (const g of groups) {
      const left = g.map((i) => blocks[i]!.left * scale), right = g.map((i) => blocks[i]!.right * scale), stand = spread(g.map((i) => row[i]!.x), left, right, sky.from, sky.to, APART[form]);
      g.forEach((i, k) => { x[i] = stand?.[k] ?? row[i]!.x; });
      fits &&= stand !== null && g.every((i) => Math.abs(x[i]! - row[i]!.x) <= Math.max(0, (blocks[i]!.own / 2) * scale - OVER));
    }
    return { fits, on: new Map(row.map((o, i): [string, Stands] => {
      const b = blocks[i]!, room = row.flatMap((_, k) => (k === i || !meets(i, k) ? [] : [k > i ? (x[k]! - blocks[k]!.left * scale - x[i]!) / b.right : (x[i]! - x[k]! - blocks[k]!.right * scale) / b.left]));
      return [o.id, { x: Math.round(x[i]!), foot: Math.round(foot[i]!), scale, ...way, second: b.row + CLOSE, most: Math.max(scale, Math.min(SWELLS * scale, ...room)) / scale }];
    })) };
  }));
  return (ways.find((w) => w.fits) ?? ways.at(-1)!).on;
}

/** All that a foe's signs take of the page as they stand. */
export function boxOf(o: Over, at: Stands, phone = false): Rect {
  const b = blockOf(o, at, phone ? "phone" : "desk"), k = at.scale;
  return { x: at.x - b.left * k, y: at.foot - b.high * k, w: (b.left + b.right) * k, h: b.high * k };
}
