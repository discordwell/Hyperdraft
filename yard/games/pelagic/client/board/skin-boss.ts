// How a boss's rule and its turning point look in the water (the owner, 2026-12-21: "I want to make the mechanic something
// that a human will infer, without text, simply from how the visual elements work"). Broadbill: his sword stands in the
// guard that lived through it, and before that its outline does; the water runs wild round him. Auntie Glim: whoever struck
// her looks out from behind her teeth, and her lamp is all the light there is, until it is none. Carmine: his arms are after
// one creature, wherever it is, and it is pale already; a thread runs from each of his pack to the life he will have of them.
// Gloves' blood and his pack are skin-gloves.ts's.
// What is where is boss.ts's, and the animals are cast.ts's.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { SWORD } from "../../skin/hunters.ts";
import { FIG } from "../shape.tsx";
import type { BladeAt } from "./boss.ts";
import { INSIDE, WHISK, heldIn, inFlight, jawsOf, mawOf, onHolder, seatOf } from "./boss.ts";
import type { Figure } from "./cast.ts";
import { drawFlat } from "./cast.ts";
import { lampOf } from "./end.ts";
import type { Pt } from "./measure.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import { gripOn, whiskAt } from "./parting.ts";
import type { Actor, Scene } from "./scene.ts";
import { paintParting } from "./skin-parting.ts";
import { herself, paintHoldOver, paintHoldUnder, paintHoldWater } from "./skin-holdfast.ts";
import { tipOf } from "./skin-own.ts";
import { paintPackOver, paintPackUnder, paintPackWater } from "./skin-gloves.ts";
import type { G } from "./skin-paint.ts";
import { WATER, inkCloud, sign, strand } from "./skin-paint.ts";
import { berth, inkedAt, placesOfSix, postOf } from "./stand.ts";

const BOSS = {
  /** The water black round one whose light has gone out, blood in it round one that has risen, ink where he has used it, and white as a sword breaks. */
  black: (a: number): string => `rgba(4,6,16,${a})`,
  /** One of Carmine's pack that stands off in the murk. */
  pack: "#8c2f45",
  blood: (a: number): string => `rgba(74,4,22,${a})`,
  ink: (a: number): string => `rgba(13,10,26,${a})`,
  white: (a: number): string => `rgba(255,255,250,${a})`,
  lamp: (a: number): string => `rgba(214,255,170,${a})`,
  wild: (a: number): string => `rgba(8,44,84,${a})`,
  run: "rgba(232,250,255,.9)",
  thread: "#f3a9b6",
  arm: "#e2405a",
  shade: "rgba(30,4,20,.42)",
} as const;

const hunterOf = (s: Scene): Actor | undefined => (s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig));

/** A number from 0 to 1 that is always the same for the same `i`. */
const dice = (i: number, k: number): number => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- his sword ------------------------------------------------------------------------------------------------------------

/** The outline of a blade from its broken end to its point, along x. */
function bladeOf(long: number): Path2D {
  const w = Math.max(6.4, long * 0.052);
  const p = new Path2D();
  p.moveTo(-3, -w * 0.5);
  p.lineTo(4, -w);
  p.quadraticCurveTo(long * 0.55, -w * 0.72, long, 0);
  p.quadraticCurveTo(long * 0.55, w * 0.62, 5, w * 0.9);
  // Where it broke it is all splinters.
  p.lineTo(-7, w * 0.62);
  p.lineTo(1, w * 0.28);
  p.lineTo(-10, 0);
  p.lineTo(0, -w * 0.16);
  p.closePath();
  return p;
}

function blade(g: G, at: BladeAt, alpha: number): void {
  if (alpha < 0.02) return;
  const shape = bladeOf(at.long);
  g.save();
  g.globalAlpha *= alpha;
  g.translate(at.x, at.y);
  g.rotate(at.rot);
  g.lineJoin = "round";
  g.strokeStyle = C.ink;
  g.lineWidth = 6;
  g.stroke(shape);
  g.fillStyle = SWORD.steel;
  g.fill(shape);
  g.clip(shape);
  // The light runs along the upper side of it, whichever way it is turned.
  const up = Math.cos(at.rot) < 0 ? 1 : -1;
  g.fillStyle = SWORD.shine;
  g.fillRect(-12, up < 0 ? -30 : 0.6, at.long + 20, 29.4);
  g.fillStyle = SWORD.bone;
  g.fillRect(-12, -30, 14, 60);
  g.restore();
}

