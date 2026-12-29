/** The sea, laid on in strokes once for each size and each depth of light: a dawn sky, the light in the water and how far it comes. */
import bedUrl from '../paint/bed.webp?url';
import skyUrl from '../paint/sky.webp?url';
import wavesUrl from '../paint/waves.webp?url';
import { RED, RIM, canvas, picture } from './hulls';
import { lightEdge, type Metrics } from './layout';
import { clamp, mix, rng, smooth } from './maths';

type RGB = [number, number, number];
type Ramp = [number, RGB][];

const SHAFTS = [[0.05, 0.10, 26, 0.5], [0.125, 0.16, 40, 0.85], [0.2, 0.24, 58, 1], [0.275, 0.33, 34, 0.8], [0.345, 0.42, 64, 0.72], [0.46, 0.52, 40, 0.5], [0.57, 0.6, 54, 0.36], [0.7, 0.66, 40, 0.2]] as const;
const slants = (m: Metrics) => SHAFTS.map(([x, lean, w, s]) => ({ x: x * m.W, lean, w: w * (m.phone ? 0.5 : 1) * (m.W > 1380 ? 1 : 1.2), s }));

/** A shaft of light, painted once and only made stronger and weaker afterwards. */
export interface Shaft {
  c: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function shaftsOf(m: Metrics, light: number): Shaft[] {
  const y = m.water;
  const h = Math.min(m.H, lightEdge(m, light) + 30) - y;
  const small = 0.4;
  return slants(m).map((s) => {
    const half = s.w * 1.7;
    const w = 2 * half + h * s.lean;
    const c = canvas(w * small, h * small);
    const g = c.getContext('2d')!;
    g.scale(small, small);
    const G = g.createLinearGradient(0, 0, 0, h);
    G.addColorStop(0, `rgba(240,246,206,${0.034 * s.s})`);
    G.addColorStop(0.6, `rgba(220,242,206,${0.017 * s.s})`);
    G.addColorStop(1, 'rgba(200,236,206,0)');
    g.fillStyle = G;
    for (let i = 1; i <= 8; i++) { // wide and faint first, so that its sides are soft
      const top = s.w * 0.5 * (i / 5);
      const end = s.w * (i / 5);
      g.beginPath();
      g.moveTo(half - top, 0);
      g.lineTo(half + top, 0);
      g.lineTo(half + end + h * s.lean, h);
      g.lineTo(half - end + h * s.lean, h);
      g.fill();
    }
    return { c, x: s.x - half, y, w, h };
  });
}

function at(ramp: Ramp, y: number): RGB {
  let i = 0;
  while (i < ramp.length - 2 && y > ramp[i + 1][0]) i++;
  const [y0, a] = ramp[i];
  const [y1, b] = ramp[i + 1];
  const t = clamp((y - y0) / (y1 - y0), 0, 1);
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

/** A sea on its canvas: from `begun` on its sky and its water can be looked at while the strokes are laid on, and then it is `done`. */
interface Sea { begun: Promise<HTMLCanvasElement>; done: Promise<HTMLCanvasElement> }
const painted = new Map<string, Sea>();

/** The sea for this window and this light, painted once. The door asks for the first one ahead of the match. */
export function seaOf(m: Metrics, light: number, scale: number): Sea {
  const key = `${m.W}x${m.H}@${scale}:${light}`;
  let known = painted.get(key);
  if (!known) {
    let begins!: (sea: HTMLCanvasElement) => void;
    const begun = new Promise<HTMLCanvasElement>((ok) => { begins = ok; });
    known = { begun, done: paintSea(m, light, scale, begins) };
  }
  painted.delete(key);
  painted.set(key, known); // the last asked for stays longest
  for (const old of painted.keys()) if (painted.size > 3) painted.delete(old);
  return known;
}

/** How fine it is painted, against the pixels of the page. */
export const grainOf = (m: Metrics): number => Math.min(window.devicePixelRatio || 1, m.phone ? 2 : 1.5);

async function paintSea(m: Metrics, light: number, scale: number, begins: (sea: HTMLCanvasElement) => void): Promise<HTMLCanvasElement> {
  const [sky, waves, bed] = await Promise.all([picture(skyUrl), picture(wavesUrl), picture(bedUrl)]);
  const { W, H, water, band, pitch: p, phone } = m;
  const c = canvas(W * scale, H * scale);
  const g = c.getContext('2d')!;
  g.scale(scale, scale);
  const R = rng(11);
  const edge = lightEdge(m, light);
  const lit: Ramp = [[water - 2, [186, 205, 168]], [water + p * 0.28, [128, 176, 152]], [band[1], [74, 141, 134]], [band[2], [46, 110, 116]], [band[3], [32, 86, 100]], [band[4], [24, 68, 84]], [H, [14, 46, 62]]];
  const dark: Ramp = [[water, [70, 128, 126]], [band[1], [33, 88, 102]], [band[2], [21, 64, 86]], [band[3], [14, 46, 70]], [band[4], [9, 32, 53]], [band[4] + p * 0.8, [5, 18, 32]], [H + 40, [2, 8, 15]]];
  const colour = (y: number): RGB => {
    const t = 1 - smooth(edge - p * 0.2, edge + p * 0.26, y);
    const a = at(dark, y);
    const b = at(lit, y);
    return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  };
  const rgb = (k: number[], a = 1) => `rgba(${k.map((z) => clamp(z, 0, 255) | 0).join(',')},${a})`;

  // a dawn after a fight, with the sun behind your own ships
  const sw = Math.max(W, water / 0.185);
  g.fillStyle = '#8fa3a4';
  g.fillRect(0, 0, W, H);
  if (sky) g.drawImage(sky, phone ? -(sw - W) * 0.12 : 0, water - sw * 0.2, sw, sw * 0.3);
  const sun = [phone ? W * 0.36 : W * 0.225, water - (phone ? 16 : 26)] as const;
  let r = g.createRadialGradient(...sun, 0, ...sun, W * (phone ? 0.6 : 0.33));
  r.addColorStop(0, 'rgba(255,240,180,.85)');
  r.addColorStop(0.12, 'rgba(255,226,150,.5)');
  r.addColorStop(1, 'rgba(255,220,150,0)');
  g.globalCompositeOperation = 'soft-light';
  g.fillStyle = r;
  g.fillRect(0, 0, W, water);
  g.fillRect(0, 0, W, water);
  g.globalCompositeOperation = 'source-over';

  const ground = g.createLinearGradient(0, water, 0, H);
  for (let i = 0; i <= 28; i++) ground.addColorStop(i / 28, rgb(colour(water + ((H - water) * i) / 28)));
  g.fillStyle = ground;
  g.fillRect(0, water, W, H);
  begins(c);
  g.save();
  g.beginPath();
  g.rect(0, water, W, H);
  g.clip();

  const shafts = slants(m);
  const shine = (x: number, y: number) => {
    let v = 0;
    const d = y - water;
    for (const s of shafts) {
      const e = (x - s.x - d * s.lean) / (s.w * (1 + d / 520));
      if (e > -3 && e < 3) v += Math.exp(-e * e * 1.6) * s.s;
    }
    return v;
  };
  const k = phone ? 0.62 : 1;
  const area = (W * (H - water)) / 1e6 / (k * k);
  g.lineCap = 'round';
  let since = performance.now();
  /** Lets the page draw in between: nothing on it waits for the paint. */
  const breathe = async () => {
    if (performance.now() - since < 9) return;
    await new Promise((ok) => setTimeout(ok));
    since = performance.now();
  };
  const lay = async (n: number, w0: number, w1: number, l0: number, l1: number, alpha: number, vary: number) => {
    for (let i = 0; i < n * area; i++) {
      if (i % 40 === 39) await breathe();
      const x = R() * W * 1.06 - W * 0.03;
      const y = water + 4 + R() * (H - water);
      const wob = Math.sin(x * 0.011 + Math.sin(y * 0.013) * 2) * 16 * k;
      const q = colour(y + wob + (R() - 0.5) * 26 * k);
      const reach = 1 - smooth(edge - 24 * k, edge + p * 1.2, y + wob);
      const v = shine(x, y) * mix(0.04, 1, reach);
      const far = smooth(0.45, 1.05, x / W) * smooth(water, water + 140 * k, y) * 0.42;
      const j = 1 + (R() - 0.5) * vary;
      const li = clamp(v * 0.42, 0, 0.6) * (0.75 + R() * 0.35);
      const near = smooth(water + 70 * k, water, y);
      const ang = Math.sin(x * 0.006 + y * 0.017) * 0.32 + (R() - 0.5) * 0.5 * (1 - near);
      const len = (l0 + R() * (l1 - l0)) * k;
      g.globalAlpha = alpha * (0.6 + R() * 0.5);
      g.strokeStyle = rgb([mix(q[0] * (1 - far) * j, 226, li), mix(q[1] * (1 - far * 0.92) * j, 240, li * 0.95), mix(q[2] * (1 - far * 0.8) * j, 196, li * 0.9)]);
      g.lineWidth = (w0 + R() * (w1 - w0)) * k;
      const dx = (Math.cos(ang) * len) / 2;
      const dy = (Math.sin(ang) * len) / 2;
      g.beginPath();
      g.moveTo(x - dx, Math.max(water + 2, y - dy));
      g.quadraticCurveTo(x + (R() - 0.5) * len * 0.12, y + (R() - 0.5) * len * 0.14, x + dx, Math.max(water + 2, y + dy));
      g.stroke();
    }
  };
  await lay(2600, 18, 42, 60, 150, 0.38, 0.14);
  await lay(5200, 6, 15, 34, 100, 0.42, 0.22);
  await lay(5600, 1.6, 5.5, 16, 64, 0.55, 0.34);
  g.lineCap = 'butt';
  for (const s of shafts) {
    await breathe();
    for (let i = 0; i < 150 * s.s; i++) {
      const e = (R() + R() + R() - 1.5) / 1.5;
      const y0 = water + 4 + R() * R() * (edge - water) * 1.05;
      const l = (50 + R() * 170) * k;
      const d = y0 - water;
      const o = e * s.w * (1.25 + d / 520);
      g.globalAlpha = clamp(0.17 * s.s * (1 - Math.abs(e) * 0.8) * (1 - smooth(edge - p * 0.5, edge + p * 0.7, y0 + l * 0.6)), 0, 1);
      g.strokeStyle = R() < 0.7 ? '#eef6cf' : '#bfe6cb';
      g.lineWidth = (2 + R() * 13) * k;
      g.beginPath();
      g.moveTo(s.x + d * s.lean + o, y0);
      g.lineTo(s.x + (d + l) * s.lean + o * 1.12, y0 + l);
      g.stroke();
    }
  }
  g.globalAlpha = 1;

  /** A strip of a painting laid from edge to edge, every other one turned round so that the seams meet. */
  const strip = (img: HTMLImageElement | null, y: number, high: number, mode: GlobalCompositeOperation, alpha: number, fade: [number, number][], wide: number) => {
    if (!img) return;
    const s = canvas(img.width, img.height);
    const q = s.getContext('2d')!;
    q.drawImage(img, 0, 0);
    const f = q.createLinearGradient(0, 0, 0, s.height);
    for (const [t, a] of fade) f.addColorStop(t, `rgba(0,0,0,${a})`);
    q.globalCompositeOperation = 'destination-in';
    q.fillStyle = f;
    q.fillRect(0, 0, s.width, s.height);
    const w = Math.round(wide * high);
    g.globalAlpha = alpha;
    g.globalCompositeOperation = mode;
    for (let x = -Math.round(w * 0.12), turned = false; x < W; x += w, turned = !turned) {
      g.save();
      g.translate(x + (turned ? w : 0), y);
      g.scale(turned ? -1 : 1, 1);
      g.drawImage(s, 0, 0, w, high);
      g.restore();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  };
  strip(waves, water + 1, phone ? 52 : 104, 'soft-light', 1, [[0, 0.95], [0.5, 0.8], [1, 0]], 8.5);
  strip(waves, water + 1, phone ? 40 : 80, 'screen', 0.5, [[0, 0.9], [0.4, 0.7], [1, 0]], 8.5);
  const floor = band[4] + (phone ? 6 : 14);
  strip(bed, floor, H - floor, 'source-over', 0.9, [[0, 0], [0.22, 0.5], [0.5, 1], [1, 1]], phone ? 2.4 : 3);
  g.restore();
  const night = g.createLinearGradient(0, band[4] + 24, 0, H);
  const deep = light >= 4 ? 0.7 : 1;
  night.addColorStop(0, 'rgba(2,9,17,0)');
  night.addColorStop(0.45, `rgba(2,8,15,${0.5 * deep})`);
  night.addColorStop(1, 'rgba(1,5,10,.86)');
  g.fillStyle = night;
  g.fillRect(0, band[4], W, H);
  return c;
}

/** Where the glass cuts the sea: a line of foam, drawn in slices that rise and fall. */
export function foamStrip(m: Metrics, scale: number): { c: HTMLCanvasElement; h: number; at: number } {
  const w = m.W + 240;
  const h = m.phone ? 20 : 34;
  const c = canvas(w * scale, h * scale);
  const q = c.getContext('2d')!;
  const R = rng(21);
  const mid = h * 0.42;
  const z = m.phone ? 0.6 : 1;
  q.scale(scale, scale);
  q.lineCap = 'round';
  q.fillStyle = 'rgba(28,74,74,.5)';
  q.beginPath();
  q.moveTo(0, mid);
  for (let x = 0; x <= w; x += 14) q.lineTo(x, mid + 2 + R() * h * 0.16);
  q.lineTo(w, mid - 1);
  q.lineTo(0, mid - 1);
  q.fill();
  for (let i = 0; i < w * 0.95; i++) {
    const x = R() * w;
    const n = Math.sin(x * 0.019) * 0.5 + Math.sin(x * 0.0073 + 2) * 0.5;
    const b = 0.35 + 0.65 * clamp(n + 0.6, 0, 1);
    const dy = (R() + R() + R() - 1.5) * h * 0.17 * b;
    const l = (5 + R() * 24) * z;
    q.globalAlpha = (0.25 + R() * 0.7) * b;
    q.strokeStyle = R() < 0.62 ? '#f3f3df' : R() < 0.5 ? '#bfdccb' : '#7fb3a6';
    q.lineWidth = (0.8 + R() * R() * 4.4) * z * b + 0.3;
    q.beginPath();
    q.moveTo(x, mid + dy);
    q.quadraticCurveTo(x + l / 2, mid + dy - 1 - R() * 2.4, x + l, mid + dy + (R() - 0.5) * 2);
    q.stroke();
  }
  return { c, h, at: mid };
}

/** One cloud of ink, soft all round. */
export function inkBlot(): HTMLCanvasElement {
  const c = canvas(160, 160), g = c.getContext('2d')!, G = g.createRadialGradient(80, 80, 0, 80, 80, 80);
  for (const [at, a] of [[0, 0.62], [0.35, 0.46], [0.7, 0.14], [1, 0]]) G.addColorStop(at, `rgba(1,8,15,${a})`);
  g.fillStyle = G;
  g.fillRect(0, 0, 160, 160);
  return c;
}

/** What nobody has found: one shape for all of them, so that it tells nothing but where. The bow is to the right. */
export function gloomShape(w: number): HTMLCanvasElement {
  const h = Math.round(w * 0.42);
  const c = canvas(w, h);
  const g = c.getContext('2d')!;
  const off = w * 3;
  const s = w / 1000;
  const shape = () => {
    g.beginPath();
    g.moveTo(910 * s, 236 * s);
    g.bezierCurveTo(904 * s, 190 * s, 810 * s, 176 * s, 700 * s, 176 * s);
    g.lineTo(480 * s, 172 * s);
    g.lineTo(468 * s, 112 * s);
    g.quadraticCurveTo(460 * s, 98 * s, 440 * s, 98 * s);
    g.lineTo(412 * s, 98 * s);
    g.lineTo(410 * s, 60 * s);
    g.lineTo(401 * s, 60 * s);
    g.lineTo(399 * s, 98 * s);
    g.lineTo(370 * s, 100 * s);
    g.quadraticCurveTo(354 * s, 102 * s, 350 * s, 120 * s);
    g.lineTo(338 * s, 176 * s);
    g.bezierCurveTo(220 * s, 184 * s, 150 * s, 205 * s, 104 * s, 232 * s);
    g.lineTo(70 * s, 200 * s);
    g.lineTo(64 * s, 300 * s);
    g.lineTo(104 * s, 262 * s);
    g.bezierCurveTo(180 * s, 300 * s, 300 * s, 318 * s, 480 * s, 320 * s);
    g.bezierCurveTo(670 * s, 322 * s, 890 * s, 318 * s, 910 * s, 236 * s);
    g.closePath();
  };
  g.save();
  g.shadowColor = '#01080f';
  g.shadowOffsetX = off;
  g.translate(-off, 0);
  for (const blur of [w * 0.045, w * 0.016, w * 0.016]) {
    g.shadowBlur = blur;
    shape();
    g.fill();
  }
  g.restore();
  const light = g.createLinearGradient(0, 60 * s, 0, 330 * s); // the thin light round it, as round every dark shape
  light.addColorStop(0, RED.high);
  light.addColorStop(1, RED.low);
  g.strokeStyle = light;
  g.lineJoin = 'round';
  for (const [wide, a] of [[RIM.wide(w) * 4, 0.25], [RIM.wide(w) * 1.2, 1]]) {
    g.lineWidth = wide;
    g.globalAlpha = a;
    shape();
    g.stroke();
  }
  return c;
}
