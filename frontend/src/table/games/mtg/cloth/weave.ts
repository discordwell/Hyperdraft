/** A painting woven: tones in steps with a weaver's long teeth, wool in place of paint, a dark thread round the figure. And
 *  the same figure picked out of the cloth again: bare warp, and its own threads hanging. */
import { CREAM, GOLD, INK, dice, mix, type Dice } from './dye';

/** How to weave a painting: what of it is the figure, and how its colours are helped. */
export interface Cut {
  /** The figure's outline as an SVG path, in pixels of a painting 626 wide. Without one it is woven whole, in a round. */
  d?: string;
  /** The figure's box in those pixels (x, y, width, height), or the round's middle and radius. */
  box?: [number, number, number, number];
  round?: [number, number, number];
  /** How tall it stands, in units. */
  tall: number;
  gamma?: number;
  sat?: number;
  lift?: number;
  /** It hangs in the air: no flowers at its feet. */
  airy?: boolean;
  /** Its face is the lowest of it: the cloud lies behind it and not before it. */
  low?: boolean;
}
export const SHEET_W = 626;
const CREAM_LAB: [number, number] = [1.5, 7];

const LEVELS = 9;
const MIX = 0.62;
const TOOTH = 26;

const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const LIN = Float32Array.from({ length: 256 }, (_, i) => lin(i / 255));
const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const g = (t: number) => (t > 0.206893 ? t ** 3 : (t - 16 / 116) / 7.787);

/** The rows of teeth: how far each pass of the weft reaches into the next tone. */
function teeth(w: number, h: number, r: Dice): Float32Array {
  const far = [0.06, 0.8, 0.3, 0.94, 0.45, 0.16, 0.7], rows = Math.ceil(h / 3) + 1, across = Math.ceil(w / TOOTH) + 2, out = new Float32Array(rows * w);
  for (let i = 0; i < rows; i++) {
    const base = far[i % 7] + (r() - 0.5) * 0.12, long = Float32Array.from({ length: across }, () => (r() - 0.5) * 0.4);
    for (let x = 0; x < w; x++) {
      const u = x / TOOTH, n = Math.floor(u);
      out[i * w + x] = Math.min(1, Math.max(0, base + long[n] + (long[n + 1] - long[n]) * (u - n)));
    }
  }
  return out;
}

/** The colours of a sheet, thread by thread. Works in cells of two by two pixels, as the cloth is woven. */
function wool(c: OffscreenCanvasRenderingContext2D, w: number, h: number, { gamma = 1, sat = 1.12, lift = 0 }: Cut, r: Dice) {
  const picture = c.getImageData(0, 0, w, h), p = picture.data, tooth = teeth(w, h, r);
  for (let y = 0; y < h; y += 2) {
    let run = 0;
    for (let x = 0; x < w; x += 2) {
      if (x % 6 === 0) run = (r() + r() + r() - 1.5) * 2.4;
      const at = (y * w + x) * 4;
      if (p[at + 3] === 0 && (x + 1 >= w || p[at + 7] === 0)) continue;
      let R = 0, G = 0, B = 0, n = 0;
      for (const o of [at, at + 4, at + w * 4, at + w * 4 + 4]) {
        if (o + 3 >= p.length || p[o + 3] < 128) continue;
        R += LIN[p[o]];
        G += LIN[p[o + 1]];
        B += LIN[p[o + 2]];
        n++;
      }
      if (!n) continue;
      R /= n; G /= n; B /= n;
      const X = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
      let L = Math.max(0, (116 * Y - 16) / 100), a = 500 * (X - Y) * sat, b = 200 * (Y - Z) * sat;
      L = L ** gamma;
      L = Math.min(1, L + lift * (1 - L));
      const step = Math.floor(L * LEVELS + tooth[Math.floor(y / 3) * w + x]) / LEVELS;
      L = Math.min(97, Math.max(3, (step * MIX + L * (1 - MIX)) * 100 + run));
      const white = Math.min(1, Math.max(0, (L - 58) / 30)) * (1 - Math.min(1, Math.hypot(a, b) / 45)); // undyed wool is cream
      a = a * (1 - white * 0.75) + CREAM_LAB[0] * white;
      b = b * (1 - white * 0.6) + CREAM_LAB[1] * white + 1.5;
      const fy = (L + 16) / 116, x3 = g(fy + a / 500) * 0.95047, y3 = g(fy), z3 = g(fy - b / 200) * 1.08883;
      const out = [3.2406 * x3 - 1.5372 * y3 - 0.4986 * z3, -0.9689 * x3 + 1.8758 * y3 + 0.0415 * z3, 0.0557 * x3 - 0.204 * y3 + 1.057 * z3].map((v) => gam(Math.min(1, Math.max(0, v))) * 255);
      for (const o of [at, at + 4, at + w * 4, at + w * 4 + 4]) {
        if (o + 3 >= p.length) continue;
        p[o] = out[0];
        p[o + 1] = out[1];
        p[o + 2] = out[2];
      }
    }
  }
  c.putImageData(picture, 0, 0);
}

