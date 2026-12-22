/** Turns a drawing into glass: cut into pieces, held in lead, with the day behind it. */
import { G, hex, numbers, type Cartoon, type Colour, type RGB } from './draw';

export interface Glazing {
  frame?: 'rect' | 'arch' | 'round' | 'diamond';
  /** How high the arch of an `arch` is, in pixels. */
  rise?: number;
  /** The part of the drawing shown: x, y, width, height. */
  view?: [number, number, number, number];
  /** The size of everything that is not drawn: lead, streaks, shade. */
  unit?: number;
  /** The widths of the frame, of the border of glass inside it and of the lead between pieces, in units. */
  came?: number;
  fillet?: number;
  filletColor?: Colour;
  /** Every second piece of the border has this colour. */
  bead?: Colour;
  lead?: number;
  seed?: number;
}
/** Drawn in a worker, where there is no page. */
export type Sheet = HTMLCanvasElement | OffscreenCanvas;
export type Brush = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** `on` has the sun behind it, `off` has not; `small` is an eighth of the size, for the light it throws. */
export interface Glass {
  on: Sheet;
  off: Sheet;
  small: Sheet;
  w: number;
  h: number;
}

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const hash = (seed: number) => {
  let n = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  n ^= n >>> 13;
  n = Math.imul(n, 0xc2b2ae35);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
};
export const NOISE = Float32Array.from({ length: 65536 }, (_, i) => hash(i * 7 + 3));
export function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const a = (yi & 255) << 8, b = ((yi + 1) & 255) << 8, c = xi & 255, d = (xi + 1) & 255;
  const p = NOISE[a | c], q = NOISE[a | d], r = NOISE[b | c], s = NOISE[b | d];
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
export function canvas(w: number, h: number, read = false): [Sheet, Brush] {
  const width = Math.max(1, Math.ceil(w)), height = Math.max(1, Math.ceil(h));
  const c: Sheet = typeof document === 'undefined' ? new OffscreenCanvas(width, height)
    : Object.assign(document.createElement('canvas'), { width, height });
  return [c, c.getContext('2d', { willReadFrequently: read }) as Brush];
}

/** The distance of every place to the nearest lead line: exact, in two passes. */
function distances(f: Float64Array, w: number, h: number) {
  const n = Math.max(w, h), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
  const line = (at: (q: number) => number, len: number) => {
    let k = -1;
    for (let q = 0; q < len; q++) {
      const fq = g[q];
      if (fq > 1e8) continue;
      let s = -1e20;
      while (k >= 0) {
        const p = v[k];
        s = (fq + q * q - g[p] - p * p) / (2 * (q - p));
        if (s <= z[k]) k--;
        else break;
      }
      if (k < 0) s = -1e20;
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    if (k < 0) return;
    let j = 0;
    for (let q = 0; q < len; q++) {
      while (z[j + 1] < q) j++;
      const p = v[j];
      f[at(q)] = (q - p) * (q - p) + g[p];
    }
  };
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) g[y] = f[y * w + x];
    line((q) => q * w + x, h);
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) g[x] = f[y * w + x];
    line((q) => y * w + q, w);
  }
}

/** How far inside its frame a place lies, by the shape of the frame. */
export const inside = {
  rect: (w: number, h: number) => (x: number, y: number) => Math.min(x, y, w - x, h - y),
  arch: (w: number, h: number, rise: number) => {
    const low = rise < w * 0.5; // a low arch is one arc, a pointed one is two
    const r = ((w * w) / 4 + rise * rise) / (low ? 2 * rise : w);
    return (x: number, y: number) => {
      const side = Math.min(x, w - x, h - y);
      if (y > (low ? r : rise)) return side;
      if (low) return Math.min(side, r - Math.hypot(x - w / 2, y - r));
      return Math.min(side, r - Math.hypot(x - (x < w / 2 ? r : w - r), y - rise));
    };
  },
  round: (w: number, h: number) => (x: number, y: number) => Math.min(w, h) / 2 - Math.hypot(x - w / 2, y - h / 2),
  diamond: (w: number, h: number) => {
    const k = 1 / Math.hypot(2 / w, 2 / h);
    return (x: number, y: number) => (1 - (Math.abs(x - w / 2) * 2) / w - (Math.abs(y - h / 2) * 2) / h) * k;
  },
};

let mask: [Sheet, Brush] | null = null;

