// A list of hers of which every part is read at once: its number, its name and all of its words, without anybody pointing at it. Equal ones stand there once. It scrolls where it must, and it never shrinks
// (asked for so by the owner, 2026-12-23). A part with more to say has a wider place, so that all in a row are read in as few lines as can be. Reckoned before anything is drawn, as `row.ts` is.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import type { Written } from '../client/fit.ts';
import { highIn } from '../client/fit.ts';
import { BACK } from './flank.ts';

/** A place by its upper left corner, in the page's own pixels; those of the list count from its own top. */
export type Area = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** One of them: all that is pressed for it, and how high its words and its picture are. The names of a row stand on one line, for by its name one is found, and so do its hands (asked for so, 2026-12-23). */
export type Cell = Area & { readonly words: number; readonly hand: number };
/** What is written on one, and how wide its picture is for its height. */
export type Told = Written & { readonly broad: number };
/** Some that belong together: a row has only those of one group. `round`: they are people, and a round window stands under their words. */
export type Group = { readonly cells: readonly Told[]; readonly round?: true };
export type Listed = {
  /** What is asked. */ readonly title: Area;
  /** Where what is pointed at stands large: always there, and over nobody. */ readonly place: Area;
  /** What of the list is seen, and how high all of it is. */ readonly view: Area; readonly high: number;
  readonly letters: number; /** All of them, one group after the other. */ readonly cells: readonly Cell[];
  /** Where it says that the list goes on below. */ readonly more: Area;
  /** She, whole, beside that place, and the room over her back for the hand that she raises there. */ readonly stand: Stand; readonly raised: Area;
};

/** No smaller are the letters, however many there are: 15 pixels in a window of 1440 by 900 (asked for so by the owner, 2026-12-23). A phone is held nearer. */
export const LEAST = { desk: 15.8, phone: 12.5 } as const;
/** How much larger than its words a name is. */
export const NAMED = { desk: 1.2, phone: 1.14 } as const;
/** Under every hand is so much air, and so much of it is between its words and it. The rest is between two rows, with a line in its middle: the name of the next row stood so close under a hand that it was read as that hand's (found by players, 2026-12-26). */
export const AIR = { desk: [23, 6], phone: [16, 3] } as const;
/** The largest letters, how high a hand is (on a desk 120 to 150 pixels in a window of 1728 at least: asked for so, 2026-12-23), how high a round window, how wide a place, and the air at both sides of its words. */
type Size = { readonly most: number; readonly hand: readonly [least: number, most: number]; readonly round: number; readonly wide: readonly [least: number, most: number]; readonly pad: number };
const SIZES: Readonly<Record<'desk' | 'phone', Size>> = { desk: { most: 18, hand: [116, 230], round: 96, wide: [132, 330], pad: 8 }, phone: { most: 12.5, hand: [70, 92], round: 56, wide: [92, 190], pad: 5 } };
/** So many times as high as its letters all that is written on one is at most: a name, its way, and about eight lines: a part whose people have a word that is new says that first. */
const TALL = 12.6;
/** Where all of them would go in but for a little, the hands are so much smaller, and nothing has to be moved to see the rest. */
const TIGHT = 0.84;
/** The picture of one that is very wide is at least so much of the least height of the others. */
const SEEN = 0.72;
/** What a hand is wide for its height, about. */
const ASPECT = 0.8;

