// What is seen behind the trading boat, over the water: each act's own shore, small and dark, with a light or two in it.
// It is measured in her px too, and most of it stands to the right, where nothing hangs before it.

import * as THREE from "three";
import type { Act, Making } from "./shop.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { Heap, PI, abs, max, mix, sin, times } from "./cove-stuff.ts";
import { PX, on } from "./shop-plan.ts";

type Shore = (heap: Heap, roll: () => number) => void;
/** How long one of her px is so far off. */
const px = (z: number): number => (5 - z) / 5 / PX;

/** Land along the whole of the sea's edge: `high` px at most, and never none. */
function hills(heap: Heap, roll: () => number, z: number, high: number, color: string, wave: number): void {
  const N = 110, unit = px(z), tops = Array.from({ length: N + 1 }, (_, i) => high * unit * (0.4 + 0.3 * sin(i * wave + z) + 0.2 * sin(i * wave * 2.7 + 2) + 0.12 * roll()));
  heap.sheet({ color, of: "stone", rough: 1 }, N, 2, (u, v): V3 => [on(mix(-500, 2230, u), 0, z)[0], max(0.02, tops[Math.round(u * N)]!) * (1 - v) - 0.3 * v, z + 3 * v]);
}
/** A lit window, or a lamp on a quay. */
const light_ = (heap: Heap, at: V3, w: number, h: number, color = "#ffc068"): Heap => heap.add(new THREE.PlaneGeometry(w, h).translate(...at), { color, glow: 1.3, rough: 1 });

/** A harbour at night: gabled houses shoulder to shoulder on a quay, a church among them, masts before it. */
const harbour: Shore = (heap, roll) => {
  hills(heap, roll, -66, 44, "#1d3f52", 0.31);
  const z = -44, unit = px(z), wall = ["#24465a", "#1e3b4f", "#2a4d5e", "#213f55"];
  const house = (at: number, w: number, h: number, i: number): void => {
    const x = on(at, 0, z)[0], W = w * unit, H = h * unit, roof = W * (0.55 + 0.35 * roll()), deep = 1.6, back = z - 0.4 * (i % 3), s: Stuff = { color: wall[i % 4]!, of: "stone", rough: 1 };
    heap.add(new THREE.BoxGeometry(W, H, deep).translate(x, H / 2, back), s);
    heap.add(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-W * 0.56, 0), new THREE.Vector2(0, roof), new THREE.Vector2(W * 0.56, 0)]), { depth: deep, bevelEnabled: false }).translate(x, H, back - deep / 2), { ...s, color: "#183042" });
    if (i % 2 === 0) heap.add(new THREE.BoxGeometry(W * 0.13, roof * 0.7, 0.3).translate(x + W * 0.26, H + roof * 0.75, back), { ...s, color: "#183042" });
    times(3, (k) => { if (roll() < 0.42) light_(heap, [x + (k - 1) * W * 0.27, H * mix(0.35, 0.8, roll()), back + deep / 2 + 0.03], W * 0.13, W * 0.2, roll() < 0.8 ? "#ffbe66" : "#ffd99a"); });
  };
  let at = 1372, i = 0;
  while (at < 1880) { const w = mix(20, 34, roll()); house(at + w / 2, w, mix(22, 44, roll()), i++); at += w * 0.94; }
  // Single farms along the rest of the shore: one shows between two cards.
  for (const [x, w, h] of [[104, 20, 14], [356, 18, 13], [608, 22, 15], [860, 18, 12], [1116, 22, 16]] as const) house(x, w, h, i++);
  const x = on(1456, 0, z)[0], tower: Stuff = { color: "#254a5f", of: "stone", rough: 1 };
  heap.add(new THREE.BoxGeometry(17 * unit, 78 * unit, 1).translate(x, 39 * unit, z - 1.4), tower).add(new THREE.ConeGeometry(12 * unit, 46 * unit, 4).rotateY(PI / 4).translate(x, 101 * unit, z - 1.4), { ...tower, color: "#1a3346" });
  light_(heap, [x, 66 * unit, z - 0.85], 5 * unit, 9 * unit);
  heap.add(new THREE.BoxGeometry(560 * unit, 5 * unit, 1.4).translate(on(1640, 0, z)[0], 1.5 * unit, z + 1.5), { color: "#16303e", of: "stone", rough: 1 });
  for (const [mx, h] of [[1410, 60], [1424, 48], [1498, 70], [1512, 55], [1582, 62]] as const) { const [m] = on(mx, 0, z + 3); heap.limb({ color: "#0f2230", rough: 1 }, [[m, 0, z + 3], [m, h * unit, z + 3]], 0.06, 2, 4); heap.limb({ color: "#0f2230", rough: 1 }, [[m - 9 * unit, h * 0.55 * unit, z + 3], [m + 8 * unit, h * 0.7 * unit, z + 3]], 0.04, 2, 4); }
  for (const lx of [1392, 1440, 1486, 1534]) light_(heap, [on(lx, 0, z + 2.4)[0], 8 * unit, z + 2.4], 3 * unit, 3 * unit, "#ffd28a");
};

