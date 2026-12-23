// How the hunts of the Sparks show their rules in the water (the owner, 2026-12-21: "I want to make the mechanic something
// that a human will infer, without text, simply from how the visual elements work"): as many teeth round each that strikes
// the Daggertooth as strike it. Their bodies do the rest (skin/pool/hunt.ts, skin/rivals.ts). What is where is the scene's.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { FIG } from "../shape.tsx";
import { drawFlat } from "./cast.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import type { Pt } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import { eyeAt } from "./size.ts";
import type { G } from "./skin-paint.ts";
import { WATER, dots } from "./skin-paint.ts";
import type { Bite } from "./sparks.ts";
import { farOff, glareAt } from "./sparks.ts";
import { den, hunterSize } from "./stand.ts";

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

/** Ink that hangs where one that jetted was: a cloud of it that rolls, in the outline everything in the water has. */
function ink(g: G, x: number, y: number, r: number, clock: number, full: number): void {
  if (full < 0.02) return;
  const puffs = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 9) * TAU + clock * 0.22;
    const out = r * (i < 9 ? 0.68 : 0.27) * full;
    return { x: x + Math.cos(a) * out * 1.15, y: y + Math.sin(a) * out * 0.86, r: r * (i < 9 ? 0.3 + 0.14 * Math.sin(i * 2.7) ** 2 : 0.44) * full * (1 + 0.07 * Math.sin(clock * 1.7 + i * 1.4)) };
  });
  const all = new Path2D();
  for (const q of puffs) {
    all.moveTo(q.x + q.r, q.y);
    all.arc(q.x, q.y, q.r, 0, TAU);
  }
  g.save();
  g.globalAlpha *= 0.9 * smooth(0, 0.5, full);
  g.strokeStyle = C.ink;
  g.lineWidth = 6;
  g.stroke(all);
  g.fillStyle = "#4b3866";
  g.fill(all);
  g.strokeStyle = "rgba(196,170,224,.55)";
  g.lineCap = "round";
  for (const [i, q] of puffs.entries()) if (i % 2 === 0) {
    g.lineWidth = q.r * 0.13;
    g.beginPath();
    g.arc(q.x, q.y, q.r * 0.62, 3.7, 5);
    g.stroke();
  }
  g.restore();
}

const LIGHT = { at: (a: number): string => `rgba(255,246,178,${a})`, red: (a: number): string => `rgba(255,58,72,${a})` } as const;

/** Where the light of a creature comes from: its eyes. */
function eyesOf(a: Actor): Pt {
  const e = eyeAt(a.art) ?? { x: 0.3, y: 0 };
  const [x, y] = [a.f * e.x * a.w, e.y * a.h];
  const [c, k] = [Math.cos(a.rot), Math.sin(a.rot)];
  return { x: a.x + x * c - y * k, y: a.y + x * k + y * c };
}

/** The light of each Lightfish that shines: on the one behind them, while it is alone; or all of them across one another before it. */
function beams(g: G, s: Scene, H: Actor): void {
  const glare = glareAt(s, H.size.w);
  g.save();
  for (const [uid, q] of s.sparks.beams) {
    const a = s.actor(FIG.foe(uid));
    if (a === undefined) continue;
    const P = eyesOf(a);
    const Q = { x: lerp(H.x - H.w * 0.05, glare.x, clamp(q.cross)), y: lerp(H.y + H.h * 0.05, glare.y, clamp(q.cross)) };
    const d = Math.hypot(Q.x - P.x, Q.y - P.y) || 1;
    const [nx, ny] = [-(Q.y - P.y) / d, (Q.x - P.x) / d];
    // One the plan puts out already fails.
    const fails = s.board.kin.find((k) => k.uid === uid)?.dies != null && !s.board.playing;
    const on = clamp(q.open) * clamp(a.fade) * (fails && !s.calm ? 0.35 + 0.35 * Math.sin(s.clock * 13 + uid) : 1);
    const wide = lerp(74, 34, clamp(q.cross));
    // Past where they cross it goes on a little, and is gone.
    const far = 1 + (60 / d) * clamp(q.cross);
    const f = g.createLinearGradient(P.x, P.y, lerp(P.x, Q.x, far), lerp(P.y, Q.y, far));
    f.addColorStop(0, LIGHT.at(0.85 * on));
    f.addColorStop(0.2, LIGHT.at(0.42 * on));
    f.addColorStop(1 / far - 0.001, LIGHT.at(0.4 * on));
    f.addColorStop(1, LIGHT.at(0));
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(P.x + nx * 5, P.y + ny * 5);
    g.lineTo(lerp(P.x, Q.x, far) + nx * wide * far, lerp(P.y, Q.y, far) + ny * wide * far);
    g.lineTo(lerp(P.x, Q.x, far) - nx * wide * far, lerp(P.y, Q.y, far) - ny * wide * far);
    g.lineTo(P.x - nx * 5, P.y - ny * 5);
    g.closePath();
    g.fill();
  }
  g.restore();
}

