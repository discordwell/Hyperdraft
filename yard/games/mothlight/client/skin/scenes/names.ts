// The Names on the Wall: a wall of niches, and in each of them the one thing a keeper left, over his name. One is empty,
// and Pip holds his lantern up to it.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { flames, shafts } from "./cove-air.ts";
import { Heap, PI, TAU, abs, cos, floor, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { THINGS, lantern } from "./cove-things.ts";
import { hewn } from "./gap.ts";
import type { Making, Scene } from "./scene.ts";

/** A course of the wall; a niche: half as wide as it is, how high it goes up straight, and how far in. */
const COURSE = 0.25, W = 0.33, UP = 0.42, DEEP = 0.46;
type Niche = { readonly x: number; readonly y: number };
const niche = (x: number, y: number): Niche => ({ x, y });
/** The one with nothing in it, and all the others, each with what is in it. */
const OURS = niche(0.46, 1.75);
const LOW = 0.75, MID = 1.75, TOP = 2.75;
const HAD: readonly (readonly [Niche, (heap: Heap, it: Making) => void])[] = [
  [niche(-2.2, TOP), cap], [niche(-1.12, TOP), dead], [niche(-0.04, TOP), clock], [niche(1.04, TOP), toy], [niche(2.12, TOP), vase],
  [niche(-2.26, MID), books], [niche(-1.18, MID), bottle], [niche(1.58, MID), key], [niche(2.66, MID), cap],
  [niche(-1.62, LOW), shell], [niche(-0.5, LOW), glasses], [niche(0.62, LOW), vase], [niche(1.72, LOW), clock],
];
const ALL = [OURS, ...HAD.map(([n]) => n)];
/** Half the breadth of the hole of a niche, `h` over its floor. */
const half = (h: number): number => (h < 0 || h >= UP + W ? 0 : h <= UP ? W : Math.sqrt(W * W - (h - UP) ** 2));

const TONES = ["#6f6478", "#64596f", "#7a6d7e", "#5b5268", "#756a72", "#685f78"] as const;
const stone: Stuff = { color: "#6f6478", under: "#2f2838", of: "stone", rough: 0.88 };

/** The wall, course over course, left open where the niches are. */
function wall(low: number, high: number) {
  return ({ put, roll }: Making): void => {
    const heap = new Heap();
    for (let c = low; c < high; c++) {
      const y = c * COURSE, holes = ALL.flatMap((n) => { const w = max(half(y + 0.01 - n.y), half(y + COURSE - 0.01 - n.y)); return w > 0 ? [[n.x - w - 0.05, n.x + w + 0.05] as const] : y === n.y - COURSE ? [[n.x - 0.47, n.x + 0.47] as const] : []; }).sort((a, b) => a[0] - b[0]);
      let from = -4.3 + 0.4 * roll();
      for (const [a, b] of [...holes, [9.5, 9.5] as const]) {
        let x = from;
        while (x < a - 0.02) {
          let w = (x > 3 ? 0.7 : 0.4) + 0.4 * roll();
          if (a - x - w < 0.24) w = a - x > 0.85 ? (a - x) / 2 : a - x;
          const far = x > 2.4 || x < -3, tint = new THREE.Color(TONES[floor(roll() * TONES.length)]!).multiplyScalar(0.82 + 0.3 * roll());
          hewn(heap, [x + w / 2, y + COURSE / 2, -0.09 + 0.022 * (roll() - 0.5)], [w - 0.014, COURSE - 0.014, 0.18], c * 5.3 + x * 2.7, `#${tint.getHexString()}`, 0, [0, 0, 0], far ? [2, 1, 1] : [5, 3, 1]);
          x += w;
        }
        from = b;
      }
    }
    put(heap, { casts: false, near: true });
  };
}
/** What is between the stones: one sheet with the niches cut out of it. It is this that throws the wall's shadow into them. */
function mortar({ put }: Making): void {
  const heap = new Heap(), all = new THREE.Shape([[-5, -0.1], [10, -0.1], [10, 5.2], [-5, 5.2]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const { x, y } of ALL) { const hole = new THREE.Path(); hole.moveTo(x - W, y).lineTo(x + W, y).lineTo(x + W, y + UP).absarc(x, y + UP, W, 0, PI, false).lineTo(x - W, y); all.holes.push(hole); }
  heap.add(new THREE.ShapeGeometry(all, 7).translate(0, 0, -0.035), { color: "#2b2433", of: "stone", rough: 1 });
  put(heap, { near: true });
}
/** Round each niche its arch, stone by stone, its sill, the stone its name is cut in; and the hollow of it. */
function niches(from: number, to: number) {
  return ({ put, roll }: Making): void => {
    const heap = new Heap(), sills = new Heap(), within = new Heap();
    ALL.slice(from, to).forEach(({ x, y }, k) => {
      const seed = (from + k) * 3.7, tint = (by = 1) => `#${new THREE.Color(TONES[floor(roll() * TONES.length)]!).lerp(new THREE.Color("#a08e8c"), 0.42).multiplyScalar(by * (0.9 + 0.2 * roll())).getHexString()}`, R = W + 0.062, far = x > 2.4, cuts: V3 = far ? [2, 1, 1] : [3, 3, 2];
      times(9, (i) => { const a = ((i + 0.5) / 9) * PI, key = i === 4; hewn(heap, [x + (R + (key ? 0.018 : 0)) * cos(a), y + UP + (R + (key ? 0.018 : 0)) * sin(a), -0.045 + (key ? 0.03 : 0)], [key ? 0.17 : 0.135, 0.137, 0.19], seed + i, tint(), 0, [0, 0, a], cuts); });
      for (const s of [-1, 1] as const) for (const [at, high] of [[0.13, 0.25], [0.335, 0.155]] as const) hewn(heap, [x + s * R, y + at, -0.045], [0.135, high - 0.008, 0.19], seed + at * 31 + s, tint(), 0, [0, 0, 0], cuts);
      hewn(sills, [x, y - 0.036, 0.01], [2 * W + 0.36, 0.078, 0.36], seed + 1.3, tint(1.1), 0, [0, 0, 0], far ? [3, 1, 1] : [12, 2, 5]);
      hewn(heap, [x, y - 0.163, -0.08], [0.93, 0.165, 0.19], seed + 2.1, tint(1.02), 0, [0, 0, 0], far ? [2, 1, 1] : [8, 3, 1]);
      // Its hollow goes round at the back.
      const line = [...times_(5, (i): readonly [number, number] => [-W, (i / 5) * UP]), ...times_(15, (i): readonly [number, number] => { const a = PI - (i / 14) * PI; return [W * cos(a), UP + W * sin(a)]; }), ...times_(5, (i): readonly [number, number] => [W, UP * (1 - (i + 1) / 5)])];
      within.sheet({ color: "#5d5164", under: "#241d2d", of: "stone", rough: 0.95 }, line.length - 1, 7, (u, v) => { const [a, b] = line[Math.round(u * (line.length - 1))]!, back = max(0, v * 7 - 3) / 4, k = Math.cos(back * PI * 0.5), z = v * 7 < 3 ? (-v * 7 / 3) * (DEEP * 0.45) : -DEEP * (0.45 + 0.55 * sin(back * PI * 0.5)); return [x + a * k, y + mix(0.2, b, k) * (b === 0 ? 0 : 1), z]; }, (px, py, pz) => [px * 1.3, py * 1.3, pz]);
      within.sheet({ color: "#6a5d6c", under: "#2b2331", of: "stone", rough: 0.9 }, 6, 4, (u, v) => [x + mix(-W, W, u), y + 0.003, -DEEP * v], (px, _y, pz) => [px, pz, 0]);
    });
    put(heap, { near: true, casts: false });
    put(sills, { near: true, casts: 0.17 });
    put(within, { near: true, casts: false });
  };
}
const times_ = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));

