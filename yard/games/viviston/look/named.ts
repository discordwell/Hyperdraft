// Which names of what her hands hold are written on the page of a run that has ended.

type Spot = { readonly x: number; readonly y: number };
/** A name by its middle and its line, over a hand that is up and under one that hangs; `rim`: the outline of that hand with its thing. */
type Named = { readonly name: string; readonly mid: number; readonly half: number; readonly line: number; readonly hangs: boolean; readonly rim: readonly Spot[] };

export const within = (rim: readonly Spot[], x: number, y: number): boolean => rim.reduce((is, a, i) => { const b = rim.at(i - 1)!; return a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !is : is; }, false);

/** How much of a name `tall` high lies on what other hands have, in points along its two edges. */
export const on = <N extends Named>(q: N, [mid, line]: readonly [number, number], tall: number, seats: readonly (N | null)[]): number =>
  [-0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85].flatMap((u) => [0.1, 0.8].map((v) => [mid + u * q.half, line + (q.hangs ? v : -v) * tall] as const)).filter(([x, y]) => seats.some((p) => p !== null && p !== q && within(p.rim, x, y))).length;

/** The names there is room for, on a phone: one that would lie on another hand or on the signs of her way (`way`: where they begin, at an x) is not written, for whoever points at the hand is told it (reported 2026-12-25). */
export const roomy = <N extends Named>(seats: readonly (N | null)[], tall: number, way: (x: number) => number): readonly (N | null)[] =>
  seats.map((q) => (q !== null && ((q.hangs && [-1, 0, 1].some((u) => q.line + tall > way(q.mid + u * q.half))) || on(q, [q.mid, q.line], tall, seats) > 1) ? { ...q, name: "" } : q));
