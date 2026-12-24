// The chart's land in the round: hills in flat cuts, the beacon on its headland, and what stands along the shores: a town with
// its lamps lit, drowned arches, ice. All of it stands still, so it is one mesh for each kind of surface.

import * as THREE from "three";
import type { Random } from "../../../skin/paint.ts";
import { Clay, dice } from "../../../skin/paint.ts";
import type { Shore } from "../../../skin/shores.ts";
import { makeShore } from "../../../skin/shores.ts";
import type { Point } from "../chart.ts";
import type { Ground } from "./ground.ts";
import { DEEP, TALL, lumps, readAt } from "./ground.ts";

type P = THREE.Vector3Tuple;
/** A lamp that burns over the chart: where, how far it reaches over the water in px, how strong, its colour. */
export type Lamp = { readonly at: THREE.Vector3; readonly reach: number; power: number; readonly color: THREE.Color };
export type Land = { readonly root: THREE.Group; readonly beacon: Shore; readonly lamps: readonly Lamp[]; /** What lies on the water there. */ readonly bobs: readonly { readonly it: THREE.Object3D; readonly seed: number; readonly by: number }[] };

/** A point of the page on the ground, `y` over the water. */
export const onGround = ({ x, y }: Point, up = 0): THREE.Vector3 => new THREE.Vector3(x, up, y / DEEP);

type Inks = { readonly sand: string; readonly low: string; readonly mid: string; readonly top: string; readonly cliff: string };
const LAND: Readonly<Record<number, Inks>> = {
  1: { sand: "#c0bd92", low: "#3f8a63", mid: "#4a7f78", top: "#a9c2c2", cliff: "#46656f" },
  2: { sand: "#a4b0e0", low: "#5468b4", mid: "#6071b2", top: "#b9c6f4", cliff: "#46549a" },
  3: { sand: "#a87aa4", low: "#6d4479", mid: "#7b5189", top: "#e6cbe8", cliff: "#513463" },
};
const WINDOW = "#ffc26a";

/** The hills: a net of points a little out of line, each of its faces one flat cut with its own colour, darker where the moon is shut out. */
function hills(act: number, seed: number, g: Ground, w: number, h: number): THREE.BufferGeometry {
  const step = 11, cols = Math.ceil((w + 90) / step), rows = Math.ceil((h + 90) / step), roll = dice(seed * 7 + act), tint = lumps(seed + 5), inks = Object.fromEntries(Object.entries(LAND[act]!).map(([k, v]) => [k, new THREE.Color(v)])) as Record<keyof Inks, THREE.Color>;
  const net: { readonly x: number; readonly y: number; readonly up: number }[] = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const x = -45 + c * step + (roll() - 0.5) * step * 0.7, y = -45 + r * step + (roll() - 0.5) * step * 0.7;
    net.push({ x, y, up: readAt(g, g.high, x, y) });
  }
  const positions: number[] = [], normals: number[] = [], colors: number[] = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3(), ink = new THREE.Color();
  const face = (i: number, j: number, k: number): void => {
    const p = net[i]!, q = net[j]!, s = net[k]!;
    if (Math.max(p.up, q.up, s.up) < 0.2) return;
    a.copy(onGround(p, p.up)); b.copy(onGround(q, q.up)); c.copy(onGround(s, s.up));
    n.subVectors(b, a).cross(e.subVectors(c, a)).normalize();
    const x = (p.x + q.x + s.x) / 3, y = (p.y + q.y + s.y) / 3, up = (p.up + q.up + s.up) / 3, t = tint(x / 30, y / 24), moon = readAt(g, g.moonlit, x, y);
    if (up < 5) ink.copy(inks.sand);
    else ink.copy(inks.low).lerp(inks.mid, Math.min(1, up / 34 + (t - 0.5) * 0.8)).lerp(inks.top, Math.min(1, Math.max(0, (up - 60 + (t - 0.5) * 40) / 40)));
    ink.lerp(inks.cliff, Math.min(1, Math.max(0, (0.72 - n.y) * 2.4))).multiplyScalar((0.86 + 0.28 * roll()) * (0.4 + 0.6 * moon));
    for (const v of [a, b, c]) { positions.push(v.x, v.y, v.z); normals.push(n.x, n.y, n.z); colors.push(ink.r, ink.g, ink.b); }
  };
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const i = r * (cols + 1) + k, d = i + cols + 1;
    if ((r + k) % 2 === 0) { face(i, d, i + 1); face(i + 1, d, d + 1); } else { face(i, d, d + 1); face(i, d + 1, i + 1); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  out.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return out;
}

