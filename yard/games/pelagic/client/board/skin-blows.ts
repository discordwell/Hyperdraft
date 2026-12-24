// How a blow looks where it lands, in the hand everything here is drawn in: flat colour with the animals' ink round it. A
// burst that stands for as long as the water holds its breath and then flies apart, the water shoved on past whoever was
// hit, and the mark it leaves on them. What is where is blows.ts's.

import { p as C } from "../../skin/palette.ts";
import type { Contact, Mark, Strikes } from "./blows.ts";
import type { Dot } from "./cast.ts";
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
  // A star larger than this hid who was hit: what is heavier shows in the water it drives.
  const R = 34 + 78 * Math.min(1, c.k) + 34 * Math.max(0, c.k - 1);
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

/**
 * A blow that a guard stops: the water stands up before it like a wall, bowed at whoever struck, for as long as it holds its
 * breath; what came runs off along it to both sides, and then rolls back the way it came.
 */
export function wall(g: G, c: Contact, clock: number): void {
  const t = clock - c.at;
  const on = t - c.hold;
  const R = 46 + 40 * c.k;
  g.save();
  g.translate(c.x, c.y);
  g.rotate(Math.atan2(c.dy, c.dx));
  g.lineJoin = "round";
  g.lineCap = "round";
  // A piece of a ring whose middle lies behind the guard: `half` how far it goes to both sides.
  const bow = (x: number, r: number, thick: number, half: number): Path2D => {
    const path = new Path2D();
    path.arc(x, 0, r, Math.PI - half, Math.PI + half);
    path.ellipse(x + thick * 0.75, 0, Math.max(1, r - thick * 0.25), r, 0, Math.PI + half * 0.98, Math.PI - half * 0.98, true);
    path.closePath();
    return path;
  };
  const gone = clamp(on / 0.3);
  if (gone < 1) {
    const there = late(clamp(t / 0.05));
    const thick = (20 + 16 * c.k) * lerp(0.4, 1, there) * (1 - gone);
    const half = lerp(0.5, 1.12, there);
    g.globalAlpha = 1 - gone ** 2;
    const body = bow(R * 0.72, R, thick, half);
    g.strokeStyle = C.ink;
    g.lineWidth = 7 * (1 - 0.6 * gone);
    g.stroke(body);
    g.fillStyle = C.leaf;
    g.fill(body);
    g.fillStyle = "#fbffe9";
    g.fill(bow(R * 0.72, R, thick * 0.42, half * 0.86));
  }
  // What came runs off along it.
  const run = clamp(t / (c.hold + 0.16));
  if (run < 1) for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const a = (0.24 + 0.34 * i + 0.95 * late(run)) * side;
    const r = R * (1.12 + 0.1 * i);
    const long = (0.3 - 0.06 * i) * (1 - run);
    g.globalAlpha = 1 - run ** 2;
    for (const [col, w] of [[C.ink, 8 - i], ["#fbffe9", 4.4 - i * 0.8]] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.arc(R * 0.72, 0, r, Math.PI + a, Math.PI + a + long * side, side < 0);
      g.stroke();
    }
  }
  // And rolls back.
  if (on > 0) for (let i = 0; i < 2; i++) {
    const v = clamp((on - i * 0.07) / (0.32 + 0.12 * c.k));
    if (v <= 0 || v >= 1) continue;
    const crest = bow(R * 0.72 - lerp(0, R * (0.6 + 0.6 * c.k), late(v)), R * lerp(1, 1.3, v), (9 + 9 * c.k) * (1 - v) * (1 - 0.3 * i), 0.94 - 0.14 * i);
    g.globalAlpha = 0.9 * (1 - v ** 2);
    g.strokeStyle = C.ink;
    g.lineWidth = 3.6 * (1 - 0.6 * v);
    g.stroke(crest);
    g.fillStyle = i === 0 ? "#e9f9c9" : "#cfeccb";
    g.fill(crest);
  }
  g.restore();
}

