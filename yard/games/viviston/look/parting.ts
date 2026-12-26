// A ship comes apart: the half of it that nobody keeps, the plates that were over the break, and for one that goes off the light of it and its tanks. Nothing falls out here and nothing slows down: all of it turns over and goes on until it is gone.
import { inked } from './dress.ts';
import { clamp } from './art.ts';
import { drifts, path, type P, slabs } from '../client/fight/stone.ts';
import { folds, hauledTo } from './hauled.ts';
import { amid, type Art, paintHalf, paintPlate, paintShip, QUIET, turnedBy } from './hull.ts';
import { forPage, isBeaten, type Pane, type Ship, type Torn } from './ships.ts';
import { HOUSE, isOfHouse, LOOSE, ofHouse, type OfHouse, type Piece, piece as loose, SHEET, splinter } from './splinter.ts';
import { type Stone, unlit } from './stone.ts';

/** `at`, `turn`, `k`: where its middle was, how it lay and how large it was; `t`: when; `hot`: it went off. */
export type Parting = { readonly s: Ship; readonly hot: boolean; readonly at: { readonly x: number; readonly y: number }; readonly turn: number; readonly k: number; readonly t: number; readonly lasts: number; readonly seed: number; /** Its bow stays with her: only the other half goes. */ readonly kept?: boolean; /** Only its bow breaks off, and the ship is still there. */ readonly sheds?: true; /** Only this pane of it does. */ readonly pane?: Pane; /** Those that have flown from its perches, by now. */ readonly flown?: readonly string[]; /** Seconds until it tears: so long its hull still hangs there, and bends from as far as it was bent before, with her hands on it or not (asked for so, 2026-12-24). */ readonly holds: number; readonly bent: number; readonly held: boolean; /** How far its bow stood open. */ readonly open: number; /** Of one of stone: so far each of its loose pieces was from where it hangs; they go off from there (asked for so, 2026-12-24). */ readonly pieces?: readonly P[] | null; /** It was the last of many small ones: its engine does not see at once that it is over (asked for so, 2026-12-24). */ readonly coughs?: true };
/** Seconds until one that coughs is out of sight, and how large its fire is until then, 0 to 1: it runs, stumbles and stops; tries once more; and gives up (as it is heard: `muster.last`, client/sound/muster.ts). */
export const COUGHS = 3.2;
const fireOf = (t: number): number => (t < 1.15 ? (0.95 - 0.5 * (t / 1.15)) * (Math.sin(t * (92 - 58 * (t / 1.15))) > -0.35 * (1 + t) + 0.7 * t ? 1 : 0.22) : t > 1.62 && t < 2.02 ? (0.6 - 0.75 * (t - 1.62)) * (Math.sin(t * 40) > -0.2 ? 1 : 0.3) : 0);
/** What comes off in one moment. */
export const AT_ONCE = { holds: 0, bent: 0, held: false, open: 0 } as const;
/** Seconds until what is left of one that is built of spars and glass is out of sight. */
export const BREAKS = 2.6;
/** And of one that is of stone: it is heavy and goes slowly. */
export const CRACKS = 3.6;
type G = CanvasRenderingContext2D;
const chance = (seed: number, i: number): number => { const v = Math.sin(seed * 913.7 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** How far something is that was struck off: quick at first, and then on and on. */
const goes = (t: number, fast: number): number => fast * (0.45 * (1 - Math.exp(-t * 7)) + 0.55 * t);

/** Each half is painted once, as large as it is seen: it only drifts, and to cut out its torn edge anew for every picture is much work. */
const halves = new WeakMap<Parting, Map<'bow' | 'stern', HTMLCanvasElement>>(), ROOM = 90;
function half(g: G, art: Art, p: Parting, torn: Torn, side: 'bow' | 'stern', d: number): void {
  const { s } = p, dots = p.k * d, all = halves.get(p) ?? new Map<'bow' | 'stern', HTMLCanvasElement>(); halves.set(p, all); let it = all.get(side);
  if (it === undefined) { it = document.createElement('canvas'); it.width = Math.ceil((s.w + 2 * ROOM) * dots); it.height = Math.ceil((Math.max(2 * s.mid[1], art(forPage(s)[0]!).height) + 2 * ROOM) * dots); const c = it.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.scale(dots, dots); c.translate(ROOM, ROOM); paintHalf(c, art, s, torn, side, { ...QUIET, gone: p.flown?.length ?? 0 }, true); all.set(side, it); }
  g.drawImage(it, -ROOM, -ROOM, it.width / dots, it.height / dots);
}
/** What comes loose out of one of theirs, the furthest first: how many, how long, how fast along it and how far aside at the most, all for a ship 420 points long; how fast it turns, in radians, and whether it tips over and is as thin as an edge now and then (asked for so, 2026-12-23). */
type Loosens = { readonly what: Piece | OfHouse | 'spar' | 'glass'; readonly n: number; readonly long: readonly [number, number]; readonly fast: readonly [number, number]; readonly aside: number; readonly spins: number; readonly tips?: true };
const LOOSENS: readonly Loosens[] = [
  { what: 'spar', n: 6, long: [50, 110], fast: [110, 250], aside: 150, spins: 0.3 }, { what: 'rib', n: 2, long: [100, 135], fast: [50, 110], aside: 120, spins: 0.4 }, { what: 'glass', n: 2, long: [60, 80], fast: [60, 170], aside: 170, spins: 0.9, tips: true },
  { what: 'pane', n: 3, long: [50, 84], fast: [40, 160], aside: 190, spins: 0.8, tips: true }, { what: 'plants', n: 2, long: [46, 62], fast: [24, 80], aside: 110, spins: 0.5 }, { what: 'leaf', n: 9, long: [13, 21], fast: [30, 210], aside: 220, spins: 1.8, tips: true }];
/** Out of one that holds a whole wood. */
const WOOD: readonly Loosens[] = [{ what: 'tree', n: 2, long: [52, 78], fast: [30, 90], aside: 120, spins: 0.35 }, { what: 'drop', n: 7, long: [8, 24], fast: [30, 150], aside: 180, spins: 0 }];
/** Out of the Glasshouse: what its painter took it apart into, and what still flies of its bare spars. */
const HOUSES: readonly Loosens[] = [
  { what: 'spar', n: 3, long: [50, 90], fast: [110, 230], aside: 150, spins: 0.3 }, { what: 'corner', n: 2, long: [58, 74], fast: [70, 130], aside: 150, spins: 0.5 }, { what: 'shard', n: 9, long: [22, 60], fast: [40, 210], aside: 200, spins: 0.9, tips: true },
  { what: 'grove', n: 3, long: [64, 84], fast: [26, 90], aside: 105, spins: 0.3 }, { what: 'leaf', n: 9, long: [11, 18], fast: [30, 210], aside: 220, spins: 1.8, tips: true }, { what: 'drop', n: 7, long: [8, 20], fast: [30, 150], aside: 180, spins: 0 }];
/** `mid`: from where along it, and `all`: over how much of it, in shares of its length. */
function loosens(g: G, art: Art, p: Parting, since: number, base: () => void, z: number, mid: number, all: number): void {
  const { s, k, seed } = p; let j = 0; for (const { what, n, long, fast, aside, spins, tips } of s.made.t === 'panes' ? HOUSES : s.tied === undefined ? LOOSENS : [...LOOSENS, ...WOOD]) for (let i = 0; i < n; i++, j++) {
    const c = (q: number): number => chance(seed + j * 0.37, q), between = ([a, b]: readonly [number, number], q: number): number => a + (b - a) * c(q), way = i % 2 === 0 ? -1 : 1, t = since - p.holds, from = (mid + (((i + c(1)) / n) - 0.5) * all) * s.w * k, v = between(fast, 2), a = (c(3) - 0.5) * 2 * aside, size = between(long, 4) * z;
    if (t < 0) continue; base(); g.rotate(p.turn); g.translate(from + way * goes(t, v) * z, (0.25 * (c(5) - 0.5) * s.thick * k) + goes(t, a) * z);
    // A spar flies off along its length, its point first like a dart.
    if (what === 'spar') { g.rotate((way < 0 ? 0 : Math.PI) + Math.atan2(a, v) * way + (c(6) - 0.5) * 0.35 * (1 + t)); splinter(g, art(SHEET), i + Math.floor(i / 2), size); continue; }
    g.rotate((what === 'drop' ? 0 : what === 'plants' || what === 'tree' || what === 'grove' ? (c(6) - 0.5) * 1.6 : c(6) * 6.3) - p.turn + (c(7) < 0.5 ? -1 : 1) * (0.5 + 0.5 * c(8)) * spins * t); if (tips === true) g.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(c(9) * 6 + t * (1.2 + 1.6 * c(10)))));
    if (what === 'glass') splinter(g, art(SHEET), 2 + 3 * (i + Math.floor(c(11) * 5)), size / 0.7); else if (isOfHouse(what)) ofHouse(g, art(HOUSE), what, i, size); else loose(g, art(LOOSE), what, size);
  }
}
/** Out of the open side of one that is half gone water and leaves go on floating, slowly, one after the other (asked for so, 2026-12-23). `g`: in its own dots. */
export function leaks(g: G, art: Art, now: number): void {
  const was = g.globalAlpha; for (let i = 0; i < 9; i++) { const LASTS = 7, all = now / LASTS + i / 9, u = all - Math.floor(all), c = (q: number): number => chance(3.1 + i + Math.floor(all) * 0.61, q), drop = i % 3 !== 0; g.save(); g.globalAlpha = was * clamp(u * 6) * clamp((1 - u) * 2.5); g.translate(360 + 330 * c(1) + (60 + 130 * c(2)) * u, 430 - 90 * c(1) + (70 + 110 * c(3)) * u); if (!drop) { g.rotate(c(4) * 6 + 2 * u); g.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(5 * u + c(5) * 3))); } loose(g, art(LOOSE), drop ? 'drop' : 'leaf', drop ? 14 + 26 * c(6) ** 2 : 34); g.restore(); }
}

