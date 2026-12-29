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
