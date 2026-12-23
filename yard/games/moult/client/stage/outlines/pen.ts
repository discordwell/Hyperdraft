// What an outline is drawn with: flat shapes on the ground line, in hundredths of the animal's height, `x` before its feet
// (towards her) less than 0 and `y` up from the ground. A shape is ink or a gap; one laid `over` another keeps a thin gap
// round itself, as a woodcut does, so that an arm before a body can be told from it. Nothing here knows of a canvas.

/** A closed shape, its points in turn; a gap is wider than its points by `grow`. */
export type Piece = { readonly pts: readonly number[]; readonly ink: boolean; readonly grow: number };
type Move = (x: number, y: number) => readonly [number, number];

/** A closed curve through the points, or an open one; a point said twice is a corner, which the curve comes into and leaves straight. */
function curve(said: readonly number[], closed: boolean, steps = 9): number[] {
  const p: { readonly at: readonly [number, number]; readonly corner: boolean }[] = [];
  for (let i = 0; i < said.length; i += 2) {
    const at = [said[i]!, said[i + 1]!] as const, was = p.at(-1);
    if (closed && was !== undefined && was.at[0] === at[0] && was.at[1] === at[1]) p[p.length - 1] = { at, corner: true };
    else p.push({ at, corner: false });
  }
  const n = p.length, out: number[] = [];
  const of = (i: number) => p[closed ? (i + n) % n : Math.min(n - 1, Math.max(0, i))]!;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const b = of(i).at, c = of(i + 1).at, a = of(i).corner ? b : of(i - 1).at, d = of(i + 1).corner ? c : of(i + 2).at;
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      for (const k of [0, 1] as const) out.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
    }
  }
  if (!closed) out.push(...of(n - 1).at);
  return out;
}

export class Pen {
  readonly pieces: Piece[] = [];
  private move: Move = (x, y) => [x, y];
  private scale = 1;
  private ink = true;

  private lay(pts: readonly number[], grow = 0): void {
    const out: number[] = [];
    for (let i = 0; i < pts.length; i += 2) out.push(...this.move(pts[i]!, pts[i + 1]!));
    this.pieces.push({ pts: out, ink: this.ink, grow });
  }
  /** A smooth closed shape; a point said twice is a corner. */
  mass(...pts: number[]): void { this.lay(curve(pts, true)); }
  /** A closed shape with straight sides. */
  plate(...pts: number[]): void { this.lay(pts); }
  round(x: number, y: number, rx: number, ry = rx, turn = 0): void {
    const pts: number[] = [], c = Math.cos(turn), s = Math.sin(turn);
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, u = Math.cos(a) * rx, v = Math.sin(a) * ry; pts.push(x + u * c - v * s, y + u * s + v * c); }
    this.lay(pts);
  }
  /** A limb by its joints, each `x, y, how thick`: straight between them. */
  limb(...j: number[]): void {
    for (let i = 0; i + 5 < j.length; i += 3) {
      const [x, y, w, u, v, z] = j.slice(i, i + 6) as [number, number, number, number, number, number];
      const l = Math.hypot(u - x, v - y) || 1, nx = -(v - y) / l, ny = (u - x) / l;
      this.plate(x + (nx * w) / 2, y + (ny * w) / 2, u + (nx * z) / 2, v + (ny * z) / 2, u - (nx * z) / 2, v - (ny * z) / 2, x - (nx * w) / 2, y - (ny * w) / 2);
      this.round(x, y, w / 2);
      this.round(u, v, z / 2);
    }
  }
  /** The same, bent smoothly: a feeler, a tail, a tentacle. */
  whip(...j: number[]): void {
    const line: number[] = [], wide: number[] = [];
    for (let i = 0; i < j.length; i += 3) { line.push(j[i]!, j[i + 1]!); wide.push(j[i + 2]!, 0); }
    const at = curve(line, false), w = curve(wide, false), out: number[] = [];
    for (let i = 0; i < at.length; i += 2) out.push(at[i]!, at[i + 1]!, Math.max(0.3, w[i]!));
    this.limb(...out);
  }
  /** Taken out of what is drawn so far. */
  gap(draw: () => void): void {
    const was = this.ink;
    this.ink = false;
    draw();
    this.ink = was;
  }
  /** Laid over what is drawn so far, with a gap of `wide` round all of it. */
  over(draw: () => void, wide = 1.1): void {
    const from = this.pieces.length;
    draw();
    const mine = this.pieces.splice(from);
    this.pieces.push(...mine.filter((p) => p.ink).map((p) => ({ pts: p.pts, ink: false, grow: wide * this.scale })), ...mine);
  }
  /** Drawn somewhere else, at another size (`k`; `flip`: looking the other way) and turned, degrees against the clock. */
  put(x: number, y: number, k: number, draw: () => void, turn = 0, flip = false): void {
    const was = this.move, scale = this.scale, a = (turn / 180) * Math.PI, c = Math.cos(a) * k, s = Math.sin(a) * k;
    this.move = (u, v) => { const h = flip ? -u : u; return was(x + h * c - v * s, y + h * s + v * c); };
    this.scale = scale * k;
    draw();
    this.move = was;
    this.scale = scale;
  }
}

export type Draw = (p: Pen) => void;

/** A man's head from the side, looking at her: `r` is half of it from chin to crown. */
export function face(p: Pen, x: number, y: number, r: number, turn = 0): void {
  p.put(x, y, r, () => p.mass(0.12, 1, -0.32, 0.93, -0.6, 0.68, -0.7, 0.34, -0.68, 0.14, -0.72, 0.06, -0.93, -0.17, -0.9, -0.25, -0.76, -0.27, -0.75, -0.36, -0.8, -0.42, -0.74, -0.52, -0.77, -0.58, -0.7, -0.66, -0.74, -0.8, -0.62, -0.96, -0.4, -0.96, -0.08, -0.72, 0.1, -0.66, 0.3, -0.9, 0.62, -0.8, 0.6, -0.4, 0.8, 0.1, 0.78, 0.55, 0.52, 0.88), turn);
}
/** A bare foot or a boot, its heel at `x`, pointing at her. */
export function foot(p: Pen, x: number, y: number, long: number, high = long * 0.42): void {
  p.mass(x + high * 0.5, y, x + high * 0.5, y, x + high * 0.6, y + high * 0.5, x + high * 0.5, y + high, x - high * 0.6, y + high, x - long * 0.55, y + high * 0.55, x - long * 0.95, y + high * 0.34, x - long, y, x - long, y);
}
