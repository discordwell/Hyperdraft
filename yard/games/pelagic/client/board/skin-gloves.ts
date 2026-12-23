// How the blood in Gloves' water looks, and what his pack makes of it (the owner, 2026-12-21: "I want to make the mechanic
// something that a human will infer, without text, simply from how the visual elements work"): a cloud of it round whoever
// has bled, a thinner one round whoever will; a Silky's strike as a current to him, to her, or one to each; a ring with no
// arrow for one that goes for nobody; and all the water red, once and for good. What is where is gloves.ts's.

import type { Act } from "../../skin/palette.ts";
import { drawFlat } from "./cast.ts";
import { RING, bloodOf, goesFor, shadows } from "./gloves.ts";
import type { Pt } from "./measure.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { LOOKS, WATER, current, sting, strand } from "./skin-paint.ts";
import { homes, width } from "./stand.ts";

const BLOOD = {
  /** A cloud, from its edge to its heart; what hangs in it; and all the water. */
  shells: [["rgba(196,38,62,.34)", 1], ["rgba(178,20,50,.5)", 0.78], ["rgba(132,8,38,.62)", 0.52]] as const,
  rim: "rgba(92,8,32,.5)",
  thread: "#b3143a",
  sea: (a: number): string => `rgba(142,14,38,${a})`,
  thick: (a: number): string => `rgba(84,2,22,${a})`,
  lit: (a: number): string => `rgba(236,72,88,${a})`,
  shadow: "#43121f",
} as const;
/** What flies when somebody is bitten. */
export const GORE = "#e0284c";

const dice = (i: number, k: number): number => {
  const x = Math.sin(i * 91.7 + k * 217.3) * 43758.5453;
  return x - Math.floor(x);
};

/** A cloud of blood in still water: it billows, and threads of it curl out of the heart of it. */
function cloud(g: G, at: Pt, rx: number, ry: number, k: number, clock: number, seed: number): void {
  if (k < 0.02) return;
  const full = clamp(k);
  const size = lerp(0.62, 1, smooth(0, 1, full)) + Math.max(0, k - 1);
  g.save();
  g.translate(at.x, at.y);
  g.globalAlpha *= smooth(0, 0.75, full);
  const lobes = (scale: number, turn: number): Path2D => {
    const path = new Path2D();
    path.ellipse(0, 0, rx * 0.72 * size * scale, ry * 0.72 * size * scale, 0, 0, TAU);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU + turn + 0.09 * Math.sin(clock * 0.5 + i * 1.7);
      const r = (0.27 + 0.13 * dice(i, seed)) * ry * size * scale * (1 + 0.06 * Math.sin(clock * 0.8 + i * 2.3));
      const [x, y] = [Math.cos(a) * rx * 0.74 * size * scale, Math.sin(a) * ry * 0.7 * size * scale];
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, TAU);
    }
    return path;
  };
  g.fillStyle = BLOOD.rim;
  g.fill(lobes(1.035, 0));
  BLOOD.shells.forEach(([ink, scale], i) => {
    g.fillStyle = ink;
    g.fill(lobes(scale, i * 0.9 + 0.05 * clock * (i % 2 ? -1 : 1)));
  });
  g.strokeStyle = BLOOD.thread;
  g.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.5 + 0.12 * Math.sin(clock * 0.4 + i);
    const [r0, r1] = [0.34, 0.86 + 0.24 * dice(i, seed + 3)];
    const pts = strand({ x: Math.cos(a) * rx * r0 * size, y: Math.sin(a) * ry * r0 * size }, { x: Math.cos(a + 0.4) * rx * r1 * size, y: Math.sin(a + 0.4) * ry * r1 * size }, { sag: 0, wave: 9, phase: clock * 0.9 + i, loops: 1.4 }, 16);
    for (let j = 1; j < pts.length; j++) {
      g.lineWidth = lerp(5.4, 0.8, j / pts.length);
      g.beginPath();
      g.moveTo(pts[j - 1]!.x, pts[j - 1]!.y);
      g.lineTo(pts[j]!.x, pts[j]!.y);
      g.stroke();
    }
  }
  g.restore();
}

/** All of the water, red out of him to its edges. */
function redWater(g: G, s: Scene, H: Actor, k: number): void {
  if (k < 0.01) return;
  const { m, clock } = s;
  const from = { x: H.x + H.w * 0.05, y: H.y };
  // It bursts out of him, and its front billows as it goes.
  const R = 120 + 2300 * k ** 1.5;
  const front = new Path2D();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU;
    const r = R * (1 + 0.05 * Math.sin(a * 7 + clock) + 0.035 * Math.sin(a * 11 - clock * 1.3));
    const [x, y] = [from.x + r * Math.cos(a), from.y + r * Math.sin(a) * 0.9];
    if (i === 0) front.moveTo(x, y);
    else front.lineTo(x, y);
  }
  front.closePath();
  g.save();
  g.fillStyle = BLOOD.sea(0.66);
  g.fill(front);
  if (k < 0.96) {
    g.strokeStyle = BLOOD.lit(0.8 * (1 - k));
    g.lineWidth = 16;
    g.stroke(front);
  }
  g.clip(front);
  const thick = g.createRadialGradient(from.x, from.y, 60, from.x, from.y, 820);
  thick.addColorStop(0, BLOOD.thick(0.72 * k));
  thick.addColorStop(0.5, BLOOD.thick(0.34 * k));
  thick.addColorStop(1, BLOOD.thick(0));
  g.fillStyle = thick;
  g.fillRect(-20, -20, m.W + 40, m.H + 40);
  // It never lies quite still: it drifts by in long folds.
  g.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const y = m.H * (0.06 + 0.11 * i);
    const x = ((dice(i, 5) + clock * 0.011 * (1 + dice(i, 6))) % 1.3) * (m.W + 500) - 420;
    g.globalAlpha = 0.16 * k * (0.5 + 0.5 * dice(i, 7));
    g.strokeStyle = i % 2 === 0 ? BLOOD.lit(1) : BLOOD.thick(1);
    g.lineWidth = 16 + 22 * dice(i, 8);
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + 150, y - 34, x + 280, y + 40, x + 430 + 160 * dice(i, 9), y - 6);
    g.stroke();
  }
  g.restore();
}

