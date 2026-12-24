// Where the numbers over the heads stand, so that each can be read. Pure: board.tsx draws them.

/** One of them sits with somebody within two places on both sides: a number over his head or beside it lies on theirs. */
export const squeezed = (places: readonly number[]): boolean => places.some((p) => places.some((o) => o < p && p - o <= 2) && places.some((o) => o > p && o - p <= 2));

/** What one says, and how much room it takes. */
export type Says = { readonly uid: string; readonly x: number; /** Where his head ends. */ readonly head: number; readonly w: number; readonly h: number; /** What it may not go past: the page's edge, a ladder. */ readonly from: number; readonly to: number; /** The page itself ends there: past it nothing is seen. */ readonly ends?: true; /** How far up they may stand, where that is not as far as everybody's. */ readonly top?: number; /** The side on which he says it beside his head, where that is not told by who stands there. */ readonly away?: -1 | 1 };
/** Where one's words stand: moved to a side, held up, or beside his head where the page ends over him, or there is room only there. */
export type Talk = { readonly aside: number; readonly up: number; readonly beside: -1 | 0 | 1; readonly w: number; readonly h: number };
/** Between two who talk, and the farthest one's words go to a side of him. */
export const APART = 5;
const ASIDE_MOST = 62;
/** How far over his head it stands. */
export const OVER = 8;
/**
 * One rule for every number over a head: it stands whole, whatever is beside or over it. Those who stand near each other make room to the
 * sides; where that is not enough one is held up over the other; and where the page ends over somebody he says it beside his head.
 */
export function talks(all: readonly Says[], most: number, q = 1, /** What stands there already and is read as well. */ taken: readonly Box[] = []): ReadonlyMap<string, Talk> {
  const out = first(all, most, q), boxes = all.map((w) => boxOf(w, out.get(w.uid)!, most));
  const past = all.some((w, i) => w.ends === true && (boxes[i]![0] < w.from - 1 || boxes[i]![2] > w.to + 1));
  if (!past && boxes.every((b, i) => taken.every((o) => !lies(b, o)) && boxes.every((o, k) => k <= i || !lies(b, o)) && all.every((o, k) => k === i || !lies(b, faceOf(o))))) return out;
  // Somebody's words lie on another's: those who say it beside their heads were set down without a look at the rest, and one stood on his neighbour's number (a stranger, 12-24).
  const best = orders(all).map((order) => cleared(order, all, out, most, q, taken)).reduce((a, b) => (b.cost < a.cost ? b : a));
  return new Map(best.at.map(({ w, talk }) => [w.uid, talk]));
}

/** A piece of the page: from its left and upper edge to its right and lower one. */
export type Box = readonly [left: number, top: number, right: number, low: number];
const lies = (a: Box, b: Box): boolean => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
/** Where his face is: nobody else's words stand on it while there is room beside it. */
export const faceOf = (w: Pick<Says, "x" | "head">): Box => [w.x - 22, w.head, w.x + 22, w.head + 44];
/** How far from the middle of him his words begin that stand beside his head, and how far under its top their middle is. */
export const BESIDE = 36, CHEEK = 30;
/** Where the words lie on the page: board.tsx draws them there. */
export function boxOf(w: Says, t: Talk, most: number): Box {
  if (t.beside === 0) return ((foot) => [w.x + t.aside - w.w / 2, foot - w.h, w.x + t.aside + w.w / 2, foot])(w.head - OVER - t.up);
  const mid = Math.max(w.head + CHEEK, most + w.h / 2) - t.up, from = w.x + t.aside + (t.beside > 0 ? BESIDE : -BESIDE - w.w);
  return [from, mid - w.h / 2, from + w.w, mid + w.h / 2];
}
type Put = { readonly w: Says; readonly talk: Talk; readonly box: Box; /** From his head up to words that are held over it. */ readonly tail: Box | null };
/** One after the other, each where it costs him least: over his head or beside it, and over, under or beside what stands there already. */
function cleared(order: readonly Says[], all: readonly Says[], was: ReadonlyMap<string, Talk>, most: number, q: number, taken: readonly Box[]): { readonly at: readonly Put[]; readonly cost: number } {
  const at: Put[] = [];
  let cost = 0;
  for (const w of order) {
    const there = [...taken, ...at.map((o) => o.box)], tries: Talk[] = [was.get(w.uid)!], plain = { w: w.w, h: w.h };
    for (const beside of [0, 1, -1] as const) {
      const [left, top, right, low] = boxOf(w, { ...plain, aside: 0, up: 0, beside }, most);
      const asides = [0, ...there.flatMap((b) => [b[2] + APART - left, b[0] - APART - right])].filter((x) => Math.abs(x) <= ASIDE_MOST * q && (beside === 0 || x * beside >= 0));
      const ups = [0, ...there.flatMap((b) => [low - b[1] + APART, top - b[3] - APART])].filter((y) => (beside === 0 ? y >= 0 : Math.abs(y) <= w.h + ASIDE_MOST * q));
      for (const aside of asides) for (const up of ups) tries.push({ ...plain, aside, up, beside });
      // Where the page ends beside him, under his face: "445 → 40" and the rest past the edge (a stranger, 12-24).
      const back = beside === 0 || w.ends !== true ? 0 : beside > 0 ? Math.min(0, w.to - right) : Math.max(0, w.from - left);
      if (back !== 0) tries.push({ ...plain, aside: back, up: -(w.h / 2 + 44 - CHEEK + APART), beside });
    }
    const one = tries.map((talk) => {
      const box = boxOf(w, talk, most), tail: Box | null = talk.beside === 0 && talk.up > 4 ? [w.x - 4, box[3], w.x + 4, w.head] : null, over = (talk.beside === 0 ? (w.top ?? most) : most) - box[1];
      const faces = all.filter((o) => o !== w && lies(box, faceOf(o))).length, crossed = at.filter((o) => (tail !== null && lies(tail, o.box)) || (o.tail !== null && lies(o.tail, box))).length;
      const past = Math.max(0, w.from - box[0]) + Math.max(0, box[2] - w.to);
      return { w, talk, box, tail, cost: Math.abs(talk.aside) + Math.abs(talk.up) + (talk.beside === was.get(w.uid)!.beside ? 0 : 20) + there.filter((b) => lies(box, b)).length * 4000 + faces * 150 + crossed * 400 + Math.max(0, over) * 100 + past * (w.ends === true ? 40 : 1) };
    }).reduce((a, b) => (b.cost < a.cost ? b : a));
    at.push(one);
    cost += one.cost;
  }
  return { at, cost };
}

