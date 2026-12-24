// How the hunts of the Sparks show their rules in the water (the owner, 2026-12-21: "I want to make the mechanic something
// that a human will infer, without text, simply from how the visual elements work"): as many teeth round each that strikes
// the Daggertooth as strike it, the ink the Long Arms jet off in, the glare a Red Light is lost behind, a thread from each
// of hers to the Fangtooth's mouth, the hook round who becomes a Pram, the lamps her ink lights. Their bodies do
// the rest (skin/pool/hunt.ts, skin/rivals.ts). What is where is the scene's (sparks.ts).

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { figureOf } from "../../skin/roster.ts";
import { FIG } from "../shape.tsx";
import { drawFlat } from "./cast.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";
import type { Pt } from "./measure.ts";
import type { Actor, LaneNow, Scene } from "./scene.ts";
import { eyeAt, sizeOf } from "./size.ts";
import { redEyes } from "./skin-own.ts";
import type { G } from "./skin-paint.ts";
import { WATER, dots, tentacle } from "./skin-paint.ts";
import type { Bite } from "./sparks.ts";
import { PRAMS, farOff, glareAt, lampAt, owedBy, takesPrams } from "./sparks.ts";
import { MAREN, byHunter, den, fishSize, hunterSize, hunterTag } from "./stand.ts";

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