/** How far its bow and its stern hang down when it tears. */
export const bends = (p: Parting): number => (p.s.made.t === 'panes' || p.holds === 0 ? 0 : folds(p.holds, p.bent, p.held));
/** Where a place in that half of it is then, which bends down over the hand under its middle: -1 the bow, 1 the stern. */
export const bentTo = (p: Parting, [a, b]: P, side: 1 | -1): P => { const { mid: [x, y], thick } = p.s, under = y + 0.55 * thick, [c, d] = turnedBy([a - x, b - under], side * bends(p)); return [x + c, under + d]; };
/** Seconds until nothing is seen of one pane that has burst. */
export const BURSTS = 1.3;
/** One pane goes: it is in thick splinters from where its cracks began, the small ones fly far and the large ones turn away slowly, and a few leaves come after them (asked for so, 2026-12-24). */
function bursts(g: G, art: Art, { s, at, turn, k, lasts, seed }: Parting, [x, y, w, h]: Pane, t: number, d: number): void {
  const LARGE = 6, z = Math.sqrt(w * h) * k, c = (q: number): number => chance(seed, q), base = (): void => { g.setTransform(d, 0, 0, d, at.x * d, at.y * d); g.rotate(turn); g.translate((x + w / 2 - s.mid[0]) * k, (y + h / 2 - s.mid[1]) * k); };
  g.globalAlpha = 1 - clamp((t - 0.5 * lasts) / (0.5 * lasts));
  for (let i = 0; i < 20; i++) {
    // The large ones lie side by side where the pane was, and the small ones are struck out of the gaps between them.
    const large = i < LARGE, along = large ? (i + 0.5) / LARGE - 0.5 : c(i) - 0.5, [mx, my] = [along * w * k, (c(i + 20) - 0.5) * (large ? 0.2 : 0.7) * h * k], way = Math.atan2(my + (c(i + 40) - 0.5) * 1.6 * h * k, mx + (c(i + 60) - 0.5) * 0.3 * w * k), v = (large ? 0.7 + 0.9 * c(i + 80) : 1.4 + 3 * c(i + 80)) * z;
    base(); g.translate(mx + Math.cos(way) * goes(t, v), my + Math.sin(way) * goes(t, v)); g.rotate((c(i + 100) - 0.5) * (large ? 0.7 + 3 * t : 6 + 8 * t)); g.scale(1, 0.25 + 0.75 * Math.abs(Math.cos((1.2 + 3 * c(i + 120)) * t))); const long = (large ? 0.72 + 0.3 * c(i + 140) : 0.16 + 0.24 * c(i + 140)) * z, seen = g.globalAlpha; ofHouse(g, art(HOUSE), 'shard', i, long);
    // As it turns it catches the light.
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = seen * (0.2 + 0.5 * Math.abs(Math.sin((1.2 + 3 * c(i + 120)) * t))); ofHouse(g, art(HOUSE), 'shard', i, long); g.globalCompositeOperation = 'source-over'; g.globalAlpha = seen;
  }
  for (let i = 0; i < 6; i++) { const a = c(200 + i) * 6.3, v = (0.5 + c(210 + i)) * z; base(); g.translate((c(230 + i) - 0.5) * 0.6 * w * k + Math.cos(a) * goes(t, v), Math.sin(a) * goes(t, v)); g.rotate(c(240 + i) * 6.3 + (c(250 + i) - 0.5) * 3 * t); loose(g, art(LOOSE), 'leaf', (0.15 + 0.08 * c(i)) * z); }
  g.globalAlpha = 1;
}

