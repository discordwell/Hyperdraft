// A foe on its legs on its way (../gaits.ts), four or two: in from the edge to its place as the beat that brings it says, and
// from one place to another as the stage moves it, its legs going by the ground it covers.

import { GAITS, stepsAt, type Gait, type Goes } from "../gaits.ts";
import { STILL, type Going } from "./foes.ts";

type Way = { readonly goes: Goes; readonly t0: number; readonly ms: number; /** Where it sets out from across the stage (px), if not from the edge. */ readonly from?: number };
/** Where it is, from its place (px), and how it holds itself there. */
export type Walking = { readonly x: number; readonly body: Going };

const smooth = (u: number): number => u*u*(3-2*u);
const wave = (at: number, from: number): number => Math.cos(2*Math.PI*(at-from));
/** Its body so many strides in, `much` of it on its way. */
const bodyAt = (g: Gait, at: number, much: number): Going => (g.leans === undefined ? beastAt(g, at, much) : manAt(g, at, much));
/** A man's: he leans into it, sinks onto each foot as it comes down, and is up over it as the other goes by; his arms go with his far leg. */
function manAt(g: Gait, at: number, much: number): Going {
  const over = wave(2*at, .1), near = wave(at, g.lands.near ?? 0);
  return {
    ...STILL,
    legs: stepsAt(g, at, much),
    stride: g.swings*much*near,
    low: g.low*much,
    up: -g.up*much*(1+over)/2,
    tilt: -(g.leans ?? 0)*much-g.rocks*much*over,
    nod: g.nod*much,
    reach: g.reach*much,
    arm: (g.arms ?? 0)*much*(1-near)/2,
  };
}
function beastAt(g: Gait, at: number, much: number): Going {
  return {
    ...STILL,
    legs: stepsAt(g, at, much),
    stride: g.swings*.7*much*Math.sin(2*Math.PI*at),
    low: g.low*much,
    up: g.up*much*Math.max(0, wave(at, .85)),
    tilt: g.rocks*much*wave(at, 0),
    nod: g.nod*much-g.rocks*.8*much*wave(at, .1),
    reach: g.reach*much,
  };
}
/** It comes to stand over the last of its way. */
const STANDS = .2;
/** What it covers in a stride from one place to another, on four legs and on two, and over how much of the last one it comes to stand (in its heights). */
const STRIDE = { heavy: 1.5, tramps: .7, stands: .5 } as const;

export class Walks {
  private readonly on = new Map<string, Way>();

  /** `who` sets out at `t` for its place, and is there `ms` after. */
  comes(who: string, goes: Goes, t: number, ms: number) { this.on.set(who, { goes, t0: t, ms }); }
  /** When `who` sets out; NaN for one who is not told to. */
  setsOut(who: string): number { return this.on.get(who)?.t0 ?? NaN; }
  /** `who` sets out from `x`, where another waited. */
  setsOutFrom(who: string, x: number) {
    const w = this.on.get(who);
    if (w !== undefined) this.on.set(who, { ...w, from: x });
  }
  clear() { this.on.clear(); }
  /** Whether anybody is on his way in. */
  moving(now: number): boolean { return [...this.on.values()].some(w => now < w.t0+w.ms); }
  isComing(who: string, now: number): boolean {
    const w = this.on.get(who);
    return w !== undefined && now < w.t0+w.ms;
  }

  /** How `who` comes in now to its place at `home`, from the `edge` of the stage or from where another waited; null for one who is not on his way in. */
  at(who: string, now: number, home: number, edge: number): Walking | null {
    const w = this.on.get(who);
    if (w === undefined) return null;
    const u = (now-w.t0)/w.ms, g = GAITS[w.goes];
    if (u >= 1) {
      this.on.delete(who);
      return null;
    }
    const gone = u <= 0 ? 0 : g.along(u);
    return { x: ((w.from ?? edge)-home)*(1-gone), body: bodyAt(g, g.strides*gone, smooth(Math.min(1, (1-Math.max(0, u))/STANDS))) };
  }
}

/** How one holds itself that the stage takes from one place to another and that is still `off` px from there, `tall` px high. */
export function onItsWay(off: number, tall: number, goes: "heavy" | "tramps"): Going {
  const strides = off/(STRIDE[goes]*tall);
  return bodyAt(GAITS[goes], -strides, smooth(Math.min(1, Math.abs(off)/(STRIDE.stands*tall))));
}
