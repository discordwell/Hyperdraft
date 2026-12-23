// How the blood in Gloves' water looks, and what his pack makes of it (the owner, 2026-12-21: "I want to make the mechanic
// something that a human will infer, without text, simply from how the visual elements work"): a cloud of it round whoever
// has bled, a thinner one round whoever will; a Silky's strike as a current to him, to her, or one to each; a ring with no
// arrow for one that goes for nobody; and all the water red, once and for good. What is where is gloves.ts's.

import type { Act } from "../../skin/palette.ts";
import { drawFlat } from "./cast.ts";
import { RING, bloodOf, feast, goesFor, shadows } from "./gloves.ts";
import type { Pt } from "./measure.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { LOOKS, WATER, current, late, sting, strand } from "./skin-paint.ts";
import { homes, width } from "./stand.ts";

const BLOOD = {
  /** A cloud, from its edge to its heart; what hangs in it; and all the water. */
  shells: ["rgba(190,34,60,.6)", "rgba(156,14,46,.56)", "rgba(110,4,32,.55)"],
  rim: "rgba(84,8,30,.62)",
  curl: "rgba(190,34,60,.9)",
  sea: (a: number): string => `rgba(150,10,44,${a})`,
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

/** A cloud of blood in still water: one shape that billows, a darker one in it and its heart in that, and curls of it that wander off. */
function cloud(g: G, at: Pt, rx: number, ry: number, k: number, clock: number, seed: number): void {
  if (k < 0.02) return;
  const full = clamp(k);
  const size = lerp(0.62, 1, smooth(0, 1, full)) + Math.max(0, k - 1);
  const N = 9;
  // Each billow swells and sinks as it hangs there; the shapes inside have the same billows, so they lie in it as the grain does in wood.
  const billows = (scale: number, lag: number): Path2D => {
    const at = Array.from({ length: N }, (_, i) => {
      const a = ((i + 0.55 * (dice(i, seed) - 0.5)) / N) * TAU + 0.06 * Math.sin(clock * 0.45 + i - lag);
      const r = scale * size * (0.9 + 0.16 * dice(i, seed + 1) + 0.035 * Math.sin(clock * 0.8 + i * 2.3 - lag));
      return { x: Math.cos(a) * rx * r, y: Math.sin(a) * ry * r, a };
    });
    const path = new Path2D();
    path.moveTo(at[0]!.x, at[0]!.y);
    at.forEach((p, i) => {
      const q = at[(i + 1) % N]!;
      const out = 0.34 * scale * size;
      path.bezierCurveTo(p.x + Math.cos(p.a - 0.25) * rx * out, p.y + Math.sin(p.a - 0.25) * ry * out, q.x + Math.cos(q.a + 0.1) * rx * out, q.y + Math.sin(q.a + 0.1) * ry * out, q.x, q.y);
    });
    path.closePath();
    return path;
  };
  g.save();
  g.translate(at.x, at.y);
  g.globalAlpha *= smooth(0, 0.6, full);
  // What wanders off, under the cloud it comes out of: a wisp that thins as it curls over.
  const wisp = (i: number, more: number, ink: string): void => {
    const a = ((i + 0.3 + 0.5 * dice(i, seed + 4)) / 6) * TAU + 0.05 * Math.sin(clock * 0.5 + i);
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    const from = { x: ux * rx * 0.84 * size, y: uy * ry * 0.84 * size };
    const far = (46 + 26 * dice(i, seed + 3)) * size;
    const way = dice(i, seed + 5) < 0.5 ? -1 : 1;
    g.fillStyle = ink;
    g.beginPath();
    for (let j = 0; j <= 14; j++) {
      const u = j / 14;
      const bend = way * (0.2 + 2.1 * u * u);
      const [dx, dy] = [Math.cos(a + bend), Math.sin(a + bend)];
      from.x += (dx * far) / 14;
      from.y += (dy * far) / 14;
      const r = lerp(15, 2.2, u ** 0.7) + more;
      g.moveTo(from.x + r, from.y);
      g.arc(from.x, from.y, r, 0, TAU);
    }
    g.fill();
  };
  for (let i = 0; i < 6; i++) wisp(i, 2, BLOOD.rim);
  for (let i = 0; i < 6; i++) wisp(i, 0, BLOOD.curl);
  const [outer, inner, heart] = [billows(1, 0), billows(0.76, 0.5), billows(0.5, 1)];
  g.fillStyle = BLOOD.shells[0];
  g.fill(outer);
  g.strokeStyle = BLOOD.rim;
  g.lineWidth = 3;
  g.stroke(outer);
  g.fillStyle = BLOOD.shells[1];
  g.fill(inner);
  g.fillStyle = BLOOD.shells[2];
  g.fill(heart);
  // The light lies on its upper billows.
  g.save();
  g.clip(outer);
  g.translate(5, 9);
  g.strokeStyle = BLOOD.lit(0.34);
  g.lineWidth = 7;
  g.stroke(outer);
  g.restore();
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
  g.fillStyle = BLOOD.sea(0.72);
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
  const fed = feast(s);
  if (fed !== null) cloud(g, fed, 236, 150, 1.15 * fed.behind, clock * 1.6, 3);
  const M = s.actor("hero");
  if (M === undefined) return;
  const full = pack.her * much(Math.max(blood.bled.her, blood.will.her)) * clamp(M.fade), of = { x: m.maren.x + 6, y: m.maren.y + 4 };
  // As she falls out of it, it goes out into the water after her and thins (the lead, 2026-12-23: it stayed where she was).
  const u = M.end === null ? 0 : clamp((clock - M.end.at - M.end.hold) / (0.9 * M.end.secs)), wide = 1 + 0.7 * late(u);
  if (u >= 1) return;
  g.save();
  g.globalAlpha *= (1 - smooth(0, 1, u)) ** 1.3;
  cloud(g, { x: of.x, y: lerp(of.y, M.y, 0.6 * u) }, 186 * wide, 138 * wide, full, clock * (1 + 2 * u), 2);
  g.restore();
}

/** Those that come in for him when he falls, on one side of him. */
function eaters(g: G, s: Scene, act: Act, front: boolean): void {
  for (const q of feast(s)?.sharks ?? []) if (q.front === front) drawFlat(g, { art: "foe_silky", x: q.x, y: q.y, h: 66, rot: q.rot, f: q.f, roll: 0 }, act, 1);
}

/** Under the animals: where each of his pack goes for him, or round and round for nobody. */
export function paintPackUnder(g: G, s: Scene, act: Act): void {
  eaters(g, s, act, false);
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
export function paintPackOver(g: G, s: Scene, H: Actor, act: Act): void {
  const { boss: { pack }, clock } = s;
  const fed = feast(s);
  if (fed !== null) cloud(g, { x: fed.x - 6, y: fed.y + 10 }, 128, 92, fed.over, clock * 1.6, 5);
  eaters(g, s, act, true);
  if (H.gone) return;
  for (const q of pack.noses.values()) {
    const e = q.way?.pts.at(-1);
    if (e !== undefined) sting(g, e.x, e.y, Math.atan2(e.dy, e.dx), 17, WATER.onHer, clock, smooth(0.6, 1, q.him));
  }
  const wet = clamp(pack.red) * clamp(H.fade) * (1 - clamp(H.dead * 0.6));
  const tip = s.tip;
  if (wet < 0.05 || tip === null) return;
  g.save();
  for (const [i, from] of [{ x: tip.x, y: tip.y }, { x: tip.x + H.w * 0.1, y: tip.y + H.h * 0.03 }, { x: tip.x - H.w * 0.06, y: tip.y + H.h * 0.06 }].entries()) {
    const pts = strand(from, { x: from.x + 96 + 26 * i, y: from.y - 74 - 14 * i }, { sag: -12, wave: 9, phase: clock * 1.8 + i * 2, loops: 1.5 }, 18);
    // One ribbon of it, thin at the wound, that comes apart as it drifts off.
    const ribbon = new Path2D();
    const side = (j: number, way: 1 | -1): Pt => {
      const [p, q] = [pts[Math.max(0, j - 1)]!, pts[Math.min(pts.length - 1, j + 1)]!];
      const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const w = 1.4 + 6.5 * Math.sin((Math.PI * 0.86 * j) / (pts.length - 1));
      return { x: pts[j]!.x - (way * w * (q.y - p.y)) / d, y: pts[j]!.y + (way * w * (q.x - p.x)) / d };
    };
    pts.forEach((_, j) => { const p = side(j, 1); if (j === 0) ribbon.moveTo(p.x, p.y); else ribbon.lineTo(p.x, p.y); });
    for (let j = pts.length - 1; j >= 0; j--) { const p = side(j, -1); ribbon.lineTo(p.x, p.y); }
    ribbon.closePath();
    const fade = g.createLinearGradient(from.x, from.y, pts.at(-1)!.x, pts.at(-1)!.y);
    fade.addColorStop(0, "rgba(224,40,76,.95)");
    fade.addColorStop(1, "rgba(224,40,76,0)");
    g.globalAlpha = wet;
    g.fillStyle = fade;
    g.fill(ribbon);
  }
  g.restore();
}
