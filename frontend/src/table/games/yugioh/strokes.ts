/** What a blow looks like on its way, for those that are drawn by hand and not cut out of paper: the sweep of a blade, the marks of claws, a jet of fire. */
import { paints } from './element';

/** From its skin to its heart: how much of it, and in what colour. */
type Heat = readonly (readonly [part: number, colour: string])[];
const FIRES: Record<string, Heat> = {
  FIRE: [[1, '#a81504'], [0.84, '#ee4a08'], [0.63, '#ff921c'], [0.4, '#ffdc6a'], [0.2, '#fffbe2']],
  LIGHT: [[1, '#1d5fc4'], [0.84, '#3f9cf0'], [0.63, '#8fd6ff'], [0.42, '#dcf6ff'], [0.24, '#ffffff']],
  DARK: [[1, '#2b0d52'], [0.84, '#6a27b8'], [0.63, '#a566f2'], [0.4, '#dcb8ff'], [0.2, '#fdf7ff']],
  WATER: [[1, '#0d4a86'], [0.84, '#2584c8'], [0.63, '#6cc6ee'], [0.4, '#cdf0fb'], [0.2, '#fafeff']],
};
/** Fire is fire, but for those of light, of darkness and of water. */
export const fireOf = (attribute: string | undefined): Heat => FIRES[attribute ?? ''] ?? FIRES.FIRE;

interface Point { x: number; y: number }
export interface Stroke {
  /** The mouth it comes from and the middle of what it strikes, from the corner of the court; `w`, `h`: how large that is. */
  from: Point; at: Point; w: number; h: number;
  /** Up the page is -1. */
  way: -1 | 1;
  /** In how many ms the two meet. */
  meets: number;
  hard: number;
  light: string;
}

const between = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** One sweep along a bow from `a` to `b`: thin at both ends, and what it has passed goes out behind it. `u`: how far its point is, 0 to 1 and then on. */
function sweep(to: CanvasRenderingContext2D, a: Point, b: Point, bow: number, thick: number, u: number, light: string): void {
  const long = 0.62, head = Math.min(1, u), tail = clamp(u - long), [dx, dy] = [b.x - a.x, b.y - a.y], far = Math.hypot(dx, dy) || 1;
  if (head <= tail) return;
  const on = (t: number, off: number): Point => { const k = 4 * t * (1 - t) * bow + off; return { x: a.x + dx * t - (dy / far) * k, y: a.y + dy * t + (dx / far) * k }; };
  for (const [part, colour, alpha] of [[2.3, light, 0.32], [1.35, light, 0.85], [0.8, '#fffdf2', 1]] as const) {
    const one: Point[] = [], two: Point[] = [], steps = 18;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps, t = tail + (head - tail) * k, body = Math.sin(Math.PI * Math.min(1, k ** 1.6)) ** 0.8 * thick * part * (0.55 + 0.45 * Math.sin(Math.PI * t));
      one.push(on(t, body * 0.24));
      two.push(on(t, -body * 0.76)); // the edge of it is sharp, its back is soft
    }
    to.globalAlpha = alpha;
    to.fillStyle = colour;
    to.beginPath();
    [...one, ...two.reverse()].forEach((p) => to.lineTo(p.x, p.y));
    to.fill();
  }
  to.globalAlpha = 1;
}

const room = ({ at, from, w, h }: Stroke, more: number) => {
  const left = Math.min(at.x, from.x) - w * more, right = Math.max(at.x, from.x) + w * more, top = Math.min(at.y, from.y) - h * more, foot = Math.max(at.y, from.y) + h * more;
  return { x: (left + right) / 2, foot, wide: right - left, high: foot - top };
};

