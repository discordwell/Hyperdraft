/** Drawing a pane of stained glass: flat shapes in, which `glaze.ts` cuts, leads and lights. Every path uses absolute commands
 *  only, so that how far it reaches can be read from its numbers. */
export type RGB = [number, number, number];
export type Colour = string | RGB;
/** A colour, or a colour for each place (`k` is the number of the piece the place lies in). */
export type Fill = Colour | ((x: number, y: number, k: number) => Colour);
/** How a big piece is cut into smaller ones: the number of the piece a place lies in. */
export type Cut = (x: number, y: number) => number;
export interface PieceOptions {
  cut?: Cut;
  /** How much the pieces differ in brightness; .13 unless said. */
  v?: number;
}
export interface Ground extends PieceOptions {
  c: Fill;
  /** Where the light behind the pane stands. */
  sun?: [number, number];
}
export interface Shape extends PieceOptions {
  d: string | null;
  c: Fill;
}
export interface Mark {
  d: string;
  a: number;
  col: string;
  /** The width of the line. */
  w: number;
}
type Point = [number, number];

export const TAU = Math.PI * 2;
const NUMBERS = /-?\d*\.?\d+/g;
export const numbers = (d: string): number[] => (d.match(NUMBERS) ?? []).map(Number);
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const hex = (c: Colour): RGB =>
  typeof c === 'string' ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)] : c;
const between = (from: Colour, to: Colour, t: number): RGB => {
  const a = hex(from), b = hex(to);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};
/** The colour a part `t` (0 to 1) of the way along a list of them. */
export const ramp = (list: Colour[], t: number): RGB => {
  const at = clamp(t) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(at));
  return between(list[i], list[i + 1], at - i);
};

/** The glass on the shelf. */
export const G = {
  flame: '#ee5218', amber: '#fcb12a', gold: '#ffd257', straw: '#ffe89f', cream: '#fff3d2', white: '#f3f6ef', sky: '#74bfe2',
  azure: '#2f8bd0', cobalt: '#1d50b8', ink: '#1a2a6c', slate: '#4a5c7c',
};

const rings = (r: number, list: number[]) => {
  let k = 0;
  while (k < list.length && r > list[k]) k++;
  return k;
};
export const cut = {
  /** `n` rays from a point, turned by `off` (0 to 1), broken again at each of `at` distances. */
  rays: (cx: number, cy: number, n: number, off = 0, at: number[] = []): Cut => (x, y) => {
    const a = (Math.atan2(y - cy, x - cx) / TAU + 1 + off) % 1, k = rings(Math.hypot(x - cx, y - cy), at);
    return (Math.floor(a * n + (k % 2) * 0.5) % n) + k * 64;
  },
  /** Strips `w` wide, at an angle, waving by `wob`. */
  bands: (ang: number, w: number, wob = 0, f = 40): Cut => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => 200 + Math.floor((x * s + y * c + wob * Math.sin((x * c - y * s) / f)) / w);
  },
  /** Diamonds. */
  quarry: (w: number, h: number): Cut => (x, y) =>
    Math.floor(x / w + y / h + 40) * 64 + (Math.floor(x / w - y / h + 40) & 63),
};

/** Colours spreading from a point. */
export const glow = (cx: number, cy: number, r: number, list: Colour[]): Fill => (x, y) =>
  ramp(list, Math.hypot(x - cx, y - cy) / r);

export const poly = (...p: Point[]) => `M${p.map((q) => q.join(' ')).join('L')}Z`;
export const circ = (x: number, y: number, r: number, ry = r) => {
  const k = 0.5523;
  return `M${x - r} ${y}C${x - r} ${y - ry * k} ${x - r * k} ${y - ry} ${x} ${y - ry}`
    + `C${x + r * k} ${y - ry} ${x + r} ${y - ry * k} ${x + r} ${y}`
    + `C${x + r} ${y + ry * k} ${x + r * k} ${y + ry} ${x} ${y + ry}`
    + `C${x - r * k} ${y + ry} ${x - r} ${y + ry * k} ${x - r} ${y}Z`;
};
/** A star of `n` points, from `r2` in to `r1` out. */
export const star = (x: number, y: number, n: number, r1: number, r2: number, o = -Math.PI / 2) =>
  poly(...Array.from({ length: n * 2 }, (_, i): Point => {
    const a = o + (i * Math.PI) / n, r = i % 2 ? r2 : r1;
    return [+(x + Math.cos(a) * r).toFixed(1), +(y + Math.sin(a) * r).toFixed(1)];
  }));

const PAINT = '#24120c';
/** The drawing the glass is cut from. A shape covers the ones before it; painted lines go on top of all the glass. */
export class Cartoon {
  readonly shapes: Shape[];
  readonly marks: Mark[] = [];
  readonly sun: [number, number];
  /** A painting the size of the drawing, seen inside the outline `d`; `a`: how much of the glass itself it covers. */
  picture: { image: CanvasImageSource; d: string; a?: number } | null = null;

  constructor(readonly w: number, readonly h: number, ground: Ground) {
    this.shapes = [{ d: null, c: ground.c, cut: ground.cut, v: ground.v }];
    this.sun = ground.sun ?? [w / 2, h * 0.4];
  }
  /** One piece of glass. */
  s(d: string, c: Fill, o: PieceOptions = {}): this {
    this.shapes.push({ d, c, ...o });
    return this;
  }
  /** A painted line. */
  p(d: string, w = 2, a = 0.85, col = PAINT): this {
    this.marks.push({ d, w, a, col });
    return this;
  }
}
