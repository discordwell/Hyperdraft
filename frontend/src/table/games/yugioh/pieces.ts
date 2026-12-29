/** A stone comes apart the way it was struck: a sword cuts it in two, claws tear it into strips, fire chars it, whatever rams it bursts it from where it
 *  was hit. Its pieces are of stone: they have an edge and a back, turn over in the air, come down on the floor, spring once and lie there until they are dust. */
import { paints } from './element';
import type { BlowKind } from './Blow';

export interface How {
  /** What struck it; undefined: it only breaks. */
  kind?: BlowKind;
  /** The way of the blow; up the page is -1, 0 none. */
  way: -1 | 0 | 1;
  /** 0 to 1. */
  hard: number;
  /** The light of whoever struck. */
  light?: string;
}

type P = readonly [x: number, y: number];
interface Part { points: P[]; /** The half or strip it hangs in until that comes apart. */ of: number }

const any = (a: number, b: number) => a + Math.random() * (b - a);
const middle = (points: readonly P[]): P => [points.reduce((s, p) => s + p[0], 0) / points.length, points.reduce((s, p) => s + p[1], 0) / points.length];

/** What of a piece lies on either side of a line through `at` in the direction `a`: the left one first. */
function split(points: readonly P[], [x, y]: P, a: number): [P[], P[]] {
  const [dx, dy] = [Math.cos(a), Math.sin(a)], side = (p: P) => (p[0] - x) * dy - (p[1] - y) * dx, out: [P[], P[]] = [[], []];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length], [s, t] = [side(p), side(q)];
    out[s >= 0 ? 0 : 1].push(p);
    if (s >= 0 === t >= 0) return;
    const k = s / (s - t), cut: P = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    out[0].push(cut);
    out[1].push(cut);
  });
  return out;
}
const large = (points: readonly P[]) => points.length > 2;

