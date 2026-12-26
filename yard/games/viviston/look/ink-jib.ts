// An arm of hers in ink: a harbour crane with skin on it. A strong post that gets slenderer towards its joint, a pin in that, a thin sinew behind the post, an even forearm to the wrist; a firm outline, one flat wash,
// a second one on the side away from the light, and short strokes across that. It takes the same line as the arm of the look before (`jib.ts`), so whoever says where an arm goes knows nothing of it.
import type { Spot } from '../client/fight/arms-types.ts';
import { styleA } from './dress.ts';
import { unitOf } from './stand.ts';
import type { Drawn } from './jib.ts';

/** In dots of a page 1440 wide: how thick it is at its foot, under its joint, and from there on; how large the joint is; and how far apart the strokes are. */
const POST = 27, NECK = 19, FORE = 15, WRIST = 21, JOINT = 11.5, APART = 3.5;
/** The slate of her hands as they are painted. */ const HAND = [0.70, 0.70, 0.775] as const;
/** In the clear line: her skin in the light and in shade, as it is painted there, and how thick every line is, in dots of a page 1440 wide: as thick on a large arm as on a small one. */
const CLEAR = [[0.535, 0.572, 0.664], [0.36, 0.392, 0.472]] as const, LINE = 1.65;
const INK: readonly [number, number, number] = styleA ? [0.09, 0.08, 0.11] : [0.137, 0.125, 0.169],  LIGHT = { x: -0.55, y: -0.835 };
const mix = (a: number, b: number, t: number): number => a + (b - a) * t, clamp = (v: number): number => Math.min(1, Math.max(0, v)), smooth = (v: number): number => { const u = clamp(v); return u * u * (3 - 2 * u); };
/** Always the same for the same stroke, so that nothing crawls while she moves. */
const odd = (n: number): number => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/** Draws the places `from` to `to` of it, in the pixels of `g` times `d`. */
export function inkJib(g: CanvasRenderingContext2D, d: number, { line, bend, from: leaves, unit, tones, light, spent }: Drawn, from = 0, to = line.length - 1): void {
  if (to - from < 1) return; const n = line.length - 1, at = Math.max(1, Math.min(n - 1, Math.round(bend))), far = [0]; for (let i = 1; i <= n; i++) far.push(far[i - 1]! + Math.hypot(line[i]!.x - line[i - 1]!.x, line[i]!.y - line[i - 1]!.y));
  const ways = line.map((_, i) => { const a = line[Math.max(0, i - 1)]!, b = line[Math.min(n, i + 1)]!, l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; });
  const half = (i: number): number => 0.5 * unit * (i <= at ? mix(POST, NECK, smooth((i - leaves) / Math.max(1, at - leaves))) : Math.max(mix(NECK * 0.92, FORE, smooth((far[i]! - far[at]!) / (26 * unit))), mix(FORE, WRIST, smooth(1 - (far[n]! - far[i]!) / (30 * unit)))));
  const side = (i: number, k: number): Spot => ({ x: line[i]!.x - ways[i]!.y * k * half(i), y: line[i]!.y + ways[i]!.x * k * half(i) });
  /* the side of it that is away from the light */ const dark = (i: number): 1 | -1 => (-ways[i]!.y * LIGHT.x + ways[i]!.x * LIGHT.y < 0 ? 1 : -1);
  const bright = clamp(light) * (1 - 0.2 * spent), css = (c: readonly number[], alpha = 1): string => { const grey = 0.3 * c[0]! + 0.59 * c[1]! + 0.11 * c[2]!; return `rgba(${c.map((v) => Math.round(255 * clamp(mix(0.9, mix(v, grey, 0.4 * spent), bright < 1 ? 0.4 + 0.6 * bright : 1)))).join()},${alpha})`; };
  // Slate of her hull where it leaves her, and of her painted hands where it comes to one.
  const goes = (k: number): CanvasGradient | string => { /* in the clear line it is of one colour from end to end, that of her painted hands */ if (styleA) return css(tones.wrist === undefined ? CLEAR[k < 1 ? 1 : 0] : tones.wrist.map((v) => v * (k < 1 ? 0.72 : 1))); const a = line[leaves]!, b = line[n]!, c = g.createLinearGradient(a.x, a.y, b.x, b.y); c.addColorStop(0, css(tones.pale.map((v) => v * 1.06 * k))); c.addColorStop(1, css((tones.wrist ?? HAND).map((v) => v * k))); return c; };
  const base = goes(1), shade = goes(0.82), rim = styleA ? Math.max(1.1, LINE * Math.min(unit, unitOf({ w: globalThis.innerWidth, h: globalThis.innerHeight }))) : Math.max(1.1, 1.7 * unit), trace = (k: number, a: number, b: number): void => { const s = a <= b ? 1 : -1; for (let i = a; s > 0 ? i <= b : i >= b; i += s) { const p = side(i, k); g.lineTo(p.x, p.y); } };
  g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = 'round'; g.lineCap = 'round';
  // The sinew: from a heel behind its joint down to the post. It keeps the forearm up.
  const long = far[at]! - far[leaves]!, turns = ways[Math.min(n, at + 4)]!, c = line[at]!;
  if (from <= at && to >= at && long > 46 * unit) {
    const heel = { x: c.x - turns.x * 21 * unit, y: c.y - turns.y * 21 * unit }; let i = at; while (i > leaves && far[at]! - far[i]! < Math.min(0.62 * long, 92 * unit)) i--;
    const back = -ways[i]!.y * (heel.x - line[i]!.x) + ways[i]!.x * (heel.y - line[i]!.y) < 0 ? -1 : 1, low = side(i, back * 0.8), knee = side(Math.round((i + at) / 2), back), mid = { x: mix(knee.x, (heel.x + low.x) / 2, 0.75), y: mix(knee.y, (heel.y + low.y) / 2, 0.75) };
    for (const [wide, fill] of [[4.6 * unit + 2 * rim, css(INK)], [4.6 * unit, shade]] as const) { g.strokeStyle = fill; g.lineWidth = wide; g.beginPath(); g.moveTo(heel.x, heel.y); g.quadraticCurveTo(mid.x, mid.y, low.x, low.y); g.stroke(); g.lineWidth = wide + 5.5 * unit; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(heel.x, heel.y); g.stroke(); }
  }
  const body = (): void => { g.beginPath(); trace(1, from, to); trace(-1, to, from); g.closePath(); };
  // The outline lies under the wash, so that it is as firm outside and open where a part of it goes on.
  g.strokeStyle = css(INK); g.lineWidth = 2 * rim; for (const k of [-1, 1] as const) { g.beginPath(); trace(k, from, to); g.stroke(); }
  g.fillStyle = base; body(); g.fill(); g.save(); body(); g.clip();
  g.fillStyle = shade; for (let i = from; i < to; i++) { const k = dark(i), a = side(i, 0.12 * k), b = side(i + 1, 0.12 * k), e = side(i + 1, 1.1 * k), f = side(i, 1.1 * k); g.beginPath(); g.moveTo(a.x - ways[i]!.x, a.y - ways[i]!.y); g.lineTo(b.x + ways[i]!.x, b.y + ways[i]!.y); g.lineTo(e.x + ways[i]!.x, e.y + ways[i]!.y); g.lineTo(f.x - ways[i]!.x, f.y - ways[i]!.y); g.fill(); }
  // Strokes across, on the dark side, told from its foot on; none in the clear line.
  if (!styleA) { g.strokeStyle = css(INK, 0.72); g.lineWidth = Math.max(0.55, 0.75 * unit); g.beginPath(); let i = from;
  for (let s = Math.ceil(far[from]! / (APART * unit)); s * APART * unit < far[to]!; s++) {
    const goes = (s + 0.5 * (odd(s) - 0.5)) * APART * unit; while (i < to - 1 && far[i + 1]! < goes) i++; const k = dark(i), reach = 0.42 + 0.4 * odd(s + 0.5), a = side(i, 1.02 * k), b = side(i, (1 - reach) * k), bow = 1.5 * unit;
    g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + ways[i]!.x * bow, (a.y + b.y) / 2 + ways[i]!.y * bow, b.x, b.y);
  }
  g.stroke(); } g.restore();
  if (from <= at && to >= at) {
    const r = JOINT * unit; g.beginPath(); g.arc(c.x, c.y, r, 0, 7); g.fillStyle = css(INK); g.arc(c.x, c.y, r, 0, 7); g.fill(); g.beginPath(); g.arc(c.x, c.y, /* she can be so small that its line is all there is of it (reported 2026-12-26) */ Math.max(0, r - rim), 0, 7); g.fillStyle = base; g.fill();
    g.save(); g.clip(); g.fillStyle = shade; g.beginPath(); g.arc(c.x - LIGHT.x * r * 0.55, c.y - LIGHT.y * r * 0.55, r * 1.05, 0, 7); g.arc(c.x + LIGHT.x * r * 0.25, c.y + LIGHT.y * r * 0.25, r, 0, 7, true); g.fill('evenodd'); g.restore();
    g.strokeStyle = css(INK); g.lineWidth = Math.max(0.6, 0.85 * unit); g.beginPath(); g.arc(c.x, c.y, r * 0.46, 0, 7); g.stroke(); g.fillStyle = css(INK); g.beginPath(); g.arc(c.x, c.y, r * 0.15, 0, 7); g.fill();
  }
  g.restore();
}
