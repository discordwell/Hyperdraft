/**
 * A torpedo going off: the light of it, the hole it tears in the water, the ring that runs out, the column it throws up at
 * the surface, and what it breaks off a hull. The brushwork is laid on once, small, and only moved and scaled afterwards.
 */
import { canvas } from './hulls';
import { clamp, mix, rng, smooth, type XY } from './maths';

/** The picture of the contact is held for so many seconds. */
export const HELD_S = 0.055;
const LASTS = 1.15;

interface Blast extends XY {
  t: number;
  /** How far the hole in the water reaches, in pixels. */
  r: number;
  an: number;
  /** The way the blow went. */
  dir: XY;
  /** The water's own edge, where it goes up in a column. */
  up: boolean;
  brush: number;
}

/** A plate, a rivet, a length of rail. */
export interface Skin { of: HTMLCanvasElement; x: number; y: number; k: number }
interface Piece extends XY {
  vx: number;
  vy: number;
  an: number;
  spin: number;
  w: number;
  h: number;
  l: number;
  m: number;
  /** Its torn outline, from -1 to 1 each way. */
  edge: readonly [number, number][];
  /** Out of which picture it was torn, where in it its middle lay, and how large that is drawn. */
  skin?: Skin;
  c: string;
}

/** Water a hull throws aside as it goes in: to both sides along it, and up off the bow where it is at the surface. */
interface Wash extends XY {
  t: number;
  long: number;
  /** How heavy, 0 to 1. */
  k: number;
  up: boolean;
  brush: number;
}
const WASHES = 1.05;

/** Steel in the light and in shadow, red lead, brass. */
const STEEL = ['#1d2a2e', '#2b3a3d', '#354346', '#141f24', '#3b2a22'];
/** A plate as it tears: five to seven corners, none of them right. It was a flat pennant in one colour, at the closest the eye ever comes (2026-12-29). */
const torn = (): [number, number][] => { const n = 5 + Math.floor(Math.random() * 3); return Array.from({ length: n }, (_, i) => { const a = ((i + Math.random() * 0.6) / n) * 2 * Math.PI, far = 0.62 + Math.random() * 0.5; return [Math.cos(a) * far, Math.sin(a) * far]; }); };

interface Brushes {
  light: HTMLCanvasElement;
  /** Its light in the water, far about it. */
  far: HTMLCanvasElement;
  foam: HTMLCanvasElement[];
  column: HTMLCanvasElement;
}
const S = 220;
let laid: Brushes | null = null;

