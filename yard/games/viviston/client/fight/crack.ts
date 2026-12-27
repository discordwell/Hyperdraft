// A blow that runs through a whole chain of hands (asked for so by the lead, 2026-12-27, for "some crazy combo strat that's just hands holding hands"): it starts at the hand on the ship and goes from hand to hand to
// the last one, each a little sooner than the one before. Each hand's number is added as it gets there, the sum goes along at the head of it and grows, and then the last hand flies and hits with all of it.

import { pxOf } from "./hits.ts";
import type { Spot } from "./arms-types.ts";
import type { Ev } from "./seam.ts";

/** Milliseconds: from hand to hand on average, all of a long one, and until the last hand has flown over. The last step is so much of the first. */
const STEP = 130, MOST = 1500, LAST = 0.35;
export const FLIES = 190;
/** When it is at each of so many hands, the first at 0. `most`: all of it is over by then. */
export function passes(n: number, most = MOST): readonly number[] {
  if (n < 2) return n === 1 ? [0] : [];
  const q = LAST ** (1 / Math.max(1, n - 2)), steps = Array.from({ length: n - 1 }, (_, i) => q ** i), k = Math.min(most, STEP * (n - 1)) / steps.reduce((a, b) => a + b, 0); let at = 0;
  return [0, ...steps.map((s) => (at += s * k))];
}
/** How long all of it takes before the blow is there. */
export const lasts = (n: number): number => (n === 0 ? 0 : passes(n).at(-1)! + FLIES);

export type Crack = { readonly hands: readonly (readonly [id: string, n: number])[]; readonly to: string };
/** What is drawn of it after so many ms: the number of the hand it is at, and the sum so far, on its way to the next one, and in the end over to the ship. `calm`: only the sum, where the last hand is. */
export function draws(c: Crack, ms: number, z: number, calm: boolean, at: (id: string) => Spot | null, write: (text: string, x: number, y: number, px: number, quiet: number) => void, /** The chain itself is thick where it runs. */ thick: (a: Spot, b: Spot, wide: number) => void): void {
  const when = passes(c.hands.length), all = c.hands.reduce((sum, [, n]) => sum + n, 0), last = c.hands.at(-1); if (last === undefined) return;
  const spot = (i: number): Spot | null => at(c.hands[i]![0]);
  /** Beside the chain, on the side away from the ships, so that it lies on no hand. */
  const beside = (p: Spot, px: number): Spot => ({ x: p.x + (34 + 0.62 * px) * z, y: p.y - 0.2 * px * z });
  if (calm) { const p = spot(c.hands.length - 1); if (p !== null) { const q = beside(p, pxOf(all)); write(`${all}`, q.x, q.y, pxOf(all) * z, 1); } return; }
  const i = Math.max(0, when.findLastIndex((t) => t <= ms)), a = spot(i), b = i + 1 < c.hands.length ? spot(i + 1) : at(c.to); if (a === null) return;
  const from = when[i]!, until = when[i + 1] ?? from + FLIES, u = Math.min(1, (ms - from) / Math.max(1, until - from)), far = i + 1 < c.hands.length ? u * u : u, sum = c.hands.slice(0, i + 1).reduce((n, [, x]) => n + x, 0);
  // It jumps a little as each number comes to it.
  const px = pxOf(sum) * (1 + 0.28 * Math.max(0, 1 - (ms - from) / 110)), p = b === null ? a : { x: a.x + (b.x - a.x) * far, y: a.y + (b.y - a.y) * far }, q = beside(p, px);
  const back = i > 0 && i + 1 < c.hands.length ? spot(i - 1) : null; if (back !== null && u < 0.6) thick(back, a, 1 - u / 0.6); if (i + 1 < c.hands.length) thick(a, p, 1);
  c.hands.slice(0, i + 1).forEach(([, n], j) => { const age = (ms - when[j]!) / 420, s = spot(j); if (age >= 1 || s === null || (j === i && c.hands.length === 1)) return; write(`+${n}`, s.x - (30 + 26 * age) * z, s.y - 34 * age * z, Math.min(46, 0.62 * pxOf(n)) * z, 1 - age * age); });
  write(`${sum}`, q.x, q.y, px * z, 1);
}

const still = new WeakMap<readonly Ev[], readonly Ev[]>();
/** For whoever wants nothing to move: no hand after the other, but the whole sum at the last one, and the hit. The same events come back as the same list. */
export function quieted(events: readonly Ev[], calm: boolean): readonly Ev[] {
  if (!calm || !events.some((e) => e.t === "crack")) return events;
  let had = still.get(events); if (had === undefined) still.set(events, (had = events.map((e) => (e.t === "crack" && e.hands !== undefined ? { ...e, hands: e.hands.slice(-1).map(([id]) => [id, e.n ?? 0] as const) } : e)))); return had;
}
