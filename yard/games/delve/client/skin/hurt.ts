// How she stands with little health left (2026-12-23, as asked: "Under a third she stoops, her helmet lamp gutters, a low
// heart every 2 s"): bowed over her free hand, breathing hard, her lamp low and now and then nearly out.

import { noise } from "./voxels.ts";
import { CHANNELS, type Body } from "./wren.ts";

/** Whether `hp` of `most` is so little. */
export const isLow = (hp: number, most: number): boolean => hp * 3 < most;

/** What it does to any way she stands. */
const STOOPS: Partial<Body> = { y: -1.6, lean: 17, nod: 15, hy: -1.5, hx: 1.5, gx: 6, gy: -.5, gz: -3, bx: -1.5, fx: 1, s1: 40, bag: -.5 };
/** Her breath: how long (ms) one takes, and what it moves. */
const BREATH = 1500;
const HEAVES: Partial<Body> = { y: .35, lean: -3.5, nod: -3 };
/** How long (ms) she takes to sink into it, and to stand up again. */
export const SINKS = 260;

/** A pose with `much` (0 to 1) of the stoop in it, `t` ms on in her breath. */
export function stooped(body: Body, much: number, t: number): Body {
  if (much <= 0) return body;
  const breath = .5-.5*Math.cos(t/BREATH*2*Math.PI);
  return Object.fromEntries(CHANNELS.map(k => [k, body[k]+((STOOPS[k] ?? 0)+(HEAVES[k] ?? 0)*breath)*much])) as Body;
}

/** How far her lamp is down at `t` (`Body.lamp`): it burns low, and in one second of three it flickers. */
export function gutters(t: number): number {
  if (noise(Math.floor(t/1000), 3)%3 !== 0) return .5;
  return [.5, 0, 1, .5, 1][noise(Math.floor(t/110), 5)%5]!;
}