/** A blade: one great cut from corner to corner, as steep as the stone comes apart (pieces.ts). */
export function slashes(s: Stroke): () => void {
  const { at, w, h, way, meets, hard, light } = s, r = room(s, 1.3), slope = way > 0 ? 1 : -1, reach = 0.86 + hard * 0.24, begins = Math.max(0, meets - 105), lasts = 250;
  const a = { x: at.x - w * reach, y: at.y - slope * h * reach * 0.92 }, b = { x: at.x + w * reach, y: at.y + slope * h * reach * 0.92 };
  return paints('chips', r.x, r.foot, r.wide, r.high, begins + lasts, (to, now) => {
    if (now < begins) return;
    to.translate(-r.x, -r.foot);
    const t = (now - begins) / lasts;
    sweep(to, a, b, w * 0.16 * slope, w * (0.13 + hard * 0.07), t < 0.42 ? (t / 0.42) ** 0.85 : 1 + ((t - 0.42) / 0.58) * 0.62, light);
  }, Math.min(1.5, window.devicePixelRatio || 1));
}

/** A typhoon: a funnel of wind and water that stands with its foot on `at`, leans this way and that, and is gone upwards. */
export function twister(at: Point, wide: number, high: number, ms: number): () => void {
  const strands = Array.from({ length: 96 }, () => ({ up: Math.random() ** 0.75, a: between(0, Math.PI * 2), long: between(0.5, 1.6), thick: between(0.5, 1.7), fast: between(0.8, 1.25), colour: ['#f7ecd0', '#d8c39a', '#c5ecfb', '#5cb4e4', '#ffffff'][Math.floor(Math.random() * 5)] }));
  return paints('chips', at.x, at.y + high * 0.08, wide * 1.5, high * 1.2, ms, (to, now) => {
    const t = now / ms, grows = 1 - (1 - clamp(t / 0.24)) ** 2, goes = clamp((t - 0.68) / 0.32), tall = high * grows, seen = clamp(t / 0.1) * (1 - goes);
    const leans = (u: number) => Math.sin(now * 0.007 + u * 2.6) * wide * 0.1 * u, reaches = (u: number) => wide * (0.06 + 0.42 * u ** 1.4) * (0.6 + 0.4 * grows) * (1 + goes * 0.35), foot = (u: number) => -high * 0.08 - u * tall - goes * high * 0.12;
    to.beginPath(); // the body of it, seen through
    for (let i = 0; i <= 12; i++) to.lineTo(leans(i / 12) - reaches(i / 12), foot(i / 12));
    for (let i = 12; i >= 0; i--) to.lineTo(leans(i / 12) + reaches(i / 12), foot(i / 12));
    const body = to.createLinearGradient(-wide * 0.4, 0, wide * 0.4, 0);
    for (const [k, colour] of [[0, 'rgb(236 222 190 / 0)'], [0.25, 'rgb(236 222 190 / .55)'], [0.55, 'rgb(150 200 226 / .5)'], [1, 'rgb(90 120 150 / 0)']] as const) body.addColorStop(k, colour);
    to.globalAlpha = seen;
    to.fillStyle = body;
    to.fill();
    to.lineCap = 'round';
    for (const front of [false, true]) for (const s of strands) {
      const a = s.a + now * 0.011 * s.fast * (1.5 - s.up * 0.8);
      if (Math.sin(a + s.long / 2) > 0 !== front) continue;
      const wideThere = reaches(s.up);
      to.globalAlpha = seen * (front ? 0.95 : 0.3);
      to.strokeStyle = s.colour;
      to.lineWidth = Math.max(1, s.thick * wide * 0.012 * (0.5 + s.up));
      to.beginPath();
      to.ellipse(leans(s.up), foot(s.up), wideThere, wideThere * 0.3, 0, a, a + s.long);
      to.stroke();
    }
  });
}

/** Claws: four at once, the outer ones a moment later. */
export function rakes(s: Stroke): () => void {
  const { at, w, h, way, meets, hard, light } = s, r = room(s, 1.3), begins = Math.max(0, meets - 95), lasts = 260;
  return paints('chips', r.x, r.foot, r.wide, r.high, begins + lasts, (to, now) => {
    if (now < begins) return;
    to.translate(-r.x, -r.foot);
    for (let i = 0; i < 4; i++) {
      const x = at.x + (i - 1.5) * w * 0.27, late = Math.abs(i - 1.2) * 0.06, t = (now - begins) / lasts - late, lean = w * 0.17 * way;
      if (t > 0) sweep(to, { x: x - lean, y: at.y - way * h * 0.78 }, { x: x + lean, y: at.y + way * h * 0.78 }, w * 0.07, w * (0.075 + hard * 0.03), t < 0.4 ? t / 0.4 : 1 + ((t - 0.4) / 0.5) * 0.62, light);
    }
  }, Math.min(1.5, window.devicePixelRatio || 1));
}