export const stone = (rough = 0.85): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0.02 });

type Place = { readonly g: Ground; readonly clay: Clay; readonly lit: Clay; readonly roll: Random; readonly lamps: Lamp[]; readonly clear: (p: Point, by: number) => boolean };

/** A house `s` px wide with a window or two lit, its gable toward you or beside you. */
function house({ clay, lit, roll }: Place, at: Point, foot: number, s: number, wall: string, roof: string, tall = 1): void {
  const { x, z } = onGround(at), turn = (roll() - 0.5) * 0.9 + (roll() < 0.5 ? 0 : Math.PI / 2), h = s * (0.62 + 0.3 * roll()) * tall, d = s * (0.7 + 0.2 * roll());
  const set = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateY(turn).translate(x, foot, z);
  clay.add(set(new THREE.BoxGeometry(s, h + 8, d).translate(0, h / 2 - 4, 0)), wall, true);
  const gable = new THREE.CylinderGeometry(0.001, d * 0.78, s * 0.52, 4).rotateY(Math.PI / 4).scale(1.32, 1, 1).translate(0, h + s * 0.26, 0);
  clay.add(set(gable), roof, true);
  if (roll() < 0.6) clay.add(set(new THREE.BoxGeometry(s * 0.14, s * 0.4, s * 0.14).translate(s * 0.24, h + s * 0.32, 0)), wall, true);
  for (const [side, face] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) for (const u of [-0.24, 0.24]) if (roll() < 0.62) {
    const pane = new THREE.PlaneGeometry(s * 0.2, s * 0.26);
    lit.add(set(side !== 0 ? pane.rotateY((side * Math.PI) / 2).translate(side * (s / 2 + 0.3), h * 0.55, u * d) : pane.rotateY(face > 0 ? 0 : Math.PI).translate(u * s, h * 0.55, face * (d / 2 + 0.3))), WINDOW);
  }
}

/** Points along the shore near `at`: on land, `from` to `to` px from the water, none nearer to another than `gap`. */
function ashore(place: Place, at: Point, wide: number, high: number, n: number, [from, to]: readonly [number, number], gap: number): Point[] {
  const { g, roll, clear } = place, out: Point[] = [];
  for (let i = 0; i < 700 && out.length < n; i++) {
    const p = { x: at.x + (roll() * 2 - 1) * wide, y: at.y + (roll() * 2 - 1) * high }, s = readAt(g, g.inland, p.x, p.y);
    if (s < from || s > to || !clear(p, 34) || out.some((q) => Math.hypot(q.x - p.x, (q.y - p.y) / DEEP) < gap)) continue;
    out.push(p);
  }
  return out.sort((a, b) => a.y - b.y);
}
/** Points on the water near `at`, off the shore and off the courses. */
function afloat(place: Place, at: Point, wide: number, high: number, n: number, off: number, gap: number, clears = 40): Point[] {
  const { g, roll, clear } = place, out: Point[] = [];
  for (let i = 0; i < 900 && out.length < n; i++) {
    const p = { x: at.x + (roll() * 2 - 1) * wide, y: at.y + (roll() * 2 - 1) * high };
    if (readAt(g, g.inland, p.x, p.y) > -off || !clear(p, clears) || out.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < gap)) continue;
    out.push(p);
  }
  return out;
}

function lampAt(place: Place, p: THREE.Vector3, reach: number, power: number, color = "#ffb45a"): void {
  place.lamps.push({ at: p, reach, power, color: new THREE.Color(color) });
}

