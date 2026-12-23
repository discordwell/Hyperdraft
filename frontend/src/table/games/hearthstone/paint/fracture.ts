/**
 * How a hero's window breaks. One net of cracks from where it was struck, so that what cracks is what falls: rays, rings
 * that follow the window's own shape, and a ragged rim whose teeth stay in the frame.
 */
import { hash } from '../glass/glaze';

export type Point = [number, number];
export interface Piece {
  path: Point[];
  mid: Point;
  /** How far out it lies: 0 where the window was struck, 1 at the rim. */
  far: number;
}
/** A line from the inside outwards; it opens while the cracking goes from `from` to `to`. */
export interface Crack {
  a: Point;
  b: Point;
  from: number;
  to: number;
  /** 2: a ray, 1: a branch, 0: a hair. */
  deep: 0 | 1 | 2;
}
export interface Net {
  struck: Point;
  pieces: Piece[];
  cracks: Crack[];
  /** What is left open when the pieces are gone. */
  hole: Point[];
}

const TAU = Math.PI * 2;
const RINGS = [0.12, 0.31, 0.55, 0.79];

/** The window's outline: straight below, an ellipse above. */
export function archOf(w: number, h: number, rise: number, inset = 0): Path2D {
  const d = new Path2D(), r = w / 2 - inset;
  d.moveTo(inset, h - inset);
  d.lineTo(inset, rise);
  d.ellipse(w / 2, rise, r, Math.max(1, rise - inset), 0, Math.PI, TAU);
  d.lineTo(w - inset, h - inset);
  d.closePath();
  return d;
}

const inside = (x: number, y: number, w: number, h: number, rise: number) =>
  x > 0 && x < w && y < h && (y >= rise || ((x - w / 2) / (w / 2)) ** 2 + ((rise - y) / rise) ** 2 < 1);

export function fracture(w: number, h: number, rise: number, seed: number, rays: number): Net {
  let n = seed * 53 + 11;
  const rnd = () => hash(n++), struck: Point = [w * 0.5, h * 0.43], [cx, cy] = struck;
  const edge = (a: number) => {
    let near = 0, out = Math.hypot(w, h);
    for (let i = 0; i < 16; i++) {
      const m = (near + out) / 2;
      if (inside(cx + Math.cos(a) * m, cy + Math.sin(a) * m, w, h, rise)) near = m;
      else out = m;
    }
    return near;
  };
  const go = (a: number, r: number): Point => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const angles = Array.from({ length: rays }, (_, j) => ((j + 0.3 + rnd() * 0.44) / rays) * TAU), edges = angles.map(edge);
  const mean = edges.reduce((s, e) => s + e, 0) / rays;
  // Where each ray crosses each ring; on the rim it ends in a tooth, now and then a long one.
  const at: Point[][] = angles.map((a, j) => {
    const tooth = edges[j] * (rnd() < 0.26 ? 0.62 + rnd() * 0.12 : 0.8 + rnd() * 0.12);
    const line = RINGS.map((f) => Math.min(f * (0.45 * mean + 0.55 * edges[j]) * (0.88 + rnd() * 0.24), tooth * (0.55 + 0.4 * f)));
    return [...line.map((r) => go(a + (rnd() - 0.5) * 0.16, r)), go(a, tooth)];
  });
  const notch = angles.map((a, j) => {
    const b = (angles[(j + 1) % rays] + (j === rays - 1 ? TAU : 0) + a) / 2;
    return go(b, edge(b) * (0.93 + rnd() * 0.045));
  });

  const pieces: Piece[] = [], put = (path: Point[], far: number) => {
    const mid: Point = [path.reduce((s, p) => s + p[0], 0) / path.length, path.reduce((s, p) => s + p[1], 0) / path.length];
    pieces.push({ path, mid, far });
  };
  for (let j = 0; j < rays;) { // the middle: splinters, some twice as wide
    const wide = j + 1 < rays && rnd() < 0.45 ? 2 : 1;
    put([struck, ...Array.from({ length: wide + 1 }, (_, i) => at[(j + i) % rays][0])], 0);
    j += wide;
  }
  const rims = RINGS.length;
  for (let j = 0; j < rays; j++) {
    const a = at[j], b = at[(j + 1) % rays];
    for (let i = 0; i < rims; i++) {
      const far = (i + 1) / rims;
      if (i < rims - 1 && rnd() < 0.2) { // a long blade across two rings
        put([a[i], a[i + 1], a[i + 2], ...(i + 2 === rims ? [notch[j]] : []), b[i + 2], b[i + 1], b[i]], far);
        i++;
        continue;
      }
      const out = i + 1 === rims ? [notch[j]] : [];
      if (rnd() < 0.42) {
        if (rnd() < 0.5) { put([a[i], a[i + 1], ...out, b[i + 1]], far); put([a[i], b[i + 1], b[i]], far); }
        else { put([a[i], a[i + 1], b[i]], far); put([a[i + 1], ...out, b[i + 1], b[i]], far); }
      } else put([a[i], a[i + 1], ...out, b[i + 1], b[i]], far);
    }
  }

  // The cracks are the pieces' own edges, and from each tooth on into the frame.
  const reach = (p: Point) => Math.hypot(p[0] - cx, p[1] - cy) / (edge(Math.atan2(p[1] - cy, p[0] - cx)) || 1);
  const seen = new Set<string>(), cracks: Crack[] = [], add = (p: Point, q: Point) => {
    const key = [p, q].map((v) => v.map((c) => c.toFixed(1)).join()).sort().join(' ');
    if (seen.has(key)) return;
    seen.add(key);
    const [a, b] = reach(p) <= reach(q) ? [p, q] : [q, p], from = reach(a);
    const along = Math.cos(Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - a[1], b[0] - a[0])), ray = from < 0.01 || along > 0.93;
    if (!ray && rnd() < 0.24) return; // it only shows once the pieces come loose
    cracks.push({ a, b, from, to: Math.max(from + 0.09, reach(b)), deep: ray ? (rnd() < 0.62 ? 2 : 1) : rnd() < 0.3 ? 1 : 0 });
  };
  for (const { path } of pieces) path.forEach((p, i) => add(p, path[(i + 1) % path.length]));
  at.forEach((line, j) => rnd() < 0.7 && add(line[rims], go(angles[j] + (rnd() - 0.5) * 0.12, edges[j])));
  return { struck, pieces, cracks, hole: at.flatMap((line, j) => [line[rims], notch[j]]) };
}
