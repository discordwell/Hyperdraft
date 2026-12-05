// A rig read at one moment (SPEC §8.1, §9.6 motion): where the figure's feet
// are, how it leans, which pose shows and what fills it. Breathing and the
// drunk sway run on the client's clock; every other move runs on stage time.
// Pure, so a test can read any frame.

import { skin } from "../shared/theme/skin.ts";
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

/**
 * ui-v2 section 9: a bystander sways 1.5 px either way over 5 s as it breathes; a waiting figure at half that
 * (breathing too at half its depth).
 */
export const IDLE = { swayPx: 1.5, swayPeriod: 5000, waitingShare: 0.5 } as const;

export type Sample = {
  readonly x: number;
  readonly y: number;
  /** Where its feet meet the floor this frame (a walk from a raised spot comes down), which a hop or a bob leaves. */
  readonly ground: number;
  /** Radians, clockwise. */
  readonly rotation: number;
  /** Multipliers on the figure's scale. */
  readonly sx: number;
  readonly sy: number;
  readonly pose: string;
  readonly ink: boolean;
  readonly flash: boolean;
  readonly drain: number;
  readonly pool: number;
  /** Its value, 1 as painted (a bystander a little darker, a waiting figure a fifth). */
  readonly value: number;
  /** A waiting figure's rim, 0 to 1. */
  readonly rim: number;
  /** How much of it shows, 0 to 1. */
  readonly alpha: number;
};

export type SampleOpts = {
  /** The client's clock, for breathing and sway. */
  readonly now: number;
  readonly reduced: boolean;
  readonly drunk: number;
  /** The canvas's scale against 1440 wide, for the idle's pixels. */
  readonly scale?: number;
  /**
   * Whether the idles run (breathing, a bystander's sway, the drunk sway). False on a frozen page (`?frozen=1`, the
   * graphics loop's photographs): every idle at rest, so a picture is the same whenever it is taken.
   */
  readonly idles?: boolean;
};

/** The rig at stage time `t`. Reduced motion keeps the cuts (pose, ink, the lamp) and drops every move. */
export function sample(r: Rig, t: number, o: SampleOpts): Sample {
  const pose = r.pose.at(t);
  if (o.reduced) {
    // No idles and no walks: everyone is where they end, as they end (ui-v2 section 9).
    return { x: r.slot.final(), y: r.feetY, ground: r.feetY, rotation: 0, sx: 1, sy: 1, pose, ink: r.ink.at(t), flash: false, drain: 0, pool: r.pool.final(), value: r.value.final(), rim: r.rim.final(), alpha: r.alpha.final() };
  }
  const squash = r.squash.at(t);
  const grow = r.grow.at(t);
  const idles = o.idles !== false;
  const sway = idles && r.who === "augie" && o.drunk >= SWAY.from && pose === "idle" ? SWAY.radians * Math.sin((o.now / SWAY.period) * Math.PI * 2) : 0;
  // A bystander's slow sway (a waiting figure's at half), on the client's clock like its breathing.
  const idle = !idles || r.kind === "fighter" ? 0 : r.kind === "waiting" ? IDLE.waitingShare : 1;
  const drift = idle * IDLE.swayPx * (o.scale ?? 1) * Math.sin(((o.now + r.phase) / IDLE.swayPeriod) * Math.PI * 2);
  const breathe = !idles ? 1 : r.kind === "waiting" ? 1 + (breath(o.now, r.phase) - 1) * IDLE.waitingShare : breath(o.now, r.phase);
  return {
    x: r.slot.at(t) + r.side * (r.lunge.at(t) - r.knock.at(t)) + shakeAt(t, r.shake) + drift,
    y: r.feetY + r.dy.at(t) + r.lift.at(t) + walkBob(t, r.walk),
    ground: r.feetY + r.dy.at(t),
    rotation: r.side * r.tilt.at(t) + sway,
    sx: (1 + squash * 0.6) * grow,
    sy: (1 - squash) * breathe * grow,
    pose,
    ink: r.ink.at(t),
    flash: r.flash !== null && t >= r.flash.t0 && t < r.flash.t1,
    drain: r.drain.at(t),
    pool: r.pool.at(t),
    value: r.value.at(t),
    rim: r.rim.at(t),
    alpha: r.alpha.at(t),
  };
}