function town(place: Place, at: Point, n: number, s: number): void {
  const { g } = place;
  for (const p of ashore(place, at, 150, 80, n, [7, 46], s * 1.25)) {
    house(place, p, readAt(g, g.high, p.x, p.y), s * (0.85 + 0.4 * place.roll()), ["#a9b8b4", "#8fa3a8", "#b9a996"][Math.floor(place.roll() * 3)]!, ["#a24a3f", "#7d3b3c", "#35506a"][Math.floor(place.roll() * 3)]!, 1 + 0.5 * place.roll());
    if (place.roll() < 0.34) lampAt(place, onGround(p, readAt(g, g.high, p.x, p.y) + 6), 44, 0.5);
  }
}

function pines(place: Place, at: Point, wide: number, high: number, n: number, ink: string, s = 9): void {
  const { g, clay, roll } = place;
  for (const p of ashore(place, at, wide, high, n, [5, 60], 8)) {
    const { x, y, z } = onGround(p, readAt(g, g.high, p.x, p.y)), k = s * (0.7 + 0.6 * roll()), ink2 = new THREE.Color(ink).multiplyScalar(0.8 + 0.5 * roll());
    for (const [r, from, up] of [[0.46, 0.2, 0.9], [0.34, 0.75, 0.85]] as const) clay.add(new THREE.ConeGeometry(k * r, k * up, 6).rotateY(roll() * 3).translate(x, y + k * (from + up / 2), z), ink2, true);
  }
}

/** Sharp rocks that stand out of the water. */
function teeth(place: Place, all: readonly Point[], ink: string, wide: number, tall: number): void {
  for (const p of all) {
    const { x, z } = onGround(p), r = wide * (0.7 + 0.6 * place.roll()), h = tall * (0.6 + 0.7 * place.roll()), lean = (place.roll() - 0.5) * 0.35;
    place.clay.add(new THREE.CylinderGeometry(r * 0.14, r, h + 10, 6).rotateY(place.roll() * 3).rotateZ(lean).translate(x, h / 2 - 8, z), new THREE.Color(ink).multiplyScalar(0.8 + 0.4 * place.roll()), true);
    if (place.roll() < 0.6) place.clay.add(new THREE.CylinderGeometry(r * 0.1, r * 0.6, h * 0.55 + 10, 5).rotateY(place.roll() * 3).rotateZ(lean - 0.2).translate(x + r * 0.9, h * 0.27 - 7, z + r * 0.4), ink, true);
  }
}

/** A small boat with a lamp at its mast, on the water. */
function boat(s: number, hull: string, sail: string | null, lamp: boolean): THREE.Group {
  const all = new THREE.Group(), wood = new Clay();
  wood.add(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(s, s * 0.42, s * 0.36).translate(0, s * 0.24, 0), hull, true);
  wood.box("#a58d6c", 0, s * 0.24, 0, s * 1.9, s * 0.06, s * 0.6).box("#5d6f80", -s * 0.4, s * 0.42, 0, s * 0.5, s * 0.34, s * 0.4);
  wood.bar("#8b7a60", [s * 0.15, 0.2 * s, 0], [s * 0.15, s * 1.9, 0], s * 0.04);
  if (sail !== null) {
    const cloth = new THREE.BufferGeometry();
    cloth.setAttribute("position", new THREE.Float32BufferAttribute([0.2 * s, 1.85 * s, 0, 0.2 * s, 0.5 * s, 0, 1.05 * s, 0.5 * s, 0.16 * s, 0.1 * s, 1.75 * s, 0, -0.85 * s, 0.55 * s, 0.2 * s, 0.1 * s, 0.55 * s, 0], 3));
    wood.add(cloth, sail, true);
  }
  const mat = stone();
  mat.side = THREE.DoubleSide;
  all.add(wood.mesh(mat));
  if (lamp) all.add(new THREE.Mesh(new THREE.SphereGeometry(s * 0.12, 8, 6).translate(s * 0.15, s * 1.95, 0), new THREE.MeshBasicMaterial({ color: "#ffe2a0" })));
  return all;
}

