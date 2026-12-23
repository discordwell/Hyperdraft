// How a blow looks where it lands, in the hand everything here is drawn in: flat colour with the animals' ink round it. A
// burst that stands for as long as the water holds its breath and then flies apart, the water shoved on past whoever was
// hit, and the mark it leaves on them. What is where is blows.ts's.

import { p as C } from "../../skin/palette.ts";
import type { Contact, Mark } from "./blows.ts";
import type { Pt } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";
import type { Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { DOOM, LOSS, WATER, armOf, late, tentacle } from "./skin-paint.ts";

/** A die of its own for each place in a drawing: the same drawing each time it is asked. */
const dice = (seed: number, i: number): number => {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** A star of so many points round (0, 0), longer the way the blow goes: `r` its reach, `cut` how deep between two points. */
function star(n: number, r: number, cut: number, seed: number, long: number): Path2D {
  const path = new Path2D();
  for (let i = 0; i < n * 2; i++) {
    const a = ((i + 0.6 * (dice(seed, i) - 0.5)) / (n * 2)) * TAU;
    const out = i % 2 === 0 ? r * (0.72 + 0.5 * dice(seed, i + 40)) : r * cut * (0.8 + 0.4 * dice(seed, i + 80));
    const x = Math.cos(a) * out * (Math.cos(a) > 0 ? long : 0.86);
    const y = Math.sin(a) * out;
    if (i === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.closePath();
  return path;
}

/** The burst of a blow: whole while the water stands, then hollow, then in pieces that fly the way it went. */
export function burst(g: G, c: Contact, clock: number): void {
  const t = clock - c.at;
  const on = t - c.hold;
  const R = 34 + 78 * c.k;
  g.save();
  g.translate(c.x, c.y);
  g.rotate(Math.atan2(c.dy, c.dx));
  g.lineJoin = "round";
  g.lineCap = "round";
  const u = clamp(on / 0.13);
  if (u < 1) {
    // Drawn anew every twenty-fourth of a second, as a hand would.
    const nth = Math.floor(t * 24);
    const n = Math.round(7 + 5 * c.k);
    const grow = lerp(0.8, 1, clamp(t / 0.03)) * (1 + 0.42 * late(u));
    const body = star(n, R * grow, 0.52, c.seed * 9 + (nth % 3), 1.35);
    if (u > 0) body.addPath(star(n, R * grow * 1.02 * u, 0.6, c.seed * 9 + 5, 1.35));
    g.strokeStyle = C.ink;
    g.lineWidth = 7;
    g.stroke(body);
    g.fillStyle = WATER.flash;
    g.fill(body, "evenodd");
    if (u === 0) {
      g.fillStyle = c.hers ? LOSS : WATER.foeLoss;
      g.fill(star(n, R * 0.56, 0.5, c.seed * 9 + 7 + (nth % 3), 1.3));
      g.fillStyle = "#ffffff";
      g.fill(star(n - 2, R * 0.3, 0.55, c.seed * 9 + 3, 1.2));
    }
  }
  // The water it shoves on before it: a crest, thick in the middle, and behind a hard blow another.
  if (on > 0) for (let i = 0; i < (c.k > 0.5 ? 3 : 2); i++) {
    const v = clamp((on - i * 0.055) / (0.3 + 0.14 * c.k));
    if (v <= 0 || v >= 1) continue;
    const r = lerp(R * 0.5, R * (1.7 + 0.8 * c.k), late(v));
    const thick = (13 + 20 * c.k) * (1 - v) * (1 - 0.24 * i);
    const x = lerp(-R * 0.3, R * (0.5 + 0.7 * c.k), late(v));
    const half = 1.08 - 0.12 * i;
    const crest = new Path2D();
    crest.arc(x, 0, r, -half, half);
    crest.ellipse(x - thick * 0.7, 0, r - thick * 0.36, r * 1.0, 0, half * 0.98, -half * 0.98, true);
    crest.closePath();
    g.globalAlpha = 1 - v ** 2;
    g.strokeStyle = C.ink;
    g.lineWidth = 4.4 * (1 - 0.6 * v);
    g.stroke(crest);
    g.fillStyle = i === 0 ? "#f3fbe4" : "#cfeccb";
    g.fill(crest);
  }
  g.restore();
}

/** The mark a blow leaves, sore and gone again after a while: two rows of teeth that face each other, a row of round suckers, or one long weal. */
function mark(g: G, q: Mark, clock: number): void {
  const t = clock - q.at;
  const on = clamp(t / 0.05) * (1 - smooth(q.secs * 0.6, q.secs, t));
  if (on < 0.02) return;
  const { r } = q;
  const n = Math.round(3 + 3 * q.k);
  const at = (i: number): number => (i / (n - 1)) * 2 - 1;
  const p = q.on();
  g.save();
  g.globalAlpha *= on;
  g.translate(p.x, p.y);
  g.rotate(p.rot);
  for (const [col, by] of [[LOSS, 1.75], [DOOM, 1]] as const) {
    g.fillStyle = col;
    g.beginPath();
    if (q.by === "sweeps") g.ellipse(0, 0, r * 0.13 * by, r * 1.35, 0.3, 0, TAU);
    else if (q.by === "throws") for (let i = 0; i < n; i++) {
      const [x, y, d] = [at(i) * r * 1.2, r * 0.3 * Math.sin(at(i) * 2), r * (0.24 - 0.09 * at(i)) * (by > 1 ? 1.3 : 0.62)];
      g.moveTo(x + d, y);
      g.arc(x, y, d, 0, TAU);
    } else for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
      const [u, d] = [at(i), r * 0.17 * by];
      const [x, y] = [u * r, side * r * (0.72 - 0.34 * u * u)];
      g.moveTo(x + d * 0.8, y);
      g.ellipse(x, y, d * 0.8, d * 1.5, side * u * 0.5, 0, TAU);
    }
    g.fill();
  }
  g.restore();
}

/** What one throws down its way: out from under its body, along the way that was shown, its end at the head of it. */
export function paintLimb(g: G, s: Scene): void {
  const q = s.blows.limb;
  const a = q === null ? undefined : s.actor(q.who);
  if (q === null || a === undefined || q.tip <= 0) return;
  const { way } = q.l.way;
  const root: Pt = { x: a.x - a.w * 0.12 * (a.f < 0 ? 1 : -1), y: a.y + a.h * 0.08 };
  const first = along(way, 0);
  const lead = Math.hypot(first.x - root.x, first.y - root.y);
  const kind = armOf(a.art);
  const thick = clamp(q.l.way.wide / 24, 0.8, 1.7);
  const n = 44;
  // An arm goes alone; threads go several together, each on its own wave, and close on one another where they sting.
  const strands = kind === "thread" ? [-1, 1, 0] : [0];
  for (const side of strands) {
    const pts = Array.from({ length: n + 1 }, (_, i): Pt => {
      const u = i / n;
      const at = u * (lead + q.tip + 26 * smooth(0, 200, q.tip)) - lead;
      const w = Math.sin(Math.PI * u) * ((strands.length > 1 ? 7 : 9) * Math.sin(i * 0.42 - s.clock * 16 + side * 2.1) + side * 13);
      if (at >= 0) {
        const p = along(way, at);
        return { x: p.x - p.dy * w, y: p.y + p.dx * w };
      }
      const v = 1 + at / lead;
      return { x: lerp(root.x + side * a.w * 0.12, first.x, v), y: lerp(root.y, first.y, v ** 1.7) + w };
    });
    if (strands.length > 1) tentacle(g, pts, (side === 0 ? 17 : 11) * thick, (side === 0 ? 10 : 6) * thick, kind);
    else tentacle(g, pts, 28 * thick, 13 * thick, kind, 1, 0, false, 13 * thick);
  }
}

/** A sheet of its own, on which the marks are cut to the body they are on. */
let sheet: G | null = null;
function sheetOf(): G | null {
  const canvas = document.createElement("canvas");
  // A small one is kept off the graphics card, and what is on the card would have to be fetched for it.
  canvas.width = canvas.height = 512;
  return canvas.getContext("2d");
}

/** The marks on one body, cut to it as it is drawn now. */
function marks(g: G, s: Scene, from: HTMLCanvasElement, all: readonly Mark[]): void {
  sheet ??= sheetOf();
  if (sheet === null) return;
  const at = all.map((q) => ({ ...q.on(), r: q.r * 1.7 }));
  const x = Math.min(...at.map((q) => q.x - q.r));
  const y = Math.min(...at.map((q) => q.y - q.r));
  const w = Math.max(...at.map((q) => q.x + q.r)) - x;
  const h = Math.max(...at.map((q) => q.y + q.r)) - y;
  const k = g.canvas.height / s.m.H;
  const [W, H] = [Math.ceil(w * k), Math.ceil(h * k)];
  const { canvas } = sheet;
  if (canvas.width < W) canvas.width = W;
  if (canvas.height < H) canvas.height = H;
  sheet.setTransform(1, 0, 0, 1, 0, 0);
  sheet.clearRect(0, 0, canvas.width, canvas.height);
  sheet.setTransform(k, 0, 0, k, -x * k, -y * k);
  for (const q of all) mark(sheet, q, s.clock);
  sheet.globalCompositeOperation = "destination-in";
  const by = from.height / s.m.H;
  sheet.drawImage(from, x * by, y * by, w * by, h * by, x, y, w, h);
  sheet.globalCompositeOperation = "source-over";
  g.drawImage(canvas, 0, 0, W, H, x, y, W / k, H / k);
}

/** Everything of the blows that goes over the animals. */
export function paintBlows(g: G, s: Scene): void {
  if (s.bodies !== null) for (const [id, all] of s.blows.marks) if (s.actor(id)?.gone === false) marks(g, s, s.bodies, all);
  for (const c of s.blows.contacts) burst(g, c, s.clock);
}
