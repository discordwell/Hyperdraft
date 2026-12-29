/**
 * How the mobs of a lane stand so that everybody is seen: as for a photograph, one behind and one before by turns, the tall behind, the wide with
 * more room. Which of the ways to stand it is, is tried out on their own shapes. They keep their order: the last to come stands nearest the middle.
 */
import type { Who } from '../../../types';
import { poseOf, type Fig } from './folk.js';
import { hero } from './folk2.js';
import type { P3 } from './gl.js';
import type { Box, Places } from './places';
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
interface Shape { stands: number[]; sits: number[]; left: number; right: number; up: number }
const WIDE = 256, HIGH = 128, NUMBER = 127;
const shapes = new WeakMap<Fig, Map<string, Shape>>();
function shapeOf({ fig, size, up }: Body, yaw: number, lane: number, places: Places): Shape {
  let of = shapes.get(fig);
  if (!of) shapes.set(fig, of = new Map());
  const key = [size, up, yaw, lane, places.phone].join();
  let shape = of.get(key);
  if (shape) return shape;
  const { cam, L } = places, at = L.spot(lane, 0.5), [x0, y0] = cam.project(at), cell = cam.scaleAt(at) / U;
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
  of.set(key, shape = { stands, sits, left: -left, right, up });
  return shape;
}

/** Seen from behind the numbers of each lie on its own legs, or right under it where it flies (`Piece` in World.tsx, minecraft.css). On a wide screen they have a line of their own before the lane. */
export function plateOn(places: Places, at: P3, up: number): Box {
  const [x, y] = places.cam.project([at[0], at[1] + up, at[2]]);
  return { left: x - 26, top: y - 6, width: 52, height: 20 };
}

/** So wide are a mob's two numbers with their signs and the line around them (minecraft.css), and a little air. `line`: every mob of a row has its own under it on one line as long as
 * there is so much room for each; they draw closer for it, and only where there is less every second one goes a line higher (`high`). `least`: closer they lose their signs. All of it px. */
export const PLATE = { small: { whole: 57, legible: 44, least: 38, line: 22 }, large: { whole: 90, legible: 56, least: 42, line: 30 } };
/** On a phone held sideways a pair does without its two signs before it goes to a second line, which lay across the bodies: white is what it deals, red what it has left
 * (29 December 2026). So much each, or there is no air between two pairs and three of them are one strip, "0 1 2 3 5 5" (27 December). */
const LOW_PLATE = { ...PLATE.small, legible: 33 };
export const plateFor = ({ phone, tight }: Places) => (!phone && tight ? LOW_PLATE : PLATE[phone ? 'small' : 'large']);

/** A player, whoever they are and whatever they come to wear: nobody changes places for a sword. */
const PLAYERS = [hero('raider'), hero('raider', { weapon: 'Diamond Sword', armor: 'Diamond Armor' })];
const playerOf = (yaw: number, lane: number, places: Places): Shape => {
  const [a, b] = PLAYERS.map((fig) => shapeOf({ fig, size: places.size.you, up: 0 }, yaw, lane, places));
  return { ...a, stands: [...new Set([...a.stands, ...b.stands])] };
};