/** Laid on in strokes, as the sea is. */
function brushes(): Brushes {
  if (laid) return laid;
  const light = canvas(S, S);
  let g = light.getContext('2d')!;
  const G = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  G.addColorStop(0, 'rgba(255,255,244,1)');
  G.addColorStop(0.2, 'rgba(255,244,196,.96)');
  G.addColorStop(0.42, 'rgba(255,196,104,.62)');
  G.addColorStop(0.7, 'rgba(214,96,44,.2)');
  G.addColorStop(1, 'rgba(150,60,30,0)');
  g.fillStyle = G;
  g.fillRect(0, 0, S, S);

  const far = canvas(S / 2, S / 2);
  g = far.getContext('2d')!;
  const F = g.createRadialGradient(S / 4, S / 4, 0, S / 4, S / 4, S / 4);
  F.addColorStop(0, 'rgba(255,240,190,.9)');
  F.addColorStop(0.16, 'rgba(214,214,160,.52)');
  F.addColorStop(0.45, 'rgba(88,164,160,.24)');
  F.addColorStop(1, 'rgba(30,96,116,0)');
  g.fillStyle = F;
  g.fillRect(0, 0, S / 2, S / 2);

  const foam = [3, 17, 29].map((seed) => {
    const R = rng(seed);
    const c = canvas(S, S);
    const q = c.getContext('2d')!;
    q.translate(S / 2, S / 2);
    q.lineCap = 'round';
    const lobes = Array.from({ length: 9 }, () => 0.74 + R() * 0.26);
    const edge = (a: number) => {
      const k = (((a / 6.2832) % 1) + 1) % 1 * 9;
      return mix(lobes[Math.floor(k) % 9], lobes[(Math.floor(k) + 1) % 9], smooth(0, 1, k % 1)) * S * 0.46;
    };
    // the hole: dark water, and thinner towards its rim
    const D = q.createRadialGradient(0, 0, 0, 0, 0, S * 0.42);
    D.addColorStop(0, 'rgba(6,30,40,.5)');
    D.addColorStop(0.75, 'rgba(10,44,54,.34)');
    D.addColorStop(1, 'rgba(10,44,54,0)');
    q.fillStyle = D;
    q.fillRect(-S / 2, -S / 2, S, S);
    for (let i = 0; i < 90; i++) { // billows first, soft and one over the other
      const a = R() * 6.2832;
      const r = edge(a) * Math.sqrt(R()) * 0.84;
      const w = S * (0.035 + R() * 0.075);
      const B = q.createRadialGradient(Math.cos(a) * r - w * 0.2, Math.sin(a) * r - w * 0.3, 0, Math.cos(a) * r, Math.sin(a) * r, w);
      const k = 0.1 + 0.34 * (r / (S * 0.46));
      B.addColorStop(0, `rgba(250,253,240,${k})`);
      B.addColorStop(0.6, `rgba(190,224,212,${k * 0.6})`);
      B.addColorStop(1, 'rgba(120,180,176,0)');
      q.globalAlpha = 1;
      q.fillStyle = B;
      q.fillRect(Math.cos(a) * r - w, Math.sin(a) * r - w, 2 * w, 2 * w);
    }
    for (let i = 0; i < 360; i++) { // then curls that lie along the rim and a few that tear through it
      const a = R() * 6.2832;
      const at = Math.sqrt(R()) * 0.88 + 0.06;
      const r = edge(a) * at;
      const out = R() < 0.3;
      const l = (5 + R() * (out ? 20 : 15)) * (0.5 + at * 0.7);
      const turn = out ? (R() - 0.5) * 0.5 : (R() < 0.5 ? 1 : -1) * (1.1 + R() * 0.6);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      q.globalAlpha = clamp(0.08 + at * at * 0.6 * (0.4 + R() * 0.6), 0, 0.85);
      q.strokeStyle = R() < 0.62 ? '#f7f8ea' : R() < 0.6 ? '#bfe0d2' : '#7fb8ae';
      q.lineWidth = 0.8 + R() * R() * (out ? 3.4 : 6.5);
      q.beginPath();
      q.moveTo(x, y);
      q.quadraticCurveTo(x + Math.cos(a + turn * 0.45) * l * 0.55, y + Math.sin(a + turn * 0.45) * l * 0.55, x + Math.cos(a + turn) * l, y + Math.sin(a + turn) * l);
      q.stroke();
    }
    q.fillStyle = '#fbfdf2';
    for (let i = 0; i < 260; i++) {
      const a = R() * 6.2832;
      const r = edge(a) * (0.5 + R() * 0.56);
      q.globalAlpha = 0.3 + R() * 0.6;
      q.beginPath();
      q.arc(Math.cos(a) * r, Math.sin(a) * r, 0.5 + R() * R() * 4.6, 0, 7);
      q.fill();
    }
    return c;
  });

  const column = canvas(S * 0.62, S);
  g = column.getContext('2d')!;
  const R = rng(41);
  g.lineCap = 'round';
  for (let i = 0; i < 520; i++) { // it leaves the water narrow, and opens, and its head falls to both sides
    const t = R() ** 0.8;
    const wide = S * (0.05 + 0.2 * t ** 1.7);
    const o = (R() + R() - 1) * wide;
    const y = S * (0.985 - 0.92 * t * (1 - 0.35 * Math.abs(o / wide)));
    const l = (10 + R() * 34) * (1 - t * 0.5);
    g.globalAlpha = clamp((0.2 + R() * 0.62) * (1.1 - t * 0.55), 0, 1);
    g.strokeStyle = R() < 0.66 ? '#fbfbee' : R() < 0.6 ? '#cfe2d4' : '#92b8b2';
    g.lineWidth = 0.8 + R() * R() * 6;
    g.beginPath();
    g.moveTo(S * 0.31 + o * 0.86, Math.min(S, y + l));
    g.quadraticCurveTo(S * 0.31 + o * 0.95, y + l * 0.4, S * 0.31 + o * (1.04 + t * 0.2), y);
    g.stroke();
  }
  laid = { light, far, foam, column };
  return laid;
}
let bead: HTMLCanvasElement | null = null;
/** A bubble: hardly anything but its rim, brighter where the light comes from. */
export function bubble(): HTMLCanvasElement {
  if (bead) return bead;
  bead = canvas(32, 32);
  const g = bead.getContext('2d')!;
  const G = g.createRadialGradient(13, 11, 1, 16, 16, 14);
  G.addColorStop(0, 'rgba(255,255,248,.6)');
  G.addColorStop(0.3, 'rgba(214,238,226,.26)');
  G.addColorStop(0.78, 'rgba(190,226,214,.34)');
  G.addColorStop(0.94, 'rgba(250,255,246,.95)');
  G.addColorStop(1, 'rgba(250,255,246,0)');
  g.fillStyle = G;
  g.fillRect(0, 0, 32, 32);
  return bead;
}
/** Laid on ahead, while nothing happens. */
export const readyBlasts = (): void => void brushes();

