// The one form of every ship of the Court (asked for so, 2026-12-24): stone in one piece with light in it, and loose pieces of the same stone that hang in the air by themselves.
// What such a ship does is seen in where its pieces are: at rest its light is on and they hang; with its deed a piece goes to its place, and the light there goes out; caught, all of it stands still in the dark.
//
// To put one in:
//   1. its row in court.ts, `made`: which pieces of its picture move, where to, what they go in behind, and which light goes out there. All places are in dots of its picture.
//   2. by what its pieces move, `by`:
//      'blow'   with its own blow, the more of them the further on it is (`how` in client/fight/shows.ts);
//      'order'  in one moment of the play and up again after it: with each blow of others for which it gives the order, or each piece by itself (`orders` in client/fight/stage.ts, told by play.ts);
//      'state'  they stand where the board says that they are (`down` in client/fight/shows.ts), and go there as that changes. A moment of the play may take one of them all the way for as long as it lasts.
//   3. how long it is on the board, `long` in its row.

import type { Art } from './hull.ts';
import type { Painting } from './softly.ts';
import { clamp } from './art.ts';
import { inked } from './dress.ts';
import { fall, up } from './moves.ts';

type P = readonly [number, number];
/** Its left upper corner, how wide and how high it is. */
export type Rect = readonly [number, number, number, number];
/** A loose piece. */
export type Piece = {
  /** Where it hangs, all of it. */
  readonly cut: Rect;
  /** So far from there, to the right and down, is each place that it has. Most have one. */
  readonly goes: readonly P[];
  /** Which light goes out at each of these places; null: none. */
  readonly puts: readonly (number | null)[];
  /** It goes into a hollow, and what of it is under this line is out of sight: the edges of the hollow that are nearer to us, from left to right. If not said, it stands before the stone and shuts what is behind it. */
  readonly into?: readonly P[];
  /** It wipes its light out as it goes over it: what is behind it is dark, what is before it is lit, and at its place all of it is out. */
  readonly wipes?: true;
  /** On its way to its first place it turns by so much, in radians (ink dress). */
  readonly turns?: number;
};
export type Stone = {
  readonly t: 'stone';
  /** Its picture with all its light on and none of its pieces; those as they hang, a picture of the same size; and its lights when they are out, a cutting that lies at `at`. */
  readonly rest: string; readonly over: string | null; readonly dark: string | null; readonly at: P;
  /** Each light in it; its door is none of them. */
  readonly lights: readonly Rect[];
  readonly door: Rect | null;
  /** Its body, without the pieces. */
  readonly body: Rect;
  readonly pieces: readonly Piece[];
  readonly by: 'blow' | 'order' | 'state';
  /** What it does it does caught or not: its light stays on in her hands, and its pieces go on. */
  readonly always?: true;
  /** The middle of each hollow for a hand: those that hold it lie in these, each in its own, as long as there is one for each. Without them they stand side by side along its body. */
  readonly holds?: readonly P[];
  /** Its pieces run behind its body, and not before it (ink dress). */
  readonly behind?: true; /** All of it in one picture, where nothing moves. */ readonly page?: string;
};

/** Where a piece is that the board says is so far: 0 where it hangs, 1 at its first place, 2 at its second; less than 1 on the way to the first. */
export const placeOf = ({ goes }: Piece, far: number): P => { if (far > 1) return goes[Math.min(goes.length, Math.round(far)) - 1]!; const [x, y] = goes[0]!; return [x * far, y * far]; };
/** How heavy a piece is against the block of the Adjutant, 0 to 1: so loud it comes down, and so far it is felt. */
export const heftOf = ({ cut: [, , w, h] }: Piece): number => Math.min(1, Math.sqrt(w * h) / 326);
/** So far between two places. */
export const between = ([a, b]: P, [x, y]: P, u: number): P => [a + (x - a) * u, b + (y - b) * u];

