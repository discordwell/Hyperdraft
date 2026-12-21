// How a row's room is shared among its figures: pure, read by the desk's layout (table.tsx) and the phone's
// (phone/fight.tsx) alike.

/**
 * Widths that fill `span`, one for each of `wants`: each its want, with what is left shared evenly, when they all fit;
 * else the kept ones (`keep`: an old thing, packet section 9: "the furniture gives way, never the cage and never an old
 * thing") their whole want, none under `least`, and the rest their want times one measure, none under `least`, when that fits; else each its
 * want times one measure for all, none under `least`; else the span shared evenly. Regression (the looker-rules, T7 r1
 * p1, 2026-12-11): in the boss's fight of three the Counting Man, "huge, humped and heavy", stood shorter than the Beast.
 */
export function sharesOf(span: number, wants: readonly number[], least: number, keep: readonly boolean[] = []): readonly number[] {
  const n = wants.length;
  if (n === 0) return [];
  if (least * n >= span) return wants.map(() => span / n);
  // A kept thing keeps its whole want, and never less than `least`: a narrow boss drawn under it stood over a line too
  // narrow to read (G2 r1, 2026-12-17: the Director at 1024 by 768, her line 129 px).
  const kept = wants.reduce((a, x, i) => a + (keep[i] === true ? Math.max(least, x) : 0), 0);
  const others = wants.filter((_, i) => keep[i] !== true).length;
  const plain = (k: number) => wants.map((x, i) => (keep[i] === true ? Math.max(least, x) : Math.max(least, x * k)));
  const at = keep.some((x) => x) && others > 0 && kept + least * others <= span && plain(1).reduce((a, b) => a + b, 0) > span ? plain : (k: number) => wants.map((x) => Math.max(least, x * k));
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  let k = 1;
  if (sum(at(1)) > span) {
    let lo = 0;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + k) / 2;
      if (sum(at(mid)) > span) k = mid;
      else lo = mid;
    }
    k = lo;
  }
  const xs = at(k);
  const extra = (span - sum(xs)) / n;
  return xs.map((x) => x + extra);
}