/** Each by himself: over his head and beside each other, or beside his head where the page ends over him. */
function first(all: readonly Says[], most: number, q: number): ReadonlyMap<string, Talk> {
  const topOf = (w: Says): number => w.top ?? most;
  const out = new Map<string, Talk>();
  // Whoever is taller and stands close keeps his face: what a boy says beside him stands over his head too.
  const said = [...all].sort((a, b) => a.x - b.x).map((w): Says => ({ ...w, head: Math.min(w.head, ...all.filter((o) => Math.abs(o.x - w.x) < w.w / 2 + 14).map((o) => o.head)) })), high = said.filter((w) => w.head - OVER - w.h < topOf(w));
  for (const w of high) {
    const right = said.every((o) => o === w || o.x < w.x || o.x - w.x > w.w + 70);
    out.set(w.uid, { aside: 0, up: 0, beside: w.away ?? (right ? 1 : -1), w: w.w, h: w.h });
  }
  const row = said.filter((w) => !high.includes(w));
  /** Side by side, as near to their heads as it goes; null where one would be too far from his. */
  const spread = (some: readonly Says[]): readonly number[] | null => {
    // Each block stands where its people want it on the average, and takes in the one before it while they would touch.
    type Block = { readonly mid: number; readonly n: number; readonly w: number; readonly from: number; readonly to: number };
    const blocks: Block[] = [];
    const starts = (b: Block): number => Math.max(b.from, Math.min(b.to - b.w, b.mid - b.w / 2));
    for (const [i, w] of some.entries()) {
      const near = i > 0 && Math.abs(some[i - 1]!.head - w.head) < Math.max(some[i - 1]!.h, w.h);
      let one: Block = { mid: w.x, n: 1, w: w.w, from: w.from, to: w.to };
      if (near) for (let last = blocks.at(-1); last !== undefined && starts(one) < starts(last) + last.w + APART; last = blocks.at(-1)) {
        // Where the middle of both would be if the first had his way, and if the other had, by how many each speaks for.
        const wide = last.w + APART + one.w, first = last.mid + (wide - last.w) / 2, second = one.mid - (wide - one.w) / 2;
        one = { mid: (first * last.n + second * one.n) / (last.n + one.n), n: last.n + one.n, w: wide, from: last.from, to: one.to };
        blocks.pop();
      }
      blocks.push(one);
    }
    const at: number[] = [];
    for (const b of blocks) for (let x = starts(b), i = 0; i < b.n; i++) ((w) => { at.push(x + w / 2); x += w + APART; })(some[at.length]!.w);
    return blocks.every((b) => b.n === 1 || b.w <= b.to - b.from + 8) && at.every((x, i) => Math.abs(x - some[i]!.x) <= ASIDE_MOST * q) ? at : null;
  };
  const plain = spread(row);
  const own = (uid: string): number => all.find((w) => w.uid === uid)!.head;
  if (plain !== null) row.forEach((w, i) => out.set(w.uid, { aside: plain[i]! - w.x, up: own(w.uid) - w.head, beside: 0, w: w.w, h: w.h }));
  else {
    // Not all fit into one row: whoever comes first stands lowest, and the others over or beside those. Of all the orders the one in which
    // nobody's words lie over another's, or over his way to them, and all are as near to their heads as can be.
    const best = orders(row).map((order) => stacked(order, said, topOf)).reduce((a, b) => (b.cost < a.cost ? b : a));
    for (const { w, x, foot } of best.at) out.set(w.uid, { aside: x - w.x, up: own(w.uid) - foot, beside: 0, w: w.w, h: w.h });
  }
  return out;
}