/** On its way from one place to another since `t`. */
export type Trip = { readonly from: P; readonly to: P; readonly t: number };
/** Seconds in which one is lifted out, goes over to the next place, and slides from its place before the stone. One that is less than so many dots lower than where it hangs, hangs. */
const RISES = 0.8, SIDE = 0.55, SLIDES = 0.9, LOW = 30;
/** A fall takes the longer the deeper it is; at first it is lifted a little, and it stops dead. */
const dropLasts = (deep: number): number => 0.3 + 0.24 * Math.sqrt(deep / 440);
const dropped = (u: number): number => { const f = fall(0.32, 1, u, 2.6); return -0.07 * up(0, 0.32, u) * (1 - f) + f; };
/** Straight down or up; level, to where it shuts something; or out, over, and down. */
function legs({ from, to }: Trip): { readonly rises: number; readonly over: number; readonly falls: number } {
  const dx = Math.abs(to[0] - from[0]), dy = to[1] - from[1], low = from[1] > LOW, ends = to[1] > LOW ? dropLasts(to[1]) : 0;
  if (dx < 0.5 && Math.abs(dy) < 0.5) return { rises: 0, over: 0, falls: 0 };
  if (dx <= 0.1 * Math.abs(dy)) return dy > 0 ? { rises: 0, over: 0, falls: dropLasts(dy) } : { rises: RISES, over: 0, falls: 0 };
  return { rises: low ? 0.6 * RISES : 0, over: low || ends > 0 ? SIDE : SLIDES, falls: ends };
}
/** Seconds until it is there, and whether it comes down there with all its weight. */
export const lasts = (q: Trip): number => { const { rises, over, falls } = legs(q); return rises + over + falls; };
export const lands = (q: Trip): boolean => legs(q).falls > 0;
/** Seconds in which a piece goes level to its place, stone along stone, and shuts something there; undefined: it comes down there with all its weight. */
export const slides = ({ goes }: Piece): number | undefined => { const q: Trip = { from: [0, 0], to: goes[0]!, t: 0 }; return lands(q) ? undefined : lasts(q); };
export function onWay(q: Trip, now: number): P {
  const t = now - q.t, { from, to } = q, { rises, over, falls } = legs(q); if (t >= rises + over + falls) return to; if (t <= 0) return from;
  if (over === 0) return between(from, to, falls > 0 ? dropped(t / falls) : up(0, rises, t));
  const high = rises > 0 ? 0 : from[1], goes = up(rises, rises + over, t); if (t < rises) return [from[0], from[1] * (1 - up(0, rises, t))];
  if (t < rises + over) return [from[0] + (to[0] - from[0]) * goes, high + ((falls > 0 ? 0 : to[1]) - high) * goes]; return [to[0], to[1] * dropped((t - rises - over) / falls)];
}

