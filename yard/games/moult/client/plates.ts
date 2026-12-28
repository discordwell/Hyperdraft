// The lines at the feet of everybody in a fight, on the plain ground under the figures: whose they are, the health, and under it by
// its sign and its number each thing that is on them. No word stands there: a sign says what it is where it is pointed at (the owner,
// 2026-12-23: "an icon with numbers is all you need"). Nothing is left out: where a row is full the signs stand closer, and then are a
// little smaller. A line never lies under somebody else. Nothing here reads a page: how wide a number is, is handed in.

/** What is left between two places, the narrowest a health reads at with its bar, and how far a line may stand out of the middle under its owner, a share of its width. */
export const GAP = 10, PLATE_LEAST = 132;
const STRAYS = 0.3;
/** How short a bar may be for the sake of everybody's name, a share of the least it is else. */
const SHORT = 0.5;
/** How large the signs are, how far one is from the next, and one's line from the next one's: more than between two signs, or they read as one line. */
export type Set = { readonly sign: number; readonly apart: number; readonly between: number };
/** How wide the ground and its letters are taken, px: the health's number and what it is out of, a sign's number and how far it is from its sign; the least a bar is long. */
export type Letters = { readonly health: number; readonly most: number; readonly name: number; readonly number: number; readonly to: number; readonly bar: number; /** How far a line with its name on the second row may stand out of the middle: on a phone, as long as its owner is over it. */ readonly under: number; /** From where there is room to where there is little. */ readonly sets: readonly Set[] };
export const DESK: Letters = { health: 22, most: 14, name: 19, number: 20, to: 3, bar: 60, under: STRAYS, sets: [{ sign: 30, apart: 13, between: 30 }, { sign: 30, apart: 9, between: 20 }, { sign: 27, apart: 7, between: 12 }] };
export const PHONE: Letters = { health: 17, most: 14, name: 16, number: 17, to: 2, bar: 18, under: 0.5, sets: [{ sign: 26, apart: 10, between: 12 }, { sign: 26, apart: 6, between: 8 }, { sign: 24, apart: 5, between: 6 }, { sign: 24, apart: 2, between: 4 }, { sign: 24, apart: 0, between: 4 }, { sign: 22, apart: 0, between: 4 }] };

/** What is on somebody: how wide the number beside its sign is, 0 for none. */
export type Sign = { readonly key: string; readonly number: number };
/** What is to be drawn under one: with its feet in the middle of it, its health's own width, its name's, and how wide its line lies where there is room. */
export type Owner = { readonly mid: number; readonly health: number; readonly name: number; readonly long: number; readonly signs: readonly Sign[] };
/** Where its line lies, how its signs stand on it, and whether its name does; `under`: on the second line, before its signs. */
export type Line = { readonly x: number; readonly w: number; readonly named: boolean; readonly under: boolean; readonly sign: number; readonly apart: number };

/** How wide so many signs are, side by side. */
export const across = (signs: readonly Sign[], by: Letters, { sign, apart }: Set): number => signs.reduce((n, s) => n + sign + (s.number === 0 ? 0 : by.to + s.number), apart * Math.max(0, signs.length - 1));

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
  const mids = row.map((o) => o.mid), about = by.sets[0]!.apart / 2, least = row.map((o) => o.health + about + by.bar);
  const own = (at: readonly number[], wide: readonly number[], strays: number): boolean => at.every((x, i) => Math.abs(x + wide[i]! / 2 - mids[i]!) <= strays * wide[i]! && mids.every((m, k) => k === i || m <= x || m >= x + wide[i]!));
  const wideIn = (set: Set): readonly number[] => row.map((o, i) => Math.max(least[i]!, across(o.signs, by, set)));
  const fits = (wide: readonly number[], set: Set, strays = STRAYS): boolean => { const at = beside(mids, wide, from, to, set.between); return at !== null && own(at, wide, strays); };
  // Everybody's name, if for it signs as large only have to stand a little closer or the bars be shorter: one of three Victualler's Men had none.
  const nameIn = (bar: number): readonly number[] => row.map((o, i) => (o.name === 0 ? 0 : Math.max(least[i]!, o.name + about + o.health + about + bar)));
  const near = by.sets.filter((s) => s.sign === by.sets[0]!.sign), all = [by.bar, SHORT * by.bar].flatMap((bar) => near.map((set) => ({ set, names: nameIn(bar) }))).find(({ set, names }) => fits(wideIn(set).map((w, i) => Math.max(w, names[i]!)), set));
  // Else each before its signs, on the line under its health: on a phone two of four had none (a player, 2026-12-27).
  const second = (set: Set): readonly number[] => wideIn(set).map((w, i) => ((o) => (o.name === 0 ? w : Math.max(w, o.name + (o.signs.length === 0 ? 0 : about + set.apart) + across(o.signs, by, set))))(row[i]!));
  const low = all === undefined ? (by.sets.find((s) => fits(second(s), s)) ?? by.sets.findLast((s) => fits(second(s), s, by.under))) : undefined;
  const names = low !== undefined ? second(low) : (all?.names ?? nameIn(by.bar)), set = all?.set ?? low ?? by.sets.find((s) => fits(wideIn(s), s)) ?? by.sets.find((s) => beside(mids, wideIn(s), from, to, s.between) !== null) ?? by.sets.at(-1)!;
  const strays = low === undefined ? STRAYS : by.under;
  let wide = wideIn(set);
  // A foe's name wherever there is room for it: three grubs without room for theirs took the Sexton's away, whose line was three times
  // as long as it (the lead, 2026-12-23). Then the bars, as long as they may be.
  for (const [i, w] of names.entries()) { const longer = wide.map((x, k) => (k === i ? Math.max(x, w) : x)); if (fits(longer, set, strays)) wide = longer; }
  for (const part of [1, 0.75, 0.5, 0.25]) { const longer = row.map((o, i) => Math.max(wide[i]!, least[i]! + (o.long - least[i]!) * part)); if (fits(longer, set)) { wide = longer; break; } }
  // Five on a narrow phone have a bar as short as that takes, and all of their signs.
  if (beside(mids, wide, from, to, set.between) === null) {
    const bare = row.map((o) => Math.max(o.health + about + 6, across(o.signs, by, set))), room = to - from - set.between * (row.length - 1), sum = bare.reduce((n, w) => n + w, 0);
    // Whole px: a row that filled the ground to the last hair did not fit on it by a rounding error, and the page fell (2026-12-24, five in a clutch on 740 px).
    wide = bare.map((w) => Math.floor(sum > room ? (w * room) / sum : w + (room - sum) / row.length));
  }
  const at = beside(mids, wide, from, to, set.between)!;
  return row.map((_, i) => ({ x: at[i]!, w: Math.floor(wide[i]!), named: row[i]!.name > 0 && wide[i]! >= names[i]!, under: low !== undefined, sign: set.sign, apart: set.apart }));
}

/** On a place that is as wide as it is: how the signs stand there, and on how many rows. */
export function signsIn(signs: readonly Sign[], wide: number, by: Letters): { readonly sign: number; readonly apart: number; readonly rows: number } {
  if (signs.length === 0) return { sign: by.sets[0]!.sign, apart: by.sets[0]!.apart, rows: 0 };
  const one = by.sets.find((s) => across(signs, by, s) <= wide), { sign, apart } = one ?? by.sets.at(-1)!;
  let rows = 1, at = 0;
  for (const s of signs) {
    const w = sign + (s.number === 0 ? 0 : by.to + s.number);
    if (at > 0 && at + w > wide) [rows, at] = [rows + 1, 0];
    at += w + apart;
  }
  return { sign, apart, rows };
}