/** `groups`: what is written on each of them; the first are her hands, and they have what height the others leave. `bar`: so high is the bar over all of it. `says`: so high is the title as it is written there; what is under it begins where it ends. With somebody who comes back it lay under the words of what was pointed at, and in a narrow window under the first row (2026-12-24). */
export function listed(box: Pick<DesignBox, 'size' | 'form'>, groups: readonly Group[], bar: number, says = 0): Listed {
  const phone = box.form === 'phone', of = phone ? 'phone' : 'desk', { w, h } = box.size, z = phone ? SIZES.phone : { ...SIZES.desk, hand: [Math.min(1, w / 1665) * SIZES.desk.hand[0], SIZES.desk.hand[1]] as const }, [air] = AIR[of], name = NAMED[of], side = phone ? 6 : 40;
  // On a desk she lies at the foot of the page with what is pointed at beside her, on a phone at the right of the list.
  const long = phone ? 190 : Math.min(600, w * 0.36), stand: Stand = { x: w - (phone ? 6 : 30) - 0.5 * long, y: h - (phone ? 6 : 14) - 0.234 * long, w: long }, back = stand.y + BACK * long;
  const ends = (least: number, under: number): number => (says > least ? says + under : least), foot = phone ? h : back - 140, col = 300, title: Area = phone ? { x: w - col, y: bar + 4, w: col - 8, h: ends(52, 4) } : { x: side + 14, y: bar + 8, w: w - 2 * side - 200, /* clear of what closes it, where there is no bar */ h: ends(bar > 0 ? 42 : 58, 12) };
  const over = phone ? 74 : 132, raised: Area = { x: stand.x - 0.4 * long, y: back - over, w: 0.8 * long, h: over };
  const place: Area = phone ? { x: w - col, y: title.y + title.h, w: col - 8, h: back - 78 - title.y - title.h } : { x: side + 14, y: foot + 14, w: w - long - 30 - side - 14 - 24, h: h - foot - 82 };
  const more: Area = phone ? { x: 0, y: h - 26, w: w - col - 8, h: 26 } : { x: place.x + place.w, y: foot + 6, w: stand.x - 110 - place.x - place.w, h: 30 };
  const view: Area = phone ? { x: 0, y: bar, w: w - col - 8, h: h - bar } : { x: 0, y: title.y + title.h, w, h: foot - title.y - title.h }, wide = view.w - 2 * side;
  const sizes: number[] = []; for (let s = z.most; s > LEAST[of]; s -= 0.75) sizes.push(s); sizes.push(LEAST[of]);
  const [hers, ...rest] = groups; let best: { readonly letters: number; readonly all: readonly Block[] } | null = null;
  for (const letters of sizes) {
    const last = letters === sizes.at(-1), others = rest.map((g): Block => least(needs(g.cells, letters, name, z), g.cells.length, wide, z.round, air)), room = view.h - others.reduce((a, b) => a + b.high, 0), n = hers?.cells.length ?? 0, need = needs(hers?.cells ?? [], letters, name, z); let largest: Block | null = null;
    for (let rows = 1; rows <= Math.min(n, 12); rows++) {
      const cut = rowsOf(need, n, rows, wide); if (cut === null) continue;
      const words = cut.reduce((a, r) => a + r.high, 0), hand = Math.min(z.hand[1], (room - words) / rows - air, ((wide / Math.max(...cut.map((r) => r.to - r.from))) * 0.94) / ASPECT);
      if (hand >= (last ? TIGHT * z.hand[0] : z.hand[0]) && (largest === null || hand > largest.hand)) largest = { rows: cut, hand, high: words + rows * (hand + air) };
    }
    // All of them without scrolling, in the largest letters and then with the largest hands; else the smallest letters and as few rows as can be.
    if (largest !== null || last) { best = { letters, all: [largest ?? least(need, n, wide, SIZES[of].hand[0], air), ...others] }; break; }
  }
  const { letters, all } = best!, out: Cell[] = [], spare = Math.max(0, view.h - all.reduce((a, b) => a + b.high, 0)) / Math.max(1, all.reduce((a, b) => a + b.rows.length, 0)); let y = 0;
  for (const { rows, hand } of all) for (const r of rows) {
    // What is left of the page's breadth goes to all of them alike: from one to the next there is no gap.
    const many = r.to - r.from, own = r.wides.reduce((a, b) => a + b, 0), more = Math.min((wide - own) / many, 70), high = r.high + hand + air + spare; let x = view.x + side + (wide - own - more * many) / 2;
    for (const one of r.wides) { out.push({ x, y, w: one + more, h: high, words: r.high, hand }); x += one + more; } y += high;
  }
  return { title, place, view, high: y, letters, cells: out, more, stand, raised };
}

