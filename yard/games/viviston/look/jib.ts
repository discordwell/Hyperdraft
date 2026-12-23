// The one make of arm she has: slender as the jib of a crane, one long round curve from behind the line of her back or of her belly to a hand, dark hide at its foot and pale skin at its hand, with one shade and a light edge from the upper left. No elbow, no muscle, and no base, for that is never seen (asked for so, 2026-12-23).
import type { Spot } from '../client/fight/arms-types.ts';
import type { Colour, Tones } from './hide.ts';

/** On a page 1440 wide: how thick an arm is at its foot and at its wrist, and how wide every hand of hers is over its knuckles, whatever it does and whatever it has. THE ONE NUMBER FOR ITS SIZE (asked for so, 2026-12-23). */
export const THICK = { foot: 30, wrist: 21 } as const, KNUCKLES = 40;

/** So many places of the line are told, no farther from one another than this for its size. */
const MOST = 110;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => { const k = t < 0 ? 0 : t > 1 ? 1 : t; return k * k * (3 - 2 * k); };

/** The line of an arm, from its foot to where the hand has it, told at even steps. `out`: the way it leaves her; `into`: the way it goes into the hand; `high`: so far it rises at least where it has to come back down (or sinks, where it comes from under her). */
export function curve(foot: Spot, out: Spot, end: Spot, into: Spot, high: number, thick: number): readonly Spot[] {
  const gap = Math.hypot(end.x - foot.x, end.y - foot.y), back = Math.acos(Math.max(-1, Math.min(1, out.x * into.x + out.y * into.y))) / Math.PI, beyond = Math.max(0, -((end.x - foot.x) * out.x + (end.y - foot.y) * out.y));
  // One that goes on as it began is nearly straight; one that turns back on its way goes up, over and down again.
  const on = 1 - smooth((back - 0.25) / 0.5), over = (end.x - foot.x) * out.x + (end.y - foot.y) * out.y, rise = Math.max(0.8 * thick, 0.8 * over), /* and one that has far to go along her does so over her back, not before her (asked for so, 2026-12-23) */ low = (h: number): number => mix(h, Math.min(h, rise), on);
  const loop = 1.33 * Math.max(0, high - Math.max(0, over)) * smooth((back - 0.25) / 0.5), h1 = Math.min(low((0.36 + 0.12 * back) * gap) + loop, 0.8 * Math.max(0, over) + 1.2 * high), h2 = low((0.36 + 0.12 * back) * gap) + loop + 0.4 * beyond * back;
  const a = { x: foot.x + out.x * h1, y: foot.y + out.y * h1 }, b = { x: end.x - into.x * h2, y: end.y - into.y * h2 }, at = (t: number): Spot => { const u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t; return { x: p * foot.x + q * a.x + r * b.x + s * end.x, y: p * foot.y + q * a.y + r * b.y + s * end.y }; };
  const fine = Array.from({ length: 97 }, (_, i) => at(i / 96)), far = [0]; for (let i = 1; i < fine.length; i++) far.push(far[i - 1]! + Math.hypot(fine[i]!.x - fine[i - 1]!.x, fine[i]!.y - fine[i - 1]!.y));
  const long = far.at(-1)!, n = Math.max(12, Math.min(MOST, Math.ceil(long / Math.max(1.6, 0.09 * thick)))); let i = 0;
  return Array.from({ length: n + 1 }, (_, k) => { const to = (long * k) / n; while (i < fine.length - 2 && far[i + 1]! < to) i++; const u = (to - far[i]!) / Math.max(1e-6, far[i + 1]! - far[i]!); return { x: mix(fine[i]!.x, fine[i + 1]!.x, u), y: mix(fine[i]!.y, fine[i + 1]!.y, u) }; });
}