/** The sword as it would stand in a guard that lives: its outline, not there yet. */
function outline(g: G, at: BladeAt, clock: number, alpha: number): void {
  const shape = bladeOf(at.long);
  g.save();
  g.translate(at.x, at.y);
  g.rotate(at.rot);
  g.lineJoin = "round";
  g.globalAlpha = alpha * (0.2 + 0.1 * Math.sin(clock * 3.2));
  g.fillStyle = SWORD.shine;
  g.fill(shape);
  g.globalAlpha = alpha;
  g.strokeStyle = C.ink;
  g.lineWidth = 5.4;
  g.stroke(shape);
  g.strokeStyle = C.foam;
  g.lineWidth = 2.6;
  g.setLineDash([11, 6]);
  g.lineDashOffset = -clock * 14;
  g.stroke(shape);
  g.restore();
}

/** The water round one that has lost his sword: it runs past him in streaks, and does not stop. */
function wildWater(g: G, s: Scene, H: Actor, k: number): void {
  if (k < 0.03) return;
  const { m, clock } = s;
  g.fillStyle = BOSS.wild(0.3 * k);
  g.fillRect(-20, -20, m.W + 40, m.H + 40);
  g.save();
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const speed = 0.55 + 0.75 * dice(i, 1);
    const u = (clock * speed + dice(i, 2)) % 1;
    const x = lerp(m.W + 90, H.x - 760, u);
    // They bend round him.
    const lane = H.y - 210 + 470 * dice(i, 3);
    const y = lane + 26 * Math.sin(u * 6 + i) + (lane - H.y) * 0.25 * Math.exp(-(((x - H.x) / 210) ** 2));
    const long = 60 + 130 * dice(i, 4);
    g.globalAlpha = k * 0.78 * Math.sin(Math.PI * u) * (0.45 + 0.55 * dice(i, 5));
    g.strokeStyle = BOSS.run;
    g.lineWidth = 2 + 3.4 * dice(i, 6);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + long * 0.5, y - 9 * Math.sin(clock * 5 + i), x + long, y + 5);
    g.stroke();
  }
  g.restore();
}

// ---- her mouth and her lamp ---------------------------------------------------------------------------------------------------

/** The light of her lamp in the water: less of it with every hit, and none once it is out. */
function lampLight(g: G, s: Scene, H: Actor): void {
  const { m, boss, clock } = s;
  const lit = clamp((H.count?.n ?? 0) / 5) * (1 - boss.dark);
  const out = clamp(boss.dark);
  // The plan puts it out: it gives next to nothing as she looks at that.
  const goes = lit > 0.02 && (H.count?.then ?? 1) < 0.1;
  // The less it gives, the darker it is round it.
  const dim = lerp(goes ? 0.46 : 0.34 * (1 - lit), 0.84, out);
  if (dim > 0.01) {
    g.fillStyle = BOSS.black(dim);
    g.fillRect(-20, -20, m.W + 40, m.H + 40);
  }
  const at = tipOf(s, H);
  const flare = Math.max(0, 1 - (clock - boss.flare) / 0.32) * (clock >= boss.flare ? 1 : 0);
  const ends = H.end === null || H.end.dark === undefined || s.calm ? 0 : lampOf(H.end, clock).lamp;
  const on = Math.max(H.end === null && lit > 0.02 ? 0.24 + 0.76 * lit : 0, flare * 1.5, ends * 1.2);
  if (on < 0.02) return;
  const gives = !goes ? 1 : s.calm ? 0.2 : 0.2 + 0.16 * Math.max(0, Math.sin(clock * 19) * Math.sin(clock * 7.3));
  const R = (150 + 330 * on) * (s.calm ? 1 : 1 + 0.025 * Math.sin(clock * 2.1));
  const f = g.createRadialGradient(at.x, at.y, 4, at.x, at.y, R);
  f.addColorStop(0, BOSS.lamp(0.72 * Math.min(1, on) * gives));
  f.addColorStop(0.3, BOSS.lamp(0.3 * Math.min(1, on) * gives));
  f.addColorStop(1, BOSS.lamp(0));
  g.save();
  g.globalCompositeOperation = "lighter";
  g.fillStyle = f;
  g.beginPath();
  g.arc(at.x, at.y, R, 0, TAU);
  g.fill();
  g.restore();
}

