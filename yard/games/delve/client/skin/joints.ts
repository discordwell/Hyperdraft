// What turns a part of a block model about a point of it, and how a figure stands on a frame (cast.ts, men.ts).

import type { Leg } from "../gaits.ts";
import type { Going } from "./foes.ts";
import type { Model } from "./voxels.ts";

/** How a figure holds itself on this frame. All 0: at rest. */
export type Stance = Going & {
  /** What its own rule has it do now, as its art says it (../foe-looks.ts), or "". */
  readonly doing: string;
  /** How far her blows have worn it (0 to 2), for a boss that shows it (boss.ts `picture`). */
  readonly worn: number;
  /** What a picture of it shows: it is struck, it lies, it winds up, it strikes. */
  readonly hit: boolean; readonly down: boolean; readonly lift: boolean; readonly strike: boolean;
};

/** Builds a figure, its feet about the model's corner, facing her. `empty`: what it holds lies somewhere else. */
export type Body = (m: Model, s: Stance, empty: boolean) => void;

/** Its eyes are closed: it is struck, or it lies. */
export const shut = (s: Stance) => s.hit || s.down;

/** How far it is over on its back, from 0 to 1. */
export const over = (s: Stance) => Math.max(0, Math.min(1, (s.spin-20)/50));

/** What `build` adds, turned `deg` about (x, y) in the plane of the stage: above 0 what points at her goes up, and what stands tips back. */
export function about(m: Model, x: number, y: number, deg: number, build: () => void) {
  if (deg === 0) return build();
  const a = -deg*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  m.turn({ o: [x,y,0], axes: [[c,s,0],[-s,c,0],[0,0,1]] }, () => m.joint(-x,-y,0,build));
}

/** A leg that hangs at (x, y): turned as it goes, its foot so far `up` off the ground, or by `deg` where the body stands or strikes. */
export function legAt(m: Model, s: Going, which: Leg, x: number, y: number, deg: number, build: (up: number) => void) {
  const step = s.legs?.[which];
  about(m, x, y, step?.turn ?? deg, () => build(step?.up ?? 0));
}