/** Glazes a drawing, `width` by `height` pixels (of the screen, not of the page). */
export function glaze(art: Cartoon, width: number, height: number, o: Glazing = {}): Glass {
  const W = Math.round(width), H = Math.round(height), N = W * H;
  const [vx, vy, vw, vh] = o.view ?? [0, 0, art.w, art.h], sx = W / vw, sy = H / vh;
  const u = o.unit ?? Math.min(W, H) / 190, seed = o.seed ?? 1;
  const into = inside[o.frame ?? 'rect'](W, H, o.rise ?? 0);

  // Which shape each place belongs to: every shape filled in turn, the later over the earlier.
  const id = new Int32Array(N);
  mask ??= canvas(8, 8, true);
  const [maskC, maskX] = mask;
  if (maskC.width < W || maskC.height < H) {
    maskC.width = Math.max(W, maskC.width);
    maskC.height = Math.max(H, maskC.height);
  }
  art.shapes.forEach((s, i) => {
    if (!s.d) return;
    const n = numbers(s.d);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < n.length; k += 2) {
      const X = (n[k] - vx) * sx, Y = (n[k + 1] - vy) * sy;
      x0 = Math.min(x0, X);
      x1 = Math.max(x1, X);
      y0 = Math.min(y0, Y);
      y1 = Math.max(y1, Y);
    }
    x0 = Math.max(0, Math.floor(x0));
    y0 = Math.max(0, Math.floor(y0));
    const bw = Math.min(W, Math.ceil(x1) + 1) - x0, bh = Math.min(H, Math.ceil(y1) + 1) - y0;
    if (bw < 1 || bh < 1) return;
    maskX.setTransform(1, 0, 0, 1, 0, 0);
    maskX.clearRect(0, 0, bw, bh);
    maskX.setTransform(sx, 0, 0, sy, -vx * sx - x0, -vy * sy - y0);
    maskX.fill(new Path2D(s.d));
    const a = maskX.getImageData(0, 0, bw, bh).data;
    for (let y = 0; y < bh; y++) {
      for (let x = 0, q = (y + y0) * W + x0, p = y * bw * 4 + 3; x < bw; x++, q++, p += 4) if (a[p] > 127) id[q] = i;
    }
  });
  // And which piece of it, where the shape is cut.
  const key = new Int32Array(N);
  for (let y = 0, p = 0; y < H; y++) {
    for (let x = 0; x < W; x++, p++) {
      const s = art.shapes[id[p]];
      key[p] = id[p] * 8192;
      if (!s.cut) continue;
      const X = x / sx + vx;
      key[p] += 1 + (s.cut(s.mirrored ? art.w - X : X, y / sy + vy) & 8191);
    }
  }
  // Lead runs wherever two pieces meet, thinner inside one shape.
  const f = new Float64Array(N).fill(1e9), thin = u ** 2 * 0.55;
  for (let y = 0, p = 0; y < H; y++) {
    for (let x = 0; x < W; x++, p++) {
      if (x + 1 < W && key[p] !== key[p + 1]) f[p] = Math.min(f[p], id[p] === id[p + 1] ? thin : 0);
      if (y + 1 < H && key[p] !== key[p + W]) f[p] = Math.min(f[p], id[p] === id[p + W] ? thin : 0);
    }
  }
  distances(f, W, H);
  const D = Float32Array.from(f, Math.sqrt);
  f.set(D);
  for (let y = 1; y < H - 1; y++) { // rounds off the stairs
    for (let x = 1, p = y * W + 1; x < W - 1; x++, p++) f[p] = (D[p] * 2 + D[p - 1] + D[p + 1] + D[p - W] + D[p + W]) / 6;
  }

  const [gc, gx] = canvas(W, H), [lc, lx] = canvas(W, H);
  const glassData = gx.createImageData(W, H), leadData = lx.createImageData(W, H), g = glassData.data, l = leadData.data;
  const colours = new Map<number, RGB>(), [sunx, suny] = art.sun;
  const fw = (o.came ?? 2.6) * u, fil = (o.fillet ?? 0) * u, lw = (o.lead ?? 1.35) * u;
  const filC = hex(o.filletColor ?? G.cream), beadC = o.bead ? hex(o.bead) : filC;
  const colourOf = (p: number, X: number, Y: number): RGB => {
    let c = colours.get(key[p]);
    if (c) return c;
    const s = art.shapes[id[p]], v = s.v ?? 0.13;
    const b = hex(typeof s.c === 'function' ? s.c(X, Y, key[p] % 8192) : s.c);
    const light = 1 + (hash(key[p] + seed * 77) - 0.5) * 2 * v, warm = (hash(key[p] * 3 + 5) - 0.5) * 26 * (v / 0.13);
    c = [b[0] * light + warm, b[1] * light, b[2] * light - warm];
    colours.set(key[p], c);
    return c;
  };
  for (let y = 0, p = 0; y < H; y++) {
    for (let x = 0; x < W; x++, p++) {
      const e = into(x + 0.5, y + 0.5), q = p * 4;
      if (e < -1) continue;
      const X = x / sx + vx, Y = y / sy + vy;
      let d = f[p], c: RGB;
      if (fil && e < fw + fil + lw * 0.6) {
        d = Math.min(e - fw * 0.6, Math.abs(e - fw - fil));
        c = (Math.floor((x + y) / (17 * u)) + seed) & 1 ? beadC : filC;
      } else {
        c = colourOf(p, X, Y);
        if (fil) d = Math.min(d, e - fw - fil);
      }
      d = Math.min(d, e - fw * 0.55);
      // Streaks and seeds in the glass, shade beside the lead, and the light behind.
      const streak = noise(X * 0.028 + Y * 0.012, Y * 0.11 + (key[p] % 97)) * 0.5
        + noise(X * 0.16, Y * 0.035 + (key[p] % 31)) * 0.3 + NOISE[(x * 31 + y * 977) & 65535] * 0.06;
      const near = 0.62 + 0.38 * smooth(0, 9 * u, d);
      const sun = 1.16 - 0.34 * Math.min(1.3, Math.hypot((X - sunx) / art.w, (Y - suny) / art.h));
      const L = (0.9 + streak * 0.5) * near * sun, hot = Math.max(0, L - 0.98) * 150;
      g[q] = c[0] * L + hot;
      g[q + 1] = c[1] * L + hot * 0.92;
      g[q + 2] = c[2] * L + hot * 0.78;
      g[q + 3] = 255 * clamp(e + 0.5);
      // Lead: a rounded grey bar that catches a little light from the upper left.
      const frame = e < fw, w = frame ? fw : lw, t = frame ? Math.abs((e / fw) * 2 - 1) : d / w;
      if (t >= 1.35) continue;
      const nx = frame || !x ? 0 : d - f[p - 1], ny = frame || !y ? 0 : d - f[p - W];
      const shine = Math.max(0, 1 - t * t) * 0.42 + Math.max(0, (nx + ny) * 0.5) * 0.3 * (1 - t) + noise(x * 0.5, y * 0.5) * 0.1;
      l[q] = 17 + shine * 84;
      l[q + 1] = 16 + shine * 86;
      l[q + 2] = 21 + shine * 98;
      l[q + 3] = 255 * clamp((1 - t) * w * 0.9 + 0.35) * clamp(e + 0.5);
    }
  }
  gx.putImageData(glassData, 0, 0);
  lx.putImageData(leadData, 0, 0);

  // The painted lines, on the glass only.
  gx.globalCompositeOperation = 'source-atop';
  gx.setTransform(sx, 0, 0, sy, -vx * sx, -vy * sy);
  gx.lineCap = gx.lineJoin = 'round';
  if (o.fillet) {
    const inset = (fw + fil + lw * 0.5) / sx;
    gx.beginPath();
    gx.rect(vx + inset, vy + inset, vw - inset * 2, vh - inset * 2);
    gx.clip();
  }
  if (art.picture) { // the painted figure, whole, on its own piece of glass; its ground shows faintly through the rest
    gx.save();
    gx.globalAlpha = 0.2;
    gx.drawImage(art.picture.image, 0, 0, art.w, art.h);
    gx.globalAlpha = 0.93;
    gx.clip(new Path2D(art.picture.d));
    gx.drawImage(art.picture.image, 0, 0, art.w, art.h);
    gx.restore();
  }
  for (const m of art.marks) {
    gx.globalAlpha = m.a;
    if (m.w === undefined) {
      gx.fillStyle = m.col;
      gx.fill(new Path2D(m.d));
    } else {
      gx.strokeStyle = m.col;
      gx.lineWidth = m.w;
      gx.stroke(new Path2D(m.d));
    }
  }

  // Lit, with a breath of its own light over the lead; and the same glass with no day behind it.
  const [on, ox] = canvas(W, H), [off, fx] = canvas(W, H), [small, tx] = canvas(W / 8, H / 8);
  tx.drawImage(gc, 0, 0, small.width, small.height);
  ox.drawImage(gc, 0, 0);
  ox.drawImage(lc, 0, 0);
  ox.globalCompositeOperation = 'lighter';
  ox.globalAlpha = 0.13;
  ox.imageSmoothingQuality = 'high';
  ox.drawImage(small, 0, 0, W, H);
  ox.globalAlpha = 1;
  ox.globalCompositeOperation = 'destination-in';
  ox.drawImage(gc, 0, 0);
  fx.drawImage(gc, 0, 0);
  fx.globalCompositeOperation = 'source-atop';
  fx.fillStyle = 'rgba(52,48,70,.62)';
  fx.fillRect(0, 0, W, H);
  const sheen = fx.createLinearGradient(0, 0, W, H);
  sheen.addColorStop(0, 'rgba(214,218,236,.30)');
  sheen.addColorStop(0.42, 'rgba(214,218,236,.05)');
  sheen.addColorStop(1, 'rgba(20,12,30,.25)');
  fx.fillStyle = sheen;
  fx.fillRect(0, 0, W, H);
  fx.drawImage(lc, 0, 0);
  return { on, off, small, w: W, h: H };
}
