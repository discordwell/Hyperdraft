// Done: the way of a box and of the hand on it, both ways, as numbers for each moment (this file), and the drawing of it (loads.ts): the arm, the thumb behind the box, the box, the fingers before it.
// Not done: nobody calls either of them yet, neither has a test, and neither has been seen on a page.
// Called: `lift(way, t)` says where all is after `t` seconds, `lasts(way)` when the box stands and when the hand is home. Backwards is the same with `from` and `to` changed.
// Drawn: `(await loadsOn(host, before)).step(now, loads)` for each picture, on canvases of their own under `before`. While a load is on its way its box must not be drawn where it stood.
// To come: a hand reaches in from the front. A box comes out towards us, a little larger and over her rim, and then goes on its way; here it still rises out of a bay that is open at the top (`End.out`).
// The one movement of all her cargo: a hand comes down on a box from above, the box gives as its weight comes on the hand, rises out of what stands round it, swings over, is set down, and gives again. Backwards it is the same with `from` and `to` changed. Where everything is after so many seconds, and nothing that draws (asked for so, 2026-12-23).
import type { Spot } from '../client/fight/arms-types.ts';
import { type Way as Line, wayOf } from './limb.ts';

/** The middle of a box where it stands, and where it is free of whatever stands round it there. */
export type End = Spot & { readonly out: Spot };
export type Way = {
  readonly from: End; readonly to: End;
  /** How high the box is. All else is measured by it. */ readonly high: number;
  /** The middle of the box is no lower than this while it swings over: something stands in between. */ readonly over?: number;
  /** Where the hand is before it comes, and where it goes afterwards: its place at rest, or over the next box. */ readonly before: Spot; readonly after: Spot;
};
export type Posed = {
  readonly box: Spot & { readonly turn: number };
  /** The middle of the upper edge of the box as the hand has it, or where it is on its way there. */ readonly hand: Spot;
  /** 0 before it leaves the floor, 1 on its way, 0 again where it stands. */ readonly up: number;
  /** The box stands where it is to stand; and the hand is home. */ readonly stands: boolean; readonly done: boolean;
};

/** Seconds: the hand comes, and closes; it lets go, and goes. */
const COMES = 0.34, TAKES = 0.14, SETS = 0.12, GOES = 0.34;
/** Seconds on the way: at least, and more for each box height up or down and across. */
const LEAST = 0.3, HEIGHT = 0.045, ACROSS = 0.035;
/** How far the box gives, in its heights; how hard it swings back against the way it is moved, and how far at most, in radians. */
const GIVES = 0.09, SWINGS = 0.0021, MOST = 0.1;

/** Slow at both ends: a weight is begun and stopped. */
const eased = (t: number): number => { const u = Math.min(1, Math.max(0, t)); return u * u * u * (10 - 15 * u + 6 * u * u); };
const at = ({ pieces, begins, long }: Line, far: number): Spot => {
  const l = Math.min(long, Math.max(0, far)), i = Math.max(0, begins.findLastIndex((b) => b <= l)), p = pieces[i]!, on = l - begins[i]!;
  if (!('round' in p)) return { x: p.a.x + p.x * on, y: p.a.y + p.y * on };
  const turn = p.from + (p.side * on) / p.round; return { x: p.a.x + p.round * Math.cos(turn), y: p.a.y + p.round * Math.sin(turn) };
};
const line = (from: Spot, over: readonly Spot[], to: Spot, round: number): Line => {
  const all = [from, ...over, to], room = (i: number): number => 0.5 * Math.min(Math.hypot(all[i]!.x - all[i - 1]!.x, all[i]!.y - all[i - 1]!.y), Math.hypot(all[i + 1]!.x - all[i]!.x, all[i + 1]!.y - all[i]!.y));
  return wayOf(from, over.map((p, i) => ({ at: p, round, room: room(i + 1) })), to);
};
/** The way of the box itself, and how long it takes. */
function swing({ from, to, high, over = Infinity }: Way): { readonly line: Line; readonly takes: number } {
  const across = Math.abs(to.x - from.x), top = Math.min(from.out.y, to.out.y, over), up = across < 0.2 * high ? [] : [{ x: from.x, y: top }, { x: to.x, y: top }], way = line(from, up, to, 1.6 * high);
  return { line: way, takes: LEAST + (ACROSS * across + HEIGHT * Math.max(0, way.long - across)) / high };
}
/** How many seconds it takes: until the box stands, and until the hand is home. */
export function lasts(way: Way): { readonly stands: number; readonly all: number } { const stands = COMES + TAKES + swing(way).takes + SETS; return { stands, all: stands + GOES }; }

export function lift(way: Way, t: number): Posed {
  const { from, to, high, before, after } = way, { line: path, takes } = swing(way), edge = (p: Spot): Spot => ({ x: p.x, y: p.y - high / 2 }), comes = (hand: Spot, box: End, u: number): Spot => { const goal = edge(box), way = line(hand, [{ x: goal.x, y: Math.min(hand.y, edge(box.out).y) }], goal, 1.4 * high); return at(way, way.long * eased(u)); };
  const taken = COMES, leaves = COMES + TAKES, lands = leaves + takes, free = lands + SETS, still = (p: Spot): Posed['box'] => ({ x: p.x, y: p.y, turn: 0 });
  if (t < taken) return { box: still(from), hand: comes(before, from, t / COMES), up: 0, stands: false, done: false };
  // The hand has it, and pulls before the box moves.
  if (t < leaves) { const u = (t - taken) / TAKES, p = edge(from); return { box: still(from), hand: { x: p.x, y: p.y - GIVES * high * u * u }, up: 0, stands: false, done: false }; }
  if (t < lands) {
    const on = (s: number): Spot => at(path, path.long * eased((s - leaves) / takes)), dt = 0.03, p = on(t), pull = (on(t + dt).x - 2 * p.x + on(t - dt).x) / (dt * dt) / high, turn = Math.max(-MOST, Math.min(MOST, pull * SWINGS)), since = t - leaves;
    // Its weight comes on the hand: the arm sinks under it, and springs back.
    const sinks = 1.3 * GIVES * high * Math.exp(-5 * since) * Math.sin(13 * since), gap = GIVES * high * Math.exp(-14 * since), y = Math.min(p.y + sinks, Math.max(from.y, p.y)), up = Math.min(1, since / 0.16, (lands - t) / 0.16);
    return { box: { x: p.x, y, turn }, hand: { x: p.x + (high / 2) * Math.sin(turn), y: y - (high / 2) * Math.cos(turn) - gap }, up, stands: false, done: false };
  }
  if (t < free) { const u = (t - lands) / SETS, p = edge(to); return { box: still(to), hand: { x: p.x, y: p.y + 0.6 * GIVES * high * Math.sin(Math.PI * u) }, up: 0, stands: true, done: false }; }
  const u = (t - free) / GOES; return { box: still(to), hand: comes(after, to, 1 - u), up: 0, stands: true, done: u >= 1 };
}
