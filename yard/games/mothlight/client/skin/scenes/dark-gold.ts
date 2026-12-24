// What there is to be found in the dark water: buttons, which are its money, and the chest they are kept in.

import * as THREE from "three";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { Heap, PI, TAU, cos, hypot, max, mix, sin, times } from "./cove-stuff.ts";

const GILT = ["#f0a02e", "#e08a20", "#f7b545", "#d17c1e"] as const;

/** A button with its rim, its hollow and its four holes: its middle, how it is turned, how large. */
export function button(heap: Heap, at: V3, turn: V3, r: number, i = 0, fine = 26, glow = 0.05, metal = 0.55): void {
  const was = heap.place.clone(), gilt: Stuff = { color: GILT[i % GILT.length]!, rough: 0.34, metal, glow };
  heap.place = was.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn, "YXZ")), new THREE.Vector3(r, r, r)));
  heap.turned(gilt, [[0, 0.02], [0.58, 0.02], [0.7, 0.05], [0.78, 0.115], [0.86, 0.14], [0.95, 0.12], [1, 0.05], [1, -0.05], [0.94, -0.1], [0, -0.1]], 0, 0, 0, fine);
  // The holes lie on it as four dark rounds: nobody sees through them.
  const near = fine > 15;
  for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { heap.turned({ color: "#3a1c0a", rough: 0.9 }, [[0, 0.028], [0.115, 0.028]], x * 0.24, 0, z * 0.24, near ? 9 : 5); if (near) heap.turned({ ...gilt, glow: glow * 0.5 }, [[0.105, 0.024], [0.125, 0.045], [0.15, 0.022]], x * 0.24, 0, z * 0.24, 9); }
  heap.place = was;
}

/** A heap of them, `wide` and `deep` to each side of its middle and `high` in it. */
export function buttons(heap: Heap, [x, y, z]: V3, wide: number, deep: number, high: number, r: number, n: number, roll: () => number, fine = 14, glow = 0.05): void {
  times(n, (i) => {
    const k = Math.sqrt((i + 0.5) / n), a = i * 2.39996, dx = wide * k * cos(a), dz = deep * k * sin(a), up = high * max(0, 1 - hypot(dx / wide, dz / deep) ** 2);
    button(heap, [x + dx, y + up + 0.3 * r * roll(), z + dz], [0.5 * (roll() - 0.35) + (0.7 * high * dz) / deep, roll() * TAU, 0.5 * (roll() - 0.5) - (0.7 * high * dx) / wide], r * mix(0.85, 1.15, roll()), i, fine, glow);
  });
}

/** An old chest, open: its middle at the floor, along x; `wide`, `high` without its lid and `deep`. */
export function chest(heap: Heap, wide: number, high: number, deep: number, opens = 1.95): void {
  const was = heap.place.clone(), wood: Stuff = { color: "#7a4a2c", under: "#38190e", of: "wood", rough: 0.7 }, iron: Stuff = { color: "#5a4c48", rough: 0.42, metal: 0.7 };
  const at = (p: V3, turn: V3 = [0, 0, 0]) => { heap.place = was.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn, "YXZ")), new THREE.Vector3(1, 1, 1))); return heap; };
  const h = high / 3;
  times(3, (i) => { for (const s of [-1, 1]) { at([0, h * (i + 0.5), (s * deep) / 2]).board(wood, wide, h - 0.006, 0.03, i * 2 + s); at([(s * wide) / 2, h * (i + 0.5), 0], [0, PI / 2, 0]).board(wood, deep, h - 0.006, 0.03, i * 3 + s + 7); } });
  at([0, 0.02, 0], [PI / 2, 0, 0]).board(wood, wide, deep, 0.03, 5);
  for (const x of [-0.36, 0.36]) for (const s of [-1, 1]) at([x * wide, high / 2, s * (deep / 2 + 0.018)], [0, 0, PI / 2]).board(iron, high + 0.01, 0.05, 0.012, 1);
  at([0, high - 0.05, deep / 2 + 0.024]).board(iron, 0.1, 0.12, 0.016, 2);
  // Its lid stands open behind it: half a barrel.
  const lid = (u: number, v: number, by: number): V3 => { const a = PI * u, r = deep / 2 + by; return [(v - 0.5) * wide, r * 0.72 * sin(a), deep / 2 - r * cos(a)]; };
  at([0, high, -deep / 2], [-opens, 0, 0]).sheet(wood, 10, 4, (u, v) => lid(u, v, 0), (_x, _y, _z, u, v) => [v * wide, u * deep * 1.5, 0]).sheet({ ...wood, color: "#5b3420" }, 10, 4, (u, v) => lid(u, v, -0.022), (_x, _y, _z, u, v) => [v * wide + 3, u * deep * 1.5, 0]);
  for (const s of [0, 1]) heap.sheet(wood, 10, 1, (u, v) => { const [, y, z] = lid(u, s, 0); return [(s - 0.5) * wide, y * v, z]; });
  for (const x of [0.12, 0.88]) heap.sheet(iron, 10, 1, (u, v) => { const [, y, z] = lid(u, 0, 0.008); return [(x - 0.5 + (v - 0.5) * 0.06) * wide, y, z]; });
  heap.place = was;
}