/** One tongue of fire about (x, y), blown the way (ux, uy): round where it comes from, and its tip whips. */
function tongue(to: CanvasRenderingContext2D, x: number, y: number, ux: number, uy: number, wide: number, long: number, whips: number): void {
  const at = (along: number, off: number): [number, number] => [x + ux * along - uy * off, y + uy * along + ux * off];
  to.moveTo(...at(-long * 0.3, -wide * 0.42));
  to.bezierCurveTo(...at(long * 0.02, -wide * 0.72), ...at(long * 0.26, -wide * 0.18 + whips * 0.3), ...at(long * 0.7, whips));
  to.bezierCurveTo(...at(long * 0.3, wide * 0.3 + whips * 0.4), ...at(long * 0.04, wide * 0.72), ...at(-long * 0.3, wide * 0.42));
  to.quadraticCurveTo(...at(-long * 0.52, 0), ...at(-long * 0.3, -wide * 0.42));
  to.closePath();
}

/** Fire out of a mouth: it swells on its way, strikes, and rolls off to both sides. */
export function spits(s: Stroke, hot: Heat): () => void {
  const { from, at, w, h, way, meets, hard } = s, r = room(s, 1.5), begins = Math.max(0, meets - 185), pours = 170 + hard * 60, lasts = pours + 330, far = Math.hypot(at.x - from.x, at.y - from.y) || 1, ux = (at.x - from.x) / far, uy = (at.y - from.y) / far;
  const large = w * (0.3 + hard * 0.13), flames = Array.from({ length: 40 }, (_, i) => ({ born: (i / 40) * pours + between(-6, 6), side: between(-1, 1), over: between(0.86, 1.15), size: between(0.62, 1.15), beat: between(0, 6), rolls: between(0.5, 1.3), long: between(1.5, 2.5) }));
  const sparks = Array.from({ length: 26 }, () => ({ born: between(110, pours + 90), a: between(-1.3, 1.3), goes: between(0.6, 1.8) * w, size: between(0.012, 0.035) * w }));
  const lives = 330, place = (p: (typeof flames)[number], age: number) => {
    const there = 150 * p.over, k = Math.min(1, age / there), past = Math.max(0, (age - there) / (lives - there)), spread = p.side * w * (0.03 + 0.17 * k + p.rolls * 0.75 * past ** 0.75);
    return { x: from.x + ux * far * k - uy * spread, y: from.y + uy * far * k + ux * spread + way * h * 0.42 * past * (1 - Math.abs(p.side) * 0.5) - h * 0.16 * past * past, k, past };
  };
  return paints('chips', r.x, r.foot, r.wide, r.high, begins + lasts, (to, now) => {
    const t = now - begins;
    if (t < 0) return;
    to.translate(-r.x, -r.foot);
    const seen = flames.flatMap((p) => {
      const age = t - p.born;
      if (age <= 0 || age >= lives) return [];
      const here = place(p, age), next = place(p, age + 12), long = Math.hypot(next.x - here.x, next.y - here.y) || 1;
      return [{ ...here, ux: (next.x - here.x) / long, uy: (next.y - here.y) / long, size: large * p.size * (0.22 + 0.78 * here.k ** 0.8) * (1 - here.past ** 1.9), long: p.long * (1 - here.past * 0.3), whips: Math.sin(t * 0.04 + p.beat) }];
    });
    for (const [part, colour] of hot) { // the hotter, the nearer to where it comes from
      to.fillStyle = colour;
      to.beginPath();
      for (const p of seen) {
        const wide = p.size * (part - p.past * (1 - part) * 1.1), back = p.size * (1 - part) * 0.5;
        if (wide > 1) tongue(to, p.x - p.ux * back, p.y - p.uy * back, p.ux, p.uy, wide, wide * p.long, p.whips * wide * 0.5);
      }
      to.fill();
    }
    for (const p of sparks) {
      const age = (t - p.born) / 300;
      if (age <= 0 || age >= 1) continue;
      const a = Math.atan2(uy, ux) + p.a, out = p.goes * (1 - (1 - age) ** 2), size = p.size * (1 - age);
      to.fillStyle = hot[age < 0.5 ? 3 : 2][1];
      to.fillRect(at.x + Math.cos(a) * out, at.y + Math.sin(a) * out * 0.8 - age * h * 0.12, size * 2, size * 2);
    }
  }, 0.85);
}