// ---- What they left. Each stands at 0, in the middle of its niche.
const brass = THINGS.brass, iron = THINGS.iron;
function cap(heap: Heap): void {
  const cloth: Stuff = { color: "#2c3a5e", under: "#151b30", of: "cloth", rough: 0.9 }, base = heap.place.clone();
  heap.sheet(cloth, 28, 9, (u, v): V3 => { const a = u * TAU, r = [0.155, 0.158, 0.168, 0.2, 0.215, 0.2, 0.14, 0.07, 0.02, 0][Math.round(v * 9)]!, h = [0, 0.05, 0.075, 0.1, 0.128, 0.15, 0.162, 0.166, 0.168, 0.168][Math.round(v * 9)]!; return [r * sin(a), h + 0.035 * (r / 0.2) * -cos(a) * ramp(h, 0.06, 0.14) + 0.006 * sin(a * 5) * ramp(h, 0.1, 0.16), r * 0.86 * cos(a)]; }, undefined, true);
  heap.sheet({ color: "#15161f", rough: 0.25 }, 20, 6, (u, v): V3 => { const a = mix(-1.25, 1.25, u), r = 0.155 + 0.115 * v * cos(a * 0.9) ** 0.7; return [r * sin(a), 0.028 - 0.05 * v ** 1.6 * cos(a), r * 0.9 * cos(a)]; });
  heap.limb(brass, times_(9, (i): V3 => { const a = mix(-1.2, 1.2, i / 8); return [0.163 * sin(a), 0.046, 0.143 * cos(a) + 0.005]; }), 0.009, 16, 5);
  heap.add(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 16).rotateX(PI / 2).translate(0, 0.09, 0.158), brass);
  heap.place = base;
}
function dead(heap: Heap): void {
  const base = heap.place.clone();
  heap.place = base.clone().multiply(new THREE.Matrix4().makeRotationY(0.4)).multiply(new THREE.Matrix4().makeScale(0.72, 0.72, 0.72)).multiply(new THREE.Matrix4().makeTranslation(0, 0.65, 0));
  lantern(heap);
  heap.add(new THREE.CylinderGeometry(0.118, 0.114, 0.28, 20, 1, true).translate(0, -0.43, 0), { color: "#1c2430", rough: 0.12, metal: 0.5 });
  heap.place = base;
}
function clock(heap: Heap): void {
  const wood: Stuff = { color: "#7a4a2c", under: "#3d2113", of: "wood", rough: 0.5 };
  heap.add(new THREE.BoxGeometry(0.34, 0.035, 0.15, 6, 1, 3).translate(0, 0.018, 0), wood);
  heap.sheet(wood, 24, 1, (u, v): V3 => { const a = u * TAU; return [0.165 * cos(a), 0.2 + 0.165 * sin(a), mix(0.06, -0.06, v)]; }, (_x, _y, z, u) => [u * 1.2, z, 0.2], true);
  heap.add(new THREE.TorusGeometry(0.155, 0.018, 8, 36).translate(0, 0.2, 0.062), brass);
  heap.add(new THREE.CircleGeometry(0.15, 32).translate(0, 0.2, 0.058), { color: "#e9dcc0", rough: 0.5 });
  times(12, (i) => { const a = (i / 12) * TAU; heap.add(new THREE.BoxGeometry(0.008, i % 3 === 0 ? 0.03 : 0.018, 0.004).translate(0, 0.126, 0).rotateZ(a).translate(0, 0.2, 0.062), { color: "#2a1f28", rough: 0.6 }); });
  for (const [long, a, w] of [[0.075, 0.9, 0.012], [0.112, -0.5, 0.008]] as const) heap.add(new THREE.BoxGeometry(w, long, 0.005).translate(0, long / 2 - 0.012, 0).rotateZ(-a).translate(0, 0.2, 0.068), { color: "#1d1620", rough: 0.4 });
  heap.ball(brass, [0, 0.2, 0.07], 0.012);
}
function shell(heap: Heap): void {
  // A great whelk standing on its mouth, its spire up.
  const pale: Stuff = { color: "#d8b7a8", under: "#8a5a5c", of: "stone", rough: 0.4 }, base = heap.place.clone();
  heap.place = base.clone().multiply(new THREE.Matrix4().makeTranslation(0.0, 0.2, 0)).multiply(new THREE.Matrix4().makeRotationZ(0.3)).multiply(new THREE.Matrix4().makeRotationY(0.5));
  heap.sheet(pale, 14, 120, (u, v): V3 => { const a = v * TAU * 4.4, grow = 0.012 + 0.098 * v ** 1.7, R = grow * 0.72, t = u * TAU, knob = 1 + 0.13 * max(0, sin(a * 3.5)) ** 3 * max(0, cos(t - 0.9)) * v; return [(R + grow * knob * cos(t)) * cos(a), 0.24 - 0.36 * v ** 1.15 + grow * 1.35 * sin(t) * knob, (R + grow * knob * cos(t)) * sin(a)]; }, (_x, _y, _z, u, v) => [v * 9, u * 0.6, 0], true, (u, v) => (sin(u * 30 + v * 9) > 0.55 ? "#a9685e" : "#ead2bf"));
  heap.limb({ color: "#e8a996", rough: 0.3 }, times_(12, (i): V3 => { const a = (i / 11) * 5.2 - 0.6; return [0.105 + 0.062 * cos(a), -0.12 + 0.125 * sin(a), 0.055 - 0.02 * cos(a)]; }), 0.017, 28, 7);
  heap.place = base;
}
function books(heap: Heap): void {
  const base = heap.place.clone();
  [["#7d3b38", 0.4, 0.062, 0.05], ["#3d5a5c", 0.36, 0.05, -0.16], ["#8a6a34", 0.32, 0.066, 0.12]].reduce((y, [color, w, h, turn]) => {
    heap.place = base.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0)).multiply(new THREE.Matrix4().makeRotationY(turn as number));
    const [a, b] = [w as number, h as number], cover: Stuff = { color: color as string, of: "cloth", rough: 0.7 };
    heap.add(new THREE.BoxGeometry(a - 0.02, b - 0.016, 0.24).translate(0.004, b / 2, 0), { color: "#d9c9a8", under: "#8d7a5a", of: "wood", rough: 0.9 }, (px, py, pz) => [px, py * 9, pz]);
    for (const q of [0.004, b - 0.004]) heap.add(new THREE.BoxGeometry(a, 0.009, 0.262).translate(0, q, 0), cover);
    heap.sheet(cover, 6, 1, (u, v): V3 => { const t = (u - 0.5) * PI; return [mix(-a / 2, a / 2, v), b / 2 + (b / 2) * sin(t), 0.128 + 0.014 * cos(t)]; });
    return y + b;
  }, 0);
  heap.place = base;
  heap.sheet({ color: "#c2472f", of: "cloth", rough: 0.7, thin: 0.4 }, 2, 14, (u, v): V3 => [0.09 + 0.022 * (u - 0.5) + 0.02 * sin(v * 5), 0.11 - 0.2 * v ** 1.3, 0.145 + 0.045 * ramp(v, 0, 0.3) + 0.012 * sin(v * 9)]);
}
function bottle(heap: Heap): void {
  heap.turned({ color: "#2f6a58", rough: 0.1, metal: 0.25 }, [[0, 0.004], [0.08, 0.004], [0.088, 0.02], [0.088, 0.21], [0.07, 0.265], [0.034, 0.3], [0.031, 0.38], [0.042, 0.385], [0.042, 0.41], [0.03, 0.412]], -0.05, 0, 0, 24);
  stub(heap, -0.05, 0.4, 0, 0.12, 0.028);
  // A letter against it.
  heap.sheet({ color: "#e4d3ae", under: "#a08a63", of: "cloth", rough: 0.9, thin: 0.5 }, 6, 6, (u, v): V3 => [0.07 + 0.17 * u, 0.215 * (1 - v) + 0.012 * u, -0.02 + 0.09 * v + 0.012 * sin(u * 3)]);
  heap.ball({ color: "#9c2f2a", rough: 0.35 }, [0.155, 0.11, 0.045], 0.02, 0.02, 0.008, 10);
}
function key(heap: Heap): void {
  const old: Stuff = { color: "#a57a3c", rough: 0.42, metal: 0.8 }, base = heap.place.clone();
  heap.place = base.clone().multiply(new THREE.Matrix4().makeTranslation(-0.02, 0.27, -0.02)).multiply(new THREE.Matrix4().makeRotationZ(-0.72)).multiply(new THREE.Matrix4().makeRotationX(-0.35));
  heap.add(new THREE.TorusGeometry(0.075, 0.018, 10, 30).translate(0, 0.19, 0), old);
  heap.limb(old, [[0, 0.115, 0], [0, 0, 0], [0, -0.2, 0]], 0.016, 8, 10);
  for (const y of [0.1, 0.075]) heap.add(new THREE.TorusGeometry(0.02, 0.009, 8, 18).rotateX(PI / 2).translate(0, y, 0), old);
  for (const [y, w] of [[-0.13, 0.07], [-0.165, 0.05], [-0.19, 0.08]] as const) heap.add(new THREE.BoxGeometry(w, 0.022, 0.014).translate(w / 2, y, 0), old);
  heap.place = base;
}
function glasses(heap: Heap): void {
  heap.sheet({ color: "#d9c69f", under: "#927c56", of: "cloth", rough: 0.92, thin: 0.2 }, 10, 6, (u, v): V3 => [mix(-0.2, 0.2, u), 0.012 + 0.02 * abs(sin(u * PI * 1.5)) * (1 - 0.5 * v), mix(-0.09, 0.13, v) + 0.03 * u]);
  for (const s of [-1, 1]) {
    heap.add(new THREE.TorusGeometry(0.062, 0.008, 8, 28).rotateX(-0.5).translate(s * 0.082, 0.1, 0.05), brass);
    heap.add(new THREE.CircleGeometry(0.056, 24).rotateX(-0.5).translate(s * 0.082, 0.1, 0.05), { color: "#4a5a74", rough: 0.06, metal: 0.6 });
    heap.limb(brass, [[s * 0.144, 0.105, 0.05], [s * 0.15, 0.075, -0.05], [s * 0.13, 0.035, -0.12]], 0.006, 8, 5);
  }
  heap.limb(brass, [[-0.022, 0.105, 0.052], [0, 0.118, 0.055], [0.022, 0.105, 0.052]], 0.006, 6, 5);
}
/** Tall, straight and without a handle: nothing in any picture is a kettle, or looks like one when it is small (as asked, 2026-12-25). */
function vase(heap: Heap): void {
  heap.turned({ color: "#7f8a9a", rough: 0.32 }, [[0, 0.004], [0.062, 0.004], [0.07, 0.02], [0.078, 0.12], [0.072, 0.2], [0.05, 0.244], [0.05, 0.262], [0.064, 0.285], [0.056, 0.285], [0.042, 0.25], [0, 0.22]], 0, 0, 0, 28);
  // What was put in it is long dry.
  times(5, (i) => { const a = i * 1.9, x = 0.05 * cos(a), z = 0.04 * sin(a), top: V3 = [x * 3.4, 0.44 + 0.03 * sin(i * 3), z * 3]; heap.limb({ color: "#6d5a3c", rough: 0.9 }, [[x * 0.4, 0.23, z * 0.4], [x * 1.6, 0.36, z * 1.4], top], 0.005, 6, 4); heap.ball({ color: "#b98a5a", of: "wool", rough: 0.95 }, top, 0.022, 0.03, 0.022, 8); });
}
function toy(heap: Heap): void {
  const wood: Stuff = { color: "#a3683a", under: "#5b3319", of: "wood", rough: 0.55 };
  heap.sheet(wood, 24, 8, (u, v): V3 => { const t = u * 2 - 1, b = 0.078 * (1 - abs(t) ** 2.6), a = mix(-PI / 2, PI / 2, v); return [t * 0.22 + 0.02 * t ** 3, 0.085 + 0.03 * t * t - 0.07 * cos(a) * (1 - 0.5 * t ** 4), b * sin(a)]; }, (_x, _y, _z, u, v) => [u * 0.6, v * 0.2, 0]);
  heap.sheet({ ...wood, color: "#c08a55" }, 16, 2, (u, v): V3 => { const t = u * 2 - 1, b = 0.078 * (1 - abs(t) ** 2.6); return [t * 0.21, 0.078 + 0.03 * t * t, mix(-b, b, v)]; });
  heap.limb(wood, [[0.01, 0.07, 0], [0.012, 0.47, 0]], 0.008, 4, 6);
  heap.sheet({ color: "#e9dcc3", under: "#b8a582", of: "cloth", rough: 0.9, thin: 0.6 }, 8, 8, (u, v): V3 => [0.02 + 0.19 * u * v, 0.45 - 0.33 * v, 0.045 * sin(u * PI * 0.8) * v]);
  heap.sheet({ color: "#c9603f", of: "cloth", rough: 0.9, thin: 0.6 }, 6, 8, (u, v): V3 => [-0.005 - 0.15 * u * v, 0.43 - 0.3 * v, 0.035 * sin(u * PI * 0.8) * v]);
}
/** What is left of a candle, with what ran down it. */
function stub(heap: Heap, x: number, y: number, z: number, high: number, r: number): void {
  const wax: Stuff = { color: "#e2d2b4", under: "#b79f78", of: "cloth", rough: 0.6, thin: 0.45 };
  heap.turned(wax, [[r * 1.7, 0], [r * 1.35, 0.008], [r * 1.05, 0.02], [r, high * 0.6], [r * 1.02, high - 0.006], [r * 0.8, high], [r * 0.3, high - 0.012], [0, high - 0.012]], x, y, z, 14);
  times(3, (i) => { const a = i * 2.3 + x * 9, down = high * (0.35 + 0.18 * i); heap.limb(wax, [[x + r * cos(a), y + high - 0.004, z + r * sin(a)], [x + r * 1.08 * cos(a), y + high - down * 0.6, z + r * 1.08 * sin(a)], [x + r * 1.1 * cos(a), y + high - down, z + r * 1.1 * sin(a)]], (t) => r * (0.2 + 0.12 * t), 6, 6); });
  heap.limb({ color: "#17121a", rough: 1 }, [[x, y + high - 0.014, z], [x + 0.003, y + high + 0.016, z]], 0.003, 2, 4);
}
/** Where a stub of a candle stands by them: over which niche's floor, and how high it still is. */
const STUBS: readonly (readonly [x: number, y: number, z: number, high: number])[] = [
  [-1.93, TOP, 0.05, 0.1], [0.24, TOP, 0.06, 0.13], [0.2, TOP, -0.02, 0.07], [1.86, TOP, 0.04, 0.12], [-2.0, MID, 0.06, 0.08], [-0.92, MID, 0.05, 0.13], [1.31, MID, 0.05, 0.1], [2.4, MID, 0.05, 0.12], [-1.36, LOW, 0.06, 0.12], [-1.3, LOW, -0.03, 0.06], [-0.78, LOW, 0.06, 0.09], [0.9, LOW, 0.05, 0.13], [1.44, LOW, 0.06, 0.08],
];
function things(from: number, to: number) {
  return (it: Making): void => {
    const heap = new Heap();
    HAD.slice(from, to).forEach(([{ x, y }, make], i) => { heap.within([x + 0.02 * sin(i * 5 + from), y + 0.004, -0.17], [0, 0.22 * sin(i * 3.1 + from * 2) - 0.1 * x, 0]); make(heap, it); });
    heap.within([0, 0, 0]);
    it.put(heap, { near: true });
  };
}