/** The places of those in her mouth stand empty, and a thin line of light runs from each to where it is. */
function lines(g: G, s: Scene, H: Actor): void {
  const n = heldIn(s.boss).length;
  if (n === 0) return;
  const six = new Set(placesOfSix(s.spots, s.board.fish).values());
  const free = [0, 1, 2, 3, 4, 5].filter((i) => !six.has(i)).slice(0, n);
  const maw = mawOf(s, H);
  g.save();
  g.lineCap = "round";
  g.strokeStyle = BOSS.lamp(1);
  for (const [j, i] of free.entries()) {
    const A = berth(i, s.m);
    g.globalAlpha = 0.5 + 0.12 * Math.sin(s.clock * 1.7 + j);
    g.lineWidth = 2;
    g.setLineDash([1, 9]);
    g.lineDashOffset = -s.clock * 11;
    g.beginPath();
    g.moveTo(A.x, A.y);
    g.quadraticCurveTo(lerp(A.x, maw.x, 0.5), Math.min(A.y, maw.y) - 60 - 14 * j, maw.x + seatOf(j).x, maw.y + seatOf(j).y);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha *= 0.8;
    g.beginPath();
    g.ellipse(A.x, A.y, 34, 21, 0, 0, TAU);
    g.stroke();
  }
  g.restore();
}

/** Whisk, once Maren has him out of the one that is beaten. */
function freed(s: Scene): Figure | null {
  const { parting } = s.boss, H = s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig), M = s.actor(FIG.hero);
  return parting === null || H === undefined || M === undefined ? null : whiskAt(s, parting, gripOn(H.art, H), M);
}

/** Those behind her teeth, and then her teeth, over them: whom she has as they are, and whom the plan gives her as clear as glass. */
function mouthful(s: Scene, H: Figure, a: Actor): readonly Figure[] {
  const { boss, board: b, clock } = s;
  const out = clamp(boss.dark);
  const lit = (from: number, to: number): number => lerp(from, to, out);
  const sit = (id: string, art: string, at: Pt, h: number, f: 1 | -1, i: number, glass = 0): Figure => ({
    id, art, h, f, roll: 0, pale: 0, glass, light: lit(1, 0.34), x: 0, y: 0, rot: s.calm ? 0 : 0.09 * Math.sin(clock * 1.7 + i * 2.1),
    motion: { t: s.calm ? 0 : clock + i * 1.3, breath: s.calm ? 0 : Math.sin(clock * 2 + i), strike: 0, coil: 0, recoil: 0, sink: 0, leave: 0 },
    within: { of: H.id, x: at.x + (s.calm ? 0 : 2 * Math.sin(clock * 1.3 + i)), y: at.y + (s.calm ? 0 : 2 * Math.cos(clock * 1.6 + i * 1.7)) },
  });
  const held = heldIn(boss);
  const fate = b.hunter!.fate;
  const soon = b.playing || fate?.word !== "mouth" || fate.opens ? [] : fate.enters.flatMap((id) => s.fish(id) ?? []);
  if (a.gone || a.dead > 0.5) return [H];
  return [
    { ...H, light: lit(H.light, 0.1) },
    // Whisk is half in, and only its tail is out.
    ...boss.inside.filter((x) => x.stays && freed(s) === null).map((x) => sit(`in${x.id}`, x.art, WHISK, WHISK.h, 1, 7)),
    ...held.map((x, i) => sit(`in${x.id}`, x.art, seatOf(i), INSIDE, -1, i)),
    ...soon.map((f, i) => sit(`soon${f.id}`, f.art, seatOf(held.length + i), INSIDE, -1, held.length + i, 0.7)),
    { ...H, part: "front", light: lit(H.light, 0.1) },
    // In the dark there are her teeth, and one eye.
    ...(out > 0.05 ? [{ ...H, part: "teeth", light: lit(H.light, 0.9) }, { ...H, part: "eye", light: 1 }] : []),
  ];
}

// ---- his arms -------------------------------------------------------------------------------------------------------------------