/** A round arch from one pier to the other, seen from before it. */
function arch(clay: Clay, ink: string, at: Point, wide: number, high: number, thick: number, turn: number, broken: boolean): void {
  const { x, z } = onGround(at), set = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateY(turn).translate(x, 0, z), n = 9;
  for (const side of [-1, 1]) clay.add(set(new THREE.BoxGeometry(thick * 1.3, high * 0.6 + 10, thick * 1.3).translate((side * wide) / 2, high * 0.3 - 5, 0)), ink, true);
  for (let i = 0; i < (broken ? n - 4 : n); i++) {
    const a = Math.PI * (1 - (i + 0.5) / n);
    clay.add(set(new THREE.BoxGeometry(thick, (wide / 2) * (Math.PI / n) * 1.25, thick).rotateZ(a).translate((Math.cos(a) * wide) / 2, high * 0.6 + Math.sin(a) * high * 0.42, 0)), ink, true);
  }
}

function church(place: Place, at: Point, s: number, wall: string, roof: string): void {
  const { g, clay, lit } = place, foot = readAt(g, g.high, at.x, at.y), { x, z } = onGround(at);
  clay.box(wall, x, foot + s * 0.4, z, s * 1.9, s * 1.1, s * 0.9);
  clay.add(new THREE.CylinderGeometry(0.001, s * 0.82, s * 0.7, 4).rotateY(Math.PI / 4).scale(1.75, 1, 0.92).translate(x, foot + s * 1.28, z), roof, true);
  for (const [dx, h] of [[-1.05, 2.5], [1.05, 1.9]] as const) {
    clay.box(wall, x + dx * s, foot + (s * h) / 2 - 3, z, s * 0.5, s * h + 6, s * 0.5);
    clay.add(new THREE.ConeGeometry(s * 0.4, s * 1.35, 4).rotateY(Math.PI / 4).translate(x + dx * s, foot + s * (h + 0.66), z), roof, true);
    lit.add(new THREE.PlaneGeometry(s * 0.16, s * 0.34).translate(x + dx * s, foot + s * h * 0.78, z + s * 0.27), WINDOW);
  }
  for (const u of [-0.55, 0, 0.55]) lit.add(new THREE.PlaneGeometry(s * 0.2, s * 0.5).translate(x + u * s, foot + s * 0.46, z + s * 0.47), "#9fd0ff");
  lampAt(place, new THREE.Vector3(x, foot + s * 0.5, z + s * 0.6), 70, 0.5, "#8fbcff");
}

