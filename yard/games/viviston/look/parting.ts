// A ship comes apart: the half of it that nobody keeps, the plates that were over the break, and for one that goes off the light of it and its tanks. Nothing falls out here and nothing slows down: all of it turns over and goes on until it is gone.
import { clamp } from './art.ts';
import { type Art, paintHalf, paintPlate, QUIET } from './hull.ts';
import { isBeaten, type Ship } from './ships.ts';

/** `at`, `turn`, `k`: where its middle was, how it lay and how large it was; `t`: when; `hot`: it went off. */
export type Parting = { readonly s: Ship; readonly hot: boolean; readonly at: { readonly x: number; readonly y: number }; readonly turn: number; readonly k: number; readonly t: number; readonly lasts: number; readonly seed: number; /** Those that have flown from its perches, by now. */ readonly flown?: readonly string[] };
type G = CanvasRenderingContext2D;
const chance = (seed: number, i: number): number => { const v = Math.sin(seed * 913.7 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** How far something is that was struck off: quick at first, and then on and on. */
const goes = (t: number, fast: number): number => fast * (0.45 * (1 - Math.exp(-t * 7)) + 0.55 * t);

export function parts(g: G, art: Art, p: Parting, t: number, d: number): void {
  if (isBeaten(p.s.left)) return sinks(g, art, p, t, d);
  const { s, hot, k, seed } = p, z = (k * s.w) / 420, faint = 1 - clamp((t - 0.55 * p.lasts) / (0.45 * p.lasts)), torn = typeof s.left === 'string' || isBeaten(s.left) ? null : s.left;
  const base = (): void => g.setTransform(d, 0, 0, d, p.at.x * d, p.at.y * d);
  if (hot) light(g, base, t, z);
  g.globalAlpha = faint;
  /** A piece of the hull about its own middle, off along the hull and across it, turning. */
  const piece = (x: number, along: number, across: number, spin: number, draw: () => void): void => { base(); g.rotate(p.turn); g.translate(goes(t, along) * z, goes(t, across) * z); g.scale(k, k); g.translate(x - s.mid[0], 0); g.rotate(spin * t); g.translate(-x, -s.mid[1]); draw(); };
  if (torn !== null) {
    piece((torn.x + s.w) / 2, hot ? 330 : 150, hot ? -150 : -46, hot ? 1.5 : 0.42, () => paintHalf(g, art, s, torn, 'stern', { ...QUIET, open: hot ? 1 : 0, white: hot ? clamp(1 - t * 3) : 0, gone: p.flown?.length ?? 0 }));
    if (hot) piece(torn.x / 2, -300, 120, -1.2, () => paintHalf(g, art, s, torn, 'bow', { ...QUIET, open: 1, white: clamp(1 - t * 3) }));
  }
  // The tanks, one after another out of their frames, still glowing where they burst.
  if (hot && s.made.t === 'whole' && s.made.strikes !== null) for (const [i, [x, y]] of (s.tanks ?? []).entries()) {
    const im = art(s.made.strikes), a = -2.6 + i * 0.95 + chance(seed, i) * 0.5, fast = 150 + 170 * chance(seed, i + 9); base(); g.rotate(p.turn); g.translate((x - s.mid[0]) * k + Math.cos(a) * goes(t, fast) * z, (y - s.mid[1]) * k + Math.sin(a) * goes(t, fast) * z); g.rotate((chance(seed, i + 20) - 0.5) * 7 * t); g.scale(k * 1.05, k * 1.05);
    g.beginPath(); g.ellipse(0, 0, 57, 50, 0, 0, 7); g.save(); g.clip(); g.drawImage(im, -x, -y); const white = clamp(1 - t * 4); if (white > 0) { g.fillStyle = `rgba(255,250,238,${white})`; g.fillRect(-60, -60, 120, 120); } g.restore();
  }
  // What was a spar flies off along its length, point first like a dart, from all along it; the panes turn over between them, each as thin as an edge now and then.
  if (s.glass !== undefined) for (let i = 0; i < 12; i++) {
    const pane = i % 3 === 2, way = i % 2 === 0 ? -1 : 1, from = ((((i * 5) % 12) + chance(seed, i + 30)) / 12 - 0.5) * 0.7 * s.w * k, fast = (pane ? 60 : 130) + 190 * chance(seed, i + 40), aside = (chance(seed, i + 50) - 0.5) * (pane ? 210 : 190); base(); g.rotate(p.turn); g.translate(from + way * goes(t, fast) * z, goes(t, aside) * z);
    if (pane) { g.rotate(chance(seed, i + 60) * 6.3 + (chance(seed, i + 70) - 0.5) * 3 * t); g.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(chance(seed, i + 80) * 6 + t * (1.5 + 2 * chance(seed, i + 65))))); } else g.rotate((way < 0 ? 0 : Math.PI) + Math.atan2(aside, fast) * way + (chance(seed, i + 60) - 0.5) * 0.35 * (1 + t)); paintPlate(g, art, s, i, (pane ? 74 : i < 5 ? 124 : 58) * z * (0.75 + 0.5 * chance(seed, i + 90)));
  }
  const n = s.glass !== undefined ? 0 : hot ? 9 : 4; for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + chance(seed, i + 30) * 0.9, fast = (hot ? 190 : 95) + (hot ? 260 : 120) * chance(seed, i + 40), from = ((torn?.x ?? s.mid[0]) - s.mid[0]) * k; base(); g.rotate(p.turn); g.translate(from + Math.cos(a) * goes(t, fast) * z, Math.sin(a) * goes(t, fast) * z);
    g.rotate(chance(seed, i + 50) * 6.3 + (chance(seed, i + 60) - 0.5) * 6 * t); g.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(chance(seed, i + 70) * 6 + t * (1.5 + 3 * chance(seed, i + 80))))); paintPlate(g, art, s, i, (hot ? 78 : 58) * z * (0.6 + 0.8 * chance(seed, i + 90)));
  }
  g.globalAlpha = 1;
}

