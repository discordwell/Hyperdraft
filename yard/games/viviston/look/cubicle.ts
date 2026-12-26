// What a cubicle is seen to be that is not simply hers: the frame of another make where a find has opened one, a cradle outside her, the tendons of a part that has grown in, and one that is lost (asked for so, 2026-12-23). Her own posts are painted with her. In dots of her picture.
import { hash } from './art.ts';
import type { Room } from './bays.ts';
import type { Hide } from './stow.ts';

/** How broad a post is: a thin one, and one of a find, which is heavier. */
const POST = 3.6, HEAVY = 6.5;
/** A bar of a frame: light on its upper left, dark on its lower right. */
type Metal = { readonly body: string; readonly lit: string; readonly dim: string };
const PLAIN: Metal = { body: '#c8a0b0', lit: '#f0d3dc', dim: '#6f4a5e' };
/** What a frame of another make is of: Melk steel in its paint, and Bitaxi ivory. */
const MADE: Readonly<Record<'melk' | 'bitaxi', Metal>> = { melk: { body: '#737d4c', lit: '#aab07c', dim: '#363c24' }, bitaxi: { body: '#e3d5bb', lit: '#fff6e2', dim: '#8d7a60' } };
export type Make = keyof typeof MADE;

function bar(g: CanvasRenderingContext2D, m: Metal, ax: number, ay: number, bx: number, by: number, wide: number): void {
  const long = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / long, ny = (bx - ax) / long, up = nx + ny < 0 ? 1 : -1;
  for (const [css, thick, off] of [['rgba(16,4,16,.75)', wide + 2, 0], [m.dim, wide, 0], [m.body, 0.72 * wide, 0.14 * wide * up], [m.lit, 0.26 * wide, 0.34 * wide * up]] as const) { g.strokeStyle = css; g.lineWidth = thick; g.lineCap = 'butt'; g.beginPath(); g.moveTo(ax + nx * off, ay + ny * off); g.lineTo(bx + nx * off, by + ny * off); g.stroke(); }
}

/** The frame that came with a find: two posts, the floor and the bar over it. */
export function frame(g: CanvasRenderingContext2D, { x, y, wide, high }: Room, make: Make): void {
  const m = MADE[make], p = HEAVY, l = x - wide / 2 + p / 2, r = x + wide / 2 - p / 2, t = y - high / 2 + p / 2, b = y + high / 2 - p / 2;
  bar(g, m, l, t, r, t, p); bar(g, m, l, b, r, b, 1.4 * p); bar(g, m, l, t - p / 2, l, b + p / 2, p); bar(g, m, r, t - p / 2, r, b + p / 2, p);
  if (make === 'melk') {
    // Corners of plate with their rivets, and slanting strokes of paint along its floor.
    g.save(); g.beginPath(); g.rect(l, b - 0.7 * p, r - l, 1.4 * p); g.clip(); g.strokeStyle = 'rgba(226,220,196,.8)'; g.lineWidth = 3.4; for (let q = l - 10; q < r + 10; q += 13) { g.beginPath(); g.moveTo(q, b + p); g.lineTo(q + 9, b - p); g.stroke(); } g.restore();
    for (const [cx, cy, sx, sy] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]] as const) { g.fillStyle = m.body; g.strokeStyle = m.dim; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - sx * p / 2, cy - sy * p / 2); g.lineTo(cx + sx * 13, cy - sy * p / 2); g.lineTo(cx - sx * p / 2, cy + sy * 13); g.closePath(); g.fill(); g.stroke(); g.fillStyle = m.lit; g.beginPath(); g.arc(cx + sx * 2.4, cy + sy * 2.4, 1.5, 0, 7); g.fill(); }
  } else {
    // Carved: a bead at each corner, and one in the middle of each post.
    for (const [cx, cy, s] of [[l, t, 4.6], [r, t, 4.6], [l, b, 4.6], [r, b, 4.6], [l, y, 3.8], [r, y, 3.8]] as const) { g.fillStyle = m.dim; g.beginPath(); g.arc(cx, cy, s + 1, 0, 7); g.fill(); const c = g.createRadialGradient(cx - 0.4 * s, cy - 0.4 * s, 0.3, cx, cy, s); c.addColorStop(0, m.lit); c.addColorStop(1, m.body); g.fillStyle = c; g.beginPath(); g.arc(cx, cy, s, 0, 7); g.fill(); }
  }
}