export class Blasts {
  private blasts: Blast[] = [];
  private pieces: Piece[] = [];
  private washes: Wash[] = [];

  get busy(): boolean {
    return this.blasts.length > 0 || this.pieces.length > 0 || this.washes.length > 0;
  }

  /** `r`: how far it reaches; `dir`: which way the blow went; `torn`: how many pieces come off. */
  add(at: XY, { r, dir, up, torn, from }: { r: number; dir: XY; up: boolean; torn: number; /** Out of whom they are torn: a part of her painting for each. */ from?: () => Skin | undefined }): void {
    this.blasts.push({ x: at.x, y: at.y, t: 0, r, an: Math.random() * 6, dir, up, brush: Math.floor(Math.random() * 3) });
    if (this.blasts.length > 6) this.blasts.shift();
    this.tear(at, torn, r, dir, from);
  }

  wash(at: XY, long: number, k: number, up: boolean): void {
    this.washes.push({ x: at.x, y: at.y, t: 0, long, k, up, brush: Math.floor(Math.random() * 3) });
    if (this.washes.length > 5) this.washes.shift();
  }

  /** Pieces of a hull, thrown the way the blow went. */
  tear(at: XY, n: number, r: number, dir: XY, from?: () => Skin | undefined): void {
    for (let i = 0; i < n; i++) {
      const a = Math.atan2(dir.y, dir.x) + (Math.random() - 0.5) * 3.4;
      const v = r * (1.4 + Math.random() * 3.4);
      const big = Math.random();
      this.pieces.push({
        x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - r * 0.9, an: a, spin: (Math.random() - 0.5) * 14,
        w: r * (0.05 + big * big * 0.15), h: r * (0.035 + big * 0.07), edge: torn(), skin: from?.(), l: 1.1 + Math.random() * 1.1, m: 1.9, c: STEEL[Math.floor(Math.random() * STEEL.length)],       });
    }
    if (this.pieces.length > 90) this.pieces.splice(0, this.pieces.length - 90);
  }

  clear(): void {
    this.blasts = [];
    this.pieces = [];
    this.washes = [];
  }