type Placed = { readonly w: Says; readonly x: number; readonly foot: number };
const orders = (row: readonly Says[]): readonly (readonly Says[])[] => (row.length < 2 || row.length > 5 ? [row] : row.flatMap((w) => orders(row.filter((o) => o !== w)).map((rest) => [w, ...rest])));
/** One after the other, each where it costs him least: on his head, beside one who stands there, or over one. */
function stacked(order: readonly Says[], all: readonly Says[], topOf: (w: Says) => number): { readonly at: readonly Placed[]; readonly cost: number } {
  const at: Placed[] = [];
  let cost = 0;
  for (const w of order) {
    const within = (x: number): number => Math.max(w.from + w.w / 2, Math.min(w.to - w.w / 2, x));
    const xs = [w.x, w.from, w.to, ...at.flatMap((o) => [o.x - (o.w.w + w.w) / 2 - APART, o.x + (o.w.w + w.w) / 2 + APART])].map(within);
    const tries = xs.flatMap((x) => {
      // Over nobody's face.
      const head = Math.min(w.head, ...all.filter((o) => Math.abs(o.x - x) < w.w / 2 + 14).map((o) => o.head));
      return [head, ...at.map((o) => Math.min(head, o.foot - o.w.h - APART))].map((foot) => {
        const lies = at.filter((o) => Math.abs(o.x - x) < (o.w.w + w.w) / 2 + APART - 1 && foot > o.foot - o.w.h - APART + 1 && foot - w.h < o.foot + APART - 1).length;
        const crosses = at.filter((o) => crossed(w, x, foot, o) || crossed(o.w, o.x, o.foot, { w, x, foot })).length;
        return { w, x, foot, cost: Math.abs(x - w.x) + (w.head - foot) + lies * 4000 + crosses * 400 + Math.max(0, topOf(w) + w.h + OVER - foot) * 100 };
      });
    });
    const one = tries.reduce((a, b) => (b.cost < a.cost ? b : a));
    at.push(one);
    cost += one.cost;
  }
  return { at, cost };
}
/** Whether the way from his head to his words goes through another's. */
function crossed(w: Says, x: number, foot: number, o: Placed): boolean {
  const [top, low] = [Math.max(foot, o.foot - o.w.h), Math.min(w.head, o.foot)];
  if (low - top < 2 || w.head - foot < 2) return false;
  const near = Math.max(x - w.w / 2 + 16, Math.min(x + w.w / 2 - 16, w.x)), at = (y: number): number => w.x + ((near - w.x) * (w.head - y)) / (w.head - foot);
  return Math.min(at(top), at(low)) < o.x + o.w.w / 2 + 6 && Math.max(at(top), at(low)) > o.x - o.w.w / 2 - 6;
}

// ---------------------------------------------------------------------------
// The numbers that fall off them in the lift. There is no room over a tall one's head there: over it hang the lamps, which are read as well.

