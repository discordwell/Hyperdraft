// Which names of what her hands hold are written on the page of a run that has ended.

type Spot = { readonly x: number; readonly y: number };
/** A name by its middle and its line, over a hand that is up and under one that hangs; `rim`: the outline of that hand with its thing. */
type Named = { readonly name: string; readonly mid: number; readonly half: number; readonly line: number; readonly hangs: boolean; readonly rim: readonly Spot[] };

const within = (rim: readonly Spot[], x: number, y: number): boolean => rim.reduce((is, a, i) => { const b = rim.at(i - 1)!; return a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !is : is; }, false);

/** How much of a name `tall` high lies on what other hands have, in points along its two edges. */
export const on = <N extends Named>(q: N, [mid, line]: readonly [number, number], tall: number, seats: readonly (N | null)[]): number =>
  [-0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85].flatMap((u) => [0.1, 0.8].map((v) => [mid + u * q.half, line + (q.hangs ? v : -v) * tall] as const)).filter(([x, y]) => seats.some((p) => p !== null && p !== q && within(p.rim, x, y))).length;

/** The names there is room for, on a phone: one that would lie on another hand or on the signs of her way (`way`: where they begin, at an x) is not written, for whoever points at the hand is told it (reported 2026-12-25). */
export const roomy = <N extends Named>(seats: readonly (N | null)[], tall: number, way: (x: number) => number): readonly (N | null)[] =>
  seats.map((q) => (q !== null && ((q.hangs && [-1, 0, 1].some((u) => q.line + tall > way(q.mid + u * q.half))) || on(q, [q.mid, q.line], tall, seats) > 1) ? { ...q, name: "" } : q));

/** A piece of the page where something else stands: from left, from above, as wide, as high. */
export type Taken = readonly [x: number, y: number, w: number, h: number];
type Placeable = Named & { /** From here to so far beyond it the hand reaches. */ readonly left: number; readonly wide: number };
/**
 * Every name at its hand, each on a ground of its own (`half` to its sides, `tall` high): no name on another, on what another hand has, or on what stands there
 * already (`off`), and none beyond the page. It takes the place nearest to its hand. They were pushed up one over the other, until one lay on a face and two on each
 * other (two players, 2026-12-28). `edge`: over the outline of a hand, or under one that hangs, with its middle at this x. One for which there is no place is empty.
 */
export function settled<N extends Placeable>(seats: readonly (N | null)[], tall: number, edge: (q: N, mid: number) => number, off: readonly Taken[], page: { readonly w: number; readonly top: number; readonly foot: number }): readonly (N | null)[] {
  const at: ((N & { readonly clear: boolean }) | null)[] = seats.map(() => null), box = (q: Named): Taken => [q.mid - q.half, q.hangs ? q.line : q.line - tall, 2 * q.half, tall], over = ([a, b, c, d]: Taken, [x, y, w, h]: Taken): number => Math.max(0, Math.min(a + c, x + w) - Math.max(a, x)) * Math.max(0, Math.min(b + d, y + h) - Math.max(b, y));
  const place = (q: N, i: number): N & { readonly clear: boolean } => {
    const others = at.flatMap((p, j) => (p === null || j === i ? [] : [box(p)])), own = q.left + q.wide / 2; let best: (N & { readonly clear: boolean }) | null = null, least = Infinity;
    for (let far = -8; far <= 8; far++) {
      const mid = Math.min(Math.max(q.half + 2, own + (far / 8) * (0.5 * q.wide + 0.8 * q.half)), page.w - q.half - 2), near = edge(q, mid);
      for (let up = 0; up < 9; up++) {
        const one = { ...q, mid, line: near + (q.hangs ? 1 : -1) * up * 0.5 * tall }, its = box(one), on_ = [...others, ...off].reduce((n, b) => n + over(its, b), 0) + tall * on(one, [mid, one.line], tall, seats) + (its[1] < page.top || its[1] + tall > page.foot ? 1e4 : 0), cost = up * 0.5 * tall + 0.55 * Math.abs(mid - own) + 100 * on_;
        if (cost < least) { least = cost; best = { ...one, clear: on_ === 0 }; }
      }
    }
    return best!;
  };
  // Each once, and twice more with all the others in their places.
  for (let turn = 0; turn < 3; turn++) seats.forEach((q, i) => { if (q !== null) at[i] = place(q, i); });
  return at.map((q) => (q === null || q.clear ? q : { ...q, name: "" }));
}
