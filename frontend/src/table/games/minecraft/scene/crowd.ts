/**
 * How the mobs of a lane stand so that everybody is seen: as for a photograph, one behind and one before by turns, the tall behind, the wide with
 * more room. Which of the ways to stand it is, is tried out on their own shapes. They keep their order: the last to come stands nearest the middle.
 */
import type { Who } from '../../../types';
import { poseOf, type Fig } from './folk.js';
import { hero } from './folk2.js';
import type { P3 } from './gl.js';
import type { Places } from './places';
import { U, mat, type Vox } from './vox.js';

/** Somebody who stands there: its model, how large it is, and how far off the ground. */
export interface Body { fig: Fig; size: number; up: number }

const shells = new WeakMap<Vox, number[]>();
/** The cells of a model that can be seen from somewhere, by their middles. */
export function shellOf(v: Vox): number[] {
  let out = shells.get(v);
  if (out) return out;
  out = [];
  for (let y = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) {
    if (v.at(x, y, z) && !(v.at(x - 1, y, z) && v.at(x + 1, y, z) && v.at(x, y - 1, z) && v.at(x, y + 1, z) && v.at(x, y, z - 1) && v.at(x, y, z + 1))) out.push(x + 0.5, y + 0.5, z + 0.5);
  }
  shells.set(v, out);
  return out;
}

/** What somebody covers on the page as it stands and as it sits, tired, in cells from its feet, each `x + WIDE * y`; and how far it reaches to both sides, standing. */
interface Shape { stands: number[]; sits: number[]; left: number; right: number }
const WIDE = 256, HIGH = 128, NUMBER = 127;
const shapes = new WeakMap<Fig, Map<string, Shape>>();
function shapeOf({ fig, size, up }: Body, yaw: number, places: Places): Shape {
  let of = shapes.get(fig);
  if (!of) shapes.set(fig, of = new Map());
  const key = [size, up, yaw, places.phone].join();
  let shape = of.get(key);
  if (shape) return shape;
  const { cam, L } = places, at = L.spot(1, 0.5), [x0, y0] = cam.project(at), cell = cam.scaleAt(at) / U;
  let [left, right] = [0, 0];
  const [stands, sits] = (['guard', 'sit'] as const).map((how) => {
    const cells = new Set<number>();
    for (const { vox, M } of fig.items([at[0], at[1] + up, at[2]], yaw, poseOf(fig, how, 0), { size })) {
      const shell = shellOf(vox!), all = mat.mul(M, mat.scale(1 / U, 1 / U, 1 / U));
      for (let k = 0; k < shell.length; k += 3) {
        const [px, py] = cam.project(mat.apply(all, [shell[k], shell[k + 1], shell[k + 2]])), x = (px - x0) / cell;
        if (how === 'guard') [left, right] = [Math.min(left, x - 0.5), Math.max(right, x + 0.5)];
        cells.add(Math.round(x) + WIDE * Math.round((py - y0) / cell));
      }
    }
    return [...cells];
  });
  of.set(key, shape = { stands, sits, left: -left, right });
  return shape;
}

/** Seen from behind the numbers of each lie on its own legs (minecraft.css), in page pixels from where it stands. On a wide screen they have a line of their own before the lane. */
export const PLATE = { left: -26, top: -6, width: 52, height: 20 };

/** Of him of whom least is seen, standing or sitting, how much, 0 to 1. */
function leastSeen(all: { shape: Shape; at: P3 }[], places: Places): number {
  const { cam, L, phone } = places, [mx, my] = cam.project(L.spot(1, 0.5)), before = new Int8Array(WIDE * HIGH); // by whom each cell is taken, counted from the back
  const put = all.map(({ shape, at }) => {
    const [x, y] = cam.project(at), cell = cam.scaleAt(at) / U;
    return { y, cell, shape, from: Math.round((x - mx) / cell) + WIDE / 2 + WIDE * Math.round((y - my) / cell + HIGH * 0.6) };
  }).sort((a, b) => a.y - b.y);
  put.forEach(({ shape, from }, i) => { for (const c of shape.stands) if (from + c >= 0) before[from + c] = i + 1; });
  const seen = ({ shape: { stands, sits }, from }: typeof put[number], i: number) => Math.min(...[stands, sits].map((cells) => cells.reduce((n, c) => n + (before[from + c] <= i + 1 ? 1 : 0), 0) / cells.length));
  if (phone) put.forEach(({ cell, from }) => {
    for (let y = Math.round(PLATE.top / cell); y < (PLATE.top + PLATE.height) / cell; y++) before.fill(NUMBER, from + WIDE * y + Math.round(PLATE.left / cell), from + WIDE * y + Math.round((PLATE.left + PLATE.width) / cell));
  });
  return Math.min(...put.map(seen));
}

/** So much of everybody is enough: the first way to stand by which it is seen is taken. */
const ENOUGH = 0.72, HALF = 0.56;
type Spots = readonly (readonly [along: number, across: number])[];