/** What the act's own places have (chart.ts, `PLACES`). */
function sights(act: number, place: Place, k: number, h: number, bobs: { it: THREE.Object3D; seed: number; by: number }[], root: THREE.Group): void {
  const { roll } = place, moor = (all: readonly Point[], s: number, hulls: readonly string[], sails: readonly (string | null)[], lamps: number): void => all.forEach((p, i) => {
    const it = boat(s * (0.85 + 0.3 * roll()), hulls[i % hulls.length]!, sails[i % sails.length]!, i < lamps);
    it.position.copy(onGround(p));
    it.rotation.y = roll() * 6.3;
    root.add(it);
    bobs.push({ it, seed: i * 1.7 + 1, by: 1.4 });
    if (i < lamps) lampAt(place, onGround(p, s * 1.9), 46, 0.55);
  });
  if (act === 1) {
    town(place, { x: 1330 * k, y: 96 }, 22, 15);
    town(place, { x: 1100 * k, y: h - 40 }, 12, 14);
    town(place, { x: 90 * k, y: h * 0.5 }, 0, 12);
    teeth(place, afloat(place, { x: 940 * k, y: 122 }, 150, 40, 11, 10, 24, 46), "#6f8b98", 10, 46);
    moor(afloat(place, { x: 1290 * k, y: 176 }, 150, 40, 3, 14, 60, 46), 17, ["#a5533f", "#4f86a3", "#6f6f86"], [null, "#e6dcb8", null], 2);
    moor(afloat(place, { x: 1060 * k, y: h - 120 }, 190, 46, 3, 16, 70, 46), 17, ["#4f86a3", "#a5533f", "#6f6f86"], ["#c9593e", null, "#d9cfae"], 1);
    for (const [x, y] of [[300, 40], [620, 40], [1560, 60], [430, h - 30], [760, h - 30], [1450, h - 40], [1660, 300], [1650, 480]] as const) pines(place, { x: x * k, y }, 170, 90, 30, "#3f8f6c", 12);
    pines(place, { x: 860 * k, y: h / 2 }, 860 * k, h / 2, 70, "#48a07a", 11);
  } else if (act === 2) {
    const [on = { x: 900 * k, y: 40 }] = ashore(place, { x: 900 * k, y: 60 }, 70, 50, 1, [16, 60], 10);
    church(place, on, 22, "#8d9ad0", "#2c3768");
    town(place, { x: 900 * k, y: 70 }, 9, 12);
    town(place, { x: 1290 * k, y: 60 }, 5, 12);
    afloat(place, { x: 1100 * k, y: h - 110 }, 210, 60, 5, 12, 56, 46).forEach((p, i) => arch(place.clay, i % 2 ? "#5d6cab" : "#7482bd", p, 34 + 10 * roll(), 46 + 16 * roll(), 7, (roll() - 0.5) * 1.1, i % 3 === 1));
    afloat(place, { x: 700 * k, y: h * 0.5 }, 760 * k, h * 0.42, 9, 14, 90, 48).forEach((p, i) => (i % 2 ? arch(place.clay, "#5d6cab", p, 26, 38, 6, (roll() - 0.5) * 1.6, true) : teeth(place, [p], "#6b7ab6", 5, 30)));
    // The bell on its rock.
    for (const p of afloat(place, { x: 1290 * k, y: 150 }, 90, 40, 1, 12, 10, 46)) {
      const { x, z } = onGround(p);
      place.clay.rock("#5d6cab", x, 0, z, 17, 9, 14, roll).bar("#c8a35c", [x - 8, 5, z], [x - 5, 34, z], 1.5).bar("#c8a35c", [x + 8, 5, z], [x + 5, 34, z], 1.5).bar("#c8a35c", [x - 6, 34, z], [x + 6, 34, z], 1.5);
      place.clay.add(new THREE.CylinderGeometry(1.6, 5.5, 10, 9).translate(x, 27, z), "#e0b765");
    }
  } else {
    // Ice, and black needles in the open.
    afloat(place, { x: 1290 * k, y: 130 }, 190, 60, 8, 10, 34, 46).forEach((p) => { const { x, z } = onGround(p), s = 10 + 12 * roll(); place.clay.rock("#e6d9f2", x, s * 0.1, z, s, s * (0.8 + 0.8 * roll()), s * 0.8, roll); });
    teeth(place, afloat(place, { x: 860 * k, y: h * 0.5 }, 830 * k, h * 0.46, 16, 12, 74, 48), "#4b3560", 9, 62);
    moor(afloat(place, { x: 1100 * k, y: h - 110 }, 200, 50, 1, 14, 60, 46), 12, ["#4a2f3a"], [null], 0);
  }
}

/** All of it. `clear`: whether a point keeps so many px from every stop and course. */
export function makeLand(act: number, seed: number, w: number, h: number, ground: Ground, beacon: { readonly at: Point; readonly high: number }, clear: (p: Point, by: number) => boolean): Land {
  const root = new THREE.Group(), clay = new Clay(), lit = new Clay(), lamps: Lamp[] = [], bobs: { it: THREE.Object3D; seed: number; by: number }[] = [];
  root.add(new THREE.Mesh(hills(act, seed, ground, w, h), stone(0.92)));
  sights(act, { g: ground, clay, lit, roll: dice(seed * 13 + act), lamps, clear }, w / 1728, h, bobs, root);
  root.add(clay.mesh(stone()), lit.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })));
  // The act's own beacon, as its fights have it on their horizon.
  const tower = makeShore(act, dice(act * 97), true, true), tip = new THREE.Box3().setFromObject(tower.root).max.y;
  // Its lamp stands that high; one with a tall roof over the lamp is made smaller, so that all of it is on the page.
  const size = Math.min(beacon.high / tower.lamp.y, (beacon.at.y - 84) / TALL / tip);
  tower.root.scale.setScalar(size);
  tower.root.position.copy(onGround(beacon.at, readAt(ground, ground.high, beacon.at.x, beacon.at.y) - [0.8, 0.1, 0.35][act - 1]! * size));
  root.add(tower.root);
  return { root, beacon: tower, lamps, bobs };
}