/** One group in its rows, and how high all of that is. */
type Block = { readonly rows: readonly Row[]; readonly hand: number; readonly high: number };
/** The rows that are least high in all, with pictures so high. */
function least(need: Need, n: number, wide: number, hand: number, air: number): Block {
  let best: Block = { rows: [], hand, high: n === 0 ? 0 : Infinity };
  for (let rows = 1; rows <= n; rows++) { const cut = rowsOf(need, n, rows, wide); if (cut === null) continue; const high = cut.reduce((a, r) => a + r.high + hand + air, 0); if (high < best.high) best = { rows: cut, hand, high }; }
  return best;
}
type Row = { readonly from: number; readonly to: number; readonly high: number; readonly wides: readonly number[] };
/** How wide each of them has to be for its words to be so high at most. */
type Need = { readonly highs: readonly number[]; readonly wide: (i: number, high: number) => number };
function needs(cells: readonly Told[], letters: number, name: number, z: Size): Need {
  const step = 6, widths = Array.from({ length: Math.floor((z.wide[1] - z.wide[0]) / step) + 1 }, (_, k) => z.wide[0] + k * step), /* one that is wider still than the widest place is drawn smaller in it */ widest = widths.at(-1)! - 2 * z.pad, highs = cells.map((c) => widths.map((w) => (w - 2 * z.pad < Math.min(widest, c.broad * SEEN * z.hand[0]) ? Infinity : highIn(c, w - 2 * z.pad, letters, name))));
  // A tower of short lines is hard to read: rather one row more.
  const most = Math.max(TALL * letters, ...highs.map((of) => Math.ceil(Math.min(...of)))), all = [...new Set(highs.flat().filter((v) => v <= most).map((v) => Math.ceil(v)))].sort((a, b) => a - b), had = new Map<string, number>();
  return { highs: all, wide: (i, high) => { const key = `${i}/${high}`, old = had.get(key); if (old !== undefined) return old; const k = highs[i]!.findIndex((v) => v <= high), w = k < 0 ? Infinity : widths[k]!; had.set(key, w); return w; } };
}
/** The best way to break them into so many rows, one after the other: the one whose words are the least high in all. */
function rowsOf(need: Need, n: number, rows: number, wide: number): readonly Row[] | null {
  const lows = new Map<number, number | null>();
  /** How high the words of a row from `a` to before `b` have to be, for all of it to stand in the page. */
  const low = (a: number, b: number): number | null => {
    const key = a * 100 + b, old = lows.get(key); if (old !== undefined) return old; let lo = 0, hi = need.highs.length - 1; const fits = (k: number): boolean => { let w = 0; for (let i = a; i < b; i++) w += need.wide(i, need.highs[k]!); return w <= wide; };
    let it: number | null = null; if (hi >= 0 && fits(hi)) { while (lo < hi) { const m = (lo + hi) >> 1; if (fits(m)) hi = m; else lo = m + 1; } it = need.highs[lo]!; } lows.set(key, it); return it;
  };
  // Even rows: no row has more than two fewer than another.
  const least = Math.max(1, Math.floor(n / rows) - 1), most = Math.ceil(n / rows) + 1; let ways = new Map<number, { readonly all: number; readonly cuts: readonly number[] }>([[0, { all: 0, cuts: [0] }]]);
  for (let r = 1; r <= rows; r++) {
    const next: typeof ways = new Map();
    for (const [from, way] of ways) for (let to = from + least; to <= Math.min(n, from + most); to++) { const own = low(from, to), was = next.get(to); if (own !== null && (was === undefined || way.all + own < was.all)) next.set(to, { all: way.all + own, cuts: [...way.cuts, to] }); }
    ways = next;
  }
  const it = ways.get(n); if (it === undefined) return null;
  return it.cuts.slice(1).map((to, k): Row => { const from = it.cuts[k]!, high = low(from, to)!; return { from, to, high, wides: Array.from({ length: to - from }, (_, i) => need.wide(from + i, high)) }; });
}
