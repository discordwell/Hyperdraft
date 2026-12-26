// What she throws, from the press to the hit: it is drawn back with the hands on it, hangs, is swung and let go of, and crosses what lies between at one
// speed, for nothing holds it up out here. In the hull it hit it stands still for a moment. How long all of it takes is the turn's (play.ts).

import type { Spot } from "./arms-types.ts";

/** Shares of the time until it hits: it is drawn back, it has hung there, it is let go of. */
const BACK = 0.44, HUNG = 0.53, LETS = 0.75;
/** What is let go of so long before it hits: a share of that time. */
export const letsAt = LETS;
/** Seconds it stands in what it hit. */
const STANDS = 0.07;
/** Seconds after that in which it still flies on to the next, and is not drawn back again. */
const ONWARD = 0.2;
/** What takes so many seconds or more is drawn back all the way: a light thing goes sooner, and from less far. */
const FAR = 0.45;

type Flight = {
  readonly id: string; readonly to: string; readonly since: number; /** Seconds until it hits. */ readonly takes: number;
  readonly from: Spot; /** Where the hands lie on it, from its middle. */ readonly grips: ReadonlyMap<string, Spot>;
  /** It flies on from what it hit before. */ readonly on: boolean; /** What it takes off the hull it hits. */ readonly harm: number; /** How far it turns over, and which way. */ readonly spin: number; /** Somebody has a net out for it: there it ends, and in nobody's hull. */ readonly net: (() => Spot) | null; /** It comes back to the hand that threw it. */ readonly comes: boolean; at: Spot; v: Spot; hit: boolean;
};
/** Something that hits, or comes off what it hit: what, whom, and the way it came, one long. */
export type Hit = { readonly id: string; readonly to: string; readonly way: Spot; readonly harm: number; /** It was caught in a net. */ readonly kept: boolean };
const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const up = (a: number, b: number, t: number): number => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** The way from where it hangs to the hit: ever faster in the hands, and as fast as that when they have let go. */
const flown = (t: number): number => { const swing = LETS - HUNG, whole = swing / 2 + 1 - LETS, on = Math.max(0, t - HUNG); return on < swing ? on ** 2 / (2 * swing) / whole : (on - swing / 2) / whole; };