/** What still stands of a drowned town's churches: spires and a row of pointed arches, up out of the fog. */
const choir: Shore = (heap, roll) => {
  hills(heap, roll, -70, 30, "#3a4c86", 0.27);
  const z = -34, unit = px(z), stone: Stuff = { color: "#36457c", under: "#1c2450", of: "stone", rough: 1 };
  const spire = (at: number, w: number, h: number, deep: number, lean = 0): void => {
    const x = on(at, 0, z - deep)[0], k = px(z - deep), W = w * k, H = h * k;
    heap.within([x, 0, z - deep], [0, 0, lean]);
    heap.add(new THREE.BoxGeometry(W, H * 0.55, W).translate(0, H * 0.275, 0), stone).add(new THREE.ConeGeometry(W * 0.62, H * 0.5, 6).translate(0, H * 0.79, 0), stone);
    for (const s of [-1, 1]) heap.add(new THREE.ConeGeometry(W * 0.16, H * 0.2, 4).translate(s * W * 0.46, H * 0.62, W * 0.4), stone);
    heap.add(new THREE.PlaneGeometry(W * 0.26, H * 0.2).translate(0, H * 0.36, W * 0.51), { color: "#141b40", rough: 1 });
    heap.within([0, 0, 0]);
  };
  for (const [at, w, h, deep, lean] of [[1474, 24, 150, 6, 0.02], [1532, 17, 96, 10, -0.03], [1412, 15, 84, 12, 0.05], [1600, 22, 130, 14, 0], [360, 12, 90, 12, -0.03], [610, 11, 66, 16, 0.02], [861, 12, 84, 14, 0.04], [1116, 13, 104, 10, -0.02], [104, 14, 110, 8, 0.03]] as const) spire(at, w, h, deep, lean);
  // The arches of a nave, their feet in the sea.
  times(7, (i) => {
    const x = on(1392 + i * 32, 0, z)[0], w = 13 * unit, h = (34 + 7 * abs(sin(i * 2.1))) * unit, arch = new THREE.Shape();
    arch.moveTo(-w * 1.24, -1).lineTo(-w * 1.24, h * 1.5).lineTo(w * 1.24, h * (1.5 - 0.3 * (i % 3 === 2 ? 1 : 0))).lineTo(w * 1.24, -1).lineTo(w * 0.8, -1).lineTo(w * 0.8, h * 0.7).quadraticCurveTo(w * 0.7, h * 1.05, 0, h * 1.25).quadraticCurveTo(-w * 0.7, h * 1.05, -w * 0.8, h * 0.7).lineTo(-w * 0.8, -1);
    heap.add(new THREE.ExtrudeGeometry(arch, { depth: 0.6, bevelEnabled: false, curveSegments: 5 }).translate(x, 0, z), stone);
  });
  for (const [at, y] of [[1474, 62], [1600, 50], [1116, 44]] as const) light_(heap, [on(at, 0, z - 4)[0], y * px(z - 4), z - 4], 3.4 * unit, 6 * unit, "#b9d6ff");
};

/** Black needles of rock along the deep, and a mountain that still glows. */
const needles: Shore = (heap, roll) => {
  hills(heap, roll, -72, 40, "#3d2144", 0.36);
  const z = -38, rock: Stuff = { color: "#35203f", under: "#170d1f", of: "stone", rough: 1 };
  const needle = (at: number, w: number, h: number, deep: number): void => {
    const k = px(z - deep), x = on(at, 0, z - deep)[0], n = 3;
    times(n, (i) => { const g = new THREE.CylinderGeometry(w * k * (0.16 + 0.1 * roll()), w * k * (0.42 - 0.08 * i), h * k * (1 - 0.26 * i), 6).rotateY(roll() * 3).rotateZ(0.05 * (roll() - 0.5)).translate(x + (i - 0.8) * w * k * 0.42, h * k * (0.5 - 0.13 * i), z - deep + i * 0.5); heap.add(g, rock); });
  };
  for (const [at, w, h, deep] of [[1404, 30, 80, 6], [1450, 40, 132, 9], [1506, 30, 84, 3], [1560, 44, 118, 12], [1624, 40, 96, 6], [1700, 46, 150, 10], [104, 22, 84, 8], [358, 18, 74, 8], [610, 18, 60, 10], [862, 16, 82, 8], [1114, 22, 100, 9]] as const) needle(at, w, h, deep);
  const m = -68, k = px(m), x = on(1500, 0, m)[0];
  heap.sheet({ color: "#432546", under: "#1c0f22", of: "stone", rough: 1 }, 30, 6, (u, v) => { const a = mix(-1, 1, u), top = 128 * k * max(0, 1 - abs(a) ** 0.8) * (1 + 0.05 * sin(u * 40)); return [x + a * 190 * k, Math.min(top, 104 * k) * (1 - v), m + 6 * v]; });
  heap.add(new THREE.PlaneGeometry(38 * k, 3 * k).translate(x, 103 * k, m + 0.5), { color: "#ff6a34", glow: 1.2, rough: 1 });
};

const SHORES: Readonly<Record<Act, Shore>> = { 1: harbour, 2: choir, 3: needles };
export function farOf({ act, far, stuff, roll }: Making): void {
  const heap = new Heap();
  SHORES[act](heap, roll);
  far.add(heap.mesh(stuff.plain, false));
}