/** Every animal as cast.ts draws it, and what a boss's rule adds to him. */
export function withBoss(s: Scene, list: readonly { readonly a: Actor; readonly figure: Figure }[]): readonly Figure[] {
  const fate = s.board.hunter?.fate ?? null, whisk = freed(s);
  return [...list.flatMap(({ a, figure }): readonly Figure[] => {
    if (fate === null || a.id !== s.board.hunter?.fig) return [figure];
    if (fate.word === "mouth") return mouthful(s, figure, a);
    if (fate.word === "clasp") return herself(s, figure, a);
    if ((fate.word === "smallest" || fate.word === "whale" || fate.word === "inks") && !a.gone) return [{ ...figure, aims: s.boss.arms.map((q) => ({ x: q.x, y: q.y, way: q.way })) }];
    return [figure];
  }), ...(whisk === null ? [] : [whisk])];
}

/** From the end of each arm on to whom it is after, thin and red: the way it will go. */
function after(g: G, s: Scene, H: Actor): void {
  const from = jawsOf(H);
  for (const [i, q] of s.boss.arms.entries()) {
    const to = s.actor(q.who);
    if (to === undefined || to.gone || q.grabs) continue;
    const tip = s.marks.get(`arm${i}`) ?? { x: lerp(from.x, q.x, q.way), y: lerp(from.y, q.y, q.way) };
    const d = Math.hypot(to.x - tip.x, to.y - tip.y);
    const r = Math.min(to.w, to.h) * 0.42;
    const on = smooth(0.1, 0.4, q.way);
    if (d < r + 8 || on < 0.03) continue;
    const end = { x: to.x - ((to.x - tip.x) / d) * r, y: to.y - ((to.y - tip.y) / d) * r };
    g.save();
    g.globalAlpha = on;
    g.lineCap = "round";
    for (const [w, ink] of [[6, C.ink], [2.6, BOSS.arm]] as const) {
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(tip.x, tip.y);
      g.lineTo(end.x, end.y);
      g.stroke();
    }
    // What runs along it runs to it.
    g.strokeStyle = C.foam;
    g.lineWidth = 2.6;
    g.setLineDash([9, 34]);
    g.lineDashOffset = -s.clock * 120;
    g.beginPath();
    g.moveTo(tip.x, tip.y);
    g.lineTo(end.x, end.y);
    g.stroke();
    g.restore();
  }
}

/** One he will eat has the shadow of an arm over it already, and what it stood guard against goes by it. */
function shadowed(g: G, s: Scene, H: Actor): void {
  const { board: b } = s;
  for (const a of s.actors.values()) {
    if (a.wan < 0.04 || a.gone) continue;
    const on = clamp(a.wan) * clamp(a.fade);
    const R = Math.max(a.w, a.h) * 0.62;
    const d = Math.hypot(H.x - a.x, H.y - a.y) || 1;
    const [ux, uy] = [(H.x - a.x) / d, (H.y - a.y) / d];
    const way = Math.atan2(uy, ux);
    g.save();
    // It comes over it from his side and lies right round it.
    g.globalAlpha = on;
    g.strokeStyle = BOSS.shade;
    g.lineCap = "round";
    const pts = strand({ x: a.x + ux * R * 1.7, y: a.y + uy * R * 1.7 }, { x: a.x - ux * R * 0.2, y: a.y - uy * R * 0.2 }, { sag: 0, wave: 7, phase: s.clock * 2.2, loops: 1 }, 18);
    g.lineWidth = Math.min(a.w, a.h) * 0.3;
    g.beginPath();
    pts.forEach((q, i) => (i === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y)));
    g.stroke();
    g.lineWidth = Math.min(a.w, a.h) * 0.2;
    g.beginPath();
    g.ellipse(a.x, a.y, R * 0.74, R * 0.6, 0, way + 0.3, way + 0.3 + 4.9);
    g.stroke();
    // The ring is what marks it from afar, whatever it is drawn over.
    g.globalAlpha = on * (0.75 + (s.calm ? 0 : 0.25 * Math.sin(s.clock * 5)));
    for (const [w, ink] of [[6, C.ink], [2.8, BOSS.arm]] as const) {
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.beginPath();
      g.ellipse(a.x, a.y, R, R * 0.8, 0, way - 1, way + 1);
      g.stroke();
    }
    g.restore();
    const f = b.fish.find((q) => q.fig === a.id);
    if (f !== undefined && f.order.kind === "g" && postOf(b, f) !== null && !b.playing) sign(g, "noguard", a.x - a.w * 0.56, a.y - a.h * 0.2, 15, on, s.clock);
  }
}

