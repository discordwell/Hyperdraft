// How low each house of a map stands, chosen for the whole town at once. (the owner, 2026-12-25: "we need to make it visually much more clear which
// houses go to which ones") Two streets that have nothing to do with one another must never climb or fall side by side in the same gap, and two houses
// that no street joins must not stand level, for then their streets would seem to be one.

export type Way = readonly [from: number, to: number];
export type Column = { /** How far below the one over it each must stand at least. */ readonly gaps: readonly number[]; /** How high each may stand at most. */ readonly tops: readonly number[]; readonly foot: number };

/** So far apart, in u, that the snow between two streets is as wide as a street: from the middle of one to the middle of the other. */
export const APART = 58;
/** Two houses a step of this height apart have their streets apart, for one turns off before the other comes in. */
const STEP = 46, CLEAR = 58;

/** What the ways of one gap cost, `a` and `b` being the heights at its two sides, in u; no longer counted once it is over `most`. `straight`: a place whose streets are level or steep, and not a little of each. */
function crowd(a: readonly number[], b: readonly number[], ways: readonly Way[], linked: readonly (readonly boolean[])[], straight: boolean, most = Infinity): number {
  let bad = 0;
  for (let n = 0; n < ways.length; n++) {
    if (bad > most) return bad;
    const [i, k] = ways[n]!, d = Math.abs(a[i]! - b[k]!), up = a[i]! > b[k]!;
    bad += (d / STEP) ** 2 * 0.9 + Math.max(0, d - 190) * 0.12 + (straight ? (d < 1 ? 0 : 1.4 + (d < 44 ? 4 : 0)) : 0);
    // Two that share no door, both up or both down: the lower one's turn comes under the upper one's.
    for (let m = n + 1; m < ways.length; m++) {
      const [j, l] = ways[m]!;
      if (i === j || k === l || a[j]! > b[l]! !== up || Math.abs(a[j]! - b[l]!) < 1 || d < 1) continue;
      const over = CLEAR + (i < j ? (up ? a[i]! - b[l]! : b[k]! - a[j]!) : up ? a[j]! - b[k]! : b[l]! - a[i]!);
      if (over > 1) bad += 70 + (over / STEP) ** 2 * 30;
    }
  }
  for (let i = 0; i < a.length; i++) for (let k = 0; k < b.length; k++) if (!linked[i]![k]!) { const d = Math.abs(a[i]! - b[k]!); if (d < APART) bad += 25 + ((APART - d) / APART) * 60; }
  return bad;
}
/** The pairs of ways in a gap that climb or fall side by side though they have nothing to do with one another. */
export function sideBySide(a: readonly number[], b: readonly number[], ways: readonly Way[]): number {
  let n = 0;
  ways.forEach(([i, k], x) => ways.forEach(([j, l], y) => { if (y > x && i < j && k < l && (a[i]! - b[k]!) * (a[j]! - b[l]!) > 0 && STEP + (a[i]! > b[k]! ? a[i]! - b[l]! : b[k]! - a[j]!) > 1) n++; }));
  return n;
}

/** Every way to share `n` parts of room among `k` places. */
function shares(n: number, k: number): readonly (readonly number[])[] {
  if (k === 1) return [[n]];
  return Array.from({ length: n + 1 }, (_, i) => shares(n - i, k - 1).map((rest) => [i, ...rest])).flat();
}

/** The heights, column by column, in u. `ways[c]` are those from column c to the next, by their places in the two; `even`: how much it counts that a column fills the page. */
export function heightsOf(columns: readonly Column[], ways: readonly (readonly Way[])[], straight: boolean, even: number): readonly (readonly number[])[] {
  const linked = ways.map((w, c) => columns[c]!.gaps.map((_, i) => columns[c + 1]!.gaps.map((_, k) => w.some(([x, y]) => x === i && y === k))));
  // A column is good that fills the page's height evenly.
  const alone = (c: number, y: readonly number[]): number => { const { tops, foot } = columns[c]!, n = y.length, t = tops[0]!; return y.reduce((bad, v, i) => bad + ((v - (n >= 4 ? t + ((foot - t) * i) / (n - 1) : t + ((foot - t) * (i + 0.5)) / n)) / STEP) ** 2 * even, 0); };
  const choices = columns.map((c) => {
    const least = c.gaps.reduce((n, g, i) => (i === 0 ? c.tops[0]! : Math.max(n + g, c.tops[i]!)), 0), room = Math.max(0, c.foot - least), parts = c.gaps.length >= 4 ? 6 : c.gaps.length === 3 ? 8 : 10;
    return (room < 2 ? [c.gaps.map(() => 0).concat(0)] : shares(parts, c.gaps.length + 1)).map((share) => { let y = 0, sum = 0; return c.gaps.map((g, i) => { sum += (share[i]! * room) / parts; y = i === 0 ? c.tops[0]! : Math.max(y + g, c.tops[i]!); return y + sum; }); });
  });
  // The best town up to each choice of a column, and which choice before it that is.
  const from: number[][] = [];
  let best = choices[0]!.map((y) => alone(0, y));
  for (let c = 1; c < columns.length; c++) {
    const back: number[] = [], order = best.map((_, i) => i).sort((i, k) => best[i]! - best[k]!), now = choices[c]!.map((y, k) => {
      let least = Infinity;
      for (const i of order) { if (best[i]! >= least) break; const bad = best[i]! + crowd(choices[c - 1]![i]!, y, ways[c - 1]!, linked[c - 1]!, straight, least - best[i]!); if (bad < least) { least = bad; back[k] = i; } }
      return least + alone(c, y);
    });
    from.push(back);
    best = now;
  }
  let at = best.indexOf(Math.min(...best));
  const y = choices.map(() => [] as number[]);
  for (let c = columns.length - 1; c >= 0; c--) { y[c] = [...choices[c]![at]!]; if (c > 0) at = from[c - 1]![at]!; }
  // Then each by itself a little up or down, and exactly level with one it has a street to where that is better.
  for (let round = 0; round < 6; round++) {
    let moved = false;
    for (let c = 0; c < columns.length; c++) for (let i = 0; i < y[c]!.length; i++) {
      const { gaps, tops, foot } = columns[c]!, own = y[c]!, was = own[i]!, lo = Math.max(tops[i]!, i === 0 ? -Infinity : own[i - 1]! + gaps[i]!), hi = i === own.length - 1 ? foot : own[i + 1]! - gaps[i + 1]!;
      const bad = (v: number): number => { own[i] = v; return alone(c, own) + (c > 0 ? crowd(y[c - 1]!, own, ways[c - 1]!, linked[c - 1]!, straight) : 0) + (c < columns.length - 1 ? crowd(own, y[c + 1]!, ways[c]!, linked[c]!, straight) : 0); };
      let to = was, least = bad(was) - 0.01;
      for (const v of [...(ways[c - 1] ?? []).flatMap(([a, b]) => (b === i ? [y[c - 1]![a]!] : [])), ...(ways[c] ?? []).flatMap(([a, b]) => (a === i ? [y[c + 1]![b]!] : [])), ...Array.from({ length: 13 }, (_, n) => was + (n - 6) * 8)]) if (v >= lo && v <= hi) { const n = bad(v); if (n < least) { least = n; to = v; } }
      own[i] = to;
      if (to !== was) moved = true;
    }
    if (!moved) break;
  }
  return y;
}
