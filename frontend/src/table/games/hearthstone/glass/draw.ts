/** Drawing a pane of stained glass: flat shapes in, which `glaze.ts` cuts, leads and lights.
 *  A minion or spell is 300 wide and 400 high, a hero 300 by 620. Every path uses absolute commands only,
 *  so that how far it reaches can be read from its numbers. */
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
  mirrored?: boolean;
}
export interface Mark {
  d: string;
  a: number;
  col: string;
  /** The width of the line; none for a painted patch. */
  w?: number;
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
  ruby: '#c4152c', blood: '#8e0f26', flame: '#ee5218', orange: '#f98a1c', amber: '#fcb12a', gold: '#ffd257',
  straw: '#ffe89f', cream: '#fff3d2', white: '#f3f6ef', ice: '#d3eef5', pale: '#a9dcec', sky: '#74bfe2',
  azure: '#2f8bd0', cobalt: '#1d50b8', ink: '#1a2a6c', violet: '#6a3aa6', plum: '#4b1a63', wine: '#6e1440',
  rose: '#ea8fa6', moss: '#6b9438', emerald: '#168a5c', teal: '#17919a', deep: '#0f5568', umber: '#6f3a1c',
  bark: '#93592f', clay: '#c07a48', flesh: '#f6cda6', smoke: '#6d6880', steel: '#8ea6bb', slate: '#4a5c7c',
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
  bricks: (w: number, h: number): Cut => (x, y) => {
    const r = Math.floor(y / h);
    return 100 + r * 40 + Math.floor((x + ((r & 1) * w) / 2) / w);
  },
  /** Diamonds. */
  quarry: (w: number, h: number): Cut => (x, y) =>
    Math.floor(x / w + y / h + 40) * 64 + (Math.floor(x / w - y / h + 40) & 63),
  rings: (cx: number, cy: number, at: number[]): Cut => (x, y) => rings(Math.hypot(x - cx, y - cy), at),
};

/** Colours spreading from a point, and colours from the top (y0) down (y1). */
export const glow = (cx: number, cy: number, r: number, list: Colour[]): Fill => (x, y) =>
  ramp(list, Math.hypot(x - cx, y - cy) / r);
export const fall = (y0: number, y1: number, list: Colour[]): Fill => (_, y) => ramp(list, (y - y0) / (y1 - y0));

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
/** The path mirrored in a drawing `w` wide. */
export const flip = (d: string, w: number) => {
  let i = 0;
  return d.replace(NUMBERS, (n) => (i++ % 2 ? n : String(+(w - Number(n)).toFixed(2))));
};
/** The path turned by `a` about (cx, cy), grown by `s`, then moved by (dx, dy). */
export const turn = (d: string, a: number, cx: number, cy: number, s = 1, dx = 0, dy = 0) => {
  const c = Math.cos(a) * s, q = Math.sin(a) * s, n = numbers(d);
  let i = 0;
  return d.replace(NUMBERS, () => {
    const k = i++, x = n[k & ~1] - cx, y = n[k | 1] - cy;
    return ` ${(k % 2 ? cy + dy + x * q + y * c : cx + dx + x * c - y * q).toFixed(2)} `;
  });
};
/** A flame, a splinter of ice and a feather, by foot, width, height and lean. */
export const tongue = (x: number, y: number, w: number, h: number, lean = 0) =>
  `M${x - w / 2} ${y}C${x - w * 0.75} ${y - h * 0.4} ${x - w * 0.1 + lean * 0.3} ${y - h * 0.55} ${x + lean} ${y - h}`
  + `C${x + w * 0.15 + lean * 0.6} ${y - h * 0.6} ${x + w * 0.8} ${y - h * 0.42} ${x + w / 2} ${y}Z`;
export const shard = (x: number, y: number, w: number, h: number, lean = 0) =>
  poly([x - w / 2, y], [x - w * 0.38 + lean * 0.6, y - h * 0.72], [x + lean, y - h],
    [x + w * 0.42 + lean * 0.6, y - h * 0.64], [x + w / 2, y]);
export const feather = (x: number, y: number, len: number, w: number, a: number) =>
  turn(`M0 0C${len * 0.25} ${-w} ${len * 0.75} ${-w} ${len} 0C${len * 0.75} ${w * 0.7} ${len * 0.25} ${w * 0.7} 0 0Z`,
    a, 0, 0, 1, x, y);

const PAINT = '#24120c';
/** The drawing the glass is cut from. A shape covers the ones before it; painted lines go on top of all the glass. */
export class Cartoon {
  readonly shapes: Shape[];
  readonly marks: Mark[] = [];
  readonly sun: [number, number];
  /** A painting the size of the drawing, seen inside the outline `d`. */
  picture: { image: CanvasImageSource; d: string } | null = null;

  constructor(readonly w: number, readonly h: number, ground: Ground) {
    this.shapes = [{ d: null, c: ground.c, cut: ground.cut, v: ground.v }];
    this.sun = ground.sun ?? [w / 2, h * 0.4];
  }
  /** One piece of glass; `m` is the piece and its mirror image. */
  s(d: string, c: Fill, o: PieceOptions = {}): this {
    this.shapes.push({ d, c, ...o });
    return this;
  }
  m(d: string, c: Fill, o: PieceOptions = {}): this {
    this.s(d, c, o).shapes.push({ d: flip(d, this.w), c, ...o, mirrored: true });
    return this;
  }
  /** A painted line; `pm` with its mirror image. */
  p(d: string, w = 2, a = 0.85, col = PAINT): this {
    this.marks.push({ d, w, a, col });
    return this;
  }
  pm(d: string, w = 2, a = 0.85, col = PAINT): this {
    return this.p(d, w, a, col).p(flip(d, this.w), w, a, col);
  }
  /** A painted patch; `fm` with its mirror image. */
  f(d: string, a = 0.8, col = PAINT): this {
    this.marks.push({ d, a, col });
    return this;
  }
  fm(d: string, a = 0.8, col = PAINT): this {
    return this.f(d, a, col).f(flip(d, this.w), a, col);
  }
}
