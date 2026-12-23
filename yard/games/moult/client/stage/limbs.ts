// The parts of a painted beast that lie clear of the rest, each on its pin (pictures.ts `arm`): a leg, a feeler, a hand with
// what it holds, or the whole beast in its hole. They are never quite still, a blow moves them, being hit throws them about,
// and dead they hang.

import type { Blow } from "./blows.ts";
import type { Beast } from "./beasts/kinds.ts";
import { ease, part, settle } from "./shape.ts";

/** How a part is held: turned about its pin, up and forward, radians; or that, how far it goes forward and up, shares of the figure's height, and how much larger it is. */
export type Turned = number | readonly [turn: number, forward: number, up: number, larger?: number];
export type Held = readonly [turn: number, forward: number, up: number, larger: number];

type Struck = { readonly t: number; readonly stop: number; readonly ms: number; readonly force: number };
type Now = {
  readonly t: number; readonly seed: number; readonly knocks: readonly Struck[];
  /** The blow it is at, since when, and when each hit of it lands. */
  readonly blow: { readonly of: Blow; readonly t: number; readonly hits: readonly number[] } | null;
  /** Since when it falls. */
  readonly falls: number | null;
  /** The pose it is in, the one it was in, and how far it has come from that. */
  readonly pose?: string; readonly was?: string | undefined; readonly into?: number;
};

const held = (v: Turned): Held => (typeof v === "number" ? [v, 0, 0, 0] : [v[0], v[1], v[2], v[3] ?? 0]);

/** How far a part has gone with a blow, `u` ms into it, as shares of what it is drawn back, in, and through: held, in, on, and home; for more than one hit, back a little and in again. */
function shares(b: Blow, u: number, hits: readonly number[]): readonly [drawn: number, meets: number, through: number] {
  const top = b.wind + b.wait, met = top + b.go, last = Math.max(met, ...hits), end = last + b.stop + b.stay;
  if (u < top) return [ease.over(part(u, 0, b.wind)), 0, 0];
  if (u < met) { const k = ease.hurl((u - top) / b.go); return [1 - k, k, 0]; }
  const next = hits.findIndex((h) => h > u);
  if (next > 0) { const k = 0.5 * Math.sin(Math.PI * part(u, hits[next - 1]! + Math.min(b.stop, 40), hits[next]!)); return [k, 1 - k, 0]; }
  const on = ease.out(part(u, last + b.stop, last + b.stop + 110)), stays = 1 - ease.both(part(u, end, end + b.back));
  return [0, (1 - on) * stays, on * stays];
}

/** How each part is held now, in the order they lie over it. */
export function limbsOf(beast: Beast, { t, seed, knocks, blow, falls, pose, was, into = 1 }: Now): readonly Held[] | undefined {
  const by = blow === null ? null : shares(blow.of, t - blow.t, blow.hits.map((h) => h - blow.t));
  const own = beast.posed?.[pose ?? ""], quick = own?.quick ?? 1;
  return (own?.limbs ?? beast.limbs)?.map((limb, i) => {
    const down = falls === null ? 0 : ease.in(part(t, falls, falls + beast.falls.ms * beast.falls.lands)), slow = (beast.breath[0] * 0.8) / quick, at = (seed % 6283) / 1000 + i * 1.9;
    const now: [number, number, number, number] = [0, 0, 0, 0], add = (v: Turned, k: number): void => { if (k !== 0) held(v).forEach((n, j) => { now[j]! += n * k; }); };
    if (limb.stands !== undefined) add(limb.stands, into);
    const before = into < 1 ? beast.posed?.[was ?? ""]?.limbs[i]?.stands : undefined;
    if (before !== undefined) add(before, 1 - into);
    add(limb.sways, (1 - down) * (0.7 * Math.sin((t / slow) * 6.283 + at) + 0.3 * Math.sin((t / slow) * 14.7 + at * 2)));
    add(limb.hangs, down);
    if (by !== null) blow!.of.limbs?.[i]?.forEach((v, j) => add(v, by[j]!));
    for (const k of knocks) if (t >= k.t) add(limb.struck, Math.min(1.2, 0.4 + k.force) * (t < k.t + k.stop ? 1 : settle(part(t, k.t + k.stop, k.t + k.stop + k.ms * 1.3), 2.5)));
    return now;
  });
}

type Pinned = { readonly x: number; readonly y: number; readonly on?: number | undefined };
/** Where each part is drawn: turned and swollen about its own pin, and then so far from there. What rides on another goes with it. */
export function onPins(parts: readonly Held[], pins: readonly Pinned[]): readonly { readonly turn: number; readonly large: number; readonly x: number; readonly y: number }[] {
  const all: { turn: number; large: number; x: number; y: number }[] = [];
  const of = (i: number): { turn: number; large: number; x: number; y: number } => {
    if (all[i] !== undefined) return all[i]!;
    const [turn, x, y, larger] = parts[i] ?? [0, 0, 0, 0], pin = pins[i]!, own = { turn, large: 1 + larger, x, y };
    if (pin.on === undefined) return (all[i] = own);
    const under = of(pin.on), at = pins[pin.on]!, dx = pin.x + x - at.x, dy = pin.y + y - at.y, c = Math.cos(under.turn) * under.large, s = Math.sin(under.turn) * under.large;
    return (all[i] = { turn: turn + under.turn, large: own.large * under.large, x: at.x + dx * c - dy * s + under.x - pin.x, y: at.y + dx * s + dy * c + under.y - pin.y });
  };
  pins.forEach((_, i) => of(i));
  return all;
}