export interface Woven {
  on: OffscreenCanvas;
  off: OffscreenCanvas;
}
/** What a sheet has round its figure, in pixels, for the cloth it is sewn on; and under it, for the threads that hang. */
export const PAD = 26;
/** So far the threads round a figure reach. */
const EDGE = 8;
export const HANG = 52;

/** The light cloth a figure is sewn on, a little larger than itself, with a running stitch along its edge: whatever colour the
 *  figure has, one sees its shape on any ground. */
function patch(shape: Path2D, w: number, h: number, k: number, cloth: string): OffscreenCanvas {
  const sheet = new OffscreenCanvas(w, h), c = sheet.getContext('2d')!, round = (colour: string, out: number, dash: number[] = []) => {
    c.strokeStyle = colour;
    c.lineWidth = out * 2 * k;
    c.setLineDash(dash);
    c.stroke(shape);
  };
  c.lineJoin = 'round';
  round(INK, 10);
  round(cloth, 9);
  round(mix(cloth, INK, 0.55), 6.6, [5 * k, 4 * k]);
  round(cloth, 5.4);
  c.fillStyle = cloth;
  c.fill(shape);
  return sheet;
}

/** The figure of a painting, `tall` units high at `k` pixels a unit. */
export function figure(painting: ImageBitmap, cut: Cut, k: number, seed: number, cloth: string): Woven {
  const r = dice(seed), whole = SHEET_W / painting.width;
  if (!cut.d || !cut.box) return roundel(painting, cut, k, seed);
  const [bx, by, bw, bh] = cut.box, s = (cut.tall * k) / bh, w = Math.ceil(bw * s) + PAD * 2, h = Math.ceil(cut.tall * k) + PAD * 2;
  const shape = new Path2D();
  shape.addPath(new Path2D(cut.d), new DOMMatrix([s, 0, 0, s, PAD - bx * s, PAD - by * s]));
  const body = new OffscreenCanvas(w, h), c = body.getContext('2d', { willReadFrequently: true })!;
  c.imageSmoothingQuality = 'high';
  c.save();
  c.clip(shape, 'evenodd');
  c.drawImage(painting, PAD - bx * s, PAD - by * s, SHEET_W * s, painting.height * whole * s);
  c.restore();
  wool(c, w, h, cut, r);
  const on = new OffscreenCanvas(w, h), o = on.getContext('2d')!;
  o.lineJoin = 'round';
  for (const [colour, width] of [['#d9c79a', 9.5], [INK, 6]] as const) {
    o.lineWidth = width;
    o.strokeStyle = colour;
    o.stroke(shape);
  }
  o.drawImage(body, 0, 0);
  fray(o, body, { left: PAD - bx * s, right: PAD + (SHEET_W - bx) * s, top: PAD - by * s, bottom: PAD + (painting.height * whole - by) * s }, k, r);
  const off = unpicked(on, r), under = patch(shape, w, h, k, cloth);
  for (const sheet of [on, off]) {
    const u = sheet.getContext('2d')!;
    u.globalCompositeOperation = 'destination-over';
    u.drawImage(under, 0, 0);
  }
  return { on, off };
}

/** Where the painting ends before the figure does, the weaving was never finished: its last rows end unevenly and their
 *  threads run on, loose. `ends` are the painting's own edges on the sheet. */