/** A strand of tendon from here to there, thicker where it is fast in the wall. */
function strand(g: CanvasRenderingContext2D, a: readonly [number, number], b: readonly [number, number], sag: number, wide: number, [lit, body, dim]: Hide): void {
  const N = 14, at = (i: number): readonly [number, number, number] => { const u = i / N, v = 1 - u; return [a[0] * v + b[0] * u, a[1] * v + b[1] * u + 4 * sag * u * v, wide * (0.5 + 1.5 * (Math.abs(u - 0.5) * 2) ** 3)]; };
  for (const [css, k, off] of [['rgba(20,5,18,.8)', 1.35, 0], [dim, 1.1, 0], [body, 0.8, -0.1], [lit, 0.26, -0.26]] as const) { g.fillStyle = css; g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y, w] = at(i); g.lineTo(x, y + (off - k / 2) * w); } for (let i = N; i >= 0; i--) { const [x, y, w] = at(i); g.lineTo(x, y + (off + k / 2) * w); } g.closePath(); g.fill(); }
}
/** A part has grown in: strands of tendon from wall to wall over the whole of it, always the same in the same cubicle. `how`: how far they have grown, 0 to 1. */
export function grown(g: CanvasRenderingContext2D, { x, y, wide, high }: Room, hide: Hide, seed: number, how: number): void {
  if (how <= 0) return;
  const l = x - wide / 2, r = x + wide / 2, t = y - high / 2, b = y + high / 2, any = (n: number, from: number, to: number): number => from + (to - from) * hash(`grown ${seed} ${n}`);
  g.save(); g.beginPath(); g.roundRect(l, t, wide, high, 8); g.clip(); g.fillStyle = `rgba(22,6,20,${0.92 * how})`; g.fillRect(l, t, wide, high);
  const many = 9; for (let i = 0; i < many; i++) { const u = (i + 0.5) / many, up = i % 2 === 0, k = 0.75 + 0.5 * any(i, 0, 1); strand(g, [l - 3, t + high * (u + any(i + 20, -0.07, 0.07))], [r + 3, t + high * (u + (up ? 0.2 : -0.2) + any(i + 40, -0.08, 0.08))], any(i + 60, -5, 7), 7.5 * k * how, hide); }
  // Two that go up and down hold the others together.
  for (const i of [0, 1]) { g.save(); g.translate(x + wide * (i === 0 ? -0.2 : 0.21) + any(i + 80, -5, 5), y); g.rotate(Math.PI / 2 + any(i + 90, -0.2, 0.2)); strand(g, [-high * 0.62, 0], [high * 0.62, 0], any(i + 95, -6, 6), 8.5 * how, hide); g.restore(); }
  const shade = g.createLinearGradient(0, t, 0, b); shade.addColorStop(0, 'rgba(14,4,16,.55)'); shade.addColorStop(0.35, 'rgba(14,4,16,.08)'); shade.addColorStop(1, 'rgba(14,4,16,.3)'); g.fillStyle = shade; g.fillRect(l, t, wide, high); g.restore();
}

/** A cradle outside her: its frame, held by two strands of her own tendon. */
export function cradle(g: CanvasRenderingContext2D, at: Room & { readonly holds: readonly [number, number] }, make: Make, hide: Hide): void {
  const top = at.y - at.high / 2; for (const i of [0, 1] as const) { const x = at.x + (i === 0 ? -1 : 1) * (at.wide / 2 - 5), up = at.holds[i]; g.save(); g.translate(x, top + 4); g.rotate(-Math.PI / 2); strand(g, [-6, 0], [top + 4 - up, 0], 3, 8, hide); g.restore(); }
  frame(g, at, make);
}

/** What a blow has left of one: a post that is broken off, the bar over it hanging down, and the floor bent. */
export function broken(g: CanvasRenderingContext2D, { x, y, wide, high }: Room, seed: number): void {
  const p = POST, way = hash(`broken ${seed}`) < 0.5 ? 1 : -1, end = (wide - p) / 2, t = y - high / 2 + p / 2, b = y + high / 2 - p / 2, at = (s: number): number => x + way * s;
  bar(g, PLAIN, at(-end), t, at(-end), b, p); bar(g, PLAIN, at(-end), b, at(0.12 * end), b, p); bar(g, PLAIN, at(0.12 * end), b, at(end), b - 9, p);
  bar(g, PLAIN, at(-end), t, at(-0.35 * end), t + 4, p); bar(g, PLAIN, at(-0.35 * end), t + 4, at(0.25 * end), t + 0.42 * high, p);
  bar(g, PLAIN, at(end), t, at(end), t + 0.2 * high, p); bar(g, PLAIN, at(end), b - 9, at(0.8 * end), b - 0.32 * high, p); bar(g, PLAIN, at(0.5 * end), b - 3, at(0.05 * end), b - 0.18 * high, p);
}