/** Before anything else is painted: whose blood is in the water, and those that have smelled it from afar. */
export function paintPackWater(g: G, s: Scene, H: Actor, act: Act): void {
  const { boss: { pack }, clock, m } = s;
  const blood = bloodOf(s.board);
  if (blood === null) return;
  redWater(g, s, H, clamp(pack.red));
  // Of what is still to come there is a shape in the dark, twice: nearer with every blow he takes.
  const seen = lerp(0.1, 0.42, smooth(0, 1, pack.near)) * (1 - smooth(0.2, 0.9, pack.red));
  if (seen > 0.02) for (const q of shadows(s)) drawFlat(g, { art: "foe_silky", x: q.x, y: q.y, h: 62 * q.k, rot: q.rot, f: q.f, roll: 0 }, act, seen, BLOOD.shadow);
  const t = clock - pack.burst;
  const bursts = t >= 0 && t < 0.7 ? 1.2 * smooth(0, 0.35, t) : 0;
  const much = (n: number): number => lerp(0.94, 1.12, clamp(n / 14));
  cloud(g, { x: H.x + H.w * 0.06, y: H.y + H.h * 0.02 }, H.w * 0.66, H.h * 0.6, pack.him * much(Math.max(blood.bled.him, blood.will.him)) + bursts, clock, 1);
  const M = s.actor("hero");
  if (M !== undefined) cloud(g, { x: m.maren.x + 6, y: m.maren.y + 4 }, 186, 138, pack.her * much(Math.max(blood.bled.her, blood.will.her)) * clamp(M.fade), clock, 2);
}

/** Under the animals: where each of his pack goes for him, or round and round for nobody. */
export function paintPackUnder(g: G, s: Scene, act: Act): void {
  const { board: b, boss: { pack }, clock } = s;
  const at = homes(b, s.m);
  const L = LOOKS[act].strike;
  const rows = b.lanes.length;
  for (const [uid, q] of pack.noses) {
    const home = at.get(uid);
    if (home === undefined) continue;
    const ring = clamp(q.ring);
    if (ring > 0.02) {
      const oval = (rx: number, ry: number): void => {
        g.beginPath();
        g.ellipse(home.x, home.y + 2, rx, ry, 0, 0, TAU);
      };
      g.save();
      g.globalAlpha = ring;
      g.lineCap = "round";
      oval(RING.x + 58, RING.y + 24);
      g.strokeStyle = "rgba(24,18,40,.3)";
      g.lineWidth = 19;
      g.stroke();
      g.strokeStyle = L.mid;
      g.globalAlpha = 0.72 * ring;
      g.lineWidth = 13;
      g.stroke();
      g.globalAlpha = 0.9 * ring;
      g.strokeStyle = L.edge;
      g.lineWidth = 2;
      g.setLineDash([34, 17]);
      g.lineDashOffset = -clock * 30;
      g.stroke();
      g.restore();
    }
    const goes = goesFor(b, uid);
    const on = clamp(q.him);
    if (q.way === null || on < 0.03) continue;
    const w = width(goes?.him ?? 2, rows) * 0.92;
    const { len } = q.way;
    // Half of what it plays over in the plan runs up here as it runs at her elsewhere.
    const swell = b.planning && !s.calm ? [(((clock * 0.55 + uid * 0.37) % 1.7) / 1) * len] : [];
    current(g, q.way, 0, len * smooth(0, 0.85, on), w * 0.55, w, L, clock, { alpha: clamp(on * 1.2), surge: q.surge, swells: swell });
  }
}

/** Over the animals: the teeth in his side, and what runs out of it. */
export function paintPackOver(g: G, s: Scene, H: Actor): void {
  const { boss: { pack }, clock } = s;
  for (const q of pack.noses.values()) {
    const e = q.way?.pts.at(-1);
    if (e !== undefined) sting(g, e.x, e.y, Math.atan2(e.dy, e.dx), 17, WATER.onHer, clock, smooth(0.6, 1, q.him));
  }
  const wet = clamp(pack.red) * clamp(H.fade) * (1 - clamp(H.dead * 0.6));
  const tip = s.tip;
  if (wet < 0.05 || tip === null) return;
  g.save();
  g.lineCap = "round";
  g.strokeStyle = GORE;
  for (const [i, from] of [{ x: tip.x, y: tip.y }, { x: tip.x + H.w * 0.1, y: tip.y + H.h * 0.03 }, { x: tip.x - H.w * 0.06, y: tip.y + H.h * 0.06 }].entries()) {
    const pts = strand(from, { x: from.x + 96 + 26 * i, y: from.y - 74 - 14 * i }, { sag: -12, wave: 9, phase: clock * 1.8 + i * 2, loops: 1.5 }, 18);
    for (let j = 1; j < pts.length; j++) {
      g.globalAlpha = wet * 0.85 * (1 - j / pts.length);
      g.lineWidth = lerp(3, 11, j / pts.length);
      g.beginPath();
      g.moveTo(pts[j - 1]!.x, pts[j - 1]!.y);
      g.lineTo(pts[j]!.x, pts[j]!.y);
      g.stroke();
    }
  }
  g.restore();
}