/** One whom a blow took so much off: where he stands and where his head ends. `sum`: under it stands how many places, times what each took. */
export type Fell = { readonly uid: string; readonly x: number; readonly head: number; readonly n: number; readonly sum: string | null };
/** Where the number stands: its middle, its upper edge, how large its digits are, and those of its sum. */
export type FellAt = { readonly x: number; readonly top: number; readonly size: number; readonly small: number };
/** How large the sum under a number is, and how much room it takes; the pale line round a number; and from the top of a head to under its chin. */
export const SUM = { size: 24, high: 26 } as const;
const LINE = 7, FACE = 52;
/** A number that fell, or what else is read and may not lie under one: its middle, its upper edge, half of what it is wide with its sum, and how high it is with it. */
export type Stood = { readonly x: number; readonly top: number; readonly half: number; readonly high: number };
/** One that falls: `his`, over whom, and where it stands with nothing near it. */
export type Falls = { readonly his: number; readonly top: number; readonly half: number; readonly high: number };
/** One as near to its own place as it goes, on none of the `others`. To a side is nearer than up, and up nearer than down, where his face is. */
function near(it: Falls, others: readonly Stood[], ends: readonly [number, number], least: number, gap: number): Stood & { readonly cost: number } {
  const { his, half, high } = it, within = (x: number): number => Math.max(ends[0] + half, Math.min(ends[1] - half, x)), top = Math.max(least, it.top);
  const xs = [his, ...others.flatMap((o) => [o.x - o.half - half - gap, o.x + o.half + half + gap])].map(within), tops = [top, ...others.flatMap((o) => [o.top - high - gap, o.top + o.high + gap])].filter((y) => y >= least);
  const lies = (x: number, y: number): number => others.filter((o) => Math.abs(o.x - x) < o.half + half + gap - 0.1 && y < o.top + o.high && y + high > o.top).length;
  return xs.flatMap((x) => tops.map((y) => ({ x, top: y, half, high, cost: Math.abs(x - his) + (y < top ? 1.6 * (top - y) : 2.4 * (y - top)) + 4000 * lies(x, y) }))).reduce((a, b) => (b.cost < a.cost ? b : a));
}
/**
 * Where the numbers stand that fall in one moment, so that none lies on another or on what is there already: each over his head, or as near to it as all of them can be. One after
 * the other each took the first free place, and the fourth of four stood on the third (12-24). `ends`: the page's two sides. `least`: under the bar.
 */
export function standClear(all: readonly Falls[], taken: readonly Stood[], ends: readonly [number, number], least: number, gap: number): readonly Stood[] {
  const each = all.map((_, i) => i), ways = (some: readonly number[]): readonly (readonly number[])[] => (some.length < 2 || some.length > 5 ? [some] : some.flatMap((i) => ways(some.filter((o) => o !== i)).map((rest) => [i, ...rest])));
  let best: { readonly at: ReadonlyMap<number, Stood>; readonly cost: number } | null = null;
  for (const order of ways(each)) {
    const at = new Map<number, Stood>();
    let cost = 0;
    for (const i of order) ((one) => { at.set(i, one); cost += one.cost; })(near(all[i]!, [...taken, ...at.values()], ends, least, gap));
    if (best === null || cost < best.cost) best = { at, cost };
  }
  return each.map((i) => (({ x, top, half, high }) => ({ x, top, half, high }))(best!.at.get(i)!));
}
/** Where a number goes that makes room for the next one, `high`, over the same head; null where the bar would cover it, or another stands there: then it stays, and the next stands beside it. */
export const goesUp = (it: Stood, high: number, least: number, others: readonly Stood[] = []): Stood | null => ((up) => (up.top < least || others.some((o) => Math.abs(o.x - up.x) < o.half + up.half && up.top < o.top + o.high && up.top + up.high > o.top) ? null : up))({ ...it, top: it.top - high - 8 });
/** How wide a number with its minus stands, or a sum, for a digit 1 high. */
export const long = (n: number): number => 0.4 + 0.6 * String(n).length;
export const wide = (sum: string): number => [...sum].reduce((n, c) => n + (c === " " ? 0.26 : 0.6), 0);
/**
 * Each in a part of the cabin of its own, side by side as they stand, and as large as that lets it be; over his head where that is under
 * the lamps, and else under his face. `room`: the inside of the cabin. Two of them ran into each other and stood on the lamps (12-24).
 */
export function fallIn(all: readonly Fell[], room: { readonly x: number; readonly w: number; readonly top: number; readonly h: number }, q = 1): ReadonlyMap<string, FellAt> {
  const each = room.w / Math.max(1, all.length);
  return new Map([...all].sort((a, b) => a.x - b.x).map((o, i) => {
    const fits = (most: number, em: number): number => Math.min(most, (each - q * LINE - 4) / em);
    const size = fits(q * Math.min(66, 36 + o.n), long(o.n)), small = o.sum === null ? 0 : fits(q * SUM.size, wide(o.sum));
    const high = size + (small * SUM.high) / SUM.size, half = (Math.max(long(o.n) * size, o.sum === null ? 0 : wide(o.sum) * small) + q * LINE) / 2;
    const from = room.x + i * each, over = o.head - 6 - high;
    return [o.uid, { x: Math.max(from + half, Math.min(from + each - half, o.x)), top: over >= room.top + 4 ? over : Math.max(room.top + 4, Math.min(room.top + room.h - high - 4, o.head + FACE)), size, small }];
  }));
}
