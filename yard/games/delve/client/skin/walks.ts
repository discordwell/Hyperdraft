// A foe on its legs on its way (../gaits.ts), four or two: in from the edge to its place as the beat that brings it says, and
// from one place to another as the stage moves it, its legs going by the ground it covers.

import { GAITS, HAULS, stepsAt, type Gait, type Goes } from "../gaits.ts";
import { STILL, between, type Blow, type Going } from "./foes.ts";
import { haulsAt } from "./hauls.ts";

type Way = { readonly goes: Goes | "hauls"; readonly t0: number; readonly ms: number; /** Where it sets out from across the stage (px), if not from the edge. */ readonly from?: number };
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
  /** Who goes home from a blow by a way of his own: from when, and from how far (px). */
  private readonly back = new Map<string, { readonly t0: number; readonly off: number }>();
  /** How far into his way each one was as the stage last asked (`since`), ms. */
  private readonly told = new Map<string, number>();

  /** `who` sets out at `t` for its place, and is there `ms` after. */
  comes(who: string, goes: Goes | "hauls", t: number, ms: number) { this.on.set(who, { goes, t0: t, ms }); }
  /** `who` sets out for home at `t`, `off` px from there. */
  goesHome(who: string, t: number, off: number) { this.back.set(who, { t0: t, off }); }
  /** When `who` last set out for home; NaN for one who never did. */
  setOutHome(who: string): number { return this.back.get(who)?.t0 ?? NaN; }
  /** The moments of his way that went by since this was last asked, `gone` ms into it: what is done at each is done once, and what a page that slept slept through is not made up for. */
  since(who: string, gone: number): (at: number) => boolean {
    const last = this.told.get(who) ?? 0, from = Math.max(last > gone ? 0 : last, gone-SLEPT);
    this.told.set(who, gone);
    return at => at > from && at <= gone;
  }
  /** When `who` sets out; NaN for one who is not told to. */
  setsOut(who: string): number { return this.on.get(who)?.t0 ?? NaN; }
  /** `who` sets out from `x`, where another waited. */
  setsOutFrom(who: string, x: number) {
    const w = this.on.get(who);
    if (w !== undefined) this.on.set(who, { ...w, from: x });
  }
  clear() { this.on.clear(); this.back.clear(); this.told.clear(); }
  /** Whether anybody is on his way in, or home. */
  moving(now: number): boolean { return [...this.on.values()].some(w => now < w.t0+w.ms) || [...this.back.values()].some(w => now < w.t0+HAULS.home.ms); }
  isComing(who: string, now: number): boolean {
    const w = this.on.get(who);
    return w !== undefined && now < w.t0+w.ms;
  }

  /** How `who` comes in now to its place at `home`, from the `edge` of the stage or from where another waited, its cells `cell` px; null for one who is not on his way in. */
  at(who: string, now: number, home: number, edge: number, cell: number): Walking | null {
    const w = this.on.get(who);
    if (w === undefined) return null;
    const u = (now-w.t0)/w.ms;
    if (u >= 1) {
      this.on.delete(who);
      return null;
    }
    if (w.goes === "hauls") {
      const { x, body } = haulsAt(HAULS.in, Math.max(0, now-w.t0), ((w.from ?? edge)-home)/cell);
      return { x: x*cell, body };
    }
    const g = GAITS[w.goes];
    const gone = u <= 0 ? 0 : g.along(u);
    return { x: ((w.from ?? edge)-home)*(1-gone), body: bodyAt(g, g.strides*gone, smooth(Math.min(1, (1-Math.max(0, u))/STANDS))) };
  }
  /** How `who` goes home now by his own way, out of what his `blow` has left of him; null for one who is home, or goes as the stage has him go. */
  homeward(who: string, now: number, cell: number, blow: Blow): Walking | null {
    const w = this.back.get(who), t = now-(w?.t0 ?? now);
    if (w === undefined || t < 0 || t >= HAULS.home.ms) return null;
    const { x, body } = haulsAt(HAULS.home, t, w.off/cell);
    const { legs, sets, ...his } = body, much = Math.min(1, t/TAKES_UP);
    return { x: x*cell, body: { ...between(blow, his, much), legs: legs!, sets: { ...sets!, much } } };
  }
}

/** How far through the Foreman's way home his arm is his own again: the blow's last goes over into it, ms. */
const TAKES_UP = 130;
/** Two pictures further apart than this (ms) had the page asleep between them. */
const SLEPT = 150;

/** How one holds itself that the stage takes from one place to another and that is still `off` px from there, `tall` px high. */
export function onItsWay(off: number, tall: number, goes: "heavy" | "tramps"): Going {
  const strides = off/(STRIDE[goes]*tall);
  return bodyAt(GAITS[goes], -strides, smooth(Math.min(1, Math.abs(off)/(STRIDE.stands*tall))));
}