/** What the Fangtooth sees: a thread from each of hers to its mouth, and what it has of each of them going up it. */
function looks(g: G, s: Scene, H: Actor): void {
  const { clock } = s;
  g.save();
  g.lineCap = "round";
  let i = 0;
  for (const [id, q] of s.sparks.crowd) {
    const a = s.actor(FIG.follower(id));
    const k = i++;
    if (a === undefined || a.gone) continue;
    const on = clamp(q.open) * clamp(a.fade) * clamp(H.fade) * (1 - clamp(H.dead));
    const lit = clamp(q.lit);
    const A = { x: a.x + a.w * 0.36, y: a.y - a.h * 0.22 };
    const B = { x: H.x - H.w * 0.34, y: H.y + H.h * 0.06 + 7 * (k - 2) };
    const lift = 34 + 0.05 * Math.abs(B.x - A.x) + 12 * (k % 3);
    const at = (u: number): Pt => {
      const v = 1 - u;
      const w = 7 * Math.sin(u * 15 - clock * 3 + k * 1.7) * Math.sin(Math.PI * u);
      return { x: v ** 3 * A.x + 3 * v * v * u * lerp(A.x, B.x, 0.34) + 3 * v * u * u * lerp(A.x, B.x, 0.7) + u ** 3 * B.x, y: Math.max(8, v ** 3 * A.y + 3 * v * v * u * (A.y - lift) + 3 * v * u * u * (B.y - lift) + u ** 3 * B.y + w) };
    };
    g.strokeStyle = WATER.hers;
    for (const [w, by] of [[7, 0.16 + 0.4 * lit], [2.4, 0.62 + 0.38 * lit]] as const) {
      g.globalAlpha = by * on;
      g.lineWidth = w;
      g.beginPath();
      for (let j = 0; j <= 48; j++) {
        const p = at(j / 48);
        if (j === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      }
      g.stroke();
    }
    g.fillStyle = WATER.onHer;
    for (let j = 0; j < 5; j++) {
      const u = (clock * 0.2 + j / 5 + k * 0.13) % 1;
      const p = at(u);
      g.globalAlpha = on * smooth(0, 0.08, u) * smooth(1, 0.92, u);
      g.beginPath();
      g.arc(p.x, p.y, 3.6 + 2 * lit, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

/** How far along its way the number of a strike of the hunter's stands: at its start, and before the strike once that comes down (pins.ts). */
const numberAt = (s: Scene, l: LaneNow): number => Math.max(hunterTag(s.board, s.m), l.came > 0 ? l.came + 64 : 0);

/** Each of them again in every one of its strikes, small, behind the number: that is what it is stronger by. */
function counted(g: G, s: Scene, act: Act): void {
  for (const l of s.lanes.values()) {
    if (!byHunter(l.way.lane.ref) || l.way.lane.hidden || l.open < 0.05 || l.done) continue;
    const { way, wide } = l.way;
    const from = hunterTag(s.board, s.m);
    const gone = numberAt(s, l);
    const room = Math.min(clamp(l.stop, 20, way.len), way.len * 0.62) - from - 60;
    const gap = Math.min(47, room / Math.max(1, s.sparks.crowd.size));
    let i = 0;
    for (const q of s.sparks.crowd.values()) {
      const at = from + 58 + gap * i++;
      // The strike takes them up as it comes past.
      if (at < gone + 20) continue;
      const p = along(way, at);
      const h = Math.min(wide * 0.62, (gap * 0.86 * fishSize(q).h) / fishSize(q).w) * clamp(q.open, 0, 1.3) * (1 + 0.5 * clamp(q.lit));
      const shape = { art: q.art, x: p.x, y: p.y + (s.calm ? 0 : 1.6 * Math.sin(s.clock * 3 + i)), h, rot: Math.atan2(-p.dy, -p.dx), f: -1, roll: 0 };
      // In a light of its own, for the dark ones.
      for (const [dx, dy] of [[-1.8, 0], [1.8, 0], [0, -1.8], [0, 1.8]] as const) drawFlat(g, { ...shape, x: shape.x + dx, y: shape.y + dy }, act, clamp(l.open), WATER.onHer);
      drawFlat(g, shape, act, clamp(l.open));
    }
  }
}

/** A lamp as the Dragonfish hangs one out: a drop of light on a thread, with her ink round it. */
function lamp(g: G, x: number, y: number, r: number, on: number, clock: number): void {
  if (on < 0.03) return;
  g.save();
  g.globalAlpha *= clamp(on);
  const beat = 1 + 0.07 * Math.sin(clock * 3.1 + x);
  const f = g.createRadialGradient(x, y, r * 0.3, x, y, r * 3 * beat);
  f.addColorStop(0, "rgba(255,120,96,.72)");
  f.addColorStop(1, "rgba(255,90,80,0)");
  g.fillStyle = f;
  g.beginPath();
  g.arc(x, y, r * 3 * beat, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(x, y - r * 1.5);
  g.bezierCurveTo(x + r * 1.5, y - r * 0.4, x + r * 1.05, y + r, x, y + r);
  g.bezierCurveTo(x - r * 1.05, y + r, x - r * 1.5, y - r * 0.4, x, y - r * 1.5);
  g.strokeStyle = C.ink;
  g.lineWidth = Math.max(3, r * 0.34);
  g.stroke();
  // Red all round and white in the middle: a white one is a pearl.
  g.fillStyle = LAMP.glass;
  g.fill();
  g.fillStyle = "rgba(255,250,226,.96)";
  g.beginPath();
  g.ellipse(x, y + r * 0.16, r * 0.44, r * 0.56, 0, 0, TAU);
  g.fill();
  g.restore();
}

/** Those her ink has lit, and it keeps for its next turn: a string of them out of its jaws. */
function hung(g: G, s: Scene, H: Actor): void {
  const { lamps } = s.sparks;
  const at = lamps.map((q, i): Pt => {
    const p = lampAt(H, i, lamps.length);
    return { x: p.x + (s.calm ? 0 : 3 * Math.sin(s.clock * 1.6 + i * 1.3)), y: p.y - 22 * (1 - clamp(q.on * 2)) };
  });
  g.save();
  g.globalAlpha *= clamp(H.fade) * (1 - clamp(H.dead));
  g.lineCap = "round";
  let from = { x: H.x - H.w * 0.4, y: H.y - H.h * 0.02 };
  at.forEach((p, i) => {
    const to = { x: p.x, y: p.y - 15 };
    for (const [w, col] of [[5, C.ink], [2, LAMP.thread]] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.quadraticCurveTo((from.x + to.x) / 2, Math.max(from.y, to.y) + 9, to.x, to.y);
      g.stroke();
    }
    from = to;
    lamp(g, p.x, p.y, 12, lamps[i]!.on, s.clock + i);
  });
  g.restore();
}
const LAMP = { thread: "#ff9b86", glass: "#ff6a52" } as const;

/** In each strike that is owed for something she did, what that was, behind the number: a lamp her ink lit, or the one it ate. */
function owed(g: G, s: Scene, act: Act): void {
  for (const l of s.lanes.values()) {
    const by = owedBy(l.way.lane);
    if (by === undefined || l.way.lane.hidden || l.open < 0.05 || l.done) continue;
    const { way, wide } = l.way;
    const from = numberAt(s, l);
    if (clamp(l.stop, 20, way.len) < from + 92) continue;
    const p = along(way, from + 54);
    if (by === "lamp") {
      lamp(g, p.x, p.y + 2, clamp(wide * 0.34, 9, 15), clamp(l.open), s.clock);
      continue;
    }
    // Pale in pale water, it is drawn in ink all round; past the number and its two sides it has the way to itself.
    const size = sizeOf(SQUID, "kin");
    const q = along(way, from + 66);
    const h = Math.min(wide * 1.15, (76 * size.h) / size.w) * clamp(l.open);
    const shape = { art: SQUID, x: q.x, y: q.y + (s.calm ? 0 : 1.6 * Math.sin(s.clock * 3 + p.y)), h, rot: Math.atan2(-q.dy, -q.dx), f: -1, roll: 0 };
    for (const [dx, dy] of [[-2.4, 0], [2.4, 0], [0, -2.4], [0, 2.4], [-1.7, -1.7], [1.7, 1.7], [-1.7, 1.7], [1.7, -1.7]] as const) drawFlat(g, { ...shape, x: shape.x + dx, y: shape.y + dy }, act, clamp(l.open), C.ink);
    drawFlat(g, shape, act, clamp(l.open));
  }
}
const SQUID = figureOf("foe", "kin-squid-2");

const BUG = { shell: "#c4e2e4", shade: "#8fb2c9", claw: "#f0596a", light: "#ffb0ae" } as const;

/** The Pram Bug's hook: out of the bug, over the water between them, and onto the smallest of hers. */
function hook(g: G, s: Scene, H: Actor): void {
  const { hook: q } = s.sparks;
  if (q.who === null || q.way < 0.03) return;
  const from = { x: H.x - H.w * 0.3, y: H.y - H.h * 0.12 };
  const { m } = s;
  // Behind Maren it goes for that one round her: over her head, or under her and her life to those lowest down.
  const behind = q.x < m.maren.x;
  const under = q.y > (behind ? m.maren.y : H.y) + 40;
  const size = s.actor(q.who);
  // It stops over that one's back, or before it, and the claws go round it.
  const T = { x: q.x + (size?.w ?? 60) * 0.3, y: q.y + (under ? -0.44 : -0.46) * (size?.h ?? 50) - 6 };
  const mid = { x: lerp(from.x, T.x, 0.5), y: under ? Math.max(from.y, T.y) + 34 : Math.max(14, Math.min(from.y, T.y) - 110) };
  if (behind) {
    const u = (m.maren.x - from.x) / (T.x - from.x);
    const there = under ? m.marenBar.y + 74 : m.maren.y - MAREN().h / 2 - 48;
    const y = (there - (1 - u) ** 2 * from.y - u * u * T.y) / (2 * u * (1 - u));
    mid.y = under ? Math.max(mid.y, y) : Math.min(mid.y, y);
  }
  const at = (u: number): Pt => ({ x: (1 - u) ** 2 * from.x + 2 * u * (1 - u) * mid.x + u * u * T.x, y: (1 - u) ** 2 * from.y + 2 * u * (1 - u) * mid.y + u * u * T.y });
  const way = clamp(q.way);
  const joints = [0, 0.36, 0.72, 1].map((u) => at(u * way));
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  // Jointed, as its legs are.
  for (const [col, more] of [[C.ink, 5], [BUG.shell, 0], [BUG.shade, -8]] as const) {
    g.strokeStyle = col;
    for (let i = 0; i < 3; i++) {
      g.lineWidth = Math.max(1.6, 15 - 2.6 * i + more);
      g.beginPath();
      g.moveTo(joints[i]!.x, joints[i]!.y + (more < 0 ? 3 : 0));
      g.lineTo(joints[i + 1]!.x, joints[i + 1]!.y + (more < 0 ? 3 : 0));
      g.stroke();
    }
  }
  for (const p of joints.slice(1, 3)) {
    g.fillStyle = BUG.shade;
    g.strokeStyle = C.ink;
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(p.x, p.y, 7.6, 0, TAU);
    g.fill();
    g.stroke();
  }
  // Two claws at the end of it, that open and close on nothing till they have somebody.
  const E = joints[3]!;
  const before = joints[2]!;
  const waits = s.calm ? 0.5 : 0.5 + 0.5 * Math.sin(s.clock * 4.4);
  const gape = lerp(0.62 + 0.22 * waits, 0.16, clamp(q.shut));
  g.translate(E.x, E.y);
  g.rotate(Math.atan2(E.y - before.y, E.x - before.x) * 0.35 + (Math.PI / 2 + 0.5) * 0.65);
  const long = clamp((size?.h ?? 50) * 0.72, 34, 62);
  for (const side of [1, -1]) {
    g.save();
    g.rotate(side * gape);
    for (const [col, w] of [[C.ink, 15], [BUG.claw, 10], [BUG.light, 3]] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(long * 0.62, side * long * 0.2, long, -side * long * 0.3);
      g.stroke();
    }
    g.restore();
  }
  g.restore();
}

/** The two Prams it can push at once, beside it: a barrel each, empty, or with whoever is its Pram now looking out; the next one it would fill is pale. */
function prams(g: G, s: Scene, H: Actor, act: Act): void {
  const stand = s.board.kin.filter((k) => k.glass && !s.past.dead.has(k.fig) && s.actor(k.fig)?.gone !== true).map((k) => k.art);
  const soon = s.board.fish.filter((f) => f.goes === "over").map((f) => ({ art: f.art, over: s.past.dead.has(f.fig) }));
  const all = [...stand.map((art) => ({ art, over: true })), ...soon];
  const lair = den(s.board, s.m);
  const x = Math.min(s.m.W - 38, lair.x + H.size.w * 0.5 + 40);
  g.save();
  g.globalAlpha *= clamp(H.fade) * (1 - clamp(H.dead));
  for (let i = 0; i < PRAMS; i++) {
    const q = all[i];
    const [w, h] = [27, 26];
    g.save();
    g.translate(x, lair.y - 62 + 74 * i + (s.calm ? 0 : 2 * Math.sin(s.clock * 1.4 + i)));
    g.rotate(0.12 * (i === 0 ? 1 : -1));
    g.lineCap = "round";
    const round = new Path2D();
    round.moveTo(-w, -h);
    round.quadraticCurveTo(-w - 7, 0, -w, h);
    round.ellipse(0, h, w, 8, 0, Math.PI, 0, true);
    round.quadraticCurveTo(w + 7, 0, w, -h);
    round.ellipse(0, -h, w, 8, 0, 0, Math.PI, true);
    if (q !== undefined) {
      g.globalAlpha *= q.over ? 1 : 0.55 + (s.calm ? 0 : 0.2 * Math.sin(s.clock * 4));
      g.fillStyle = q.over ? "rgba(36,29,58,.82)" : "rgba(36,29,58,.4)";
      g.fill(round);
      const size = fishSize(q);
      const k = Math.min((w * 1.7) / size.w, (h * 1.5) / size.h);
      drawFlat(g, { art: q.art, x: 0, y: 0, h: size.h * k, rot: 0, f: -1, roll: 0 }, act, 0.9, WATER.clear);
      redEyes(g, { x: 0, y: 0, rot: 0, f: -1, w: 56, h: 50 }, s.clock + i, q.over ? 1 : 0.7);
    }
    if (q?.over !== true) g.setLineDash([6, 7]);
    for (const [col, lw] of [[C.ink, 6], [WATER.clear, 2.8]] as const) {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.stroke(round);
      g.beginPath();
      g.ellipse(0, -h, w, 8, 0, 0, TAU);
      g.stroke();
    }
    g.restore();
  }
  g.restore();
}

/** In the water behind everything. */
export function paintSparksWater(g: G, s: Scene, act: Act): void {
  const H = s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig);
  if (H !== undefined && s.sparks.crowd.size > 0) looks(g, s, H);
  if (H !== undefined && takesPrams(s.board.hunter)) prams(g, s, H, act);
}

/** Under the animals. */
export function paintSparksUnder(g: G, s: Scene, act: Act): void {
  const me = s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig);
  if (me !== undefined && s.sparks.beams.size > 0) beams(g, s, me);
  if (s.sparks.crowd.size > 0) counted(g, s, act);
  owed(g, s, act);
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
  if (me !== undefined) {
    dazzled(g, s, me);
    hook(g, s, me);
    if (s.sparks.lamps.length > 0) hung(g, s, me);
  }
  for (const [id, q] of s.sparks.bites) {
    const a = s.actor(FIG.follower(id));
    if (a !== undefined && !a.gone) jaw(g, a, q, s.clock, s.calm);
  }
}
