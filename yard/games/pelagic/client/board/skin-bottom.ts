// How the hunts of the Bottom show their rules in the water (the owner, 2026-12-21: "I want to make the mechanic something
// that a human will infer, without text, simply from how the visual elements work"): the smell of the food that draws the
// Rattails, and the food in each of their strikes; the mud her strikes go into; the arm that holds the Sponge out before
// her biggest. Their bodies do the rest (skin/pool/hunters_bottom.ts). What is where is the scene's.

import { p as C } from "../../skin/palette.ts";
import type { Measure, Pt } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import { MUD } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { heapAt, pearl } from "./skin-paint.ts";
import { buried, byHunter, carried, hunterTag } from "./stand.ts";

const EARTH = { mud: "#a2939d", dark: "#83747f", pale: "#c4b6bd" } as const;
const CRAB = { shell: "#d2453f", pale: "#f4ab8f" } as const;

/** A number from 0 to 1 that is always the same for the same `i`. */
const dice = (i: number, k: number): number => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const hunterOf = (s: Scene): Actor | undefined => (s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig));

/** A cloud of mud that rolls where it stands: `full` 0 to 1 how far it has come up. */
function cloud(g: G, x: number, y: number, r: number, clock: number, seed: number, full: number, alpha: number): void {
  if (alpha < 0.02 || full < 0.02) return;
  const puffs = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * TAU + clock * 0.35 * (i % 2 === 0 ? 1 : -0.7) + dice(i, seed) * 0.8;
    const out = r * (i < 6 ? 0.62 : 0.26) * full;
    return { x: x + Math.cos(a) * out * 1.25, y: y + Math.sin(a) * out * 0.82, r: r * (0.3 + 0.2 * dice(i, seed + 1)) * full * (1 + 0.06 * Math.sin(clock * 2.6 + i)) };
  });
  const all = new Path2D();
  for (const q of puffs) {
    all.moveTo(q.x + q.r, q.y);
    all.arc(q.x, q.y, q.r, 0, TAU);
  }
  g.save();
  g.globalAlpha *= alpha;
  g.lineJoin = "round";
  // One ink round the whole of it, as round every animal.
  g.strokeStyle = C.ink;
  g.lineWidth = 5;
  g.stroke(all);
  g.fillStyle = EARTH.mud;
  for (const q of puffs) {
    g.beginPath();
    g.arc(q.x, q.y, q.r, 0, TAU);
    g.fill();
  }
  for (const [i, q] of puffs.entries()) {
    g.beginPath();
    g.arc(q.x, q.y + q.r * 0.1, q.r * 0.78, 0.5, 2.3);
    g.strokeStyle = EARTH.dark;
    g.lineWidth = q.r * 0.16;
    g.lineCap = "round";
    g.stroke();
    if (i % 2 === 0) {
      g.beginPath();
      g.arc(q.x, q.y, q.r * 0.68, 3.7, 4.9);
      g.strokeStyle = EARTH.pale;
      g.stroke();
    }
  }
  g.restore();
}

