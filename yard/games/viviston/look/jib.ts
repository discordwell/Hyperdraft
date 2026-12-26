// The one make of arm she has: slender as the jib of a crane. A soft flare where it leaves the line of her back or of her belly, two nearly straight lengths with one small round bend between them, dark hide at its foot going over into rose, one shade and one light edge from the upper left. No muscle, no veins, and no base, for that is behind her (asked for so, 2026-12-23).
import type { Painting } from './softly.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import type { Colour, Tones } from './hide.ts';
import { inked, newBody } from './dress.ts';
import { inkJib } from './ink-jib.ts';

/** On a page 1440 wide: how thick an arm is over its flare and from its bend on, and how wide every hand of hers is over its knuckles, whatever it does and whatever it has. THE ONE NUMBER FOR ITS SIZE (asked for so, 2026-12-23). */
export const THICK = newBody ? { foot: 27, wrist: 21 } : { foot: 26, wrist: 14 }, KNUCKLES = /* her hands in ink are as large for her as a man's are for him */ newBody ? 43 : 32;
/** On that page: so far to each side her line goes over into it, and so far along it; how round its one bend is, along its middle; and how far one that hangs straight down goes from dark into rose. */
const FLARE = { more: 20, over: 36 } as const, BEND = 12; export const DARK = 44;

/** So many places of the line are told, no farther from one another than `STEP` for its size. */
const MOST = 120, STEP = 2.2;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => { const k = t < 0 ? 0 : t > 1 ? 1 : t; return k * k * (3 - 2 * k); };
const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The line of an arm, told at even steps, and at which of them its bend is. Like the jib of a crane it has two nearly straight lengths and one small round bend: the first length leaves her along `out` and soon goes straight to the bend, the second, `last` long, goes straight along `into` to the hand (asked for so, 2026-12-23). `unit`: a dot of that page. */
export function boom(foot: Spot, out: Spot, end: Spot, into: Spot, last: number, unit: number): { readonly line: readonly Spot[]; readonly bend: number } {
  const knee = { x: end.x - into.x * last, y: end.y - into.y * last };
  /* a crane's boom goes straight to its joint */ if (newBody) { const l = away(foot, knee) || 1; out = { x: (knee.x - foot.x) / l, y: (knee.y - foot.y) / l }; }
  // Where it would have to turn right back on itself it goes round in a bow, on the side away from her: bent flat it had no elbow, and was a cut end (asked for so, 2026-12-23).
  const goes = away(foot, knee) || 1, flat = smooth((-((knee.x - foot.x) * into.x + (knee.y - foot.y) * into.y) / goes - 0.75) / 0.2), across = { x: -into.y, y: into.x }, off = across.x * out.x + across.y * out.y, side = (Math.abs(off) > 0.35 ? off : across.x * (foot.x - knee.x) + across.y * (foot.y - knee.y)) < 0 ? -1 : 1, bow = 1.25 * BEND * unit * flat;
  const top = { x: knee.x + side * across.x * 2 * bow, y: knee.y + side * across.y * 2 * bow }, first = away(foot, top) || 1, a = { x: foot.x + out.x * 0.36 * first, y: foot.y + out.y * 0.36 * first }, b = { x: mix(a.x, top.x, 0.4), y: mix(a.y, top.y, 0.4) };
  const way = away(a, top) || 1, comes = { x: (top.x - a.x) / way, y: (top.y - a.y) / way }, half = (Math.PI - Math.acos(Math.max(-1, Math.min(1, comes.x * into.x + comes.y * into.y)))) / 2, round = Math.min(Math.max(8 * unit, (BEND * unit * Math.cos(half)) / Math.max(0.02, Math.sin(half) ** 2)), 0.45 * first, 0.92 * last);
  const fine: Spot[] = []; for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t, at = { x: p * foot.x + q * a.x + r * b.x + s * top.x, y: p * foot.y + q * a.y + r * b.y + s * top.y }; if (away(at, top) > round || i === 0) fine.push(at); }
  const from = fine.at(-1)!, to = { x: knee.x + into.x * round, y: knee.y + into.y * round }, turn = fine.length + 8, c = { x: mix(from.x, top.x, 2 / 3) - into.x * 1.33 * bow, y: mix(from.y, top.y, 2 / 3) - into.y * 1.33 * bow }, e = { x: mix(to.x, knee.x, 2 / 3) - into.x * 1.33 * bow, y: mix(to.y, knee.y, 2 / 3) - into.y * 1.33 * bow };
  for (let i = 1; i <= 16; i++) { const t = i / 16, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t; fine.push({ x: p * from.x + q * c.x + r * e.x + s * to.x, y: p * from.y + q * c.y + r * e.y + s * to.y }); } fine.push(end);
  const far = [0]; for (let i = 1; i < fine.length; i++) far.push(far[i - 1]! + away(fine[i]!, fine[i - 1]!)); const long = far.at(-1)!, n = Math.max(12, Math.min(MOST, Math.ceil(long / Math.max(1, STEP * unit)))); let i = 0;
  return { bend: (n * far[turn]!) / long, line: Array.from({ length: n + 1 }, (_, k) => { const at = (long * k) / n; while (i < fine.length - 2 && far[i + 1]! < at) i++; const u = (at - far[i]!) / Math.max(1e-6, far[i + 1]! - far[i]!); return { x: mix(fine[i]!.x, fine[i + 1]!.x, u), y: mix(fine[i]!.y, fine[i + 1]!.y, u) }; }) };
}