/** The mark a blow leaves, sore: two rows of teeth that face each other, a row of round suckers, or one long weal. Round (0, 0), the way of the blow to the right. */
export function markOf(by: Strikes, r: number, k: number): readonly Dot[] {
  const n = Math.round(3 + 3 * k);
  const at = (i: number): number => (i / (n - 1)) * 2 - 1;
  return ([[LOSS, 1.6], [DOOM, 1]] as const).flatMap(([col, wide]): Dot[] => {
    if (by === "sweeps") return [{ x: 0, y: 0, rx: r * 0.13 * wide, ry: r * 1.35, rot: 0.3, col }];
    if (by === "throws") return Array.from({ length: n }, (_, i) => {
      const d = r * (0.24 - 0.09 * at(i)) * (wide > 1 ? 1.3 : 0.62);
      return { x: at(i) * r * 1.2, y: r * 0.3 * Math.sin(at(i) * 2), rx: d, ry: d, rot: 0, col };
    });
    return [-1, 1].flatMap((side) => Array.from({ length: n }, (_, i) => {
      const [u, d] = [at(i), r * 0.17 * wide];
      // Cuts, as teeth leave them: round, they were more suckers on her.
      return { x: u * r, y: side * r * (0.72 - 0.34 * u * u), rx: d * 0.45, ry: d * 1.8, rot: side * u * 0.5, col };
    }));
  });
}
/** How sore it still is: there at once, and gone again after a while. */
export const soreness = (q: Pick<Mark, "at" | "secs">, clock: number): number => clamp((clock - q.at) / 0.05) * (1 - smooth(q.secs * 0.6, q.secs, clock - q.at));

/** What one throws down its way: out from under its body, along the way that was shown, its end at the head of it. */
export function paintLimb(g: G, s: Scene): void {
  const q = s.blows.limb;
  const a = q === null ? undefined : s.actor(q.who);
  if (q === null || a === undefined || q.tip <= 0 || q.sent) return;
  const { way } = q.l.way;
  const shoulder = a.art.includes("carmine") ? s.marks.get("root0") : undefined;
  const root: Pt = shoulder ?? { x: a.x - a.w * 0.12 * (a.f < 0 ? 1 : -1), y: a.y + a.h * 0.08 };
  const first = along(way, 0);
  const lead = Math.hypot(first.x - root.x, first.y - root.y);
  const kind = armOf(a.art);
  const thick = clamp(q.l.way.wide / 24, 0.8, 1.7);
  const n = 48;
  // The arm leaves the body on a cubic whose final tangent is the lane's tangent. This keeps the root
  // continuous with the hunter even when the lane starts below or behind it.
  const c1 = { x: lerp(root.x, first.x, 0.42), y: lerp(root.y, first.y, 0.42) };
  const c2 = { x: first.x - first.dx * lead * 0.7, y: first.y - first.dy * lead * 0.7 };
  const cubic = (u: number): Pt => {
    const v = 1 - u;
    return {
      x: v ** 3 * root.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u ** 3 * first.x,
      y: v ** 3 * root.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u ** 3 * first.y,
    };
  };
  const progress = clamp(q.tip / Math.max(1, q.l.stop));
  const slack = q.back ? lerp(3, 15, 1 - progress) : lerp(15, 2, progress);
  // An arm goes alone; threads go several together, each on its own wave, and close on one another where they sting.
  const strands = kind === "thread" ? [-1, 1, 0] : [0];
  for (const side of strands) {
    const pts = Array.from({ length: n + 1 }, (_, i): Pt => {
      const u = i / n;
      const at = u * (lead + q.tip);
      const w = Math.sin(Math.PI * u) * (slack * Math.sin(i * 0.32 - s.clock * (q.back ? 10 : 16) + side * 2.1) + side * (strands.length > 1 ? 11 : 4));
      if (at < lead) {
        const p = cubic(at / Math.max(1, lead));
        // The parallel threads leave the same soft root, then separate as they enter the water.
        const spread = side * a.w * 0.035 * smooth(0, lead, at);
        return { x: p.x - first.dy * (w + spread), y: p.y + first.dx * (w + spread) };
      }
      const p = along(way, at - lead);
      return { x: p.x - p.dy * w, y: p.y + p.dx * w };
    });
    if (strands.length > 1) tentacle(g, pts, (side === 0 ? 17 : 11) * thick, (side === 0 ? 10 : 6) * thick, kind);
    else tentacle(g, pts, 25 * thick, 11 * thick, kind, 1, 0, false, kind === "carmine" ? 4 * thick : 13 * thick);
  }
}

/** Everything of the blows that goes over the animals. */
export function paintBlows(g: G, s: Scene): void {
  for (const c of s.blows.contacts) (c.held === true ? wall : burst)(g, c, s.clock);
}
