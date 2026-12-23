// How the hunts of the Sparks show their rules in the water (the owner, 2026-12-21: "I want to make the mechanic something
// that a human will infer, without text, simply from how the visual elements work"): as many teeth round each that strikes
// the Daggertooth as strike it. Their bodies do the rest (skin/pool/hunt.ts, skin/rivals.ts). What is where is the scene's.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { FIG } from "../shape.tsx";
import { clamp, lerp } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { WATER } from "./skin-paint.ts";
import type { Bite } from "./sparks.ts";

/** One long tooth, its point at (x, y), standing back from there the way `rot` points. */
function fang(g: G, x: number, y: number, rot: number, long: number, alpha: number): void {
  if (alpha < 0.02 || long < 2) return;
  const w = long * 0.2;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(long * 0.55, -w * 0.5, long, -w);
  g.quadraticCurveTo(long * 1.1, 0, long, w);
  g.quadraticCurveTo(long * 0.6, w * 0.9, 0, 0);
  g.closePath();
  g.lineJoin = "round";
  g.strokeStyle = C.ink;
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = C.foam;
  g.fill();
  g.beginPath();
  g.moveTo(long * 0.3, w * 0.24);
  g.quadraticCurveTo(long * 0.62, w * 0.62, long * 0.95, w * 0.6);
  g.strokeStyle = WATER.pale;
  g.lineWidth = 2.4;
  g.stroke();
  g.restore();
}

/** The Daggertooth's own coat, of which the jaw over each that strikes it is a shade. */
const JAW = { coat: "#a3b4c6", back: "#50607e" } as const;

/** Over one that strikes, the jaw that will shut on it, with as many teeth in it as strike: they shut on all of them together. */
function jaw(g: G, a: Actor, q: Bite, clock: number, calm: boolean): void {
  const all = Math.ceil(q.n - 0.05);
  const [open, shut] = [clamp(q.open), clamp(q.shut)];
  if (all < 1 || open < 0.03) return;
  // Where they swim one over another it is a smaller one, so that it covers nobody.
  const k0 = lerp(1, 0.6, clamp(a.beside));
  const wide = Math.max(a.w * 0.84, 62 + 15 * all) * lerp(1, 0.78, clamp(a.beside));
  const long = Math.min(38 * k0, wide / 3);
  // It opens and closes a little on nothing while it waits.
  const waits = calm ? 0 : 5 * Math.max(0, Math.sin(clock * 2.4 + a.seed)) ** 4;
  const [c, k] = [Math.cos(a.rot), Math.sin(a.rot)];
  const up = lerp(a.h * 0.5 + long * 0.72 - waits + 26 * (1 - open), a.h * 0.2 + long * 0.5, shut);
  g.save();
  g.globalAlpha *= open * clamp(a.fade);
  g.translate(a.x + a.w * 0.06 * c + up * k, a.y - up * c);
  g.rotate(a.rot * 0.6);
  // Over the middle of what it bites it stands highest.
  const arch = (x: number): number => 0.2 * long * ((2 * x) / wide) ** 2;
  for (let i = 0; i < all; i++) {
    const x = ((i + 0.5) / all - 0.5) * wide * 0.84;
    const here = clamp(q.n - i);
    fang(g, x + 3, arch(x) + long * here, -Math.PI / 2 - 0.1, long * here, 1);
  }
  g.lineCap = "round";
  for (const [col, w, y] of [[C.ink, 16, 0], [JAW.coat, 11, 0], [JAW.back, 4.5, -2.6]] as const) {
    g.strokeStyle = col;
    g.lineWidth = w * k0;
    g.beginPath();
    g.moveTo(-wide / 2, arch(wide / 2) + y);
    g.quadraticCurveTo(0, -arch(wide / 2) + y, wide / 2, arch(wide / 2) + y);
    g.stroke();
  }
  g.restore();
}

/** Over the animals. */
export function paintSparksOver(g: G, s: Scene, _act: Act): void {
  for (const [id, q] of s.sparks.bites) {
    const a = s.actor(FIG.follower(id));
    if (a !== undefined && !a.gone) jaw(g, a, q, s.clock, s.calm);
  }
}