/** Jaws: two rows of fangs shut on it, and let go. */
export function snaps(s: Stroke): () => void {
  const { at, w, h, way, meets, hard, light } = s, r = room(s, 1.2), begins = Math.max(0, meets - 170), shuts = meets - begins, stays = 90, opens = 170, wide = w * (0.62 + hard * 0.16);
  const fangs = Array.from({ length: 6 }, (_, i) => { const k = (i - 2.5) / 2.5; return { x: k * wide, long: h * (0.46 - Math.abs(k) * 0.1) * between(0.88, 1.1), half: wide * 0.19, leans: k * wide * 0.1, up: h * 0.13 * (1 - k * k) }; });
  return paints('chips', r.x, r.foot, r.wide, r.high, begins + shuts + stays + opens, (to, now) => {
    const t = now - begins;
    if (t < 0) return;
    const gap = t < shuts ? (1 - (t / shuts) ** 2.4) * h * 0.95 : t < shuts + stays ? 0 : ((t - shuts - stays) / opens) ** 0.7 * h * 0.3;
    to.translate(at.x - r.x, at.y - r.foot);
    to.globalAlpha = Math.min(1, t / 60) * (t < shuts + stays ? 1 : 1 - (t - shuts - stays) / opens);
    for (const row of [1, -1]) {
      to.save();
      to.scale(1, row * way);
      to.translate(row * wide * 0.1, -h * 0.3 - gap);
      to.beginPath(); // the gum they stand in
      to.moveTo(-wide * 1.24, h * 0.06);
      to.quadraticCurveTo(0, -h * 0.36, wide * 1.24, h * 0.06);
      to.quadraticCurveTo(0, -h * 0.06, -wide * 1.24, h * 0.06);
      to.fillStyle = '#5a0f22';
      to.fill();
      to.lineWidth = Math.max(1, w * 0.02);
      to.strokeStyle = light;
      to.stroke();
      for (const f of fangs) for (const [part, colour] of [[1, '#c9a878'], [0.72, '#fff4d8']] as const) {
        const half = f.half * part, x = f.x - (1 - part) * f.half * 0.3;
        to.beginPath();
        to.moveTo(x - half, -f.up);
        to.quadraticCurveTo(x - half * 0.5, f.long * 0.55 - f.up, x + f.leans, f.long * part - f.up);
        to.quadraticCurveTo(x + half * 0.9, f.long * 0.5 - f.up, x + half, -f.up);
        to.closePath();
        to.fillStyle = colour;
        to.fill();
      }
      to.restore();
    }
    to.globalAlpha = 1;
  }, Math.min(1.5, window.devicePixelRatio || 1));
}