/** Broken across, again and again, until there are so many pieces: always the largest next. */
function crumbled(whole: P[], many: number, of: number): Part[] {
  const out = [whole], size = (points: readonly P[]) => Math.abs(points.reduce((s, p, i) => { const q = points[(i + 1) % points.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  while (out.length < many) {
    out.sort((a, b) => size(b) - size(a));
    const next = out.shift()!, [x, y] = middle(next), xs = next.map((p) => p[0]), ys = next.map((p) => p[1]);
    const long = Math.max(...xs) - Math.min(...xs) > Math.max(...ys) - Math.min(...ys) ? Math.PI / 2 : 0, halves = split(next, [x + any(-6, 6), y + any(-6, 6)], long + any(-0.6, 0.6)).filter(large);
    if (halves.length < 2) return [...out, next].map((points) => ({ points, of }));
    out.push(...halves);
  }
  return out.map((points) => ({ points, of }));
}

/** From where it was hit outwards: small pieces near, large ones round them. In hundredths of the stone. */
function burst([cx, cy]: P, many: number): Part[] {
  const out: Part[] = [], at = (a: number, r: number): P => [Math.min(100, Math.max(0, cx + Math.cos(a) * r)), Math.min(100, Math.max(0, cy + Math.sin(a) * r))];
  const lean = any(0, 6), turn = Array.from({ length: many + 1 }, (_, i) => lean + ((i + (i < many ? any(-0.27, 0.27) : 0)) / many) * Math.PI * 2), near = turn.map(() => any(20, 36));
  turn[many] = turn[0] + Math.PI * 2;
  near[many] = near[0];
  for (let i = 0; i < many; i++) {
    const [a, b, m] = [turn[i], turn[i + 1], (turn[i] + turn[i + 1]) / 2];
    out.push({ points: [[cx, cy], at(a, near[i]), at(b, near[i + 1])], of: -1 }, { points: [at(a, near[i]), at(a, 150), at(m, 150), at(b, 150), at(b, near[i + 1])], of: -1 });
  }
  return out;
}

const ALL: P[] = [[0, 0], [100, 0], [100, 100], [0, 100]];
/** As steep as the great cut lies (strokes.ts), when it is struck up the page. */
export const CUT = -0.86;

interface Pattern { parts: Part[]; /** The halves or strips themselves. */ halves: P[][]; /** The way each half or strip slides before it falls, in hundredths. */ slides: P[]; /** Along which it was cut: lines from edge to edge. */ cuts: [P, P][] }
function pattern({ kind, way, hard }: How): Pattern {
  if (kind === 'slash') {
    const a = way > 0 ? -CUT : CUT, at: P = [any(47, 53), any(46, 54)], [one, two] = split(ALL, at, a), c = Math.cos(a), s = Math.sin(a);
    return { parts: [...crumbled(one, 4, 0), ...crumbled(two, 4, 1)], halves: [one, two], slides: [[-c * 24 + s * 7, -s * 24 - c * 7], [c * 12 - s * 5, s * 12 + c * 5]], cuts: [[[at[0] - c * 90, at[1] - s * 90], [at[0] + c * 90, at[1] + s * 90]]] };
  }
  if (kind === 'claws') {
    const a = Math.PI / 2 + (way > 0 ? 0.3 : -0.3), strips: P[][] = [], c = Math.cos(a), s = Math.sin(a), cuts: [P, P][] = [];
    let left: P[] = ALL;
    for (const x of [77, 50, 23]) {
      const at: P = [x + any(-3, 3), 50], [one, two] = split(left, at, a);
      strips.push(one);
      left = two;
      cuts.push([[at[0] - c * 60, at[1] - s * 60], [at[0] + c * 60, at[1] + s * 60]]);
    }
    strips.push(left);
    return { parts: strips.flatMap((strip, i) => (large(strip) ? crumbled(strip, 3, i) : [])), halves: strips, slides: strips.map((_, i) => { const far = i % 2 ? 19 : -15; return [c * far + (1.5 - i) * 4, s * far] as P; }), cuts };
  }
  return { parts: burst([any(44, 56), 50 - way * -18 + any(-6, 6)], hard > 0.6 ? 9 : 7), halves: [], slides: [], cuts: [] };
}

/** How the pieces fly: thrown the way of the blow, upwards, and out from the middle, in widths of the stone a second; and what lies on their edges. */
interface Flight { push: number; lift: number; out: number; spin: number; weight: number; heat?: readonly [string, string] }
const FIRE: readonly [string, string] = ['#ff8a1c', '#fff0a8'];
const FLIGHTS: Record<BlowKind | 'plain', Flight> = {
  plain: { push: 0.5, lift: 1.9, out: 1.7, spin: 5, weight: 1 }, slash: { push: 0.45, lift: 1.1, out: 0.95, spin: 2.6, weight: 1 }, claws: { push: 0.8, lift: 1.3, out: 1, spin: 4, weight: 1 },
  bite: { push: 0.4, lift: 1.5, out: 1.5, spin: 5, weight: 1 }, ram: { push: 2.3, lift: 1.9, out: 1.6, spin: 7, weight: 1 }, shot: { push: 1.9, lift: 2.2, out: 1.9, spin: 8, weight: 1 },
  breath: { push: 0.9, lift: 1.9, out: 1.3, spin: 4, weight: 0.85, heat: FIRE }, bolt: { push: 0.2, lift: 2.5, out: 2, spin: 8, weight: 1, heat: ['#a98bff', '#fbf6ff'] },
  star: { push: 0.6, lift: 2.2, out: 1.6, spin: 5, weight: 0.62, heat: ['#c58bff', '#fffdf2'] }, wave: { push: 2.6, lift: 1.1, out: 1.1, spin: 4, weight: 0.8 }, gust: { push: 2.1, lift: 3, out: 1.5, spin: 11, weight: 0.8 },
};

/** What fire and lightning leave of a picture: black from where it was hit, with the glow still in its cracks. */
function charred(whole: HTMLCanvasElement, way: number, [glow, heart]: readonly [string, string], much: number): void {
  const to = whole.getContext('2d'), { width: w, height: h } = whole;
  if (!to) return;
  to.save();
  to.setTransform(1, 0, 0, 1, 0, 0);
  to.globalCompositeOperation = 'source-atop';
  const soot = to.createRadialGradient(w / 2, h * (0.5 - way * 0.4), 0, w / 2, h * (0.5 - way * 0.4), Math.hypot(w, h) * 0.86);
  for (const [at, black] of [[0, 0.92], [0.45, 0.78], [1, 0.34]] as const) soot.addColorStop(at, `rgb(22 13 16 / ${black * much})`);
  to.fillStyle = soot;
  to.fillRect(0, 0, w, h);
  to.lineCap = 'round';
  for (let i = 0; i < 9; i++) { // it glows on where it has cracked
    let x = any(0.1, 0.9) * w, y = any(0.1, 0.9) * h, a = any(0, Math.PI * 2);
    to.beginPath();
    to.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      a += any(-0.8, 0.8);
      to.lineTo(x += Math.cos(a) * w * any(0.05, 0.12), y += Math.sin(a) * w * any(0.05, 0.12));
    }
    for (const [colour, wide] of [[glow, 0.026], [heart, 0.009]] as const) {
      to.strokeStyle = colour;
      to.lineWidth = Math.max(1, w * wide);
      to.stroke();
    }
  }
  to.restore();
}

interface Piece {
  front: HTMLCanvasElement; back: HTMLCanvasElement; under: HTMLCanvasElement; edge: HTMLCanvasElement | null;
  /** Of its picture: how large, and its middle in it. */
  w: number; h: number; mx: number; my: number;
  /** How a step on the top of the stone lies on the page, there. */
  lies: DOMMatrix2DInit;
  of: number; size: number;
  /** Where it is over the floor, and how high. */
  x: number; y: number; z: number; vx: number; vy: number; vz: number; turn: number; spins: number; tilt: number; tilts: number; axis: number; down: boolean;
  /** When it begins to fall to dust, and the crumbs of it: which way, how far, how large. */
  lay: number;
  crumbs: (readonly [number, number, number])[];
}

/** How long the halves hang together, how long all of it is, and from when on it is dust. */
const PARTS = 0.2, LONG = 1.18;
/** How long a piece takes to fall to dust once it is down, in s: they hung there for half a second, over numbers and the hand (29 December 2026). */
const CRUMBLES = 0.26;
const STEP = 1 / 120, FLOOR_LIES = 0.72;

/** Breaks the top of a stone, `whole`, that lies on the page as `lay` (from the corner of its box, which is at `left`, `top` of the court) and stands
 *  `high` px over the floor. `stone`: what it is made of, under the picture. */
export function pieces(whole: HTMLCanvasElement, how: How, { w, h, lay, left, top, high, stone, s, few }: { w: number; h: number; lay: string; left: number; top: number; high: number; stone: readonly string[]; s: number; few: boolean }): void {
  const plan = pattern(how), flight = FLIGHTS[how.kind ?? 'plain'], own = new DOMMatrix(lay), dense = whole.width / Math.max(1, w), heat = flight.heat && ([how.kind === 'breath' && how.light ? how.light : flight.heat[0], flight.heat[1]] as const);
  const on = (x: number, y: number): P => { const p = own.transformPoint({ x, y }); return [p.x / p.w, p.y / p.w]; };
  if (heat) charred(whole, how.way, heat, how.kind === 'star' ? 0.3 : 1);
  const g = 11.5 * w * flight.weight, hard = 0.72 + how.hard * 0.5, thick = Math.max(3, 9 * s), [cx, cy] = on(w / 2, h / 2);
  const shaped = (points: readonly P[]) => {
    const px = points.map(([a, b]): P => [(a / 100) * w, (b / 100) * h]), x0 = Math.min(...px.map((p) => p[0])) - 2, y0 = Math.min(...px.map((p) => p[1])) - 2, pw = Math.max(...px.map((p) => p[0])) + 2 - x0, ph = Math.max(...px.map((p) => p[1])) + 2 - y0;
    const drawn = (paint: (to: CanvasRenderingContext2D) => void): HTMLCanvasElement | null => {
      const bit = document.createElement('canvas'), to = (Object.assign(bit, { width: Math.ceil(pw * dense), height: Math.ceil(ph * dense) }), bit.getContext('2d'));
      if (!to) return null;
      to.scale(dense, dense);
      to.translate(-x0, -y0);
      to.beginPath();
      px.forEach(([a, b]) => to.lineTo(a, b));
      to.closePath();
      paint(to);
      return bit;
    };
    const front = () => drawn((to) => {
      to.save();
      to.clip();
      to.drawImage(whole, 0, 0, w, h);
      to.restore();
      to.strokeStyle = stone[0]; // where it broke one sees the stone
      to.lineWidth = 2.2 * s;
      to.globalCompositeOperation = 'source-atop';
      to.stroke();
    }), under = () => drawn((to) => {
      to.fillStyle = heat ? '#2a2024' : stone[2] ?? stone[0];
      to.fill();
    });
    return { px, x0, y0, pw, ph, drawn, front, under };
  };
  const halves = plan.halves.map((points) => { const { x0, y0, pw, ph, front, under } = shaped(points); return { x0, y0, pw, ph, front: front(), under: under() }; }), [ox, oy] = on(w / 2, h / 2), [ex, ey] = on(w / 2 + 1, h / 2), [fx, fy] = on(w / 2, h / 2 + 1);
  const all = plan.parts.flatMap(({ points, of }): Piece[] => {
    const { px, x0, y0, pw, ph, drawn, ...face } = shaped(points);
    if (pw < 7 || ph < 7) return [];
    const front = face.front(), under = face.under(), edge = heat ? drawn((to) => {
      for (const [colour, wide] of [[heat[0], 9], [heat[1], 3]] as const) {
        to.strokeStyle = colour;
        to.lineWidth = wide * s;
        to.stroke();
      }
    }) : null, back = drawn((to) => { // rough stone, lit along its edge
      to.fillStyle = heat ? '#3a2e31' : stone[1];
      to.fill();
      to.strokeStyle = heat ? '#1d1518' : stone[0];
      to.lineWidth = 3 * s;
      to.globalCompositeOperation = 'source-atop';
      to.stroke();
      to.fillStyle = 'rgb(20 16 40 / .16)';
      for (let i = 0; i < 14; i++) to.fillRect(x0 + Math.random() * pw, y0 + Math.random() * ph, any(2, 7) * s, any(1, 4) * s);
    });
    if (!front || !under || !back) return [];
    const [mx, my] = middle(px), at = on(mx, my), e = on(mx + 1, my), f = on(mx, my + 1), far = Math.hypot(mx - w / 2, my - h / 2) / (w / 2), a = Math.atan2(my - h / 2, mx - w / 2), wide = pw * ph / (w * h);
    const out = flight.out * w * (0.35 + 0.65 * far) * any(0.7, 1.25) * hard, small = 1.25 - Math.min(0.5, wide * 1.6), vz = flight.lift * w * any(0.65, 1.2) * small * hard;
    // It turns over as often as it can until it is down, and most of them come to lie with the picture up: one sees who it was.
    const air = (vz + Math.sqrt(vz * vz + 2 * g * high)) / g, over = Math.random() < Math.min(0.92, (flight.spin / 8) * small) ? (Math.random() < 0.8 ? 2 : 1) : 0;
    return [{
      front, back, under, edge, w: pw, h: ph, mx: mx - x0, my: my - y0, lies: { a: e[0] - at[0], b: e[1] - at[1], c: f[0] - at[0], d: f[1] - at[1] }, of, size: wide,
      x: at[0], y: at[1] + high, z: high, vx: Math.cos(a) * out, vy: (Math.sin(a) * out + how.way * flight.push * w * any(0.75, 1.2) * hard) * FLOOR_LIES, vz,
      turn: 0, spins: any(-1, 1) * flight.spin, tilt: 0, tilts: ((over * Math.PI) / air) * (Math.random() < 0.5 ? -1 : 1), axis: any(0, Math.PI), down: false, lay: Infinity, crumbs: Array.from({ length: 4 }, () => [any(0, Math.PI * 2), any(0.5, 1.2), any(2, 5) * s] as const),
    }];
  });
  const room = { x: w * 1.7, up: Math.min(h * 1.9 + high, top + cy + 40), down: h * 1.9 + high }, wide = room.x * 2, tall = room.up + room.down;
  let told = 0;
  const fly = (p: Piece) => {
    p.x += p.vx * STEP;
    p.y += p.vy * STEP;
    if (p.down) {
      p.vx *= 0.9;
      p.vy *= 0.9;
      p.spins *= 0.88;
      p.tilt += (Math.round(p.tilt / Math.PI) * Math.PI - p.tilt) * 0.16;
    }
    p.turn += p.spins * STEP;
    if (!p.down || p.z > 0) {
      p.vz -= g * STEP;
      p.z += p.vz * STEP;
      p.tilt += p.tilts * STEP;
    }
    if (p.z > 0 || p.vz > 0) return;
    p.z = 0;
    const springs = !p.down && -p.vz > w * 1.5;
    p.vz = springs ? -p.vz * 0.27 : 0;
    p.vx *= 0.55;
    p.vy *= 0.55;
    p.spins *= 0.5;
    p.tilts *= 0.4;
    if (!p.down) p.lay = told + any(0, CRUMBLES * 0.6);
    p.down = true;
  };
  /** How much of it is left, 1 to 0. */
  const remains = (p: Piece) => (told < p.lay ? 1 : Math.max(0, 1 - ((told - p.lay) / CRUMBLES) ** 1.6));
  paints('dust', left + cx, top + cy + room.down, wide, tall, LONG * 1000, (to, ms) => {
    const t = ms / 1000, holds = plan.slides.length ? PARTS : 0;
    for (; told + STEP <= t - holds; told += STEP) all.forEach(fly);
    to.translate(-cx, -(cy + room.down)); // from the corner of its box
    const base = to.getTransform(), parts = holds ? Math.min(1, t / holds) : 1, slid = holds ? 1 - (1 - parts) ** 2 : 0, cools = heat ? Math.max(0, 1 - t / 0.7) : 0;
    all.sort((a, b) => a.y - b.y);
    if (t >= holds) {
      to.fillStyle = 'rgb(30 34 78 / .3)';
      to.beginPath();
      for (const p of all) if (p.z < high * 3 && remains(p) > 0) {
        const r = Math.sqrt(p.size) * w * 0.42 * remains(p) * (1 - Math.min(0.5, p.z / (high * 6)));
        to.moveTo(p.x + r + 3 * s, p.y);
        to.ellipse(p.x + 3 * s, p.y + 3 * s, r, r * 0.6, 0, 0, Math.PI * 2);
      }
      to.fill();
    }
    if (t < holds) halves.forEach((half, i) => { // still whole, each half slides along the cut
      const [dx, dy] = plan.slides[i];
      for (const [drawn, down] of [[half.under, thick * 1.6], [half.under, thick * 0.8], [half.front, 0]] as const) {
        if (!drawn) continue;
        to.setTransform(base);
        to.translate(ox, oy + down);
        to.transform(ex - ox, ey - oy, fx - ox, fy - oy, 0, 0);
        to.drawImage(drawn, half.x0 - w / 2 + (dx / 100) * w * slid, half.y0 - h / 2 + (dy / 100) * h * slid, half.pw, half.ph);
      }
    });
    else for (const p of all) {
      const is = remains(p);
      if (is < 1) { // it does not lie about: it falls to dust where it came down, and runs on a little
        to.setTransform(base);
        to.fillStyle = stone[1];
        to.globalAlpha = Math.min(1, is * 3);
        for (const [a, far, big] of p.crumbs) to.fillRect(p.x + Math.cos(a) * far * w * 0.12 * (1 - is), p.y + Math.sin(a) * far * w * 0.08 * (1 - is), big * (0.4 + is), big * (0.4 + is));
      }
      if (is <= 0) continue;
      const [dx, dy] = p.of >= 0 && holds ? plan.slides[p.of] : [0, 0], { a = 1, b = 0, c = 0, d = 1 } = p.lies, sx = (dx / 100) * w * slid, sy = (dy / 100) * h * slid, flat = Math.cos(p.tilt), face = flat >= 0 ? p.front : p.back;
      const x = p.x + a * sx + c * sy, y = p.y - p.z + b * sx + d * sy, squeeze = Math.sign(flat || 1) * Math.max(0.06, Math.abs(flat));
      const lay = (drawn: HTMLCanvasElement, down: number) => {
        to.setTransform(base);
        to.translate(x, y + down);
        to.transform(a, b, c, d, 0, 0);
        to.rotate(p.axis);
        to.scale(is, squeeze * is);
        to.rotate(-p.axis + p.turn);
        to.drawImage(drawn, -p.mx, -p.my, p.w, p.h);
      };
      to.globalAlpha = 1;
      if (!few) lay(p.under, thick * 0.5);
      lay(p.under, thick);
      lay(face, 0);
      if (p.edge && cools) {
        to.globalAlpha = cools;
        lay(p.edge, 0);
      }
    }
    to.setTransform(base);
    to.globalAlpha = 1;
    if (holds && t < holds + 0.06) for (const [p, q] of plan.cuts) { // the edge of the cut still glows
      const [x0, y0] = on((p[0] / 100) * w, (p[1] / 100) * h), [x1, y1] = on((q[0] / 100) * w, (q[1] / 100) * h), k = 1 - t / (holds + 0.06);
      for (const [colour, thickness] of [[how.light ?? '#ffd27a', 9], ['#fffdf2', 4]] as const) {
        to.globalAlpha = Math.min(1, k * 1.6);
        to.strokeStyle = colour;
        to.lineWidth = thickness * s * k;
        to.beginPath();
        to.moveTo(x0, y0);
        to.lineTo(x1, y1);
        to.stroke();
      }
      to.globalAlpha = 1;
    }
  }, few ? 0.75 : Math.min(1.5, window.devicePixelRatio || 1));
}