/** The glare where they cross, before the one nobody can see for it; of that one, its own red light and no more. */
function dazzled(g: G, s: Scene, H: Actor): void {
  const on = clamp(s.sparks.glare.hides) * clamp(H.fade);
  if (on < 0.02) return;
  const at = glareAt(s, H.size.w);
  const r = 96 + 5 * Math.min(6, s.sparks.beams.size) + (s.calm ? 0 : 4 * Math.sin(s.clock * 5.3));
  g.save();
  g.globalAlpha *= on;
  const f = g.createRadialGradient(at.x, at.y, 4, at.x, at.y, r);
  f.addColorStop(0, "rgba(255,255,240,1)");
  f.addColorStop(0.3, LIGHT.at(0.92));
  f.addColorStop(0.62, LIGHT.at(0.42));
  f.addColorStop(1, LIGHT.at(0));
  g.fillStyle = f;
  g.beginPath();
  g.arc(at.x, at.y, r, 0, TAU);
  g.fill();
  // It stands in the eyes: spokes of it, that turn.
  g.strokeStyle = "rgba(255,255,240,.9)";
  g.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + s.clock * 0.16;
    const long = r * (i % 2 === 0 ? 0.86 : 0.6) * (1 + (s.calm ? 0 : 0.08 * Math.sin(s.clock * 6 + i * 2)));
    g.lineWidth = i % 2 === 0 ? 4 : 2.6;
    g.beginPath();
    g.moveTo(at.x + Math.cos(a) * r * 0.34, at.y + Math.sin(a) * r * 0.34);
    g.lineTo(at.x + Math.cos(a) * long, at.y + Math.sin(a) * long);
    g.stroke();
  }
  if (s.tip !== null) {
    const q = s.tip;
    const beat = 1 + (s.calm ? 0 : 0.12 * Math.sin(s.clock * 2.4));
    const e = g.createRadialGradient(q.x, q.y, 2, q.x, q.y, 62 * beat);
    e.addColorStop(0, "rgba(255,190,176,1)");
    e.addColorStop(0.16, LIGHT.red(1));
    e.addColorStop(0.3, LIGHT.red(0.55));
    e.addColorStop(1, LIGHT.red(0));
    g.fillStyle = e;
    g.beginPath();
    g.arc(q.x, q.y, 62 * beat, 0, TAU);
    g.fill();
  }
  g.restore();
}

/** Under the animals. */
export function paintSparksUnder(g: G, s: Scene, act: Act): void {
  const me = s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig);
  if (me !== undefined && s.sparks.beams.size > 0) beams(g, s, me);
  const lair = den(s.board, s.m);
  const { jet } = s.sparks;
  ink(g, lair.x - 10, lair.y + 14, 92, s.clock, Math.max(clamp(jet.ink), 0.62 * clamp(jet.soon)));
  // By then it will be as far off as it goes: its shape goes there, and waits.
  const H = s.board.hunter;
  if (H === null || jet.soon < 0.03) return;
  const to = farOff(s.m);
  const u = smooth(0, 1, jet.soon);
  const size = hunterSize(s.board);
  const [x, y] = [lerp(lair.x, to.x, u), lerp(lair.y, to.y, u)];
  dots(g, { x: lair.x + 20, y: lair.y - 60 }, { x: to.x, y: to.y }, 20, s.clock * 2, C.foam, u);
  drawFlat(g, { art: H.art, x, y, h: size.h * lerp(1, to.s, u) * 1.1, rot: 0.5 * u, f: -1, roll: 0 }, act, 0.9 * u, C.foam);
  drawFlat(g, { art: H.art, x, y, h: size.h * lerp(1, to.s, u), rot: 0.5 * u, f: -1, roll: 0 }, act, u);
}

/** Over the animals. */
export function paintSparksOver(g: G, s: Scene): void {
  const me = s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig);
  if (me !== undefined) dazzled(g, s, me);
  for (const [id, q] of s.sparks.bites) {
    const a = s.actor(FIG.follower(id));
    if (a !== undefined && !a.gone) jaw(g, a, q, s.clock, s.calm);
  }
}