/** A wave: a sheet of water with a torn front runs over the floor, breaks on what it meets, and goes on past it. */
export function rolls(s: Stroke): () => void {
  const { from, at, w, h, way, meets, hard } = s, r = room(s, 1.4), begins = Math.max(0, meets - 230), runs = meets - begins, breaks = 340, wide = w * (0.72 + hard * 0.3), seed = between(0, 9);
  const drops = Array.from({ length: 44 }, () => ({ x: between(-1, 1), up: between(0.4, 1.5), out: between(0.2, 1.2), size: between(0.014, 0.045) * w, late: between(0, 80) }));
  /** How far its front is torn there: tongues of three sizes. */
  const torn = (u: number, now: number) => 0.13 * Math.sin(u * 7 + seed + now * 0.012) + 0.08 * Math.sin(u * 15 + seed * 2 - now * 0.02) + 0.045 * Math.sin(u * 33 + now * 0.035);
  return paints('chips', r.x, r.foot, r.wide, r.high, begins + runs + breaks, (to, now) => {
    const t = now - begins;
    if (t < 0) return;
    to.translate(-r.x, -r.foot);
    const k = Math.min(1, t / runs), past = Math.max(0, (t - runs) / breaks), y = from.y + (at.y + way * h * 0.46 - from.y) * k ** 1.4 + way * h * 0.42 * (1 - (1 - past) ** 2), deep = h * (0.35 + 0.85 * k) * (1 - past * 0.25), span = wide * (0.62 + 0.38 * k + past * 0.35), seen = Math.min(1, t / 60) * (1 - past ** 1.8);
    const edge = (u: number, back: number): Point => ({ x: at.x + u * span, y: y + way * (torn(u, now + back * 90) * h * (1 - back * 0.4) - (Math.abs(u) ** 4) * h * 0.34 - back * deep) });
    const water = to.createLinearGradient(0, y + way * h * 0.12, 0, y - way * deep);
    for (const [stop, colour] of [[0, 'rgb(206 243 252 / .96)'], [0.16, 'rgb(104 200 236 / .94)'], [0.45, 'rgb(32 124 192 / .86)'], [0.78, 'rgb(16 84 148 / .5)'], [1, 'rgb(16 84 148 / 0)']] as const) water.addColorStop(stop, colour);
    to.globalAlpha = seen;
    to.fillStyle = water;
    to.beginPath();
    for (let i = 0; i <= 40; i++) { const p = edge((i / 40) * 2 - 1, 0); to.lineTo(p.x, p.y); }
    to.lineTo(at.x + span * 0.86, y - way * deep);
    to.lineTo(at.x - span * 0.86, y - way * deep);
    to.fill();
    to.lineCap = to.lineJoin = 'round';
    for (const [back, thick, alpha] of [[0, 0.055, 1], [0.24, 0.026, 0.75], [0.5, 0.018, 0.45]] as const) { // foam: whole at the front, in shreds behind
      to.strokeStyle = '#ffffff';
      to.lineWidth = Math.max(1.5, w * thick);
      to.globalAlpha = seen * alpha;
      to.setLineDash(back ? [w * 0.16, w * 0.07, w * 0.05, w * 0.09] : []);
      to.beginPath();
      for (let i = 0; i <= 40; i++) { const u = ((i / 40) * 2 - 1) * (1 - back * 0.2), p = edge(u, back); to.lineTo(p.x, p.y); }
      to.stroke();
    }
    to.setLineDash([]);
    to.globalAlpha = 1;
    for (const d of drops) {
      const age = (t - runs + 30 - d.late) / 320;
      if (age <= 0 || age >= 1) continue;
      to.fillStyle = d.up > 0.9 ? '#ffffff' : '#7accf0';
      to.beginPath();
      to.arc(at.x + d.x * wide * (0.5 + age * d.out), at.y + way * h * 0.3 * age - Math.sin(age * Math.PI * 0.8) * h * 0.8 * d.up + age * age * h * 0.35, d.size * (1 - age * 0.6), 0, Math.PI * 2);
      to.fill();
    }
  }, 0.9);
}