/** The names: not letters any more, the scratches of a hand. `cut` puts one under a niche. */
function cut(heap: Heap, { x, y }: Niche, seed: number, color: string, glow = 0): void {
  const strokes: readonly (readonly (readonly [number, number])[])[] = [[[0, 0], [0.018, 0.07], [0.036, 0]], [[0, 0], [0, 0.07], [0.028, 0.055], [0, 0.034]], [[0, 0.07], [0, 0], [0.028, 0]], [[0.03, 0.06], [0.004, 0.066], [0, 0.02], [0.03, 0.004]], [[0, 0], [0, 0.07], [0.032, 0], [0.032, 0.07]], [[0, 0.07], [0.034, 0.07], [0.016, 0.07], [0.016, 0]], [[0, 0], [0, 0.07], [0, 0.036], [0.03, 0.036], [0.03, 0.07], [0.03, 0]]];
  const n = 6 + floor(3 * abs(sin(seed * 5.1))), wide = n * 0.058;
  times(n, (i) => { const pick = strokes[floor(abs(sin(seed * 12.9 + i * 7.3)) * 6.99)]!, lean = 0.012 * sin(seed + i * 2); heap.limb({ color, rough: 1, glow }, pick.flatMap(([a, b], k): V3[] => { const p: V3 = [x - wide / 2 + i * 0.058 + a + lean * (b / 0.07), y - 0.2 + b * 1.02 + 0.004 * sin(i * 3 + seed), 0.0195]; return k === 0 ? [p] : [p]; }), 0.0052, pick.length * 4, 4); });
}
function said({ put }: Making): void {
  const heap = new Heap();
  HAD.forEach(([n], i) => { if (n.x < 2.4) { cut(heap, n, i + 1, "#120c18"); cut(heap, { x: n.x + 0.004, y: n.y - 0.006 }, i + 1, "#a08a94"); } });
  put(heap, { near: true, casts: false });
}

