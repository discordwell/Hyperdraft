// How she is with little health left (2026-12-23, as asked: "Under a third she stoops, her helmet lamp gutters", and
// "Near death it is breath and lamp, no heart"): bowed over her free hand, breathing hard, her lamp low and now and then
// nearly out. One hears what one sees: her breath with her chest, and the flame as it flickers.

import type { DelveSound } from "../../audio/cues.ts";
import { noise } from "./voxels.ts";
import { CHANNELS, type Body } from "./wren.ts";

/** Whether `hp` of `most` is so little. */
export const isLow = (hp: number, most: number): boolean => hp * 3 < most;

/** What it does to any way she stands. */
const STOOPS: Partial<Body> = { y: -1.6, lean: 17, nod: 15, hy: -1.5, hx: 1.5, gx: 6, gy: -.5, gz: -3, bx: -1.5, fx: 1, s1: 40, bag: -.5 };
/** All of it goes by a step (ms): what is heard begins on one (`heardAt`). */
export const STEP = 500;
/** Her breath: how many steps one takes, and what it moves. Her chest rises for the first half of it. */
const BREATH = 3;
const HEAVES: Partial<Body> = { y: .35, lean: -3.5, nod: -3 };
/** How long (ms) she takes to sink into it, and to stand up again. */
export const SINKS = 260;

/** A pose with `much` (0 to 1) of the stoop in it, `t` ms on in her breath. */
export function stooped(body: Body, much: number, t: number): Body {
  if (much <= 0) return body;
  const breath = .5-.5*Math.cos(t/(BREATH*STEP)*2*Math.PI);
  return Object.fromEntries(CHANNELS.map(k => [k, body[k]+((STOOPS[k] ?? 0)+(HEAVES[k] ?? 0)*breath)*much])) as Body;
}

/** Whether her lamp flickers in the `n`th of its spells, of `SPELL` steps each: in one of three. */
const SPELL = 2;
const flickers = (n: number): boolean => noise(n, 3)%3 === 0;

/** How far her lamp is down at `t` (`Body.lamp`): it burns low, and now and then it flickers. */
export function gutters(t: number): number {
  if (!flickers(Math.floor(t/(SPELL*STEP)))) return .5;
  return [.5, 0, 1, .5, 1][noise(Math.floor(t/110), 5)%5]!;
}

/** What begins to be heard at the `n`th step: her breath in as her chest begins to rise, the one out a step later, and the flame as her lamp begins to flicker, which it does not where nothing moves. */
export function heardAt(n: number, moves: boolean): readonly DelveSound[] {
  const breath = n%BREATH;
  return [...(breath === 0 ? ["hero.breath.in"] as const : breath === 1 ? ["hero.breath.out"] as const : []), ...(moves && n%SPELL === 0 && flickers(n/SPELL) ? ["hero.lamp"] as const : [])];
}
