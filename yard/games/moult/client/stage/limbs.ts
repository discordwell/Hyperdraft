// The parts of a painted beast that lie clear of its body, each on its pin (pictures.ts `arm`): a leg, a feeler, a hand with
// what it holds. They are never quite still, a blow turns them, being hit throws them about, and dead they hang.

import type { Blow } from "./blows.ts";
import type { Beast } from "./beasts/kinds.ts";
import { ease, part, settle } from "./shape.ts";

type Struck = { readonly t: number; readonly stop: number; readonly ms: number; readonly force: number };
type Now = {
  readonly t: number; readonly seed: number; readonly knocks: readonly Struck[];
  /** The blow it is at, since when, and when each hit of it lands. */
  readonly blow: { readonly of: Blow; readonly t: number; readonly hits: readonly number[] } | null;
  /** Since when it falls. */
  readonly falls: number | null;
};

/** How far a part is turned by a blow, `u` ms into it: drawn back, held, in, through, and home; for more than one hit, back a little and in again. */
function turned([drawn, meets, through]: readonly [number, number, number], b: Blow, u: number, hits: readonly number[]): number {
  const top = b.wind + b.wait, met = top + b.go, last = Math.max(met, ...hits), end = last + b.stop + b.stay;
  if (u < top) return drawn * ease.over(part(u, 0, b.wind));
  if (u < met) return drawn + (meets - drawn) * ease.hurl((u - top) / b.go);
  const next = hits.findIndex((h) => h > u);
  if (next > 0) return meets + (drawn - meets) * 0.5 * Math.sin(Math.PI * part(u, hits[next - 1]! + Math.min(b.stop, 40), hits[next]!));
  return (meets + (through - meets) * ease.out(part(u, last + b.stop, last + b.stop + 110))) * (1 - ease.both(part(u, end, end + b.back)));
}

/** How far each part is turned now, up and forward, radians, in the order they lie over it. */
export function limbsOf(beast: Beast, { t, seed, knocks, blow, falls }: Now): readonly number[] | undefined {
  return beast.limbs?.map(({ sways, struck, hangs }, i) => {
    const down = falls === null ? 0 : ease.in(part(t, falls, falls + beast.falls.ms * beast.falls.lands)), slow = beast.breath[0] * 0.8, own = (seed % 6283) / 1000 + i * 1.9;
    let turn = (1 - down) * sways * (0.7 * Math.sin((t / slow) * 6.283 + own) + 0.3 * Math.sin((t / slow) * 14.7 + own * 2)) + down * hangs;
    const by = blow?.of.limbs?.[i];
    if (blow !== null && by !== undefined) turn += turned(by, blow.of, t - blow.t, blow.hits.map((h) => h - blow.t));
    for (const k of knocks) if (t >= k.t) turn += struck * Math.min(1.2, 0.4 + k.force) * (t < k.t + k.stop ? 1 : settle(part(t, k.t + k.stop, k.t + k.stop + k.ms * 1.3), 2.5));
    return turn;
  });
}