function fray(c: OffscreenCanvasRenderingContext2D, body: OffscreenCanvas, ends: Record<'left' | 'right' | 'top' | 'bottom', number>, k: number, r: Dice) {
  const { width: w, height: h } = body, at = body.getContext('2d')!.getImageData(0, 0, w, h).data, whole = new OffscreenCanvas(w, h);
  whole.getContext('2d')!.drawImage(body, 0, 0);
  const woven = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && at[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128;
  const row = Math.max(2, Math.round(1.6 * k)), thread = Math.max(1, Math.round(0.9 * k)), pad = EDGE;
  for (const [side, end] of Object.entries(ends)) {
    const across = side === 'left' || side === 'right', inward = side === 'left' || side === 'top' ? 1 : -1;
    const long = across ? h : w;
    if (end < 0 || end > (across ? w : h)) continue;
    let deep = 12;
    for (let i = 0; i < long; i += row) {
      deep += (r() - 0.5) * 9 + (12 - deep) * 0.12;
      const near = end + inward * 3, e = Math.max(3, deep + (r() < 0.2 ? r() * 12 : 0)) * k, x = end + inward * e;
      if (!(across ? woven(near, i) : woven(i, near))) continue;
      const from = Math.min(x, end - inward * (pad + 2)), size = Math.abs(x - end) + pad + 2;
      if (across) c.clearRect(from, i, size, row);
      else c.clearRect(i, from, row, size);
      if (r() < 0.42 || !(across ? woven(x, i) : woven(i, x))) continue;
      const out = (Math.abs(x - end) + pad) * (0.35 + r() * 0.65), lean = (r() - 0.5) * 0.12;
      c.save();
      c.translate(across ? x : i, across ? i : x);
      c.transform(1, across ? lean : 0, across ? 0 : lean, 1, 0, 0);
      if (across) c.drawImage(whole, Math.floor(x), i, 2, 2, inward > 0 ? -out : 0, 0, out, thread);
      else c.drawImage(whole, i, Math.floor(x), 2, 2, 0, inward > 0 ? -out : 0, thread, out);
      c.restore();
    }
  }
}

/** A painting whose figure will not come loose is woven whole, in a round with a border. */
export function roundel(painting: ImageBitmap, cut: Cut, k: number, seed: number): Woven {
  const r = dice(seed), n = Math.round(cut.tall * k), whole = painting.width / SHEET_W, [cx, cy, cr] = cut.round ?? [SHEET_W / 2, painting.height / whole / 2, painting.height / whole / 2];
  const on = new OffscreenCanvas(n, n), c = on.getContext('2d', { willReadFrequently: true })!, R = n / 2 - 2, u = n / 420;
  c.imageSmoothingQuality = 'high';
  c.drawImage(painting, (cx - cr) * whole, (cy - cr) * whole, cr * 2 * whole, cr * 2 * whole, 0, 0, n, n);
  wool(c, n, n, cut, r);
  const ring = (radius: number, width: number, colour: string, dash?: number[]) => {
    c.beginPath();
    c.arc(n / 2, n / 2, radius, 0, Math.PI * 2);
    c.lineWidth = width;
    c.setLineDash(dash ?? []);
    c.strokeStyle = colour;
    c.stroke();
  };
  ring(R - 15 * u, 30 * u, INK);
  ring(R - 15 * u, 24 * u, '#a43438');
  ring(R - 24 * u, 4 * u, GOLD);
  ring(R - 6 * u, 4 * u, GOLD);
  const turn = 2 * Math.PI * (R - 15 * u);
  ring(R - 15 * u, 7 * u, CREAM, [turn / 44, turn / 44]);
  c.globalCompositeOperation = 'destination-in';
  c.setLineDash([]);
  c.beginPath();
  c.arc(n / 2, n / 2, R, 0, Math.PI * 2);
  c.fill();
  return { on, off: unpicked(on, r) };
}

function unpicked(on: OffscreenCanvas, r: Dice): OffscreenCanvas {
  const { width: w, height: h } = on, sheet = new OffscreenCanvas(w, h + HANG), c = sheet.getContext('2d')!, warp = new OffscreenCanvas(w, h), t = warp.getContext('2d')!;
  t.fillStyle = '#4a3340';
  t.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 8) {
    t.fillStyle = r() < 0.5 ? '#e6d8b4' : '#cfbd96';
    t.fillRect(x, 0, 4, h);
    t.fillStyle = '#fbf3da';
    t.fillRect(x + 1, 0, 1.4, h);
  }
  t.globalCompositeOperation = 'destination-in';
  t.drawImage(on, 0, 0);
  c.globalAlpha = 0.93;
  c.drawImage(warp, 0, 0);
  c.globalAlpha = 1;
  let edge = h * 0.42;
  for (let x = 0; x < w; x += 4) {
    edge += (r() - 0.5) * h * 0.055;
    edge += (h * (0.4 + 0.06 * Math.sin((x / w) * 7)) - edge) * 0.12;
    const e = Math.max(1, Math.round(edge + (r() < 0.22 ? r() * h * 0.13 : 0)));
    c.drawImage(on, x, 0, 4, e, x, 0, 4, e);
    if (r() < 0.5) {
      c.save();
      c.translate(x, e);
      c.transform(1, 0, (r() - 0.5) * 0.1, 1, 0, 0);
      c.drawImage(on, x, Math.max(0, e - 3), 3, 2, 0, -1, 2.6, h * (0.08 + r() * 0.42));
      c.restore();
    }
  }
  for (let x = 4; x < w; x += 9) {
    if (r() < 0.5) c.drawImage(on, x, h * (0.5 + r() * 0.42), 3, 2, x, h - 26, 2.6, 20 + r() * 50);
  }
  return sheet;
}

/** The ribs of the warp, laid over all that is woven: a tile of 96 units, drawn on `tile`. */
export function ribs(tile: HTMLCanvasElement, k: number): HTMLCanvasElement {
  const n = 96, r = dice(5);
  tile.width = tile.height = Math.round(n * k);
  const c = tile.getContext('2d')!;
  c.scale(k, k);
  for (let x = 0; x < n; x += 3) {
    c.fillStyle = 'rgba(20,8,24,.20)';
    c.fillRect(x, 0, 1, n);
    c.fillStyle = 'rgba(255,240,214,.075)';
    c.fillRect(x + 1, 0, 1, n);
  }
  for (let y = 0; y < n; y += 2) {
    for (let x = 0; x < n; x += 3) {
      const v = r();
      if (v < 0.4) {
        c.fillStyle = `rgba(20,8,24,${0.05 + v * 0.12})`;
        c.fillRect(x, y, 3, 1);
      } else if (v > 0.86) {
        c.fillStyle = 'rgba(255,244,220,.10)';
        c.fillRect(x + 1, y, 2, 1);
      }
    }
  }
  return tile;
}