/** The light of it: white, in hard long points, gone in a third of a second; what is near it, her flank most of all, is lit by it and goes dark again. */
function light(g: G, base: () => void, t: number, z: number): void {
  base(); const lit = Math.exp(-t * 4.2) * clamp(t / 0.02 + 0.4), wide = 520 * z; if (lit < 0.01) return;
  const warm = g.createRadialGradient(0, 0, 0, 0, 0, wide); warm.addColorStop(0, `rgba(255,214,170,${0.8 * lit})`); warm.addColorStop(0.3, `rgba(255,150,92,${0.42 * lit})`); warm.addColorStop(1, 'rgba(190,60,60,0)'); g.globalAlpha = 1; g.fillStyle = warm; g.fillRect(-wide, -wide, 2 * wide, 2 * wide);
  const on = clamp(1 - t / 0.36), grown = 1 - (1 - clamp(t / 0.16)) ** 3; if (on <= 0) return;
  for (const [size, colour, turn] of [[1, '#ff8a4a', 0], [0.78, '#ffd59a', 0.12], [0.55, '#fffaf0', 0.05]] as const) { g.fillStyle = colour; g.beginPath(); for (let i = 0; i < 30; i++) { const a = ((i + 0.5 * chance(5.1, i)) / 30) * Math.PI * 2 + turn, r = (i % 2 === 0 ? 110 + 230 * chance(3.7, i) ** 1.5 : 62) * size * z * (0.35 + 0.65 * grown) * (i % 2 === 0 ? 1 : on) * (0.25 + 0.75 * on); if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r); else g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
}

/** Seconds until the great one is out of sight. */
export const SINKS = 5.2;
/** From when to when her hands have it from below: until then it comes down on her, and then they shove it off. */
const HELD = [0.7, 2.5] as const;
/** Its lower edge, in dots of the ship: there they push. */
const UNDER = [[328, 464], [488, 498], [648, 532], [728, 531], [888, 510], [1048, 468], [1208, 429], [1368, 401]] as const;
/** Where its hull is broken open, in dots of the ship, when that gives, and which way its plates go from there on the page, in radians: into the open black beside it. */
const GIVES = [[290, 300, 0, 3.0], [505, 268, 0.42, 2.2], [840, 430, 0.95, 0.5]] as const;
const soft = (a: number, b: number, t: number): number => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
let sheet: HTMLCanvasElement | null = null;
/** The torn plates as they are painted round its holes, on one sheet: the size of a cell, how many stand in a row, and how many there are. */
const PLATES = { w: 65, h: 52, row: 7, all: 14 };
/** How it lies `at` seconds after it broke: it comes down on her, hangs on her hands, is heaved up by them, and goes off into the dark. */
function way(p: Parting): { readonly size: (at: number) => number; readonly turnOf: (at: number) => number; readonly at: (at: number) => { readonly x: number; readonly y: number } } {
  const z = (p.k * p.s.w) / 1010, off = (at: number): number => soft(HELD[1] - 0.3, SINKS, at), down = (at: number): number => soft(0.1, 1.2, at), up = (at: number): number => soft(1.45, HELD[1], at);
  return { size: (at) => p.k * (1 + 0.05 * down(at) - 0.55 * off(at)), turnOf: (at) => p.turn - 0.10 * down(at) - 0.22 * off(at), at: (at) => ({ x: p.at.x + (-34 * down(at) + 330 * off(at)) * z, y: p.at.y + (74 * down(at) - 78 * up(at) - 84 * off(at) + /* it is heavy */ 4 * Math.sin(at * 31) * soft(1.1, 1.4, at) * (1 - soft(1.7, 2, at))) * z }) };
}
/** Its lower edge on the page, from left to right, while her hands push against it from below; nowhere before it is so near, nor when it is off (asked for so, 2026-12-23). */
export function shovedAt(p: Parting, t: number): readonly { readonly x: number; readonly y: number }[] {
  if (!isBeaten(p.s.left) || t < HELD[0] || t > HELD[1]) return []; const { size, turnOf, at } = way(p), q = at(t), k = size(t), c = Math.cos(turnOf(t)) * k, s = Math.sin(turnOf(t)) * k;
  return UNDER.map(([x, y]) => ({ x: q.x + (x - p.s.mid[0]) * c - (y - p.s.mid[1]) * s, y: q.y + (x - p.s.mid[0]) * s + (y - p.s.mid[1]) * c }));
}
/** The great one goes slowly: its hull gives in one place after another and comes down as if it would fall on her; then it drifts off up into the dark, smaller and smaller, until nothing is seen of it (asked for so, 2026-12-23). */
function sinks(g: G, art: Art, p: Parting, t: number, d: number): void {
  const { s, seed } = p; if (!isBeaten(s.left)) return; const im = art(s.left.hull), [x, y] = s.left.hullAt, z = (p.k * s.w) / 1010;
  const { size, turnOf, at: stands } = way(p), jolts = GIVES.reduce((n, [, , at]) => n + (t < at ? 0 : Math.exp(-(t - at) * 7) * Math.sin((t - at) * 60)), 0);
  /** Its own dots, as it lies then. */
  const base = (at: number): void => { const q = stands(at); g.setTransform(d, 0, 0, d, q.x * d, (q.y + (at === t ? 5 * jolts : 0) * z) * d); g.rotate(turnOf(at)); g.scale(size(at), size(at)); g.translate(-s.mid[0], -s.mid[1]); };
  const o = (sheet ??= document.createElement('canvas')).getContext('2d')!; if (sheet.width !== im.width || sheet.height !== im.height) { sheet.width = im.width; sheet.height = im.height; } o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, im.width, im.height); o.drawImage(im, 0, 0); o.globalCompositeOperation = 'source-atop';
  const dark = 0.30 + 0.70 * soft(1.8, 0.9 * SINKS, t), from = (1.45 * (1 - dark) - 0.45) * im.width, shade = o.createLinearGradient(from, 0, from + 0.5 * im.width, 0.2 * im.width); shade.addColorStop(0, 'rgba(6,1,9,0)'); shade.addColorStop(1, 'rgba(6,1,9,.94)'); o.fillStyle = shade; o.fillRect(0, 0, im.width, im.height);
  // What burns in it is seen through the holes, once, as each of them opens.
  o.globalCompositeOperation = 'lighter'; for (const [a, b, at] of GIVES) { const lit = t < at ? 0 : Math.exp(-(t - at) * 3.4); if (lit < 0.02) continue; const warm = o.createRadialGradient(a - x, b - y, 0, a - x, b - y, 210); warm.addColorStop(0, `rgba(255,206,150,${0.95 * lit})`); warm.addColorStop(0.4, `rgba(236,120,64,${0.5 * lit})`); warm.addColorStop(1, 'rgba(150,40,40,0)'); o.globalCompositeOperation = 'source-atop'; o.fillStyle = warm; o.fillRect(0, 0, im.width, im.height); }
  base(t); g.globalAlpha = 1 - soft(0.78 * SINKS, SINKS, t); g.drawImage(sheet, x, y);
  // Plates come off where it gives, slowly, up and to the sides: never down between her and us, and never larger than they are painted (asked for so, 2026-12-23).
  const plates = art('harrow-plates'); for (const [n, [a, b, at, there]] of GIVES.entries()) for (let i = 0; i < 5 - Math.min(1, n); i++) {
    const q = t - at - 0.03 * i; if (q < 0) continue; const way = there + (i / (4 - Math.min(1, n)) - 0.5) * 1.9 + (chance(seed + n, i) - 0.5) * 0.5, fast = 70 + 150 * chance(seed + n, i + 10), high = Math.sin(way), which = (i + 5 * n) % PLATES.all;
    base(at); g.translate(a, b); g.rotate(-turnOf(at)); g.scale(1 / size(at), 1 / size(at)); g.translate(Math.cos(way) * (goes(q, fast) + 60) * z, high * (goes(q, fast) + 60) * z * (high > 0 ? 0.45 : 0.8)); g.rotate((chance(seed + n, i + 20) - 0.5) * 1.2 + (chance(seed + n, i + 30) - 0.5) * 1.1 * q);
    g.scale(p.k, p.k * (0.45 + 0.55 * Math.abs(Math.cos((chance(seed + n, i + 50) - 0.5) * 1.6 * q)))); g.globalAlpha = 1 - soft(1.6, 4.2, q); g.drawImage(plates, (which % PLATES.row) * PLATES.w, Math.floor(which / PLATES.row) * PLATES.h, PLATES.w, PLATES.h, -PLATES.w / 2, -PLATES.h / 2, PLATES.w, PLATES.h);
  }
  g.globalAlpha = 1;
}