const [BACK, MIDDLE, FRONT] = [0.3, 0.58, 0.84];
/** On a wide screen: in what depth each stands, from the gate to the middle of the lane. */
const DEPTHS: readonly (readonly number[])[][] = [
  [[MIDDLE]], [[MIDDLE, MIDDLE], [BACK, FRONT], [FRONT, BACK]], [[FRONT, BACK, FRONT], [BACK, FRONT, BACK]],
  [[BACK, FRONT, BACK, FRONT], [FRONT, BACK, FRONT, BACK], [FRONT, BACK, BACK, FRONT], [BACK, FRONT, FRONT, BACK]],
];
/** And between what they stand, in cells from the gate: the ore, or their player beside it, and the brook. Two numbers side by side want so much. */
const EDGE = { alone: 14, joined: 19, brook: 55 }, NUMBERS = 9.2, AIR = 1.5, CENTRE = 35.5;
function alongOf(shapes: Shape[], joined: boolean): number[] {
  const from = joined ? EDGE.joined : EDGE.alone, room = EDGE.brook - from - shapes[0].left - shapes[shapes.length - 1].right;
  const gaps = shapes.slice(1).map((s, i) => shapes[i].right + s.left + AIR), all = gaps.reduce((a, b) => a + b, 0);
  const spare = room - all, k = spare >= 0 ? 1 : room / all;
  let x = from + shapes[0].left + (spare >= 0 ? Math.max(0, Math.min(spare, CENTRE - all / 2 - from - shapes[0].left)) : 0);
  return [x, ...gaps.map((g) => (x += Math.max(NUMBERS, g * k)))];
}

/** Seen from behind they stand in rows, two beside each other at most; and farther from their player, who stands at the gate, large and before them. */
export const SPOTS: Record<Who, Record<'alone' | 'joined', readonly Spots[][]>> = {
  you: {
    alone: [[[[29, 0.5]]], [[[28, 0.25], [28, 0.76]]], [[[17, 0.5], [30, 0.24], [30, 0.77]], [[17, 0.25], [17, 0.77], [30, 0.5]]], [[[17, 0.25], [17, 0.76], [31, 0.25], [31, 0.76]]]],
    joined: [[[[29, 0.5]]], [[[28, 0.25], [28, 0.76]]], [[[20, 0.5], [33, 0.24], [33, 0.77]], [[19, 0.25], [22, 0.77], [33, 0.5]]], [[[19, 0.25], [21, 0.76], [33, 0.25], [34, 0.76]]]],
  },
  foe: {
    alone: [[[[29, 0.5]]], [[[28, 0.25], [28, 0.76]]], [[[17, 0.5], [30, 0.24], [30, 0.77]], [[17, 0.25], [17, 0.77], [30, 0.5]]], [[[17, 0.25], [17, 0.76], [31, 0.25], [31, 0.76]]]],
    joined: [[[[29, 0.5]]], [[[28, 0.25], [28, 0.76]]], [[[20, 0.5], [33, 0.24], [33, 0.77]], [[19, 0.25], [22, 0.77], [33, 0.5]]], [[[19, 0.25], [21, 0.76], [33, 0.25], [34, 0.76]]]],
  },
};
/** All ways to fill these spots, the one in the order they came first. */
const orders = (n: number): number[][] => (n < 2 ? [[0]] : orders(n - 1).flatMap((o) => Array.from({ length: n }, (_, i) => [...o.slice(0, n - 1 - i), n - 1, ...o.slice(n - 1 - i)])));

const known = new WeakMap<Places, Map<string, P3[]>>();
const numbers = new WeakMap<Fig, number>();
let figures = 0;
const numberOf = (fig: Fig) => numbers.get(fig) ?? (numbers.set(fig, ++figures), figures);

/** Where the mobs of a side stand in a lane, in the order they came. `player`: where theirs stands, if it is there too. */
export function standIn(places: Places, who: Who, lane: number, mobs: readonly Body[], player: P3 | null): P3[] {
  if (!mobs.length) return [];
  let of = known.get(places);
  if (!of) known.set(places, of = new Map());
  const key = [who, lane, !!player, ...mobs.map((m) => [numberOf(m.fig), m.size, m.up].join(' '))].join();
  const was = of.get(key);
  if (was) return was;
  const { L, phone, size } = places, along = (x: number) => (who === 'you' ? x : L.lane - x) / L.lane;
  const its = mobs.map((m) => shapeOf(m, places.yaw(who), places)), mirrored = its.map((s) => (who === 'you' ? s : { ...s, left: s.right, right: s.left }));
  const n = Math.min(4, mobs.length) - 1;
  const inRow = (o: number[]): Spots[] => {
    const xs = alongOf(o.map((i) => mirrored[i]), !!player);
    return DEPTHS[n].map((depths) => o.map((_, i) => [xs[o.indexOf(i)], depths[o.indexOf(i)]] as const));
  };
  const [came, ...other] = orders(n + 1), ways = phone ? [came, ...other].flatMap((o) => SPOTS[who][player ? 'joined' : 'alone'][n].map((spots) => o.map((i) => spots[i]))) : inRow(came);
  const own = player && { shape: shapeOf({ fig: hero(undefined), size: size.you, up: 0 }, places.yaw(who), places), at: player };
  let best: P3[] = [], most = -1;
  const look = (all: Spots[], enough: number) => {
    for (const way of all) {
      if (most >= enough) return;
      const at = mobs.map((_, i) => L.spot(lane, along(way[Math.min(i, n)][0]), way[Math.min(i, n)][1])), seen = leastSeen([...its.map((shape, i) => ({ shape, at: at[i] })), ...(own ? [own] : [])], places);
      if (seen > most) [best, most] = [at, seen];
    }
  };
  look(ways, ENOUGH);
  if (!phone && most < HALF) look(other.flatMap(inRow), HALF); // so they do not all show: then in another order
  of.set(key, best);
  return best;
}