/** Each of his pack is so much of the life he will rise with: a thread from it to where that is written. */
function packed(g: G, s: Scene): void {
  const { board: b, m, clock } = s;
  if (b.hunter?.view?.second == null) return;
  const live = b.kin.filter((k) => k.dies === null && k.eaten === null && !s.past.dead.has(k.fig));
  live.forEach((k, i) => {
    const a = s.actor(k.fig);
    if (a === undefined || a.gone || a.out) return;
    const to = { x: m.hunterBar.x + 146 - 13 * i, y: m.hunterBar.y + 40 };
    g.save();
    g.lineCap = "round";
    g.strokeStyle = BOSS.thread;
    g.globalAlpha = 0.5 * clamp(a.fade);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.bezierCurveTo(a.x + 30, a.y - 80, to.x + 18, to.y + 90, to.x, to.y);
    g.stroke();
    // What it is worth goes up it.
    g.globalAlpha = 0.95 * clamp(a.fade);
    g.setLineDash([3, 40]);
    g.lineWidth = 5;
    g.lineDashOffset = -clock * 26 - i * 9;
    g.stroke();
    g.restore();
  });
}

// ---- under and over the animals ---------------------------------------------------------------------------------------------------

/** The water each boss turns, before anything else is painted in it. */
export function paintBossWater(g: G, s: Scene, act: Act): void {
  const H = hunterOf(s);
  const word = s.board.hunter?.fate?.word;
  if (H === undefined || word === undefined) return;
  const { m, boss } = s;
  if (word === "mouth") lampLight(g, s, H);
  if (word === "clasp") paintHoldWater(g, s);
  if (word === "blood") paintPackWater(g, s, H, act);
  if (word === "sword") wildWater(g, s, H, clamp(boss.wild));
  if (word === "inks") blackWater(g, s, H);
  if (word === "smallest" && boss.blood > 0.01) {
    const k = clamp(boss.blood);
    g.fillStyle = BOSS.blood(0.5 * k);
    g.fillRect(-20, -20, m.W + 40, m.H + 40);
    // It is thickest round him, and spreads.
    const R = 60 + (700 + 40 * Math.sin(s.clock * 0.8)) * k;
    const f = g.createRadialGradient(H.x, H.y, 40, H.x, H.y, R);
    f.addColorStop(0, BOSS.blood(0.75 * k));
    f.addColorStop(0.5, BOSS.blood(0.4 * k));
    f.addColorStop(1, BOSS.blood(0));
    g.fillStyle = f;
    g.fillRect(-20, -20, m.W + 40, m.H + 40);
  }
}

/**
 * Carmine is beaten in front of his pack, and the pack leaves him: they stand round him in the murk, red as he was, as he
 * blanches; then one after another goes pale as well, turns its back and is off, and he lies there alone.
 */
function leavesHim(g: G, s: Scene, H: Actor, act: Act): void {
  const n = 15;
  const { m } = s;
  // Their pictures are made before they are wanted.
  if (H.end === null || s.calm) return [BOSS.pack, WATER.pale].forEach((ink) => drawFlat(g, { art: "pack_squid", x: 0, y: 0, h: 10, rot: 0, f: 1, roll: 0 }, act, 0, ink));
  const { from, at, hold, secs } = H.end;
  const t = s.clock - at - hold;
  if (t < 0) return;
  const p = t / (secs - hold);
  for (let i = 0; i < n; i++) {
    const [die, two] = [dice(i, 21), dice(i, 22)];
    const x = m.W * (0.34 + 0.64 * ((i + 0.6 * die) / n)), y = m.H * (0.12 + 0.44 * dice(i, 23));
    const h = 40 + 34 * two;
    const way = Math.atan2(y - from.y - 60 - 160 * die, x - from.x || 1);
    // In jets: a stroke, and it glides, and another.
    const gone = Math.max(0, p - 0.42 - 0.5 * die);
    const swum = 520 * gone + 46 * Math.sin(gone * 16) * smooth(0, 0.1, gone);
    const f = x < from.x ? 1 : -1;
    const q = { art: "pack_squid", x: x + Math.cos(way) * swum, y: y + 5 * Math.sin(s.clock * 1.3 + i) + Math.sin(way) * swum, h: h * (1 - 0.12 * Math.sin(gone * 16)), rot: f * 0.12 * Math.sin(s.clock + i) + 0.5 * f * Math.sin(-way) * smooth(0, 0.12, gone), f, roll: 0 };
    const seen = 0.62 * smooth(0.04 * i * die, 0.24 + 0.2 * die, p) * (1 - smooth(0.55, 1.15, gone));
    const pales = smooth(-0.1, 0.02, p - 0.42 - 0.5 * die);
    drawFlat(g, q, act, seen * (1 - pales), BOSS.pack);
    drawFlat(g, q, act, seen * pales, WATER.pale);
  }
}