export class Flights {
  private readonly all = new Map<string, Flight>();
  /** What comes back to the hand that threw it: over these places one after the other, at one speed, and it ends at the last. */
  private readonly backs = new Map<string, { readonly since: number; readonly takes: number; readonly from: Spot; readonly over: () => readonly Spot[]; readonly spin: number; /** Where the hands lie on it that never let go. */ readonly grips: ReadonlyMap<string, Spot> | null; at: Spot; v: Spot }>();
  returns(id: string, from: Spot, over: () => readonly Spot[], now: number, takes: number, spin: number, held = false): void { const grips = held ? (this.all.get(id)?.grips ?? this.grips.get(id) ?? null) : null; this.all.delete(id); this.backs.set(id, { since: now, takes, from, over, spin, grips, at: from, v: { x: 0, y: 0 } }); }
  add(id: string, to: string, from: Spot, grips: ReadonlyMap<string, Spot>, now: number, takes: number, spin: number, harm: number, net: (() => Spot) | null = null, comes = false): void { this.backs.delete(id); this.grips.set(id, grips); this.all.set(id, { id, to, since: now, takes, from, grips, on: this.onward(id, now), harm, spin, net, comes, at: from, v: { x: 0, y: 0 }, hit: false }); }
  /** Where the hands lay on each as it was thrown last. */
  private readonly grips = new Map<string, ReadonlyMap<string, Spot>>();
  /** When each last came off what it hit. */
  private readonly hits = new Map<string, number>();
  /** Whether it is flying on from what it has just hit, for the next hit is told a moment after the last. */
  onward(id: string, now: number): boolean { return this.all.has(id) || now - (this.hits.get(id) ?? -Infinity) < ONWARD; }
  has(id: string): boolean { return this.all.has(id) || this.backs.has(id); }
  /**
   * Everything that is on its way, one picture on: what hits now, and what comes off again. `hits`: how far from the middle of what it is thrown at it is
   * when it hits; `far`: how far it is drawn back; `still`: for whoever is spared the way.
   */
  go(now: number, dt: number, place: (id: string) => Spot, hits: (id: string, to: string) => number, far: number, still: boolean): { readonly hit: readonly Hit[]; readonly off: readonly Hit[] } {
    const hit: Hit[] = [], off: Hit[] = [];
    for (const [id, b] of this.backs) {
      const t = (now - b.since) / b.takes, way = [b.from, ...b.over()], legs = way.slice(1).map((p, i) => Math.hypot(p.x - way[i]!.x, p.y - way[i]!.y));
      if (t >= 1) { this.backs.delete(id); continue; }
      let left = still ? 0 : t * legs.reduce((sum, l) => sum + l, 0), i = 0;
      while (i < legs.length - 1 && left > legs[i]!) left -= legs[i++]!;
      const p = way[i]!, q = way[i + 1] ?? p, on = Math.min(1, left / (legs[i] || 1)), at = { x: p.x + (q.x - p.x) * on, y: p.y + (q.y - p.y) * on };
      b.v = { x: (at.x - b.at.x) / dt, y: (at.y - b.at.y) / dt }; b.at = at;
    }
    for (const f of this.all.values()) {
      const t = (now - f.since) / f.takes, p = f.net?.() ?? place(f.to), dx = f.from.x - p.x, dy = f.from.y - p.y, long = Math.hypot(dx, dy) || 1, one = { id: f.id, to: f.to, harm: f.harm, way: { x: -dx / long, y: -dy / long }, kept: f.net !== null };
      if (now - f.since > f.takes + STANDS) { this.all.delete(f.id); this.hits.set(f.id, now); off.push(one); continue; }
      const near = f.net !== null ? 0 : hits(f.id, f.to), end = { x: p.x + (dx / long) * near, y: p.y + (dy / long) * near }, back = f.on ? 0 : up(0, BACK, t) * far * Math.min(1, f.takes / FAR), hangs = { x: f.from.x + (dx / long) * back, y: f.from.y + (dy / long) * back };
      const on = still ? Number(t >= 1) : clamp(f.on ? t : flown(t)), at = { x: hangs.x + (end.x - hangs.x) * on, y: hangs.y + (end.y - hangs.y) * on };
      f.v = { x: (at.x - f.at.x) / dt, y: (at.y - f.at.y) / dt }; f.at = at;
      if (t >= 1 && !f.hit) { f.hit = true; hit.push(one); }
    }
    return { hit, off };
  }
  /** Where it is, and how fast. */
  at(id: string): Spot | null { return (this.all.get(id) ?? this.backs.get(id))?.at ?? null; }
  speed(id: string): Spot { return (this.all.get(id) ?? this.backs.get(id))?.v ?? { x: 0, y: 0 }; }
  /** `now`: when it comes back to them, the hands on it have let go of it from here on, though it is still theirs. */
  grip(hand: string, on: string, now: number): Spot | null { const b = this.backs.get(on), g = b?.grips?.get(hand); if (b !== undefined && g !== undefined) return { x: b.at.x + g.x, y: b.at.y + g.y }; const f = this.all.get(on), q = f?.grips.get(hand); return f === undefined || q === undefined || (f.comes && (f.on || now - f.since > LETS * f.takes)) ? null : { x: f.at.x + q.x, y: f.at.y + q.y }; }
  /** How it lies: a little back while it is drawn back, and turning over once it is let go of. */
  lean(id: string, now: number): number { const b = this.backs.get(id); if (b !== undefined) return b.spin * (1 - clamp((now - b.since) / b.takes)); const f = this.all.get(id); if (f === undefined) return 0; const t = (now - f.since) / f.takes, from = f.on ? 0 : LETS; return f.spin * ((f.on ? 0 : -0.16 * up(0, BACK, t) + 0.16 * up(HUNG, LETS, t)) + clamp((t - from) / (1 - from))); }
  /** Those that are on their way. */
  ids(): readonly string[] { return [...this.all.keys(), ...this.backs.keys()]; }
  clear(): void { this.all.clear(); this.backs.clear(); this.hits.clear(); this.grips.clear(); }
}