/** Of him of whom least is seen, standing or sitting, how much, 0 to 1. */
function leastSeen(all: { shape: Shape; at: P3 }[], lane: number, places: Places): number {
  const { cam, L, phone } = places, [mx, my] = cam.project(L.spot(lane, 0.5)), before = new Int8Array(WIDE * HIGH); // by whom each cell is taken, counted from the back
  const put = all.map(({ shape, at }) => {
    const [x, y] = cam.project(at), cell = cam.scaleAt(at) / U, cells = (px: number, py: number) => Math.round((px - mx) / cell) + WIDE / 2 + WIDE * Math.round((py - my) / cell + HIGH * 0.6);
    return { far: Math.hypot(at[0] - cam.eye[0], at[1] + shape.up - cam.eye[1], at[2] - cam.eye[2]), cell, cells, shape, plate: plateOn(places, at, shape.up), from: cells(x, y) };
  }).sort((a, b) => b.far - a.far);
  put.forEach(({ shape, from }, i) => { for (const c of shape.stands) if (from + c >= 0) before[from + c] = i + 1; });
  const seen = ({ shape: { stands, sits }, from }: typeof put[number], i: number) => Math.min(...[stands, sits].map((cells) => cells.reduce((n, c) => n + (before[from + c] <= i + 1 ? 1 : 0), 0) / cells.length));
  if (phone) for (const { cell, cells, plate: { left, top, width, height } } of put) for (let y = top; y < top + height; y += cell) before.fill(NUMBER, cells(left, y), cells(left + width, y));
  return Math.min(...put.map(seen));
}

/** So much of everybody is enough: the first way to stand by which it is seen is taken. */
const ENOUGH = 0.72, HALF = 0.56;
type Spots = readonly (readonly [along: number, across: number])[];

const [BACK, MIDDLE, FRONT] = [0.3, 0.58, 0.84];
/** On a wide screen: in what depth each stands, from the gate to the middle of the lane. */
const DEPTHS: readonly (readonly number[])[][] = [
  [[MIDDLE]], [[MIDDLE, MIDDLE], [BACK, FRONT], [FRONT, BACK], [0.2, 0.9], [0.9, 0.2]], [[FRONT, BACK, FRONT], [BACK, FRONT, BACK], [0.9, 0.2, 0.62], [0.2, 0.9, 0.42], [0.9, 0.55, 0.2], [0.2, 0.55, 0.9]],
  [[BACK, FRONT, BACK, FRONT], [FRONT, BACK, FRONT, BACK], [FRONT, BACK, BACK, FRONT], [BACK, FRONT, FRONT, BACK]],
];
/** And between what they stand, in cells from the gate: their player at the ore, who has his place there also while he is elsewhere (he came out, and everybody he found there moved over
 * from under the pointer, 29 December 2026), and the brook. Numbers of two sides that meet over it want `last`, and nobody reaches farther than `over` across it: a dragon hid whom he was to strike. */
const EDGE = { gate: 12, brook: 55, last: [47, 47, 48.6, 48.6], over: [4, 4, 4, 9] }, NUMBERS = 9.2, AIR = 1.5, CENTRE = 35.5, HALF_A_BODY = 6;
/** `whole`: so far apart two pairs of numbers are drawn whole (`PLATE`), in cells. */
function alongOf(shapes: Shape[], whole: number): number[] {
  const reach = shapes[shapes.length - 1].right, last = Math.min(EDGE.last[shapes.length - 1], EDGE.brook + EDGE.over[shapes.length - 1] - reach), first = EDGE.gate + shapes[0].left, room = Math.min(EDGE.brook - reach, last) - first, sum = (all: number[]) => all.reduce((a, b) => a + b, 0);
  const bodies = shapes.slice(1).map((s, i) => shapes[i].right + s.left + AIR), numbers = bodies.map((g) => Math.max(g, whole)), spare = room - sum(bodies);
  let gaps = numbers;
  if (spare < 0) { // the wide stand behind and before each other; nobody's numbers have less room than they need while another's have more
    const least = Math.max(NUMBERS, Math.min(whole, Math.max(room, last - EDGE.gate - HALF_A_BODY) / bodies.length)), k = (all: number[]) => (room - least * (bodies.length - all.length)) / sum(all);
    let free = bodies;
    while (free.some((g) => g * k(free) < least)) { const by = k(free); free = free.filter((g) => g * by >= least); }
    gaps = bodies.map((g) => (free.includes(g) ? g * k(free) : least));
  } else if (sum(numbers) > room) gaps = bodies.map((g, i) => g + ((numbers[i] - g) * spare) / (sum(numbers) - sum(bodies)));
  const all = sum(gaps);
  let x = Math.min(first + Math.max(0, Math.min(room - all, CENTRE - all / 2 - first)), last - all);
  return [x, ...gaps.map((g) => (x += g))];
}

