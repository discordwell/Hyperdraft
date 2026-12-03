// A rig read at one moment (SPEC §8.1, §9.6 motion): where the figure's feet
// are, how it leans, which pose shows and what fills it. Breathing and the
// drunk sway run on the client's clock; every other move runs on stage time.
// Pure, so a test can read any frame.

import { skin } from "../shared/theme/skin-a.ts";
import type { Rig } from "./director.ts";

/** Breathing: a vertical scale of 1.2% over 3.2 s. */
export function breath(now: number, phase: number): number {
  const m = skin.motion;
  return 1 + m.breathScale * 0.5 * (1 + Math.sin(((now + phase) / m.breathPeriod) * Math.PI * 2));
}

/** A shake of `amp` pixels, alternating every 30 ms and dying away. */
export function shakeAt(t: number, s: { readonly t0: number; readonly ms: number; readonly amp: number } | null): number {
  if (s === null) return 0;
  const u = t - s.t0;
  if (u < 0 || u >= s.ms) return 0;
  return (Math.floor(u / 30) % 2 === 0 ? 1 : -1) * s.amp * (1 - u / s.ms);
}

/** The step bob of a walk: the feet leave the floor and land, never sink under it. */
export function walkBob(t: number, w: Rig["walk"]): number {
  if (w === null || t < w.t0 || t >= w.t1) return 0;
  return -Math.abs(Math.sin(((t - w.t0) / w.period) * Math.PI)) * w.amp;
}

/** SPEC §8.2: Drunk 3 or more sways Augie's idle by 2 degrees. */
export const SWAY = { from: 3, radians: (2 * Math.PI) / 180, period: 2600 } as const;

export type Sample = {
  readonly x: number;
  readonly y: number;
  /** Radians, clockwise. */
  readonly rotation: number;
  /** Multipliers on the figure's scale. */
  readonly sx: number;
  readonly sy: number;
  readonly pose: string;
  readonly ink: boolean;
  readonly flash: boolean;
  readonly drain: number;
  /** The figure faces away from the fight. */
  readonly turned: boolean;
  readonly pool: number;
  /** The slot's width the figure fits. */
  readonly fit: number;
};

export type SampleOpts = {
  /** The client's clock, for breathing and sway. */
  readonly now: number;
  readonly reduced: boolean;
  readonly drunk: number;
};

/** The rig at stage time `t`. Reduced motion keeps the cuts (pose, ink, the lamp) and drops every move. */
export function sample(r: Rig, t: number, o: SampleOpts): Sample {
  const pose = r.pose.at(t);
  if (o.reduced) {
    return { x: r.slot.final(), y: r.feetY, rotation: 0, sx: 1, sy: 1, pose, ink: r.ink.at(t), flash: false, drain: 0, turned: r.turned.at(t), pool: r.pool.final(), fit: r.fit.final() };
  }
  const squash = r.squash.at(t);
  const sway = r.who === "augie" && o.drunk >= SWAY.from && pose === "idle" ? SWAY.radians * Math.sin((o.now / SWAY.period) * Math.PI * 2) : 0;
  return {
    x: r.slot.at(t) + r.side * (r.lunge.at(t) - r.knock.at(t)) + shakeAt(t, r.shake),
    y: r.feetY + r.lift.at(t) + walkBob(t, r.walk),
    rotation: r.side * r.tilt.at(t) + sway,
    sx: 1 + squash * 0.6,
    sy: (1 - squash) * breath(o.now, r.phase),
    pose,
    ink: r.ink.at(t),
    flash: r.flash !== null && t >= r.flash.t0 && t < r.flash.t1,
    drain: r.drain.at(t),
    turned: r.turned.at(t),
    pool: r.pool.at(t),
    fit: r.fit.at(t),
  };
}