/** A piece of stone, painted once: how it is with the last of the light on it, where its middle lay in the ship, how fast it goes from there in points a second for a ship 420 points long, and how fast it turns. */
type Chunk = { readonly im: HTMLCanvasElement; readonly bright: HTMLCanvasElement | null; readonly from: P; readonly size: P; readonly at: P; readonly v: P; readonly spin: number; readonly slow: number };
const chunks = new WeakMap<Parting, readonly Chunk[]>();
const keptOf = ({ left }: Ship): Pane | null => (typeof left === 'string' || isBeaten(left) || typeof left.painted !== 'object' ? null : [left.painted.bow[1], left.painted.bow[2], left.painted.bow[3], left.painted.bow[4]]);
function broken(art: Art, p: Parting, made: Stone, d: number): readonly Chunk[] {
  const { s, seed } = p, body = art(made.rest), c = (q: number): number => chance(seed, q), dots = p.k * d, [bx, by, bw, bh] = made.body, /* what she keeps of it, a loose piece or an end of its body, does not go off as well */ own = p.kept === true ? keptOf(s) : null, end = own !== null && own[1] + own[3] / 2 > by ? own : null, half = end !== null && end[2] < 0.8 * bw, from = half ? end[0] + 0.94 * end[2] : bx, to = bx + bw, /* she keeps its upper end: the foot of it goes */ upper = end !== null && !half && end[1] + end[3] / 2 < by + bh / 2, top = upper ? end[1] + 0.8 * end[3] : by, high = upper ? by + bh - top : end !== null && !half ? end[1] + 0.2 * end[3] - by : bh, n = Math.max(2, Math.min(4, Math.round((to - from) / 330)));
  const cut = (line: readonly P[], draws: (g: G) => void, raw: number): Omit<Chunk, 'at' | 'v' | 'spin' | 'slow'> => {
    const xs = line.map(([x]) => x), ys = line.map(([, y]) => y), from: P = [Math.min(...xs), Math.min(...ys)], size: P = [Math.max(...xs) - from[0], Math.max(...ys) - from[1]], im = document.createElement('canvas'); im.width = Math.max(1, Math.ceil(size[0] * dots)); im.height = Math.max(1, Math.ceil(size[1] * dots));
    const g = im.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.scale(dots, dots); g.translate(-from[0], -from[1]); g.beginPath(); path(g, line); g.closePath(); g.save(); g.clip(); draws(g); g.restore();
    // Where it broke it is raw: darker, and with a pale edge.
    if (raw > 0) { g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'round'; for (const [wide, tone] of [[2 * raw, 'rgba(74,64,72,.72)'], [raw * 0.3, 'rgba(226,222,216,.5)']] as const) { g.strokeStyle = tone; g.lineWidth = wide; g.beginPath(); path(g, line); g.closePath(); g.stroke(); } }
    return { im, bright: null, from, size };
  };
  const stone = (lit: boolean) => (g: G): void => { g.drawImage(body, 0, 0); if (lit) return; for (const j of made.lights.keys()) unlit(g, art, made, j, 1); /* nor is there light in its door */ if (made.door !== null) { g.fillStyle = '#2a2029'; g.fillRect(...made.door); } };
  // Clean through, from one side to the other: its pieces lie side by side.
  const all: Chunk[] = slabs([from, to], high, Array.from({ length: n }, (_, i): P => [(i + 0.5 + 0.34 * (c(i) - 0.5)) / n, 0.5 + 0.7 * (c(i + 10) - 0.5)])).map(({ line, mid: [x, y] }, i) => {
    const there = line.map(([a, b]): P => [a, b + top]), off = (x / s.w - 0.5) * 2; return { ...cut(there, stone(false), 11), bright: cut(there, stone(true), 0).im, at: [x, y + top], v: [off * 62, (c(i + 20) - 0.35) * 34], spin: (off >= 0 ? 1 : -1) * (0.05 + 0.09 * c(i + 30)), slow: 0.45 };
  });
  // A few chips out of the cracks between them.
  for (let i = 0; i < 2 + 2 * n; i++) { const [x, y] = [from + ((to - from) * (1 + (i % (n - 1)))) / n + (c(i + 40) - 0.5) * 70, top + high - 14 - (high - 60) * c(i + 50)], r = 9 + 15 * c(i + 60), a = c(i + 70) * 6.3, line = Array.from({ length: 5 }, (_, j): P => { const w = a + (j / 5) * 6.283, q = r * (0.6 + 0.6 * c(i * 5 + j + 80)); return [x + q * Math.cos(w), y + q * Math.sin(w)]; }), way = c(i + 200) * 6.3; all.push({ ...cut(line, stone(false), 5), at: [x, y], v: [Math.cos(way) * (40 + 90 * c(i + 210)), Math.sin(way) * (40 + 90 * c(i + 210))], spin: (c(i + 220) - 0.5) * 3, slow: 0.08 }); }
  // What hung over it hangs over nothing now: it goes off by itself, upright for a long while yet, but for the one that she keeps.
  if (made.over !== null) for (const [i, { cut: [x, y, w, h] }] of made.pieces.entries()) { if (i === 0 && p.kept === true && end === null) continue; const over = art(made.over), [dx, dy] = p.pieces?.[i] ?? [0, 0], off = (x + w / 2 + dx) / s.w - 0.5; all.push({ ...cut([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], (g) => g.drawImage(over, 0, 0), 0), from: [x + dx, y + dy], at: [x + w / 2 + dx, y + h / 2 + dy], v: [off * 96 + (c(i + 300) - 0.5) * 14, -20 - 26 * c(i + 310)], spin: (c(i + 320) - 0.5) * 0.3, slow: 0.7 }); }
  return all;
}
/** Stone cracks clean through, its light is out, and its pieces part slowly (asked for so, 2026-12-24). */
function cracks(g: G, art: Art, p: Parting, made: Stone, since: number, d: number): void {
  const t = since - p.holds, pulls = p.holds === 0 ? 0 : hauledTo(since) * p.k * p.s.w; if (t < 0) { g.setTransform(d, 0, 0, d, p.at.x * d, (p.at.y + pulls) * d); g.rotate(p.turn); g.scale(p.k, p.k); g.translate(-p.s.mid[0], -p.s.mid[1]); paintShip(g, art, p.s, { ...QUIET, lit: 1 - clamp(since / 0.2) }); return; }
  const { s, k } = p, z = (k * s.w) / 420, lasts = p.lasts - p.holds, all = chunks.get(p) ?? broken(art, p, made, d); chunks.set(p, all);
  for (const { im, bright, from, size, at, v, spin, slow } of all) {
    /* what they have hauled off goes on the way they hauled it */ const off = p.holds === 0 ? 0 : 95 * t * z, far = drifts(t, slow), draws = (it: HTMLCanvasElement): void => g.drawImage(it, from[0] - at[0], from[1] - at[1], size[0], size[1]); g.setTransform(d, 0, 0, d, p.at.x * d, (p.at.y + pulls + off) * d); g.rotate(p.turn); g.translate(v[0] * far * z, v[1] * far * z); g.scale(k, k);
    // The crack is there at once, and after that everything takes its time.
    g.translate(at[0] - s.mid[0] + (bright === null ? 0 : Math.sign(v[0]) * 3 * clamp(t / 0.05)), at[1] - s.mid[1]); g.rotate(spin * far); g.globalAlpha = 1 - clamp((t - 0.6 * lasts) / (0.4 * lasts)); draws(im); const lit = 1 - clamp(t / 0.22); if (bright !== null && lit > 0) { g.globalAlpha = lit; draws(bright); }
  }
  g.globalAlpha = 1;
}

