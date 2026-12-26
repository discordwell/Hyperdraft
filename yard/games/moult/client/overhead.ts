// The signs over a row of foes: each foe's over its own head, none over another's and none over a face. What a foe does if the
// turn ends now is one sign. One that stands there alone has its other blow beside it, or over it where the row has no room;
// signs that do not fit are drawn smaller last. In the tank room two men's signs lay over one another, and in every room with
// such men on their foreheads; and three men carried a dozen signs between them (two players, 2026-12-23).
// A sign and its number, and no word: what it means is said where it is pointed at (the owner, 2026-12-23).

import type { Intent, IntentChip, Point, Rect } from "../../../packages/shell/src/game.ts";

type Form = "desk" | "phone";
/** A foe's sign on the page, px, a hair more than measured there: its edges, a picture, what is between a picture and its number, each figure of it, the 2× before it, and what is between two things in it. */
const SIGN = { edges: 21, picture: 26, number: 3, figure: 15, times: 20, between: 9, high: 35 };
/** The other blow, how she ends the turn before it in a sign: its edges, its signs, what is between them, between one and its number, each figure of that, its height. */
const OTHER = { desk: { edges: 17, sign: 26, apart: 5, number: 2, figure: 11.5, times: 16, high: 33 }, phone: { edges: 17, sign: 18, apart: 5, number: 2, figure: 9, times: 13, high: 22 } } as const;
/** Between the two, and between their rows. */
export const GAP = 6;
const CLOSE = 3;

/** Between the signs of two foes. */
const APART = { desk: 14, phone: 8 } as const;
/** So much of a foe's sign is at each side of its head at the least. */
const OVER = 12;
/** So far they come down where there is no room above: to its hair. */
const DOWN = 10;
/** As they begin they swell by so much, where there is room. */
export const SWELLS = 1.3;

const SCALES = Array.from({ length: 10 }, (_, i) => 1 - i * 0.04);

/** What stands over a foe: where its head is, and the lowest edge of its sign over it. */
export type Over = { readonly id: string; readonly x: number; readonly foot: number; readonly intent: Intent; /** The blow it makes if she ends the turn the other way, of one that stands there alone. */ readonly other: Intent | null };
/** Where it stands: the middle of what comes, its foot, how large; where the other blow is, and so far over the foot it begins there before they are made smaller; and how much larger they could be. */
export type Stands = { readonly x: number; readonly foot: number; readonly scale: number; readonly other: "beside" | "over"; readonly second: number; readonly most: number };
export type Sky = { readonly from: number; readonly to: number; readonly top: number };
/** The picture's border. */
export const rimOf = (phone: boolean): number => (phone ? 0 : 28);
/** Where signs may stand in the picture: beside her, and on a phone, where a low one is as low as her head, clear of her face too: the Victualler's was on it, with his Men beside him (2026-12-25). */
export const skyBeside = (hero: { readonly feet: Point; readonly height: number }, pic: Rect, phone: boolean): Sky => ({ from: hero.feet.x + hero.height * (phone ? 0.27 : 0.16), to: pic.x + pic.w - rimOf(phone), top: pic.y + rimOf(phone) });

const figures = (n: number | null): number => (n === null ? 0 : String(n).length);
const wide = (c: IntentChip): number => SIGN.picture + (c.n === null ? 0 : SIGN.number + SIGN.figure * figures(c.n)) + (c.times > 1 ? SIGN.times : 0);

/** A foe's signs at full size: how far they go to each side of the middle of its own, and up; how wide its own is. */
type Block = { readonly left: number; readonly right: number; readonly high: number; readonly own: number };
function blockOf(o: Over, other: Stands["other"], form: Form): Block {
  const its = OTHER[form], chips = o.intent.chips, own = SIGN.edges + (o.intent.unread ? SIGN.picture : chips.reduce((n, c) => n + wide(c), SIGN.between * (chips.length - 1)));
  if (o.other === null) return { left: own / 2, right: own / 2, high: SIGN.high, own };
  const across = o.other.chips.reduce((n, c) => n + its.apart + its.sign + (c.n === null ? 0 : its.number + its.figure * figures(c.n)) + (c.times > 1 ? its.times : 0), its.edges + its.sign);
  return other === "beside" ? { left: own / 2, right: own / 2 + GAP + across, high: SIGN.high, own } : { left: own / 2, right: Math.max(own / 2, across - own / 2), high: SIGN.high + CLOSE + its.high, own };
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
  const ways = SCALES.flatMap((scale) => (["beside", "over"] as const).map((other) => {
    const blocks = row.map((o) => blockOf(o, other, form)), foot = row.map((o, i) => Math.max(o.foot, sky.top + blocks[i]!.high * scale));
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
      return [o.id, { x: Math.round(x[i]!), foot: Math.round(foot[i]!), scale, other, second: SIGN.high + CLOSE, most: Math.max(scale, Math.min(SWELLS * scale, ...room)) / scale }];
    })) };
  }));
  return (ways.find((w) => w.fits) ?? ways.at(-1)!).on;
}

/** All that a foe's signs take of the page as they stand. */
export function boxOf(o: Over, at: Stands, phone = false): Rect {
  const b = blockOf(o, at.other, phone ? "phone" : "desk"), k = at.scale;
  return { x: at.x - b.left * k, y: at.foot - b.high * k, w: (b.left + b.right) * k, h: b.high * k };
}
