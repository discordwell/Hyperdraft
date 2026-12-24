// Out of one water into the next, without a cut (the first lesson: lesson/look.tsx): she swims on, and what she has done
// with goes by her, the beaten one, the sea and the sand under it. What comes next swims in after that, and only once it
// is there do its strikes and its numbers stand in the water (live.ts `quiet`).
//
// The water she leaves is its own scene, which goes on by itself while it is still in sight. This file says how far it is by
// now; who of it is drawn is draw.ts's (`goingBy`), and slides.ts moves the sea and the sand.

import type { Board } from "./board.ts";
import { clamp, smooth } from "./measure.ts";
import type { Scene } from "./scene.ts";
import { homes } from "./stand.ts";

export type Onward = { readonly was: Scene; readonly at: number };

/** All of the way, in seconds of the stage's; when the next of the hunt sets out, and how long it takes; when all that is written stands there. */
const WAY = { secs: 1.2, comes: 0.45, in: 0.95 } as const;
export const WRITTEN = 1.25;
/** And how long whoever of hers does not come along takes to be gone. */
const HOME = 0.7;

/** How far the water she leaves has gone by, 0 to 1. */
export const goneBy = (s: Scene): number => (s.way === null ? 1 : smooth(0, WAY.secs, s.clock - s.way.at));

/** The board while somebody is still coming in: nobody's strike is told yet, nor what it would do. */
export const unwritten = (b: Board): Board => ({ ...b, lanes: [], verdict: null, doubt: false, outcome: null, maren: { ...b.maren, after: b.maren.hp } });

const late = (from: number) => (t: number): number => 1 - (1 - clamp((t - from) / (1 - from))) ** 3;

/** The dark of a turn that would kill her lies over all the water: it lifts where she is, and none of it goes by with what she leaves. */
const lit = (was: Scene): void => void Object.assign(was.mood, { dusk: 0, hold: 0 });

/** She sets out from `was`, and everyone of the board that `s` is laid for with her. */
export function setsOut(s: Scene, was: Scene): void {
  if (was.way !== null) was.way = null;
  s.way = { was, at: s.clock };
  Object.assign(s.mood, { dusk: was.mood.dusk, hold: was.mood.hold });
  // Left in the middle of a turn: what would strike there lets go of her.
  if (was.board.lanes.length > 0) was.set(unwritten(was.board));
  lit(was);
  const { m } = s;
  const secs = WAY.comes + WAY.in;
  for (const a of s.actors.values()) {
    const { x, y, rot } = a;
    if (a.side === "hunt") {
      const far = m.W + a.w * 0.6 - x + 60;
      Object.assign(a, { x: x + far, y: y - 30 });
      s.glide(a, { x, y, rot }, secs, late(WAY.comes / secs));
      continue;
    }
    // Hers stay where they are on the glass: the water goes by, and they lean into it.
    const then = was.actor(a.id);
    const from = then === undefined || then.gone ? { x: -a.w, y, rot } : { x: then.x, y: then.y, rot: then.rot };
    const [ahead, lean] = [m.W * (0.045 + 0.02 * a.seed), 0.16];
    Object.assign(a, from);
    s.course(a, (e) => {
      const push = Math.sin(Math.PI * clamp(e * 1.1)) ** 1.4;
      return { x: from.x + (x - from.x) * smooth(0, 1, e) + ahead * push, y: from.y + (y - from.y) * smooth(0, 1, e) - 16 * Math.sin(e * Math.PI * 2 + a.seed * 2), rot: from.rot + (rot - from.rot) * smooth(0, 0.4, e) + lean * push };
    }, WAY.secs * 1.1, (t) => t);
  }
  // Whoever of hers is not in the next water goes down home behind the sand.
  for (const a of was.actors.values()) {
    if (a.side !== "hers" || a.gone || s.actors.has(a.id) || a.on !== null) continue;
    was.glide(a, { x: a.x - 120, y: m.H + a.h * 2, rot: a.rot + 0.7 }, HOME, (t) => t * t);
    was.after(HOME, () => void (a.out = true));
  }
}

/** More of the hunt in the water she is in: all but those who were there (`had`) swim in from the open, one after another. */
export function comeIn(s: Scene, had: ReadonlySet<string>): void {
  const at = homes(s.board, s.m);
  s.board.kin.filter((k) => !had.has(k.fig)).forEach((k, i) => {
    const a = s.actor(k.fig), to = at.get(k.uid);
    if (a === undefined || to === undefined) return;
    Object.assign(a, { x: s.m.W + a.w * 0.7, y: to.y - 26 });
    s.glide(a, to, 0.75, late(0.12 * i));
  });
}

/** A moment on. */
export function stepOnward(s: Scene, dt: number): void {
  if (s.way === null) return;
  s.way.was.step(dt);
  lit(s.way.was);
  const t = s.clock - s.way.at;
  if (t > WAY.secs) return void (s.way = null);
  // What drifts in the water goes by as fast as that does.
  const v = -((goneBy(s) - smooth(0, WAY.secs, t - 0.02)) / 0.02) * s.m.W;
  if (s.dice() < dt * 46) s.bits.push({ kind: "bubble", x: s.m.W * (0.1 + 1.1 * s.dice()), y: s.m.H * (0.08 + 0.84 * s.dice()), vx: v * 1.15, vy: -14, r: 3 + 5 * s.dice(), life: 0.5, age: 0 });
}