type G = CanvasRenderingContext2D;
const soft = (u: number): number => { const k = clamp(u); return k * k * (3 - 2 * k); };
const footOf = ({ cut: [, y, , h] }: Piece): number => y + h - 4, rimOf = (into: readonly P[]): number => Math.max(...into.map(([, y]) => y));
/** How dark its `j`th light is with its pieces there: it goes out under the one that sinks into it, or with the one that shuts it, and is there again when that is off. */
function shut({ pieces, lights }: Stone, j: number, where: readonly P[] | null): number {
  let most = 0; if (where === null) return most;
  for (const [i, it] of pieces.entries()) for (const [k, light] of it.puts.entries()) if (light === j) {
    const [x, y] = where[i]!, [tx, ty] = it.goes[k]!; if (it.into === undefined) { most = Math.max(most, soft(1 - Math.hypot(x - tx, y - ty) / (0.3 * lights[j]![3]))); continue; }
    const gap = rimOf(it.into) - footOf(it); most = Math.max(most, soft((y - 0.35 * gap) / Math.max(0.2 * ty, 1.1 * gap)));
  }
  return most;
}
/** A light of it so dark, 0 to 1; of a light that is wiped out only what is left of `to`. */
export function unlit(g: G, art: Art, { dark, at: [x, y], lights }: Stone, j: number, how: number, to = Infinity): void {
  if (how < 0.01 || dark === null) return; const im = art(dark), [a, b, w, h] = lights[j]!, left = Math.max(0, a - 6 - x), right = Math.min(im.width, a + w + 6 - x, to - x), top = Math.max(0, b - 6 - y), foot = Math.min(im.height, b + h + 6 - y); if (right <= left || foot <= top) return;
  const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, how); g.drawImage(im, left, top, right - left, foot - top, x + left, y + top, right - left, foot - top); g.globalAlpha = was;
}
/** One of its pieces, so far from where it hangs. */
function piece(g: G, im: Painting, { cut: [x, y, w, h], into, goes, turns = 0 }: Piece, [dx, dy]: P): void {
  const draws = (): void => { if (turns === 0) { g.drawImage(im, x, y, w, h, x + dx, y + dy, w, h); return; } const all = Math.hypot(...goes[0]!); g.save(); g.translate(x + dx + w / 2, y + dy + h / 2); g.rotate(turns * Math.min(1, Math.hypot(dx, dy) / all)); g.drawImage(im, x, y, w, h, -w / 2, -h / 2, w, h); g.restore(); };
  // In a drawing its own line tells it from what lies behind it.
  if (inked) return draws();
  if (into === undefined || y + h - 4 + dy <= Math.min(...into.map(([, b]) => b))) {
    // Before the stone it is told from that by the shade it throws: they are of one tone.
    if (into === undefined && Math.abs(dx) + Math.abs(dy) > 1) { const { a } = g.getTransform(); g.save(); g.shadowColor = 'rgba(12,6,16,.7)'; g.shadowBlur = 16 * Math.abs(a); g.shadowOffsetX = 5 * a; g.shadowOffsetY = 6 * a; draws(); g.restore(); return; }
    return draws();
  }
  const far = 4000, first = into[0]!, last = into.at(-1)!, rim = rimOf(into); g.save(); g.beginPath(); g.moveTo(first[0] - 3, -far); for (const [a, b] of into) g.lineTo(a, b); g.lineTo(last[0] + 3, last[1]); g.lineTo(last[0] + 3, -far); g.closePath(); g.clip(); draws();
  // Where it stands in the stone it throws a little shade on itself.
  const shade = g.createLinearGradient(0, rim - 16, 0, rim); shade.addColorStop(0, 'rgba(22,14,26,0)'); shade.addColorStop(1, 'rgba(22,14,26,.42)'); const [a, b] = [Math.max(first[0], x + dx), Math.min(last[0], x + dx + w)]; g.beginPath(); g.rect(a, rim - 16, b - a, 16); g.clip(); g.fillStyle = shade; g.globalCompositeOperation = 'source-atop'; g.fillRect(a, rim - 16, b - a, 16); g.restore();
}
/** All of it, its pieces so far from where they hang; null: they hang there. `lit`: how much of its light is on. */
export function paintStone(g: G, art: Art, made: Stone, where: readonly P[] | null, lit: number): void {
  const moves = (): void => { if (made.over !== null) for (const [i, it] of made.pieces.entries()) piece(g, art(made.over), it, where?.[i] ?? [0, 0]); };
  if (made.behind === true) moves(); g.drawImage(art(made.rest), 0, 0);
  for (const j of made.lights.keys()) {
    unlit(g, art, made, j, 1 - lit * (1 - shut(made, j, where)));
    if (lit > 0.01 && where !== null) for (const [i, it] of made.pieces.entries()) if (it.wipes === true && it.puts.includes(j) && Math.abs(where[i]![0]) > 1) unlit(g, art, made, j, 1, it.cut[0] + it.cut[2] / 2 + where[i]![0]);
  }
  if (made.behind !== true) moves();
}