  step(dt: number): void {
    for (const b of this.blasts) b.t += dt;
    this.blasts = this.blasts.filter((b) => b.t < LASTS);
    for (const w of this.washes) w.t += dt;
    this.washes = this.washes.filter((w) => w.t < WASHES);
    const slow = Math.exp(-dt * 2.7);
    for (const p of this.pieces) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= slow;
      p.vy = p.vy * slow + 150 * dt;
      p.an += p.spin * dt;
      p.spin *= slow;
      p.l -= dt;
    }
    this.pieces = this.pieces.filter((p) => p.l > 0);
  }

  /** Behind the boats: the light of it in the water, and the ring that runs out. */
  under(g: CanvasRenderingContext2D, water: number): void {
    const { far: glow } = this.blasts.length ? brushes() : { far: null };
    for (const b of this.blasts) {
      if (b.t > 0.62) continue;
      const lit = 1 - smooth(0.03, 0.55, b.t);
      const wide = b.r * (7 + b.t * 5);
      g.save();
      g.beginPath();
      g.rect(b.x - wide, water + 2, 2 * wide, 2 * wide + b.y);
      g.clip();
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = lit * 0.95;
      g.drawImage(glow!, b.x - wide, b.y - wide * 0.8, 2 * wide, 1.6 * wide);
      g.restore();
      const q = clamp(b.t / 0.52, 0, 1);
      const far = b.r * (0.5 + 3.1 * (1 - (1 - q) ** 2.4));
      g.save();
      g.strokeStyle = '#dff1e4';
      for (let i = 0; i < 15; i++) { // broken, thick and thin, as a brush leaves it
        const a = b.an + i * 0.42 + Math.sin(i * 5.1) * 0.12;
        const k = 0.5 + 0.5 * Math.sin(i * 2.7 + b.an);
        g.globalAlpha = (1 - q) * (0.12 + 0.3 * k);
        g.lineWidth = Math.max(0.6, b.r * (0.02 + 0.045 * k) * (1 - q));
        g.beginPath();
        g.arc(b.x, b.y, far * (1 + 0.025 * Math.sin(i * 3.9)), a, a + 0.16 + 0.3 * k);
        g.stroke();
      }
      g.restore();
    }
  }

  /** Over the boats: the light, the foam, the column, the pieces. */
  over(g: CanvasRenderingContext2D, water: number): void {
    if (!this.busy) return;
    const { light, foam, column } = brushes();
    g.save();
    for (const { x, y, t, long, k, up, brush } of this.washes) {
      const out = 1 - (1 - t / WASHES) ** 3;
      const wide = long * (0.3 + 0.24 * k) * (0.55 + 0.75 * out);
      for (const side of [-1, 1]) {
        g.save();
        g.translate(x + side * long * (0.3 + 0.36 * out), y + (up ? 3 : 0));
        g.scale(side, up ? 0.24 : 0.42);
        g.globalAlpha = (0.55 + 0.4 * k) * (1 - smooth(0.12, WASHES * 0.95, t));
        g.drawImage(foam[(brush + (side > 0 ? 1 : 0)) % 3], -wide / 2, -wide / 2, wide, wide);
        g.restore();
        if (!up) continue;
        const h = long * (0.2 + 0.36 * k) * (t < 0.17 ? 1 - (1 - t / 0.17) ** 2.2 : 1 - 0.7 * smooth(0.2, 0.8, t));
        const w = long * (0.2 + 0.16 * k) * (1 + t * 0.7);
        g.save();
        g.translate(x + side * long * (0.42 + 0.06 * out), water + 5);
        g.rotate(side * 0.42);
        g.globalAlpha = 0.9 * (1 - smooth(0.2, 0.85, t));
        g.drawImage(column, -w / 2, -h, w, h);
        g.restore();
      }
    }
    for (const p of this.pieces) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.an);
      g.globalAlpha = clamp(p.l * 1.8, 0, 1);
      g.beginPath();
      p.edge.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x * p.w, y * p.h));
      g.closePath();
      g.fillStyle = p.c;
      g.fill();
      if (p.skin) { // a piece of her own painting, with her rivets and her rust
        g.save();
        g.clip();
        const { of, x, y, k } = p.skin;
        g.drawImage(of, -x * k, -y * k, of.width * k, of.height * k);
        g.fillStyle = 'rgba(6,12,16,.38)';
        g.fill();
        g.restore();
      }
      const hot = clamp((p.l - 0.9) * 1.3, 0, 1); // the torn edge glows, and goes out in the water
      g.lineWidth = Math.max(0.8, p.h * 0.16);
      g.lineJoin = 'round';
      g.strokeStyle = hot > 0.05 ? `rgba(${Math.round(90 + 165 * hot)},${Math.round(50 + 96 * hot)},${Math.round(34 + 26 * hot)},${0.55 + 0.4 * hot})` : 'rgba(8,16,20,.8)';
      g.stroke();
      g.restore();
    }
    for (const b of this.blasts) {
      const t = b.t;
      if (b.up) {
        const rise = t < 0.2 ? 1 - (1 - t / 0.2) ** 2.4 : 1 - smooth(0.34, LASTS, t) * 0.55;
        const w = b.r * (1.5 + t * 0.7);
        const h = b.r * 3.3 * rise;
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1 - smooth(0.36, LASTS * 0.92, t);
        g.drawImage(column, b.x - w / 2, water + 5 - h, w, h);
      }
      const open = t < 0.17 ? 0.32 + 0.68 * (1 - (1 - t / 0.17) ** 3) : 1 - 0.2 * smooth(0.2, 0.46, t) + 0.3 * smooth(0.46, LASTS, t); // it opens, falls in on itself, and drifts apart
      const size = b.r * 2 * open;
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 0.96 * (1 - smooth(0.16, LASTS * 0.86, t));
      g.save();
      g.translate(b.x + b.dir.x * b.r * 0.3 * open, b.y - smooth(0.2, LASTS, t) * b.r * 0.8);
      g.rotate(b.an + t * 0.25);
      g.drawImage(foam[b.brush], -size / 2, -size / 2, size, size);
      g.restore();
      const hot = 1 - smooth(0.02, 0.34, t);
      if (hot > 0) {
        const l = b.r * (t === 0 ? 2.5 : 2.2 + t * 2.4);
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = hot;
        g.drawImage(light, b.x - l / 2, b.y - l / 2, l, l);
        if (t < 0.12) g.drawImage(light, b.x - l * 1.25, b.y - l * 0.09, l * 2.5, l * 0.18); // the blade of light along the hull
      }
    }
    g.restore();
  }
}