/** The line of an arm that has nothing to do: one length straight from her to the hand, and dark only where it comes out from behind her (asked for so, 2026-12-23). Its colours turn where another one has its bend, `DARK` from its foot. */
export function plumb(foot: Spot, end: Spot, unit: number): { readonly line: readonly Spot[]; readonly bend: number } {
  const long = away(foot, end) || 1, n = Math.max(12, Math.ceil(long / Math.max(1, STEP * unit))); return { bend: Math.min(n * 0.9, (n * DARK * unit) / long), line: Array.from({ length: n + 1 }, (_, i) => ({ x: mix(foot.x, end.x, i / n), y: mix(foot.y, end.y, i / n) })) };
}

/** Across the arm, from its left as it goes to its right: where its colours are told. */
export const ACROSS = [-1, -0.88, -0.7, -0.35, 0, 0.35, 0.7, 0.88, 1] as const;
/** The way to the light. */
const LIGHT = { x: -0.55, y: -0.835 };
export type Drawn = {
  readonly line: readonly Spot[]; /** At which place of it its bend is, and the first that is outside of her. */ readonly bend: number; readonly from: number; readonly unit: number; /** It stands on a bare post: as thick there as all along, and nothing of her goes over into it to its sides. */ readonly post?: boolean; /** The line of her that it leaves, told at any place along her. */ readonly her: (x: number) => number;
  readonly tones: Tones; /** The colours of its hand where that begins, across it as `ACROSS` goes; null: they are not known yet. */ readonly hand: readonly Colour[] | null;
  /** 1 as it is, and how much of its strength is gone. */ readonly light: number; readonly spent: number;
};
/** Draws the places `from` to `to` of it. */
export function jib(g: CanvasRenderingContext2D, d: number, arm: Drawn, from = 0, to = arm.line.length - 1): void {
  if (newBody) return inkJib(g, d, arm, from, to); const { line, bend, from: leaves, unit, post, her, tones, hand, light, spent } = arm;
  if (to - from < 1) return; const n = line.length - 1, step = Math.max(0.5, away(line[0]!, line[1]!)), soon = Math.min(n * 0.4, (20 * unit) / step), first = Math.max(1, bend - leaves), /* on a short one the dark of its foot is as soft as on others */ fades = Math.max(first, Math.min((56 * unit) / step, 0.95 * (n - leaves)));
  const ways = line.map((_, i) => { const a = line[Math.max(0, i - 1)]!, b = line[Math.min(n, i + 1)]!, l = away(a, b) || 1; return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; });
  const half = (i: number): number => /* it grows thinner to its bend, and is even from there on */ 0.5 * unit * mix(post ? THICK.wrist : THICK.foot, THICK.wrist, smooth(((i - leaves) / first) * 0.9 + 0.05));
  const side = (i: number, k: number): Spot => ({ x: line[i]!.x - ways[i]!.y * k * half(i), y: line[i]!.y + ways[i]!.x * k * half(i) });
  const lit = (i: number, t: number): number => t * (-ways[i]!.y * LIGHT.x + ways[i]!.x * LIGHT.y), tone = (q: number, pale: number): readonly number[] => { const shade = 1 - mix(0.34, 0.2, pale) * smooth((-q - 0.05) / 0.6); return [0, 1, 2].map((j) => mix(tones.dark[j]! * 1.42, tones.pale[j]! * 0.985, pale) * shade); }, rgb = (c: readonly number[]): string => { const bright = light * (1 - 0.24 * spent), grey = 0.3 * c[0]! + 0.59 * c[1]! + 0.11 * c[2]!; return `rgb(${c.map((v) => Math.round(255 * Math.max(0, Math.min(1, /* one that is not meant now is washed out in ink, and dark on the dark */ inked && bright < 1 ? mix(0.9, mix(v, grey, 0.4 * spent), 0.4 + 0.6 * bright) : mix(v, grey, 0.4 * spent) * bright)))).join(' ')})`; }, edge = (pale: number): readonly number[] => [0, 1, 2].map((j) => mix([0.80, 0.47, 0.62][j]!, [0.98, 0.72, 0.68][j]!, pale));
  g.save(); g.setTransform(d, 0, 0, d, 0, 0);
  // Her line goes over into it in a soft flare to both sides.
  const up = Math.min(n, leaves + Math.ceil(Math.min((FLARE.over * unit) / step, 0.8 * first))); if (!post && from < leaves && to >= up) for (const k of [-1, 1] as const) {
    const m = line[leaves]!, c = side(leaves, k), out = Math.sign(c.x - m.x) || k, x = c.x + out * FLARE.more * unit, on = { x, y: her(x) }, inn = Math.sign(m.y - line[up]!.y) * 6 * unit, p = side(up, k), q = lit(Math.round((leaves + up) / 2), k);
    g.fillStyle = rgb(tone(q, 0)); g.beginPath(); g.moveTo(on.x, on.y + inn); g.lineTo(on.x, on.y); g.quadraticCurveTo(c.x + out * 2 * unit, c.y, p.x, p.y); g.lineTo(line[up]!.x, line[up]!.y); g.lineTo(m.x, m.y + inn); g.fill();
    if (q > 0.2) { g.strokeStyle = rgb(edge(0)); g.globalAlpha *= 0.6; g.lineWidth = 1.3 * unit; g.beginPath(); g.moveTo(on.x, on.y); g.quadraticCurveTo(c.x + out * 2 * unit, c.y, p.x, p.y); g.stroke(); g.globalAlpha /= 0.6; }
  }
  g.beginPath(); for (let i = from; i <= to; i++) { const p = side(i, 1); if (i === from) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); } for (let i = to; i >= from; i--) { const p = side(i, -1); g.lineTo(p.x, p.y); } g.closePath(); g.clip();
  for (let i = from; i < to; i++) {
    const m = i + 0.5, a = line[i]!, b = line[i + 1]!, way = { x: ways[i]!.x + ways[i + 1]!.x, y: ways[i]!.y + ways[i + 1]!.y }, l = Math.hypot(way.x, way.y) || 1, x = way.x / l, y = way.y / l, r = half(i) + 1, p = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, turns = ways[i]!.x * ways[i + 1]!.x + ways[i]!.y * ways[i + 1]!.y, /* round a tight bend its outer side is so much longer: there were gaps like teeth in it (2026-12-23) */ long = away(a, b) / 2 + 0.9 + r * Math.min(1, Math.sqrt(Math.max(0, 1 - turns) / Math.max(0.01, 1 + turns)));
    // Dark hide at its foot goes over into her skin about the middle of its first length, and into the very shade of the hand at its end.
    const pale = smooth(((m - leaves) / fades - 0.3) / 0.42), its = hand === null ? 0 : smooth((m - (n - soon)) / soon), c = g.createLinearGradient(p.x + y * r, p.y - x * r, p.x - y * r, p.y + x * r), lies = -y * LIGHT.x + x * LIGHT.y;
    ACROSS.forEach((t, k) => {
      // One shade on the side away from the light, one thin light edge on the other.
      const q = t * lies, base = tone(q, pale), rim = smooth((q - 0.52) / 0.2) * smooth(((i - leaves) * step) / (0.9 * FLARE.over * unit)), lights = edge(pale);
      c.addColorStop((t + 1) / 2, rgb([0, 1, 2].map((j) => mix(mix(base[j]!, lights[j]!, 0.62 * rim), hand?.[k]?.[j] ?? 0, its))));
    });
    g.fillStyle = c; g.beginPath(); g.moveTo(p.x + y * r - x * long, p.y - x * r - y * long); g.lineTo(p.x + y * r + x * long, p.y - x * r + y * long); g.lineTo(p.x - y * r + x * long, p.y + x * r + y * long); g.lineTo(p.x - y * r - x * long, p.y + x * r - y * long); g.fill();
  }
  g.restore();
}