/** The smell of what lies in the fall, one thread of it for each food, up to the noses. */
function scent(g: G, s: Scene, H: Actor, n: number): void {
  const { m, clock } = s;
  g.save();
  g.lineCap = "round";
  for (let i = 0; i < Math.ceil(n - 0.02); i++) {
    const a = clamp(n - i) * clamp(H.fade) * (1 - clamp(H.dead));
    const q = heapAt(i, Math.max(1, Math.ceil(n)), 11);
    const A = { x: m.food.x + q.x, y: m.food.y + q.y - 6 };
    const B = { x: H.x - H.w * (0.02 + 0.13 * (i % 3)), y: H.y + H.h * 0.4 };
    const lift = 10 * ((i % 5) - 2);
    const at = (u: number): Pt => {
      const v = 1 - u;
      const w = 9 * Math.sin(u * 13 - clock * 2.6 + i * 1.3) * Math.sin(Math.PI * u);
      return { x: v ** 3 * A.x + 3 * v * v * u * (A.x + 120) + 3 * v * u * u * (B.x - 210) + u ** 3 * B.x, y: v ** 3 * A.y + 3 * v * v * u * (A.y - 70 + lift) + 3 * v * u * u * (B.y + 165 + lift) + u ** 3 * B.y + w };
    };
    g.globalAlpha = 0.5 * a;
    g.strokeStyle = C.foam;
    g.lineWidth = 2.6;
    g.beginPath();
    for (let k = 0; k <= 40; k++) {
      const p = at(k / 40);
      if (k === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.stroke();
    // What rises along it.
    for (let k = 0; k < 4; k++) {
      const u = (clock * 0.16 + k / 4 + dice(i, 3)) % 1;
      const p = at(u);
      g.globalAlpha = 0.9 * a * smooth(0, 0.1, u) * smooth(1, 0.9, u);
      g.fillStyle = C.pearl;
      g.beginPath();
      g.arc(p.x, p.y, 3.6, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

/** What a strike has of the fall in it: each food it is stronger by, on its way down the lane. */
function fed(g: G, s: Scene, n: number): void {
  const from = hunterTag(s.board, s.m) + 40;
  for (const l of s.lanes.values()) {
    if (!byHunter(l.way.lane.ref) || l.way.lane.hidden || l.open < 0.05) continue;
    const { way } = l.way;
    const stop = clamp(l.stop, 20, way.len) - 24;
    if (stop - from < 60) continue;
    const all = Math.ceil(n - 0.02);
    for (let i = 0; i < all; i++) {
      const u = (i / all + s.clock * 0.075) % 1;
      const p = along(way, lerp(from, stop, u));
      pearl(g, p.x, p.y + 2.4 * Math.sin(s.clock * 3 + i), 7.4, i, clamp(l.open) * clamp(n - i) * smooth(0, 0.06, u) * smooth(1, 0.94, u));
    }
  }
}

/** The crab's hooked leg, from its back to what it holds out: two joints, in its own ink. */
function limb(g: G, A: Pt, B: Pt, alpha: number): void {
  const d = Math.hypot(B.x - A.x, B.y - A.y);
  if (d < 90 || alpha < 0.02) return;
  const [K, L] = [{ x: lerp(A.x, B.x, 0.3), y: Math.min(A.y, B.y) - 36 }, { x: lerp(A.x, B.x, 0.72), y: lerp(A.y, B.y, 0.72) - 34 }];
  g.save();
  g.globalAlpha *= alpha;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const [col, more] of [[C.ink, 5], [CRAB.shell, 0], [CRAB.pale, -9]] as const) {
    g.strokeStyle = col;
    for (const [P, Q, w] of [[A, K, 17], [K, L, 14], [L, B, 11]] as const) {
      if (w + more < 1.5) continue;
      g.lineWidth = w + more;
      g.beginPath();
      const up = more < 0 ? 3 : 0;
      g.moveTo(P.x, P.y - up);
      g.lineTo(Q.x, Q.y - up);
      g.stroke();
    }
  }
  g.restore();
}

/** The mud where the one that lies in it lay, while it is out of it. */
const bedOf = (s: Scene, m: Measure): Pt => ({ x: m.hunter.x, y: m.hunter.y + (hunterOf(s)?.size.h ?? 160) * 0.3 });

/** Under the animals, over the lanes. */
export function paintBottomUnder(g: G, s: Scene): void {
  const H = hunterOf(s);
  const own = s.board.hunter?.own;
  if (H === undefined) return;
  if (own?.word === "smells") {
    const n = Math.max(0, H.count?.n ?? 0);
    scent(g, s, H, n);
    fed(g, s, n);
  }
  if (buried(s.board.hunter)) {
    const out = clamp(H.count?.n ?? 0);
    const q = bedOf(s, s.m);
    cloud(g, q.x, q.y, H.size.w * 0.34, s.clock, 5, out, 0.92 * out);
  }
  for (const k of s.board.kin) {
    const a = s.actor(k.fig);
    if (!carried(k) || a === undefined || a.gone) continue;
    const back = { x: H.x - H.w * 0.06, y: H.y - H.h * 0.24 };
    limb(g, back, { x: a.x + a.w * 0.3, y: a.y - a.h * 0.1 }, clamp(a.fade) * (1 - clamp(a.dead)) * clamp(H.fade));
  }
}

/** Over them: where her strikes go into the mud, and the mud that something has thrown up. */
export function paintBottomOver(g: G, s: Scene): void {
  if (buried(s.board.hunter)) for (const [id, r] of s.runs) if (r.lost && r.end !== null) cloud(g, r.end.x + 8, r.end.y, 50, s.clock + id, id, smooth(0.5, 1, r.open), smooth(0.4, 0.9, r.open));
  for (const q of s.muds) {
    const u = clamp((s.clock - q.at) / MUD);
    cloud(g, q.x, q.y - 16 * u, 62 * q.big * (0.6 + 0.6 * u), s.clock, q.seed, smooth(0, 0.16, u), 1 - smooth(0.5, 1, u));
  }
}
