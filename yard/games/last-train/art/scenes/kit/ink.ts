// The ink, drawn after the paint: a dark plum line round every thing, a lighter one between its parts and along its
// folds. It is heavy under a shape and thin where the light falls on it, it swells and thins as a hand's does, and it
// pales with the distance. Then the light in the air round the lamps.

export type Glow = { readonly x: number; readonly y: number; /** A share of the picture's width. */ readonly r: number; readonly color: string; readonly strength: number; readonly off: number };
export type Drawn = {
  readonly w: number;
  readonly h: number;
  /** How many times the picture's own size it was drawn at. */
  readonly over: number;
  /** Painted colour, and in the fourth place half the weight of its line. */
  readonly color: Uint8Array;
  /** Thing and part as one number (and a half more where its folds draw no line), which way it is turned as it is seen (x, y), and how far off it is. */
  readonly data: Float32Array;
  readonly ink: string;
  readonly haze: { readonly color: string; readonly near: number; readonly far: number; readonly most: number };
  readonly glows: readonly Glow[];
};

/** Half the width of the lines, px of the finished picture: round a thing, between its parts, along a fold. */
const LINE = { thing: 2.4, part: 1.15, fold: 0.85 } as const;
/** A thing so many metres off has a line of the width above; it thins further away, and nearer it grows no more than this. */
const AT = 6;
const NEAREST = 1.45;

const rgb = (hex: string): readonly [number, number, number] => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Smooth chance over the page, 0 to 1. */
function chance(seed: number): (x: number, y: number) => number {
  const at = (i: number, j: number): number => {
    const s = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  return (x, y) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [fx, fy] = [x - i, y - j];
    const [u, v] = [fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)];
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
}

export function finish(d: Drawn): HTMLCanvasElement {
  const { w, h, color, data, over } = d;
  const cover = new Float32Array(w * h);
  const pale = new Float32Array(w * h);
  const swell = chance(1);
  const stamp = (x: number, y: number, r: number, far: number): void => {
    const R = Math.ceil(r + 1);
    for (let j = Math.max(0, y - R); j <= Math.min(h - 1, y + R); j++)
      for (let i = Math.max(0, x - R); i <= Math.min(w - 1, x + R); i++) {
        const c = Math.min(1, r + 0.5 - Math.hypot(i - x, j - y));
        const p = j * w + i;
        if (c > cover[p]!) [cover[p], pale[p]] = [c, far];
      }
  };
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      let kind = 0;
      let near = p;
      for (const q of [p + 1, p + w]) {
        const [a, b] = [data[p * 4]!, data[q * 4]!];
        const [za, zb] = [a === 0 ? 1e6 : data[p * 4 + 3]!, b === 0 ? 1e6 : data[q * 4 + 3]!];
        const least = Math.min(za, zb);
        const k = a >> 8 !== b >> 8 ? 3 : a !== b ? 2 : 0;
        // A fold: one part before itself, or turned sharply.
        const fold = k === 0 && a !== 0 && a % 1 === 0 && (Math.abs(za - zb) > 0.035 * least || (data[p * 4 + 1]! - data[q * 4 + 1]!) ** 2 + (data[p * 4 + 2]! - data[q * 4 + 2]!) ** 2 > 0.3) ? 1 : 0;
        if (Math.max(k, fold) > kind) [kind, near] = [Math.max(k, fold), za <= zb ? p : q];
      }
      if (kind === 0) continue;
      const weight = color[near * 4 + 3]! / 127.5;
      if (weight === 0) continue;
      // What has no line has none either where it stands on or lies in something: a blade in the ground, a seed in a bun.
      const other = near === p ? (Math.abs(data[(p + 1) * 4]! - data[p * 4]!) > 0 ? p + 1 : p + w) : p;
      if (color[other * 4 + 3]! === 0 && Math.abs(data[other * 4 + 3]! - data[near * 4 + 3]!) < 0.03 * data[near * 4 + 3]!) continue;
      const off = data[near * 4 + 3]!;
      // Heavier where the shape is turned down and to the right, away from the night's light.
      const under = 1 + 0.3 * (data[near * 4 + 1]! * 0.4 - data[near * 4 + 2]! * 0.8);
      const hand = 0.72 + 0.56 * swell(x / (46 * over), y / (46 * over));
      const base = kind === 3 ? LINE.thing : kind === 2 ? LINE.part : LINE.fold;
      const r = base * over * weight * hand * (kind === 3 ? under : 1) * Math.max(0.3, Math.min(NEAREST, (AT / off) ** 0.75));
      stamp(x, y, Math.max(0.55, r), Math.max(0, Math.min(1, (off - d.haze.near) / (d.haze.far - d.haze.near))) * d.haze.most);
    }

  const ink = rgb(d.ink);
  const haze = rgb(d.haze.color);
  const [W, H] = [w / over, h / over];
  const out = new Float32Array(W * H * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const c = Math.max(0, cover[p]!);
      const f = pale[p]! * 0.85;
      // What was read from the buffer stands on its head.
      const o = ((H - 1 - ((y / over) | 0)) * W + ((x / over) | 0)) * 3;
      for (let i = 0; i < 3; i++) out[o + i]! += (color[p * 4 + i]! * (1 - c) + (ink[i]! * (1 - f) + haze[i]! * f) * c) / (over * over);
    }

  for (const g of d.glows) {
    const tint = rgb(g.color);
    const [cx, cy, r] = [g.x * W, g.y * H, g.r * W];
    for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(W, cx + r); x++) {
        const t = 1 - Math.hypot(x - cx, y - cy) / r;
        if (t <= 0) continue;
        // What stands before the lamp stays dark against it.
        const before = data[((h - 1 - y * over) * w + x * over) * 4 + 3]!;
        const a = t * t * g.strength * (before > 0 && before < g.off - 0.6 ? 0.25 : 1);
        for (let i = 0; i < 3; i++) out[(y * W + x) * 3 + i]! += (255 - out[(y * W + x) * 3 + i]!) * a * (tint[i]! / 255);
      }
  }

  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [W, H];
  const pen = canvas.getContext("2d")!;
  const page = pen.createImageData(W, H);
  for (let p = 0; p < W * H; p++) {
    for (let i = 0; i < 3; i++) page.data[p * 4 + i] = Math.round(out[p * 3 + i]!);
    page.data[p * 4 + 3] = 255;
  }
  pen.putImageData(page, 0, 0);
  return canvas;
}