type Run = readonly [from: number, to: number];
/** From where to where the forearm goes in each column of a hand that is laid flat, followed from this one, its middle and half its breadth there, on to both sides; null: it is not there. What hangs beside it, as her own fingers do, or a container, is not of it. */
export type Forearm = readonly (Run | null)[];
export function forearmIn({ data, width: w, height: h }: Pick<ImageData, 'data' | 'width' | 'height'>, [x, mid, half]: readonly [number, number, number]): Forearm {
  const runs: (Run | null)[] = Array.from({ length: w }, () => null), first = Math.max(0, Math.min(w - 1, Math.round(x)));
  const near = (at: number, [from, to]: Run): Run | null => { let begins = -1, one: Run | null = null; for (let y = 0; y <= h; y++) { const there = y < h && data[4 * (y * w + at) + 3]! > 12; if (there && begins < 0) begins = y; if (!there && begins >= 0) { if (begins <= to && y >= from) one = [one?.[0] ?? begins, y]; begins = -1; } } return one; };
  for (const way of [1, -1]) { let is: Run | null = [mid - half, mid + half]; for (let at = first; at >= 0 && at < w && is !== null; at += way) runs[at] = is = near(at, is); }
  return runs;
}
/** The forearm alone in a run. `set`: it is painted before something broad (`parts.ts`), and goes only half its breadth to both sides of its middle there. */
export const ownIn = (run: Run, mid: number, half: number, set: boolean): Run => (set ? [Math.max(run[0], mid - half), Math.min(run[1], mid + half)] : run);
/** What of a run goes where as the forearm in it gets so much slenderer: what it is set before keeps its outer edges and closes up to it. The forearm is the last, and lies a dot over the others. */
export function drawnIn(run: Run, own: Run, mid: number, s: number): readonly { readonly from: Run; readonly to: Run }[] {
  const to = own.map((y) => mid + (y - mid) * s) as unknown as Run;
  return [...(own[0] > run[0] ? [{ from: [run[0], own[0]], to: [run[0], to[0] + 1] } as const] : []), ...(own[1] < run[1] ? [{ from: [own[1], run[1]], to: [to[1] - 1, run[1]] } as const] : []), { from: own, to }];
}