/** Wind: blades of air that come round it from both sides, faster and closer, and tear at it. */
export function blows(s: Stroke, light: string): () => void {
  const { from, at, w, meets, hard } = s, r = room(s, 1.4), begins = Math.max(0, meets - 240), lasts = meets - begins + 300;
  const gusts = Array.from({ length: 15 }, (_, i) => ({ begins: between(0, 110) + i * 6, a: between(0, Math.PI * 2), wide: between(0.55, 1.25), thick: between(0.09, 0.2) * w * (0.8 + hard * 0.5), turns: between(1.1, 1.7) * (i % 5 ? 1 : -1), pale: i % 3 === 0 }));
  return paints('chips', r.x, r.foot, r.wide, r.high, begins + lasts, (to, now) => {
    const t = now - begins;
    if (t < 0) return;
    to.translate(-r.x, -r.foot);
    for (const g of gusts) {
      const age = (t - g.begins) / (lasts - 170);
      if (age <= 0 || age >= 1) continue;
      const near = Math.min(1, age * 2.1), x0 = from.x + (at.x - from.x) * near, y0 = from.y + (at.y - from.y) * near, head = g.a + g.turns * Math.PI * 2 * age ** 0.85, long = 1.5 * Math.sin(Math.PI * Math.min(1, age * 1.1));
      for (const [part, colour, alpha] of [[2.1, light, 0.3], [1, g.pale ? '#ffffff' : light, 0.95], [0.45, '#ffffff', 1]] as const) {
        to.globalAlpha = alpha * Math.min(1, (1 - age) * 3);
        to.fillStyle = colour;
        to.beginPath();
        const one: Point[] = [], two: Point[] = [];
        for (let i = 0; i <= 14; i++) {
          const k = i / 14, a = head - long * Math.sign(g.turns) * (1 - k), out = w * 0.6 * g.wide * (0.75 + 0.35 * age), body = Math.sin(Math.PI * k ** 1.5) * g.thick * part * 0.5, c = Math.cos(a), n = Math.sin(a);
          one.push({ x: x0 + c * (out + body), y: y0 + n * (out + body) * 0.62 });
          two.push({ x: x0 + c * (out - body), y: y0 + n * (out - body) * 0.62 });
        }
        [...one, ...two.reverse()].forEach((p) => to.lineTo(p.x, p.y));
        to.fill();
      }
    }
    to.globalAlpha = 1;
  }, Math.min(1.5, window.devicePixelRatio || 1));
}

/** Magic: a star that gathers its light, flies, and opens where it strikes into the circle it was drawn in. */
export function casts(s: Stroke): () => void {
  const { from, at, w, h, meets, hard, light } = s, r = room(s, 1.35), begins = Math.max(0, meets - 250), flies = meets - begins, opens = 340, size = w * (0.16 + hard * 0.08);
  const dust = Array.from({ length: 20 }, () => ({ born: between(0, 0.95), off: between(-1, 1), size: between(0.02, 0.05) * w }));
  const star = (to: CanvasRenderingContext2D, x: number, y: number, much: number, turn: number, points: number, thin: number) => {
    to.beginPath();
    for (let i = 0; i < points * 2; i++) { const a = turn + (i / (points * 2)) * Math.PI * 2, far = i % 2 ? much * thin : much; to.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far); }
    to.closePath();
  };
  return paints('chips', r.x, r.foot, r.wide, r.high, begins + flies + opens, (to, now) => {
    const t = now - begins;
    if (t < 0) return;
    to.translate(-r.x, -r.foot);
    const k = Math.min(1, t / flies), go = Math.max(0, (k - 0.35) / 0.65) ** 1.8, x = from.x + (at.x - from.x) * go, y = from.y + (at.y - from.y) * go;
    for (const d of dust) { // what falls out of it behind
      const age = (go - d.born) / 0.5;
      if (go <= d.born || age >= 1) continue;
      to.globalAlpha = 1 - age;
      to.fillStyle = d.off > 0 ? '#fffdf2' : light;
      star(to, from.x + (at.x - from.x) * d.born + d.off * w * 0.16 * (1 + age), from.y + (at.y - from.y) * d.born + d.off * h * 0.05, d.size * 1.6 * (1 - age), age * 3, 4, 0.3);
      to.fill();
    }
    if (k < 1) {
      const grown = size * (0.4 + 0.6 * Math.min(1, k / 0.35)) * (1 + 0.08 * Math.sin(now * 0.06));
      for (const [part, colour, alpha, points] of [[1.9, light, 0.28, 8], [1.35, light, 0.9, 8], [0.95, '#fffdf2', 1, 4]] as const) {
        to.globalAlpha = alpha;
        to.fillStyle = colour;
        star(to, x, y, grown * part, now * 0.012, points, 0.42);
        to.fill();
      }
      to.globalAlpha = 1;
      return;
    }
    const past = (t - flies) / opens, out = 1 - (1 - past) ** 3, far = w * (0.34 + 0.46 * out);
    to.translate(at.x, at.y);
    to.scale(1, 0.82);
    to.rotate(past * 0.9);
    to.globalAlpha = 1 - past ** 1.6;
    to.lineJoin = 'miter';
    for (const [thick, colour] of [[0.06, light], [0.022, '#fffdf2']] as const) {
      to.strokeStyle = colour;
      to.lineWidth = w * thick * (1.2 - past * 0.7);
      to.beginPath();
      to.arc(0, 0, far, 0, Math.PI * 2);
      to.moveTo(far * 0.76, 0);
      to.arc(0, 0, far * 0.76, 0, Math.PI * 2);
      for (const turn of [0, Math.PI]) for (let i = 0; i <= 3; i++) { const a = turn + (i / 3) * Math.PI * 2 - Math.PI / 2; to[i ? 'lineTo' : 'moveTo'](Math.cos(a) * far * 0.98, Math.sin(a) * far * 0.98); }
      to.stroke();
    }
    to.globalAlpha = 1;
  }, Math.min(1.5, window.devicePixelRatio || 1));
}