/** Carmine's ink stands in the water round what it covers, thinner where a card comes clear; and once her draw pile has run out it is in all of it. */
function blackWater(g: G, s: Scene, H: Actor): void {
  const { m, boss, board: b, clock } = s;
  const fate = b.hunter?.fate;
  if (fate?.word !== "inks") return;
  const k = clamp(boss.blood);
  if (k > 0.01) {
    const f = g.createRadialGradient(H.x, H.y, 40, H.x, H.y, 900 * k + 60);
    f.addColorStop(0, BOSS.ink(0.8 * k));
    f.addColorStop(0.6, BOSS.ink(0.5 * k));
    f.addColorStop(1, BOSS.ink(0));
    g.fillStyle = f;
    g.fillRect(-20, -20, m.W + 40, m.H + 40);
  }
  fate.lie.forEach((c, i) => {
    const at = inkedAt(b, m, i);
    for (const seed of [i * 3.1, i * 3.1 + 1.4]) inkCloud(g, at.x + 26, at.y + 12, (m.phone ? 74 : 150) / m.k, clock, 0.35 + 0.65 * c.under, seed);
  });
}

/** Under the animals, over the lanes. */
export function paintBossUnder(g: G, s: Scene, act: Act): void {
  const H = hunterOf(s);
  const word = s.board.hunter?.fate?.word;
  if (word === "clasp") return paintHoldUnder(g, s, act);
  paintParting(g, s, act, false);
  if (word === "blood") paintPackUnder(g, s, act);
  if (H === undefined || H.gone) return;
  if (word === "mouth") lines(g, s, H);
  if (word === "smallest") packed(g, s);
  if (s.board.hunter?.art === "carmine") leavesHim(g, s, H, act);
}

export function paintBossOver(g: G, s: Scene, act: Act): void {
  const H = hunterOf(s);
  const fate = s.board.hunter?.fate ?? null;
  if (fate?.word !== "clasp") paintParting(g, s, act, true);
  if (H === undefined || fate === null) return;
  const { boss, clock, m } = s;
  if (fate.word === "clasp") paintHoldOver(g, s, act);
  if (fate.word === "sword") {
    const held = boss.holder === null ? undefined : s.actor(boss.holder);
    if (held !== undefined) blade(g, onHolder(held), clamp(held.fade) * (1 - 0.35 * clamp(held.dead)));
    if (boss.blade !== null) {
      const to = s.actor(boss.blade.to);
      if (to !== undefined) blade(g, inFlight(boss.blade, to, clock), 1);
    }
    const soon = fate.gives === null || s.board.playing ? undefined : s.actor(fate.gives.who);
    if (soon !== undefined && s.hand?.id !== Number(soon.id.slice(1))) outline(g, onHolder(soon), clock, 1);
  }
  if (fate.word === "blood") paintPackOver(g, s, H, act);
  if (fate.word === "smallest" && !H.gone) {
    shadowed(g, s, H);
    after(g, s, H);
  }
  const t = clock - boss.flash;
  if (t >= 0 && t < 0.42) {
    g.fillStyle = BOSS.white(0.92 * (1 - smooth(0.05, 0.42, t)));
    g.fillRect(-40, -40, m.W + 80, m.H + 80);
  }
}