/** What Pip leaves: his name, cut as we look, a card, or all his buttons. */
function left({ near, stuff, onFrame, light }: Making): void {
  const name = new Heap(), card = new Heap(), gold = new Heap(), n = 30;
  cut(name, OURS, 4.4, "#ffcf86", 1.4);
  card.within([OURS.x + 0.02, OURS.y + 0.2, -0.17], [-0.2, 0.16, 0.03]);
  card.add(new THREE.BoxGeometry(0.27, 0.38, 0.008), { color: "#f0e3c4", rough: 0.6 }).add(new THREE.BoxGeometry(0.225, 0.16, 0.01).translate(0, 0.075, 0.001), { color: "#5a3d8a", rough: 0.5 }).add(new THREE.CircleGeometry(0.05, 20).translate(0.03, 0.085, 0.008), { color: "#ffd98a", rough: 0.5, glow: 0.3 });
  times(4, (i) => card.add(new THREE.BoxGeometry(0.17 - 0.03 * (i % 2), 0.01, 0.002).translate(0, -0.05 - i * 0.032, 0.006), { color: "#8a7560", rough: 0.9 }));
  times(n, (i) => {
    const a = i * 2.4, r = 0.17 * Math.sqrt(1 - i / n), y = 0.016 + 0.1 * (i / n) ** 1.2;
    gold.within([OURS.x + r * 1.25 * cos(a), OURS.y + y, -0.16 + r * 0.7 * sin(a)], [0.5 * sin(i * 3), a, 0.5 * cos(i * 5)]);
    gold.add(new THREE.CylinderGeometry(0.043, 0.043, 0.014, 14), { color: ["#d49a72", "#e6c08a", "#c07a5c"][i % 3]!, rough: 0.34, metal: 0.35 });
    for (const [p, q] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) gold.add(new THREE.CylinderGeometry(0.006, 0.006, 0.016, 5).translate(p * 0.012, 0, q * 0.012), { color: "#3a2020", rough: 1 });
  });
  const all = [name, card, gold].map((h) => { const m = h.mesh(stuff(), h === card); near.add(m); return m; }), whole = all.map((m) => m.geometry.index!.count), fires = flames(light, STUBS.map(([x, y, z, high]) => [x, y + high + 0.012, z, 0.075]));
  let lit = 0;
  const sized = fires.onBeforeRender;
  fires.onBeforeRender = (...a) => { sized(...a); (fires.material as THREE.ShaderMaterial).uniforms["scale"]!.value *= lit; };
  near.add(fires);
  onFrame(({ did }) => {
    const [scratch, put, pay] = [did("name", 260, 900), did("card", 540, 600), did("gold", 200, 700)];
    all[0]!.geometry.setDrawRange(0, floor((whole[0]! / 6) * scratch) * 6);
    all[1]!.visible = put > 0;
    all[2]!.geometry.setDrawRange(0, floor(n * pay) * (whole[2]! / n));
    // The candles by them catch, for one more keeper.
    lit = did("name", 420, 1250);
    fires.visible = lit > 0.01;
  });
}

