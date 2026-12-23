// The lines at the feet of everybody in a fight, on the plain ground under the figures: whose they are, the health, and under it in
// words what is on them. Where a row has no room for all the words, a foe's standing rules go first, for pointing at it says
// them; a line never lies under somebody else. Signs without a word stood here before, under the picture's frame and half under the cards,
// and a stranger had to point at each (2026-12-23). Nothing here reads a page: how wide a word is, is handed in.

/** What is left between two places, the narrowest a health reads at with its bar, and how far a line may stand out of the middle under its owner, a share of its width. */
export const GAP = 10, PLATE_LEAST = 132;
const STRAYS = 0.3;
/** How wide the ground and its letters are taken, px: the health's number and what it is out of, the words, and what is left between two of them; the least a bar is long. */
export type Letters = { readonly health: number; readonly most: number; readonly name: number; readonly words: number; readonly apart: number; readonly bar: number; /** Between one's line and the next one's: more than between two words, or they read as one line. */ readonly between: number };
export const DESK: Letters = { health: 22, most: 14, name: 19, words: 17, apart: 14, bar: 60, between: 30 }, PHONE: Letters = { health: 17, most: 14, name: 16, words: 14.5, apart: 7, bar: 18, between: 12 };

/** What is on somebody, in words. `rank`: what has a number, and so runs out or grows; how it is just now; a rule that always holds. */
export type Word = { readonly key: string; readonly text: string; readonly rank: 0 | 1 | 2 };
/** What is to be written under one: with its feet in the middle of it, its health's own width, its name's, and how wide its line lies where there is room. */
export type Owner = { readonly mid: number; readonly health: number; readonly name: number; readonly long: number; readonly words: readonly (Word & { readonly wide: number })[] };
/** Where its line lies, and what is written on it. `more`: something that runs out had no room, and a line that did not say so would be read as all there is. */
export type Line = { readonly x: number; readonly w: number; readonly words: readonly string[]; readonly named: boolean; readonly more: boolean };
/** The dots that say so, a share of the words' size. */
const DOTS = 0.8;

/** So many lines beside one another, each as near under its owner as the others leave it, or none where there is no room for them. */
function beside(mids: readonly number[], wide: readonly number[], from: number, to: number, between: number): readonly number[] | null {
  const before = wide.map((_, i) => wide.slice(0, i).reduce((n, w) => n + w + between, 0)), last = to - before.at(-1)! - wide.at(-1)!;
  if (last < from) return null;
  // Those that would lie on one another share what they give way.
  const heaps: { at: number; n: number }[] = [];
  for (const [i, mid] of mids.entries()) {
    let heap = { at: mid - wide[i]! / 2 - before[i]!, n: 1 };
    while (heaps.length > 0 && heaps.at(-1)!.at > heap.at) { const p = heaps.pop()!; heap = { at: (p.at * p.n + heap.at * heap.n) / (p.n + heap.n), n: p.n + heap.n }; }
    heaps.push(heap);
  }
  return heaps.flatMap((h) => Array.from({ length: h.n }, () => Math.max(from, Math.min(last, h.at)))).map((at, i) => Math.round(at + before[i]!));
}

/** The lines of a row from left to right, between `from` and `to`. */
export function linesAt(row: readonly Owner[], from: number, to: number, by: Letters): readonly Line[] {
  if (row.length === 0) return [];
  const mids = row.map((o) => o.mid), least = row.map((o) => o.health + by.apart / 2 + by.bar);
  const more = (o: Owner, on: ReadonlySet<string>): boolean => o.words.some((w) => w.rank === 0 && !on.has(w.key));
  const over = (o: Owner, on: ReadonlySet<string>): number => ((all) => all.reduce((n, w) => n + w.wide, by.apart * (all.length - 1) + (more(o, on) ? by.apart + DOTS * by.words : 0)))(o.words.filter((w) => on.has(w.key)));
  const own = (at: readonly number[], wide: readonly number[]): boolean => at.every((x, i) => Math.abs(x + wide[i]! / 2 - mids[i]!) <= STRAYS * wide[i]! && mids.every((m, k) => k === i || m <= x || m >= x + wide[i]!));
  const fits = (wide: readonly number[]): boolean => { const at = beside(mids, wide, from, to, by.between); return at !== null && own(at, wide); };
  const on = row.map(() => new Set<string>()), wideWith = (add: readonly (readonly [of: number, key: string])[]): readonly number[] => row.map((o, i) => Math.max(least[i]!, over(o, new Set([...on[i]!, ...add.flatMap(([of, key]) => (of === i ? [key] : []))]))));
  const put = (add: readonly (readonly [of: number, key: string])[]): void => { if (fits(wideWith(add))) for (const [of, key] of add) on[of]!.add(key); };
  // What runs out first, each foe its first and then each its second; and a rule that several have under all of them or none.
  for (const rank of [0, 1]) for (let k = 0; k < Math.max(...row.map((o) => o.words.length)); k++) row.forEach((o, i) => { const w = o.words.filter((x) => x.rank === rank)[k]; if (w !== undefined) put([[i, w.key]]); });
  for (const text of new Set(row.flatMap((o) => o.words.flatMap((w) => (w.rank === 2 ? [w.text] : []))))) put(row.flatMap((o, i) => o.words.flatMap((w) => (w.rank === 2 && w.text === text ? [[i, w.key] as const] : []))));
  let wide = wideWith([]);
  // A foe's name wherever there is room for it: three grubs without room for theirs took the Sexton's away, whose line was three times
  // as long as it (the lead, 2026-12-23). Then the bars, as long as they may be.
  const named = row.map((o, i) => (o.name === 0 ? Infinity : o.name + by.apart / 2 + least[i]!));
  for (const [i, w] of named.entries()) { const longer = wide.map((x, k) => (k === i ? Math.max(x, w) : x)); if (fits(longer)) wide = longer; }
  for (const part of [1, 0.75, 0.5, 0.25]) { const longer = row.map((o, i) => Math.max(wide[i]!, least[i]! + (o.long - least[i]!) * part)); if (fits(longer)) { wide = longer; break; } }
  // Five on a narrow phone have a shorter bar, and stand closer.
  const close = Math.min(by.between, 6);
  if (beside(mids, wide, from, to, by.between) === null) wide = row.map((o) => Math.min(o.health + by.apart / 2 + by.bar, (to - from - close * (row.length - 1)) / row.length));
  const at = beside(mids, wide, from, to, by.between) ?? beside(mids, wide, from, to, close)!;
  return row.map((o, i) => ({ x: at[i]!, w: Math.floor(wide[i]!), words: o.words.filter((w) => on[i]!.has(w.key)).map((w) => w.key), named: wide[i]! >= named[i]!, more: more(o, on[i]!) }));
}

/** On a place that is as wide as it is: the words that stand on so many rows of it, one after another, and how many of the rows they take. */
export function wordsIn(words: Owner["words"], wide: number, rows: number, by: Letters): { readonly words: readonly string[]; readonly rows: number } {
  let row = 0, at = 0;
  const on = words.flatMap((w) => {
    if (at > 0 && at + w.wide > wide) [row, at] = [row + 1, 0];
    if (row >= rows || w.wide > wide) return [];
    at += w.wide + by.apart;
    return [w.key];
  });
  return { words: on, rows: on.length === 0 ? 0 : Math.min(rows, row + 1) };
}