/** Across the arm, from its left as it goes to its right: where its colours are told. */
export const ACROSS = [-1, -0.84, -0.5, -0.12, 0.28, 0.62, 0.86, 1] as const;
/** The way to the light. */
const LIGHT = { x: -0.55, y: -0.835 };
export type Drawn = {
  readonly line: readonly Spot[]; /** Half as thick, at its foot and at its hand. */ readonly foot: number; readonly wrist: number;
  readonly tones: Tones; /** The colours of its hand where that begins, across it as `ACROSS` goes; null: they are not known yet. */ readonly hand: readonly Colour[] | null;
  /** 1 as it is, and how much of its strength is gone. */ readonly light: number; readonly spent: number;
};
/** Draws the places `from` to `to` of it. */
export function jib(g: CanvasRenderingContext2D, d: number, { line, foot, wrist, tones, hand, light, spent }: Drawn, from = 0, to = line.length - 1): void {
  if (to - from < 1) return; const n = line.length - 1, soon = Math.min(n * 0.5, (2.6 * wrist) / Math.max(0.5, Math.hypot(line[1]!.x - line[0]!.x, line[1]!.y - line[0]!.y)));
  const ways = line.map((_, i) => { const a = line[Math.max(0, i - 1)]!, b = line[Math.min(n, i + 1)]!, l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; }), half = (i: number): number => mix(foot, wrist, smooth(i / n / 0.85));
  const side = (i: number, k: number): Spot => ({ x: line[i]!.x - ways[i]!.y * k * half(i), y: line[i]!.y + ways[i]!.x * k * half(i) });
  g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.beginPath(); for (let i = from; i <= to; i++) { const p = side(i, 1); if (i === from) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); } for (let i = to; i >= from; i--) { const p = side(i, -1); g.lineTo(p.x, p.y); } g.closePath(); g.clip();
  for (let i = from; i < to; i++) {
    const m = i + 0.5, u = m / n, a = line[i]!, b = line[i + 1]!, way = { x: ways[i]!.x + ways[i + 1]!.x, y: ways[i]!.y + ways[i + 1]!.y }, l = Math.hypot(way.x, way.y) || 1, x = way.x / l, y = way.y / l, r = half(i) + 1, p = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, long = Math.hypot(b.x - a.x, b.y - a.y) / 2 + 0.9;
    // Her hide goes over into her skin on the way, and into the very shade of the hand at its end.
    const pale = smooth((u - 0.12) / 0.6), its = hand === null ? 0 : smooth((m - (n - soon)) / soon), c = g.createLinearGradient(p.x + y * r, p.y - x * r, p.x - y * r, p.y + x * r);
    ACROSS.forEach((t, k) => {
      const lit = t * (-y * LIGHT.x + x * LIGHT.y) + 0.5 * Math.sqrt(1 - t * t), much = smooth((lit + 0.72) / 1.36), edge = smooth((lit - 0.5) / 0.36) * smooth((Math.abs(t) - 0.5) / 0.36), bright = light * (1 - 0.24 * spent);
      const colour = [0, 1, 2].map((j) => { const base = mix(tones.dark[j]!, tones.pale[j]!, pale), shade = mix([0.60, 0.50, 0.66][j]!, [1.10, 1.09, 1.07][j]!, much), rim = edge * mix([0.20, 0.13, 0.24][j]!, [0.07, 0.12, 0.10][j]!, pale); return mix(base * shade + rim, hand?.[k]?.[j] ?? 0, its) * bright; }), grey = 0.3 * colour[0]! + 0.59 * colour[1]! + 0.11 * colour[2]!;
      c.addColorStop((t + 1) / 2, `rgb(${colour.map((q) => Math.round(255 * Math.max(0, Math.min(1, mix(q, grey, 0.4 * spent))))).join(' ')})`);
    });
    g.fillStyle = c; g.beginPath(); g.moveTo(p.x + y * r - x * long, p.y - x * r - y * long); g.lineTo(p.x + y * r + x * long, p.y - x * r + y * long); g.lineTo(p.x - y * r + x * long, p.y + x * r + y * long); g.lineTo(p.x - y * r - x * long, p.y + x * r - y * long); g.fill();
  }
  g.restore();
}

/** A hand as slender at its wrist as its arm: its forearm is drawn in, from where the picture begins to where the hand does, about its own middle. `wrist` and `whole`: the column, the middle and half the breadth there; `to`: half of it as it is to be there; `ends`: from this column on it is as it was painted. */
export function slender(im: HTMLImageElement | HTMLCanvasElement, wrist: readonly [number, number, number], whole: readonly [number, number, number], to: number, ends: number): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!, k = Math.min(1, to / whole[2]); c.width = im.width; c.height = im.height; g.imageSmoothingQuality = 'high';
  for (let x = 0; x < im.width; x++) {
    const s = x >= ends ? 1 : mix(k, 1, smooth((x - whole[0]) / Math.max(1, ends - whole[0]))), on = Math.max(0, Math.min(1.4, (x - wrist[0]) / Math.max(1, whole[0] - wrist[0]))), mid = mix(wrist[1], whole[1], on);
    if (s > 0.999) { g.drawImage(im, x, 0, im.width - x, im.height, x, 0, im.width - x, im.height); break; } g.drawImage(im, x, 0, 1, im.height, x, mid * (1 - s), 1, im.height * s);
  }
  return c;
}
/** What colours it has there, across, from its upper side to its lower. */
export function coloursAt(c: HTMLCanvasElement, [x, mid]: readonly [number, number, number], half: number): readonly Colour[] {
  const { data } = c.getContext('2d', { willReadFrequently: true })!.getImageData(Math.max(0, Math.round(x) - 2), 0, 5, c.height);
  return ACROSS.map((t) => { const sum = [0, 0, 0, 0], y0 = Math.round(mid + 0.84 * t * half); for (let y = y0 - 2; y <= y0 + 2; y++) for (let k = 0; k < 5; k++) { const i = (Math.max(0, Math.min(c.height - 1, y)) * 5 + k) * 4, a = data[i + 3]!; for (const j of [0, 1, 2]) sum[j]! += data[i + j]! * a; sum[3]! += a; } return (sum[3] === 0 ? [0.93, 0.57, 0.62] : [0, 1, 2].map((j) => sum[j]! / sum[3]! / 255)) as unknown as Colour; });
}