/** The floor before it, and what the keepers' own have brought there since. */
function ground({ put, roll }: Making): void {
  const heap = new Heap();
  for (let j = 0; j < 4; j++) for (let x = -4 + 0.5 * roll(); x < 9;) { const w = (x > 3 ? 1.3 : 0.7) + 0.5 * roll(), tint = new THREE.Color(TONES[floor(roll() * 6)]!).multiplyScalar(0.6 + 0.2 * roll()); hewn(heap, [x + w / 2, -0.09 + 0.012 * roll(), 0.42 + j * 0.62], [w - 0.02, 0.16, 0.6], x * 3 + j, `#${tint.getHexString()}`, 0, [0, 0, 0], [4, 1, 3]); x += w; }
  put(heap, { near: true, casts: false });
}
function brought({ put, near, stuff }: Making): void {
  const heap = new Heap(), hung = new Heap();
  // Candles burnt down on the floor, a keeper's boots, and an oar that nobody has fetched.
  for (const [x, z, high, r] of [[-0.95, 0.5, 0.2, 0.042], [-0.83, 0.62, 0.12, 0.05], [-1.06, 0.66, 0.08, 0.045], [1.2, 0.46, 0.16, 0.045], [1.34, 0.58, 0.09, 0.05]] as const) stub(heap, x, 0, z, high, r);
  for (const [x, turn] of [[1.72, 0.35], [1.96, -0.1]] as const) {
    heap.within([x, 0, 0.42], [0, turn, 0], 0.86);
    const leather: Stuff = { color: "#4a3128", under: "#22140f", of: "cloth", rough: 0.45 };
    heap.sheet(leather, 18, 8, (u, v): V3 => { const a = u * TAU, r = 0.082 + 0.012 * v + 0.008 * sin(v * 14); return [r * cos(a), 0.08 + 0.3 * v + 0.02 * sin(a) * v, r * 1.1 * sin(a)]; }, undefined, true);
    heap.sheet(leather, 14, 8, (u, v): V3 => { const a = u * PI, k = v * PI * 0.5; return [0.088 * cos(a) * Math.cos(k * 0.3), 0.012 + 0.1 * sin(a) * (1 - 0.45 * v) * Math.cos(k) ** 0.25, -0.04 + 0.27 * sin(k)]; });
    heap.add(new THREE.BoxGeometry(0.17, 0.02, 0.32).translate(0, 0.012, 0.09), { color: "#1c1210", rough: 0.8 });
  }
  heap.within([0, 0, 0]);
  const oar: Stuff = { color: "#8d6a48", under: "#4a3020", of: "wood", rough: 0.7 };
  heap.limb(oar, [[-2.62, 0, 0.52], [-2.72, 1.5, 0.3], [-2.82, 2.9, 0.1]], 0.03, 12, 8);
  heap.sheet(oar, 6, 12, (u, v): V3 => { const w = 0.085 * ramp(v, -0.02, 0.35) * (1 - 0.25 * ramp(v, 0.8, 1)); return [-2.8 - 0.04 * v + mix(-w, w, u), 2.72 + 0.8 * (1 - v) - 0.1, 0.12 + 0.02 * sin(u * PI)]; }, (_x, _y, _z, u, v) => [v, u * 0.2, 0]);
  put(heap, { near: true });
  // Somebody's scarf over a sill, and a ribbon with a bell.
  const cloth: Stuff = { color: "#a8402f", under: "#5f1f1a", of: "wool", rough: 0.95, thin: 0.3 };
  hung.sheet(cloth, 10, 26, (u, v): V3 => { const drop = max(0, v - 0.16) / 0.84; return [-0.32 - 0.09 + 0.18 * u + 0.012 * sin(v * 9 + u * 2), LOW + 0.012 - 0.62 * drop, mix(-0.02, 0.205, min(1, v / 0.16)) + 0.012 * sin(u * 8 + v * 3)]; }, (_x, _y, _z, u, v) => [u * 0.4, v, max(0, v - 0.16) * 0.9]);
  hung.sheet({ ...cloth, color: "#e0b25a", under: "#8f6426" }, 10, 3, (u, v): V3 => [-0.41 + 0.18 * u + 0.012 * sin(7.6 + u * 2), LOW + 0.012 - 0.62 * mix(0.8, 0.87, v), 0.211 + 0.012 * sin(u * 8 + 2.7)], (_x, _y, _z, u, v) => [u * 0.4, v, mix(0.8, 0.87, v) * 0.8]);
  near.add(hung.mesh(stuff({ sways: true })));
}