const EMPTY: readonly number[] = Array.from({ length: 9 }, () => 0);
export function parts(g: G, art: Art, p: Parting, t: number, d: number): void {
  if (isBeaten(p.s.left) && p.s.left.drifts !== true) return sinks(g, art, p, t, d); if (p.pane !== undefined) return bursts(g, art, p, p.pane, t, d); if (p.s.made.t === 'stone') return cracks(g, art, p, p.s.made, t, d);
  const { s, hot, k, seed } = p, z = (k * s.w) / 420, faint = 1 - clamp((t - 0.55 * p.lasts) / (0.45 * p.lasts)), torn = typeof s.left === 'string' || isBeaten(s.left) ? null : s.left, beaten = isBeaten(s.left) ? s.left : null;
  const base = (): void => g.setTransform(d, 0, 0, d, p.at.x * d, p.at.y * d);
  if (hot) light(g, base, t, z);
  g.globalAlpha = faint;
  /** A piece of the hull about its own middle, off along the hull and across it, turning. */
  const gives = Math.max(0, t - p.holds), piece = (x: number, along: number, across: number, spin: number, draw: () => void, /** Which half of a bent hull it is. */ side: 1 | -1 | 0 = 0): void => {
    const [a, b] = side === 0 ? [x, s.mid[1]] : bentTo(p, [x, s.mid[1]], side); base(); g.rotate(p.turn); g.translate(goes(gives, along) * z, goes(gives, across) * z); g.scale(k, k); g.translate(a - s.mid[0], b - s.mid[1]); g.rotate(spin * gives + side * bends(p)); g.translate(-x, -s.mid[1]); draw();
  };
  // The hull has given and is in one piece yet: it bends over the hand that broke it, with all its plates burst there.
  if (t < p.holds && s.made.t !== 'panes') { base(); g.rotate(p.turn); g.scale(k, k); g.translate(-s.mid[0], -s.mid[1]); paintShip(g, art, s, { ...QUIET, open: p.open, buckled: folds(t, p.bent, p.held), burst: 1, gone: p.flown?.length ?? 0 }); g.globalAlpha = 1; return; }
  if (s.glass !== undefined) {
    // Its empty frame still stands for a moment, and shakes.
    if (t < p.holds) { base(); g.rotate(p.turn); g.scale(k, k); g.translate(-s.mid[0] + 7 * Math.sin(t * 70) * (t / p.holds), -s.mid[1]); paintShip(g, art, s, { ...QUIET, panes: EMPTY }); g.globalAlpha = 1; return; }
    // Two halves drift apart and turn slowly, the engine comes off where it sat, and between them goes all that was held in there.
    if (torn !== null && p.sheds !== true) piece((torn.x + s.w) / 2, 84, /* above the bow that she keeps, which drifts off to that side too */ p.kept === true && s.made.t === 'panes' ? -44 : 6, 0.2, () => half(g, art, p, torn, 'stern', d), 1);
    if (torn !== null && p.kept !== true) piece(torn.x / 2, p.sheds === true ? -190 : -96, p.sheds === true ? -24 : 12, -0.16, () => half(g, art, p, torn, 'bow', d), -1);
    const { joint } = s; if (joint !== undefined && p.sheds !== true) { const long = 3.3 * joint[1]; piece(joint[0], 150, 44, -0.7, () => { g.translate(joint[0] + 0.3 * long, amid(s)); loose(g, art(LOOSE), 'engine', long); }); }
    loosens(g, art, p, t, base, z, p.sheds === true ? -0.22 : ((torn?.x ?? s.mid[0]) - s.mid[0]) / s.w, p.sheds === true ? 0.4 : 0.6); g.globalAlpha = 1; return;
  }
  if (beaten !== null) {
    // So much of it is slow; what broke off its bow is not.
    const { hull, hullAt, bow, bowAt, size } = beaten; piece(s.mid[0], 74, -30, 0.09, () => g.drawImage(art(hull), ...hullAt)); if (p.kept !== true) piece(bowAt[0] + size[0] / 2, -110, -70, -0.5, () => g.drawImage(art(bow), ...bowAt));
  }
  if (torn !== null) {
    piece((torn.x + s.w) / 2, hot ? 330 : 150, hot ? -150 : -46, hot ? 1.5 : 0.42, () => paintHalf(g, art, s, torn, 'stern', { ...QUIET, open: hot ? 1 : 0, white: hot ? clamp(1 - t * 3) : 0, gone: p.flown?.length ?? 0 }), 1);
    const runs = p.coughs === true ? fireOf(t) : 0; if (runs > 0.03) piece((torn.x + s.w) / 2, 150, -46, 0.42, () => { const im = art(s.flame ?? 'fire'); for (const [x, y, high] of s.fires) g.drawImage(im, x - high / 6, y - high / 2, (im.width * 0.95 * runs * high) / 60, high); }, 1);
    if (hot) piece(torn.x / 2, -300, 120, -1.2, () => paintHalf(g, art, s, torn, 'bow', { ...QUIET, open: 1, white: clamp(1 - t * 3) }));
  }
  // The tanks, one after another out of their frames, still glowing where they burst.
  if (hot && s.made.t === 'whole' && s.made.strikes !== null) for (const [i, [x, y]] of (s.tanks ?? []).entries()) {
    const im = art(s.made.strikes), a = -2.6 + i * 0.95 + chance(seed, i) * 0.5, fast = 150 + 170 * chance(seed, i + 9); base(); g.rotate(p.turn); g.translate((x - s.mid[0]) * k + Math.cos(a) * goes(t, fast) * z, (y - s.mid[1]) * k + Math.sin(a) * goes(t, fast) * z); g.rotate((chance(seed, i + 20) - 0.5) * 7 * t); g.scale(k * 1.05, k * 1.05);
    g.beginPath(); g.ellipse(0, 0, 57, 50, 0, 0, 7); g.save(); g.clip(); g.drawImage(im, -x, -y); const white = clamp(1 - t * 4); if (white > 0) { g.fillStyle = `rgba(255,250,238,${white})`; g.fillRect(-60, -60, 120, 120); } g.restore();
  }
  const n = hot ? 9 : 4; for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + chance(seed, i + 30) * 0.9, fast = (hot ? 190 : 95) + (hot ? 260 : 120) * chance(seed, i + 40), from = ((torn?.x ?? s.mid[0]) - s.mid[0]) * k; base(); g.rotate(p.turn); g.translate(from + Math.cos(a) * goes(gives, fast) * z, Math.sin(a) * goes(gives, fast) * z);
    g.rotate(chance(seed, i + 50) * 6.3 + (chance(seed, i + 60) - 0.5) * 6 * gives); g.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(chance(seed, i + 70) * 6 + t * (1.5 + 3 * chance(seed, i + 80))))); paintPlate(g, art, s, i, (hot ? 78 : 58) * z * (0.6 + 0.8 * chance(seed, i + 90)));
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
export const SINKS = 5.2, /** and one whose hull goes off at once. */ DRIFTS = 3;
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
  if (!isBeaten(p.s.left) || p.s.left.drifts === true || t < HELD[0] || t > HELD[1]) return []; const { size, turnOf, at } = way(p), q = at(t), k = size(t), c = Math.cos(turnOf(t)) * k, s = Math.sin(turnOf(t)) * k;
  return UNDER.map(([x, y]) => ({ x: q.x + (x - p.s.mid[0]) * c - (y - p.s.mid[1]) * s, y: q.y + (x - p.s.mid[0]) * s + (y - p.s.mid[1]) * c }));
}
/** The great one goes slowly: its hull gives in one place after another and comes down as if it would fall on her; then it drifts off up into the dark, smaller and smaller, until nothing is seen of it (asked for so, 2026-12-23). */
function sinks(g: G, art: Art, p: Parting, t: number, d: number): void {
  const { s, seed } = p; if (!isBeaten(s.left)) return; const im = art(s.left.hull), [x, y] = s.left.hullAt, z = (p.k * s.w) / 1010;
  const { size, turnOf, at: stands } = way(p), jolts = GIVES.reduce((n, [, , at]) => n + (t < at ? 0 : Math.exp(-(t - at) * 7) * Math.sin((t - at) * 60)), 0);
  /** Its own dots, as it lies then. */
  const base = (at: number): void => { const q = stands(at); g.setTransform(d, 0, 0, d, q.x * d, (q.y + (at === t ? 5 * jolts : 0) * z) * d); g.rotate(turnOf(at)); g.scale(size(at), size(at)); g.translate(-s.mid[0], -s.mid[1]); };
  const o = (sheet ??= document.createElement('canvas')).getContext('2d')!; if (sheet.width !== im.width || sheet.height !== im.height) { sheet.width = im.width; sheet.height = im.height; } o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, im.width, im.height); o.drawImage(im, 0, 0); o.globalCompositeOperation = 'source-atop';
  if (inked) { /* it grows pale, as all that is far off does, and nothing burns in it */ o.fillStyle = `rgba(228,208,222,${(0.72 * soft(1.2, 0.9 * SINKS, t)).toFixed(3)})`; o.fillRect(0, 0, im.width, im.height); }
  else {
    const dark = 0.30 + 0.70 * soft(1.8, 0.9 * SINKS, t), from = (1.45 * (1 - dark) - 0.45) * im.width, shade = o.createLinearGradient(from, 0, from + 0.5 * im.width, 0.2 * im.width); shade.addColorStop(0, 'rgba(6,1,9,0)'); shade.addColorStop(1, 'rgba(6,1,9,.94)'); o.fillStyle = shade; o.fillRect(0, 0, im.width, im.height);
    // What burns in it is seen through the holes, once, as each of them opens.
    o.globalCompositeOperation = 'lighter'; for (const [a, b, at] of GIVES) { const lit = t < at ? 0 : Math.exp(-(t - at) * 3.4); if (lit < 0.02) continue; const warm = o.createRadialGradient(a - x, b - y, 0, a - x, b - y, 210); warm.addColorStop(0, `rgba(255,206,150,${0.95 * lit})`); warm.addColorStop(0.4, `rgba(236,120,64,${0.5 * lit})`); warm.addColorStop(1, 'rgba(150,40,40,0)'); o.globalCompositeOperation = 'source-atop'; o.fillStyle = warm; o.fillRect(0, 0, im.width, im.height); }
  }
  base(t); g.globalAlpha = 1 - soft(0.78 * SINKS, SINKS, t); g.drawImage(sheet, x, y);
  // Plates come off where it gives, slowly, up and to the sides: never down between her and us, and never larger than they are painted (asked for so, 2026-12-23).
  const plates = art('harrow-plates'); for (const [n, [a, b, at, there]] of GIVES.entries()) for (let i = 0; i < 5 - Math.min(1, n); i++) {
    const q = t - at - 0.03 * i; if (q < 0) continue; const way = there + (i / (4 - Math.min(1, n)) - 0.5) * 1.9 + (chance(seed + n, i) - 0.5) * 0.5, fast = 70 + 150 * chance(seed + n, i + 10), high = Math.sin(way), which = (i + 5 * n) % PLATES.all;
    base(at); g.translate(a, b); g.rotate(-turnOf(at)); g.scale(1 / size(at), 1 / size(at)); g.translate(Math.cos(way) * (goes(q, fast) + 60) * z, high * (goes(q, fast) + 60) * z * (high > 0 ? 0.45 : 0.8)); g.rotate((chance(seed + n, i + 20) - 0.5) * 1.2 + (chance(seed + n, i + 30) - 0.5) * 1.1 * q);
    g.scale(p.k, p.k * (0.45 + 0.55 * Math.abs(Math.cos((chance(seed + n, i + 50) - 0.5) * 1.6 * q)))); g.globalAlpha = 1 - soft(1.6, 4.2, q); const f = plates.width / (PLATES.w * PLATES.row); g.drawImage(plates, (which % PLATES.row) * PLATES.w * f, Math.floor(which / PLATES.row) * PLATES.h * f, PLATES.w * f, PLATES.h * f, -PLATES.w / 2, -PLATES.h / 2, PLATES.w, PLATES.h);
  }
  g.globalAlpha = 1;
}