/** Seen from behind they stand in rows, two beside each other at most, clear of the ore and of their player, the rows as far apart as a figure is high with its numbers: found by
 * trying it on all lanes that came up in 160 matches. */
const SPOTS: Record<Who, readonly Spots[][]> = {
  you: [[[[24, 0.4]]], [[[20, 0.2], [24, 0.77]]], [[[18, 0.42], [31, 0.2], [33, 0.8]], [[17, 0.25], [22, 0.77], [34, 0.5]]], [[[17, 0.25], [20, 0.8], [33, 0.2], [35, 0.74]]]],
  foe: [[[[21, 0.45]]], [[[22, 0.22], [24, 0.79]]], [[[19, 0.5], [33, 0.2], [31, 0.8]], [[18, 0.2], [22, 0.78], [32, 0.5]]], [[[17, 0.2], [17, 0.78], [34, 0.2], [35, 0.8]]]],
};
/** All ways to fill these spots, the one in the order they came first. */
const orders = (n: number): number[][] => (n < 2 ? [[0]] : orders(n - 1).flatMap((o) => Array.from({ length: n }, (_, i) => [...o.slice(0, n - 1 - i), n - 1, ...o.slice(n - 1 - i)])));

const known = new WeakMap<Places, Map<string, P3[]>>();
const numbers = new WeakMap<Fig, number>();
let figures = 0;
const numberOf = (fig: Fig) => numbers.get(fig) ?? (numbers.set(fig, ++figures), figures);

/** Where the mobs of a side stand in a lane, in the order they came. `player`: where theirs stands when it is there too. */
export function standIn(places: Places, who: Who, lane: number, mobs: readonly Body[], player: P3): P3[] {
  if (!mobs.length) return [];
  let of = known.get(places);
  if (!of) known.set(places, of = new Map());
  const key = [who, lane, player.join(' '), ...mobs.map((m) => [numberOf(m.fig), m.size, m.up].join(' '))].join();
  const was = of.get(key);
  if (was) return was;
  const { L, phone, cam } = places, whole = plateFor(places).whole / (cam.scaleAt(L.spot(lane, 0.5)) / U), along = (x: number) => (who === 'you' ? x : L.lane - x) / L.lane;
  const its = mobs.map((m) => shapeOf(m, places.yaw(who), lane, places)), mirrored = its.map((s) => (who === 'you' ? s : { ...s, left: s.right, right: s.left }));
  const n = Math.min(4, mobs.length) - 1;
  const inRow = (o: number[]): Spots[] => {
    const xs = alongOf(o.map((i) => mirrored[i]), whole);
    return DEPTHS[n].map((depths) => o.map((_, i) => [xs[o.indexOf(i)], depths[o.indexOf(i)]] as const));
  };
  const [came, ...other] = orders(n + 1), ways = phone ? [came, ...other].flatMap((o) => SPOTS[who][n].map((spots) => o.map((i) => spots[i]))) : inRow(came);
  const own = { shape: playerOf(places.yaw(who), lane, places), at: player };
  let best: P3[] = [], most = -1;
  const look = (all: Spots[], enough: number) => {
    for (const way of all) {
      if (most >= enough) return;
      const at = mobs.map((_, i) => L.spot(lane, along(way[Math.min(i, n)][0]), way[Math.min(i, n)][1])), seen = leastSeen([...its.map((shape, i) => ({ shape, at: at[i] })), own], lane, places);
      if (seen > most) [best, most] = [at, seen];
    }
  };
  look(ways, ENOUGH);
  if (!phone && most < HALF) look(other.flatMap(inRow), HALF); // so they do not all show: then in another order
  of.set(key, best);
  return best;
}