/** In the air before it, half turned from us: his lantern out at the side, where the empty niche is. */
const HOLDS: Pose = { ...POSES.turns, arm: [0.96, 0.5, 0.12], wings: [1.0, 0.7, 0.14], legs: [[0.3, 0.14], [-0.1, 0.16]], scarf: 0.75 };
const AT: V3 = [-0.34, 1.5, 0.86];

export const names = (): Scene => ({
  eye: { at: [-1.0, 1.62, 5], to: [-0.02, 1.8, 0], upright: true, near: 1.2 }, low: { near: 1.2 },
  moon: { way: [-0.72, 0.6, 0.5], color: "#a99bff", shine: 0.25 },
  over: "#7b6bc8", under: "#2a1c30", dim: 0.42, bounce: 0.55, sea: false, air: [7, 30],
  lamp: { power: 0.78 },
  pip: { at: AT, tall: 0.76, as: HOLDS, look: [114, 9], beats: 0.5 },
  marks: { gives: [0.46, 1.8, -0.1], burns: [0.48, 1.95, -0.16], from: [1.04, 2.98, -0.1] },
  answers: {
    card: [{ from: 200, ms: 340, to: { at: [-0.18, 1.54, 0.66], look: [118, 4] } }],
    gold: [{ from: 60, ms: 300, to: { at: [-0.18, 1.54, 0.66], look: [118, 4] } }],
    name: [{ from: 0, ms: 280, to: { at: [-0.24, 1.32, 0.66], look: [118, -4] } }],
  },
  pieces: [mortar, wall(0, 4), wall(4, 8), wall(8, 12), wall(12, 18), niches(0, 4), niches(4, 8), niches(8, 11), niches(11, 14), things(0, 3), things(3, 6), things(6, 9), things(9, 13), said, left, ground, brought, ({ near, light }) => { near.add(shafts(light, [{ from: [-3.6, 5, 1.4], to: [-1.3, 0, 0.7], wide: 0.4, ends: 1.3 }, { from: [-3.0, 5, 1.2], to: [-0.6, 0, 0.6], wide: 0.2, ends: 0.7 }], 0.05)); }],
});
