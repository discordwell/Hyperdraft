// What a container does as a blow meets it. One that holds is dented where it was struck, and the dent stays; one that does not buckles and comes apart in large pieces of its own sheet metal, which curl and turn over as they go (asked for so, 2026-12-23).

import type { Spot } from "./arms-types.ts";
import type { Stock } from "./metal.ts";

/** Paints the thing itself round 0,0. */
type Paint = (g: CanvasRenderingContext2D) => void;
/** Where it was struck, from -0.5 to 0.5 of its width, and how deep, in shares of its height. */
export type Dent = { readonly at: number; readonly deep: number };
type Piece = { readonly front: HTMLCanvasElement; readonly back: HTMLCanvasElement; readonly w: number; readonly h: number; readonly from: Spot; readonly way: Spot; readonly spins: number; readonly turns: number; readonly curl: number };
type Burst = { readonly at: Spot; readonly from: number; readonly pieces: readonly Piece[] };

/** A container that is painted torn in two: its halves in one picture, each where it is in the whole, and what was in it in another (asked for so, 2026-12-23). */
export type Torn = { readonly halves: HTMLImageElement; readonly parcels: HTMLImageElement };
/** Of the picture of its halves: where each begins and ends, in shares of its width. */
const HALVES = [[0, 0.43], [0.535, 1]] as const;
/** What was in it: where in the picture, and where in the container, from its middle, in shares of its width. */
const PARCELS = [[0, 69, 49, -0.022, -0.011], [71, 41, 40, -0.084, -0.121], [114, 45, 31, 0.061, -0.099], [161, 26, 28, 0.092, 0.029], [189, 33, 23, 0.015, 0.092], [224, 23, 25, 0.008, -0.18]] as const;
/** Seconds the pieces are seen, and how far on they are in the picture of the contact itself: it is no whole box any more. */
const LIFE = 1.15, BEGUN = 0.035;
/** The outline of a container that is painted pressed in, from its left end to its right: along it, and half as high as it is there, in shares of its width. */
const PRESSED = [[-0.5, 0.165], [-0.28, 0.155], [-0.16, 0.12], [-0.05, 0.085], [0.05, 0.085], [0.16, 0.12], [0.24, 0.15], [0.5, 0.165]] as const;
/** Dots for each pixel of the canvas in the copies. */
const FINE = 2;
const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const sheet = (w: number, h: number): { readonly c: HTMLCanvasElement; readonly g: CanvasRenderingContext2D } => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return { c, g: c.getContext("2d") as CanvasRenderingContext2D }; };
/** How deep it is pressed in there, `u` from -0.5 to 0.5 of its width, in shares of its height. */
const deepAt = (dents: readonly Dent[], u: number): number => Math.min(0.5, dents.reduce((n, d) => n + d.deep * Math.exp(-(((u - d.at) / 0.17) ** 2)), 0));
const asPainted = (w: number, h: number, paint: Paint): HTMLCanvasElement => { const { c, g } = sheet(w * FINE, h * FINE); g.translate(c.width / 2, c.height / 2); g.scale(FINE, FINE); paint(g); return c; };
/** A picture of it with these dents in its top. */
export function dented(w: number, h: number, paint: Paint, dents: readonly Dent[]): HTMLCanvasElement {
  const whole = asPainted(w, h, paint), { c, g } = sheet(w * FINE, h * FINE), W = c.width, H = c.height, by = 2;
  for (let x = 0; x < W; x += by) {
    const u = (x + by / 2) / W - 0.5, down = deepAt(dents, u) * H, slope = ((deepAt(dents, u + 0.01) - deepAt(dents, u - 0.01)) / 0.02) * (h / w);
    g.drawImage(whole, x, 0, by, H, x, down, by, H - down);
    // The wall that turns from the light is dark, the other catches it, and both only as far down as the sheet is bent.
    const shade = g.createLinearGradient(0, down, 0, down + H * 0.62), k = Math.min(0.6, Math.abs(slope) * 0.5), tone = slope > 0 ? "8,10,14" : "255,244,226";
    shade.addColorStop(0, `rgba(${tone},${slope > 0 ? k : 0.7 * k})`); shade.addColorStop(1, `rgba(${tone},0)`); g.fillStyle = shade; g.fillRect(x, down, by, H - down);
    const deep = g.createLinearGradient(0, down, 0, down + H * 0.4), d = Math.min(0.45, 1.4 * deepAt(dents, u)); deep.addColorStop(0, `rgba(8,10,14,${d})`); deep.addColorStop(1, "rgba(8,10,14,0)"); g.fillStyle = deep; g.fillRect(x, down, by, H - down);
  }
  // The paint is gone from the edge that was struck: bare metal.
  g.lineWidth = 0.022 * H; g.lineCap = "round"; g.strokeStyle = "rgba(226,232,236,.75)";
  for (const d of dents) { g.beginPath(); for (let i = 0; i <= 12; i++) { const u = d.at + (i / 12 - 0.5) * 0.3, x = (u + 0.5) * W, y = deepAt(dents, u) * H + 0.012 * H; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  return c;
}
/** A number from 0 to 1 that is always the same for the same two. */
const chance = (seed: number, i: number): number => { const s = Math.sin(seed * 3.17 + i * 78.233) * 43758.5453; return s - Math.floor(s); };

export class Bends {
  private readonly dents = new Map<string, { readonly all: readonly Dent[]; readonly at: number; copy: { readonly key: string; readonly c: HTMLCanvasElement } | null }>();
  private bursts: Burst[] = [];
  /** It holds. `at`: where, -0.5 to 0.5 of its width; `hard`: 0 to 1. */
  dent(id: string, at: number, hard: number, now: number): void { this.dents.set(id, { all: [...(this.dents.get(id)?.all ?? []).slice(-2), { at, deep: 0.16 + 0.2 * clamp(hard) }], at: now, copy: null }); }
  /** It is a whole one again. */
  mends(id: string): void { this.dents.delete(id); }
  /** Where it was struck and held, the last three. */
  of(id: string): readonly Dent[] { return this.dents.get(id)?.all ?? []; }
  /** Whether it was struck and held. */
  struck(id: string): boolean { return this.dents.has(id); }
  /** How deep it is pressed in there, in shares of its height. */
  deep(id: string, u: number): number { return deepAt(this.of(id), u); }
  /** Draws it round 0,0 as it is now. `key`: what it looks like, for its copy is kept. */
  draw(g: CanvasRenderingContext2D, id: string, key: string, w: number, h: number, paint: Paint, now: number, calm: boolean, /** It is painted pressed in, too. */ crushed: Paint | null = null): void {
    const it = this.dents.get(id); if (it === undefined) return paint(g);
    if (crushed === null && it.copy?.key !== `${key} ${w}`) it.copy = { key: `${key} ${w}`, c: dented(w, h, paint, this.of(id)) };
    // For a moment it is pressed together, and springs back as far as it still can.
    const t = now - it.at, gives = calm ? 0 : 0.24 * Math.exp(-t * 11) * Math.cos(t * 19);
    g.save(); g.translate(0, h / 2); g.scale(1 + 0.35 * gives, 1 - gives); if (crushed !== null) { g.translate(0, -h / 2); crushed(g); } else if (it.copy !== null) g.drawImage(it.copy.c, -w / 2, -h, w, h); g.restore();
  }
  /** The line round it, for whoever draws its edge. */
  edge(t: CanvasRenderingContext2D, id: string, x: number, y: number, w: number, h: number, crushed = false): void {
    t.beginPath(); if (crushed && this.dents.has(id)) { const side = PRESSED.map(([u, v]) => [x + u * w, v * w] as const); side.forEach(([X, Y], i) => { if (i === 0) t.moveTo(X, y - Y); else t.lineTo(X, y - Y); }); side.toReversed().forEach(([X, Y]) => t.lineTo(X, y + Y)); return void t.closePath(); } if (!this.dents.has(id)) return void t.rect(x - w / 2, y - h / 2, w, h);
    t.moveTo(x - w / 2, y + h / 2); for (let i = 0; i <= 24; i++) { const u = i / 24 - 0.5; t.lineTo(x + u * w, y - h / 2 + this.deep(id, u) * h); } t.lineTo(x + w / 2, y + h / 2); t.closePath();
  }
  /** It does not hold: from this picture on there are only pieces of it. `way`: where the blow goes on to, one long. */
  burst(id: string, at: Spot, w: number, h: number, paint: Paint, way: Spot, now: number): void {
    const { c, g } = sheet(w * FINE, h * FINE), seed = now * 7 + at.x, W = c.width, H = c.height, holds = this.dents.get(id); g.drawImage(holds === undefined ? asPainted(w, h, paint) : dented(w, h, paint, holds.all), 0, 0); this.dents.delete(id);
    const dark = sheet(W, H); dark.g.drawImage(c, 0, 0); dark.g.globalCompositeOperation = "source-atop"; dark.g.fillStyle = "rgba(14,13,15,.74)"; dark.g.fillRect(0, 0, W, H);
    // It tears along lines that wander: one across, and one from there to the top and one to the bottom, not at the same place.
    const wave = (v: number, i: number): number => 0.085 * Math.sin(v * 7 + 6 * chance(seed, i + 4)) + 0.03 * Math.sin(v * 17 + i), across = (u: number): number => 0.5 + 0.12 * Math.sin(u * 5.3 + 6 * chance(seed, 9)) + 0.035 * Math.sin(u * 15);
    const pieces: Piece[] = [];
    for (const aft of [false, true]) for (const low of [false, true]) {
      const tear = (low ? 0.58 : 0.36) + 0.08 * chance(seed, low ? 1 : 2), torn = (v: number): Spot => ({ x: tear + wave(v, low ? 1 : 2), y: v }), rim: Spot[] = [], N = 14, left = (v: number): Spot => (aft ? torn(v) : { x: 0, y: v }), right = (v: number): Spot => (aft ? { x: 1, y: v } : torn(v));
      const [a, b] = low ? [0.5, 1] : [0, 0.5], tears = (x: number, v: number): number => (v === 0.5 ? across(x) : v);
      for (let n = 0; n <= N; n++) { const x = left(a).x + (right(a).x - left(a).x) * (n / N); rim.push({ x, y: tears(x, a) }); }
      for (let n = 1; n < N; n++) { const from = tears(right(a).x, a), to = tears(right(b).x, b), v = from + (to - from) * (n / N); rim.push(right(v)); }
      for (let n = N; n >= 0; n--) { const x = left(b).x + (right(b).x - left(b).x) * (n / N); rim.push({ x, y: tears(x, b) }); }
      for (let n = N - 1; n > 0; n--) { const from = tears(left(a).x, a), to = tears(left(b).x, b), v = from + (to - from) * (n / N); rim.push(left(v)); }
      const x0 = Math.min(...rim.map((q) => q.x)), x1 = Math.max(...rim.map((q) => q.x)), y0 = Math.min(...rim.map((q) => q.y)), y1 = Math.max(...rim.map((q) => q.y));
      const cut = (from: HTMLCanvasElement, torn: string): HTMLCanvasElement => { const it = sheet((x1 - x0) * W, (y1 - y0) * H); it.g.translate(-x0 * W, -y0 * H); it.g.beginPath(); rim.forEach((q, n) => { if (n === 0) it.g.moveTo(q.x * W, q.y * H); else it.g.lineTo(q.x * W, q.y * H); }); it.g.closePath(); it.g.clip(); it.g.drawImage(from, 0, 0); it.g.lineWidth = 0.02 * H; it.g.strokeStyle = torn; it.g.stroke(); return it.c; };
      const from = { x: ((x0 + x1) / 2 - 0.5) * w, y: ((y0 + y1) / 2 - 0.5) * h }, out = { x: from.x / w, y: from.y / h + 0.18 }, long = Math.hypot(out.x, out.y) || 1, u = chance(seed, 20 + pieces.length), fast = h * (1.3 + 1.2 * u);
      pieces.push({ front: cut(c, "rgba(214,220,225,.6)"), back: cut(dark.c, "rgba(150,156,162,.5)"), w: (x1 - x0) * w, h: (y1 - y0) * h, from, way: { x: (out.x / long) * fast + way.x * h * 0.7, y: (out.y / long) * fast * 0.8 + way.y * h * 0.7 }, spins: (chance(seed, 30 + pieces.length) - 0.5) * 3.4, turns: (u < 0.5 ? -1 : 1) * (1.6 + 2.6 * chance(seed, 40 + pieces.length)), curl: (from.x < 0 ? -1 : 1) * (1.15 + 0.7 * u) });
    }
    this.bursts.push({ at, from: now, pieces });
  }
  /** The same where it is painted: the halves go apart with the blow, turning a little, and what was in it flies out between them. */
  tears(id: string, at: Spot, w: number, h: number, { halves, parcels }: Torn, way: Spot, now: number): void {
    this.dents.delete(id); const seed = now * 7 + at.x, k = w / 420, whole = (from: HTMLImageElement, x: number, y: number, W: number, H: number): HTMLCanvasElement => { const { c, g } = sheet(W, H); g.drawImage(from, -x, -y); return c; };
    const flat = (c: HTMLCanvasElement, wide: number, from: Spot, on: Spot, spins: number): Piece => ({ front: c, back: c, w: wide, h: (wide * c.height) / c.width, from, way: on, spins, turns: 0, curl: 0 });
    const out = PARCELS.map(([x, W, H, u, v], i) => { const far = Math.hypot(u, v) || 1, fast = w * (0.8 + 0.7 * chance(seed, i)); return flat(whole(parcels, x, 0, W, H), W * k, { x: u * w, y: v * w }, { x: (u / far) * fast + way.x * w * 0.5, y: (v / far) * fast * 0.7 + way.y * w * 0.5 }, (chance(seed, i + 10) - 0.5) * 7); });
    // Of a short one each half has only the part at the tear.
    const long = Math.max(w, (h * halves.naturalWidth) / halves.naturalHeight);
    const two = HALVES.map(([from, to], i) => { const part = Math.min(to - from, (to - from) * (w / long)), [a, b] = i === 0 ? [to - part, to] : [from, from + part], x = a * halves.naturalWidth, W = (b - a) * halves.naturalWidth, side = i === 0 ? -1 : 1; return flat(whole(halves, x, 0, W, halves.naturalHeight), part * long, { x: side * (0.5 * w - 0.5 * part * long), y: 0 }, { x: side * w * 0.62 + way.x * w * 0.35, y: (0.12 - 0.3 * chance(seed, i + 20)) * w + way.y * w * 0.35 }, side * (0.5 + 0.7 * chance(seed, i + 30))); });
    this.bursts.push({ at, from: now, pieces: [...two, ...out] });
  }
  /** Pieces of a ship's own plates come off where it is struck, there: `many` of them, cut from the metal it is made of, for a ship that fills a circle of `r`. They go on the way the blow went, and to both sides of it. */
  sheds(metal: Stock, at: Spot, way: Spot, many: number, r: number, now: number): void {
    const seed = now * 5 + at.x, to = Math.atan2(way.y, way.x), pieces = Array.from({ length: many }, (_, i): Piece => {
      const u = chance(seed, i), v = chance(seed, i + 10), k = chance(seed, i + 20), w = r * (0.34 + 0.34 * u), h = w * (0.5 + 0.3 * v), face = this.plate(metal, i), W = w * FINE, H = h * FINE, torn = (q: number): number => 0.86 + 0.1 * Math.sin(q * 6 + 6 * k) + 0.04 * Math.sin(q * 17 + i);
      const cut = (dark: number, rim: string): HTMLCanvasElement => {
        const { c, g } = sheet(W, H); g.beginPath(); g.moveTo(0.03 * W, 0.04 * H); for (let n = 0; n <= 14; n++) g.lineTo(torn(n / 14) * W, (0.04 + (0.92 * n) / 14) * H); for (let n = 0; n <= 8; n++) g.lineTo((0.03 + 0.1 * v * Math.sin((n / 8) * Math.PI) + 0.12 * k * (1 - n / 8)) * W, (0.96 - (0.92 * n) / 8) * H); g.closePath(); g.clip();
        g.drawImage(face, 0, 0, face.width * (0.6 + 0.4 * u), face.height * (0.6 + 0.4 * v), 0, 0, W, H);
        // Out here the light falls full on it; in the hull it lay in the shade of the others.
        const light = g.createLinearGradient(0, 0, W, H); light.addColorStop(0, `rgba(222,228,232,${0.5 - 0.5 * dark})`); light.addColorStop(1, `rgba(160,168,174,${0.2 - 0.2 * dark})`); g.fillStyle = light; g.fillRect(0, 0, W, H); g.fillStyle = `rgba(12,13,16,${dark})`; g.fillRect(0, 0, W, H);
        // One seam of the hull runs on over it; its edge is bare metal.
        g.fillStyle = "rgba(10,11,14,.4)"; g.fillRect((0.22 + 0.3 * k) * W, 0, 0.02 * W, H); g.lineWidth = 0.05 * H; g.strokeStyle = rim; g.stroke(); return c;
      };
      const turn = to + (i % 2 === 0 ? 1 : -1) * (0.25 + 1.35 * v), far = r * (1.5 + 2.6 * k);
      return { front: cut(0, "rgba(226,232,238,.7)"), back: cut(0.45, "rgba(150,156,162,.5)"), w, h, from: { x: Math.cos(turn) * 0.2 * r, y: Math.sin(turn) * 0.2 * r }, way: { x: Math.cos(turn) * far, y: Math.sin(turn) * far }, spins: (u - 0.5) * 6, turns: (v < 0.5 ? -1 : 1) * (1.6 + 3 * u), curl: (u < 0.5 ? -1 : 1) * (0.9 + 0.7 * v) };
    });
    this.bursts.push({ at, from: now, pieces });
  }
  private readonly plates = new Map<Stock, readonly HTMLCanvasElement[]>();
  private plate(metal: Stock, i: number): HTMLCanvasElement {
    const all = this.plates.get(metal) ?? metal.sheets.map((d) => { const { c, g } = sheet(metal.side, metal.side), to = g.createImageData(metal.side, metal.side); to.data.set(d); g.putImageData(to, 0, 0); return c; }); this.plates.set(metal, all);
    return all[i % all.length] as HTMLCanvasElement;
  }
  /** The pieces that are on their way: nothing holds them back out there, only the light on them goes. */
  pieces(g: CanvasRenderingContext2D, now: number): void {
    this.bursts = this.bursts.filter((b) => now - b.from < LIFE);
    for (const { at, from, pieces } of this.bursts) {
      const t = now - from + BEGUN, seen = clamp((LIFE - (now - from)) / 0.45), out = 0.42 * (1 - Math.exp(-t * 11)) + 0.4 * t;
      for (const p of pieces) {
        g.save(); g.globalAlpha *= seen; g.translate(at.x + p.from.x + p.way.x * out, at.y + p.from.y + p.way.y * out); g.rotate(p.spins * t); const near = 1 + 0.5 * (1 - Math.exp(-3 * t)); g.scale(near, near);
        // A bent sheet, seen in narrow strips: each is as wide as it is turned to us, and as dark as it is turned from the light.
        const N = 10, bent = p.curl * (1 - Math.exp(-t * 14)), lean = (i: number): number => p.turns * t + bent * ((i + 0.5) / N - 0.5) * 2, wide = Array.from({ length: N }, (_, i) => (p.w / N) * Math.cos(lean(i))), all = wide.reduce((n, x) => n + x, 0), alpha = g.globalAlpha; let x = -all / 2;
        for (let i = 0; i < N; i++) {
          const dx = wide[i] as number, face = dx >= 0 ? p.front : p.back, l = Math.min(x, x + dx) - 0.3, one = Math.abs(dx) + 0.6, cut = p.front.width / N, shade = clamp(0.75 * (1 - Math.cos(lean(i) + 0.35)));
          g.drawImage(face, i * cut, 0, cut, face.height, l, -p.h / 2, one, p.h);
          if (dx >= 0 && shade > 0.03) { g.globalAlpha = alpha * shade; g.drawImage(p.back, i * cut, 0, cut, p.back.height, l, -p.h / 2, one, p.h); g.globalAlpha = alpha; }
          x += dx;
        }
        g.restore();
      }
    }
  }
}