/** A cannon: fire at its mouth, and an iron ball with its smoke behind it. */
export function shoots(s: Stroke): () => void {
  const { from, at, w, h, way, meets, hard } = s, r = room(s, 1.3), begins = Math.max(0, meets - 170), flies = meets - begins, size = w * (0.1 + hard * 0.05);
  const smoke = Array.from({ length: 22 }, (_, i) => ({ k: i / 22, off: between(-1, 1), size: between(0.7, 1.4), up: between(0.1, 0.5) }));
  return paints('chips', r.x, r.foot, r.wide, r.high, begins + flies + 330, (to, now) => {
    const t = now - begins;
    if (t < 0) return;
    to.translate(-r.x, -r.foot);
    const k = Math.min(1, t / flies), x = from.x + (at.x - from.x) * k, y = from.y + (at.y - from.y) * k;
    for (const p of smoke) {
      const age = (t - p.k * flies) / 380;
      if (age <= 0 || age >= 1) continue;
      to.globalAlpha = 0.62 * (1 - age);
      to.fillStyle = age < 0.2 ? '#ffd27a' : age < 0.45 ? '#b8aea6' : '#8d8580';
      to.beginPath();
      to.arc(from.x + (at.x - from.x) * p.k + p.off * size * (0.5 + age), from.y + (at.y - from.y) * p.k - age * h * p.up * 0.4, size * p.size * (0.45 + age * 0.9), 0, Math.PI * 2);
      to.fill();
    }
    const flash = t / 110;
    if (flash < 1) for (const [part, colour] of [[1, '#ff7a1f'], [0.68, '#ffd257'], [0.36, '#fffbe2']] as const) { // out of the mouth, wide and short
      to.globalAlpha = 1 - flash ** 2;
      to.fillStyle = colour;
      to.beginPath();
      for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, far = size * part * (i % 2 ? 1.1 : 2.7) * (0.7 + flash * 0.5), ahead = Math.sin(a) * way > 0 ? 1.7 : 0.7; to.lineTo(from.x + Math.cos(a) * far, from.y + Math.sin(a) * far * ahead); }
      to.fill();
    }
    to.globalAlpha = 1;
    if (k >= 1) return;
    const iron = to.createRadialGradient(x - size * 0.35, y - size * 0.4, size * 0.1, x, y, size);
    for (const [stop, colour] of [[0, '#c9cede'], [0.35, '#666c80'], [1, '#1b1d28']] as const) iron.addColorStop(stop, colour);
    to.fillStyle = iron;
    to.beginPath();
    to.arc(x, y, size, 0, Math.PI * 2);
    to.fill();
  }, Math.min(1.5, window.devicePixelRatio || 1));
}