/** A hand as slender at its wrist as its arm: its forearm is drawn in, from where the picture begins to where the hand does, about its own middle, and what is beside it or behind it stays as large as it was painted. `wrist` and `whole`: the column, the middle and half the breadth there; `to`: half of it as it is to be there; `ends`: from this column on it is as it was painted. */
export function slender(im: Painting, wrist: readonly [number, number, number], whole: readonly [number, number, number], to: number, ends: number, set = false, arm?: Forearm): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!, k = Math.min(1, to / whole[2]); c.width = im.width; c.height = im.height; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0);
  const runs = arm ?? forearmIn(g.getImageData(0, 0, c.width, c.height), whole), from = Math.min(im.width, Math.ceil(ends));
  for (let x = 0; x < from; x++) {
    const s = mix(k, 1, smooth((x - whole[0]) / Math.max(1, ends - whole[0]))), on = Math.max(0, Math.min(1.4, (x - wrist[0]) / Math.max(1, whole[0] - wrist[0]))), mid = mix(wrist[1], whole[1], on), run = runs[x] ?? null; if (s > 0.999) break; if (run === null) continue;
    g.clearRect(x, run[0], 1, run[1] - run[0]); for (const { from, to } of drawnIn(run, ownIn(run, mid, whole[2], set), mid, s)) if (from[1] > from[0]) g.drawImage(im, x, from[0], 1, from[1] - from[0], x, to[0], 1, to[1] - to[0]);
  }
  return c;
}
/** What colours it has there, across, from its upper side to its lower. */
export function coloursAt(c: HTMLCanvasElement, [x, mid]: readonly [number, number, number], half: number): readonly Colour[] {
  const { data } = c.getContext('2d', { willReadFrequently: true })!.getImageData(Math.max(0, Math.round(x) - 2), 0, 5, c.height);
  return ACROSS.map((t) => { const sum = [0, 0, 0, 0], y0 = Math.round(mid + 0.84 * t * half); for (let y = y0 - 2; y <= y0 + 2; y++) for (let k = 0; k < 5; k++) { const i = (Math.max(0, Math.min(c.height - 1, y)) * 5 + k) * 4, a = data[i + 3]!; for (const j of [0, 1, 2]) sum[j]! += data[i + j]! * a; sum[3]! += a; } return (sum[3] === 0 ? [0.93, 0.57, 0.62] : [0, 1, 2].map((j) => sum[j]! / sum[3]! / 255)) as unknown as Colour; });
}
