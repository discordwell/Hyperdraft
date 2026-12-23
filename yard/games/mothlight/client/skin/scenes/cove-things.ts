// What stands in more than one cove: a boat made up as a bed, the lantern, the bench with the wings on their board and
// what lies on it, and a stove. Each is built about its own middle; where it stands is its cove's to say.

import * as THREE from "three";
import { dice } from "../paint.ts";
import { hotness, smoke } from "./cove-air.ts";
import type { Making } from "./cove.ts";
import type { Light, Stuff, V3 } from "./cove-stuff.ts";
import { Heap, PI, TAU, abs, clamp, cos, edged, exp, makeStuff, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";

const iron: Stuff = { color: "#4a4446", rough: 0.48, metal: 0.75 };
const brass: Stuff = { color: "#d49a45", rough: 0.32, metal: 0.8 };
const rope: Stuff = { color: "#c2a878", under: "#6d5434", of: "wool", rough: 0.95 };
export const THINGS = { iron, brass, rope } as const;

// ---- The boat. Along x, her bow to the left; 0 is her middle, at the height of her bilge.
export const HULL = { long: 1.72 };
const wide = (t: number): number => (t < 0 ? 0.64 * max(0, 1 - (-t) ** 2.3) ** 0.8 : 0.64 * (1 - 0.4 * t ** 2.4));
const rail = (t: number): number => 0.36 + 0.36 * max(0, -t) ** 2.3 + 0.1 * max(0, t) ** 2;
const keel = (t: number): number => -0.24 + 0.26 * max(0, -t) ** 3.5 + 0.05 * max(0, t) ** 2;
/** A point of her side: `t` along, -1 at the stem to 1 at the stern; `s` up it, 0 at the keel to 1 at the rail; `by` out from it. */
function side(t: number, s: number, way: 1 | -1, by = 0): V3 {
  const b = wide(t), z = b * (1 - (1 - s) ** 2.1), y = mix(keel(t), rail(t), s ** 1.55), rake = t < -0.6 ? -0.16 * ((-t - 0.6) / 0.4) ** 2 * s : t > 0.9 ? 0.09 * s * ((t - 0.9) / 0.1) : 0;
  return [t * HULL.long + rake, y - by * 0.35 * (1 - s), way * (z + by)];
}

export function boat(heap: Heap, paint: string): void {
  const plank: Stuff = { color: "#8a5a3a", under: "#4a2a1c", of: "wood", rough: 0.62 }, pale: Stuff = { color: "#b88858", under: "#6d4629", of: "wood", rough: 0.6 }, N = 6;
  for (const way of [-1, 1] as const) {
    // Planks laid over one another from the keel up, each standing out over the one under it.
    times(N, (i) => {
      const low = i / N, high = min(1, (i + 1) / N + 0.03), s: Stuff = i === N - 1 ? { color: paint, under: "#5c4433", of: "wood", rough: 0.58 } : { ...plank, color: ["#8a5a3a", "#7f5236", "#935f3d", "#86563a", "#7a4e35"][i % 5]! };
      heap.sheet(s, 48, 3, (u, v) => { const t = mix(-1, 1, u), k = 1 - v; return side(t, mix(high, low, k), way, 0.012 + 0.024 * (1 - (v === 0 ? 0 : k)) * 1); }, (_x, _y, _z, u, v) => [u * 3.6 + i * 2.7, v * 0.16 + i, 0.3]);
      // Its lower edge, that throws the line of shadow.
      heap.sheet(s, 48, 1, (u, v) => side(mix(-1, 1, u), low, way, v * 0.036), (_x, _y, _z, u, v) => [u * 3.6 + i * 2.7, v * 0.03 + i, 0.3]);
      for (const x of [-0.72, -0.36, 0, 0.36, 0.72]) { const [a, b, c] = side(x, mix(low, high, 0.75), way, 0.036); heap.ball(brass, [a, b, c], 0.011, 0.011, 0.006, 6); }
    });
    // Within: one skin, and the ribs that hold it.
    heap.sheet({ ...plank, color: "#6b4530" }, 40, 10, (u, v) => side(mix(-0.97, 0.99, u), 1 - v, way, -0.03), (_x, _y, _z, u, v) => [u * 3.4 + 9, v * 0.8, 0.3]);
    for (const t of [-0.7, -0.45, -0.2, 0.05, 0.3, 0.55, 0.8]) heap.limb(pale, Array.from({ length: 8 }, (_, k): V3 => side(t, 0.1 + k * 0.128, way, -0.045)), 0.026, 10, 6);
    // The rail over it all, broad and worn pale.
    heap.sheet(pale, 56, 8, (u, v) => { const t = mix(-1, 1, u), a = v * TAU, [x, y, z] = side(t, 1, way, 0.012); return [x, y + 0.012 + 0.03 * sin(a), z + 0.05 * cos(a)]; }, (_x, _y, _z, u, v) => [u * 3.6, v * 0.2, 0.1], true);
  }
  // Stem and keel in one bent timber, and the board that shuts her stern.
  const stem = Array.from({ length: 9 }, (_, k): V3 => { const [x, y] = side(-1, k / 8, 1); return [x - 0.02, y, 0]; });
  heap.limb(pale, [[1.7, keel(1) - 0.03, 0], [0.8, keel(0.5) - 0.04, 0], [0, keel(0) - 0.04, 0], [-0.8, keel(-0.5) - 0.04, 0], [-1.35, keel(-0.8) - 0.03, 0], ...stem, [stem[8]![0] - 0.02, stem[8]![1] + 0.13, 0]], (t) => 0.045 + 0.012 * t, 60, 8);
  heap.sheet({ ...plank, color: "#7a4e35" }, 16, 8, (u, v) => { const s = 1 - v, [, , z] = side(1, s, 1, 0.02), [x, y] = side(1, s, 1); return [x + 0.012, y, mix(-z, z, u)]; }, (_x, y, z) => [z * 1.2, y, 0.4]);
  // A little deck in her bow.
  heap.sheet(pale, 14, 8, (u, v): V3 => { const t = mix(-0.98, -0.66, u), [x, y, z] = side(t, 1, 1, -0.01); return [x, y - 0.015 + 0.03 * sin(v * PI), mix(-z, z, v)]; }, (x, _y, z) => [x, z, 0.2]);
}

/** What fills her: a straw bed in ticking, its pillow, and the board at its head. */
export function bedding(heap: Heap): void {
  heap.sheet({ color: "#cbbd9f", under: "#8f7f66", of: "cloth", rough: 0.95 }, 40, 16, (u, v): V3 => { const t = mix(-0.62, 0.96, u), [x, , z] = side(t, 0.86, 1, -0.05), k = mix(-1, 1, v); return [x, 0.2 + 0.09 * sqrt(max(0, 1 - k ** 4)) + 0.018 * sin(x * 9) * sin(k * 5), k * z]; }, (x, _y, z) => [x, z, 0]);
}
export function pillow(heap: Heap, at: V3, turn: V3, w: number, d: number, high: number): void {
  heap.within(at, turn);
  // A sack with four ears, pressed in where a head lies, its seam round the middle.
  const skin = (up: 1 | -1) => (u: number, v: number): V3 => {
    const a = mix(-1, 1, u), b = mix(-1, 1, v), ear = 1 + 0.11 * (a * b) ** 2 - 0.05 * (1 - abs(a)) * abs(b) ** 6 - 0.05 * (1 - abs(b)) * abs(a) ** 6;
    const full = (max(0, 1 - a ** 4) * max(0, 1 - b ** 4)) ** 0.42, dent = up > 0 ? 0.34 * Math.exp(-(((a + 0.05) / 0.5) ** 2 + ((b - 0.05) / 0.55) ** 2)) : 0;
    const pulled = 0.055 * sin(Math.atan2(b, a) * 9 + 2 * sin(a * 3)) * ramp(Math.hypot(a, b), 0.35, 1.15) * full;
    return [a * w * ear, up * high * (full * (1 - dent) + pulled), b * d * ear];
  };
  for (const up of [1, -1] as const) heap.sheet({ color: "#f2e8d6", under: "#c9bda6", of: "cloth", rough: 0.92, thin: 0.12 }, 40, 32, skin(up), (_x, _y, _z, u, v) => [u * 0.9, v * 0.7, 0], false, (u) => (abs(((u * 9) % 1) - 0.5) < 0.09 ? "#8fa6bb" : "#f2e8d6"));
  heap.limb({ color: "#8fa6bb", of: "cloth", rough: 0.9 }, Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * TAU, x = cos(a), z = sin(a), k = 1 / max(abs(x), abs(z)) ** 0.86, [px, , pz] = skin(1)((x * k * 0.985 + 1) / 2, (z * k * 0.985 + 1) / 2); return [px, 0, pz]; }), 0.012, 96, 5);
  heap.within([0, 0, 0]);
}
const v2 = (a: number, c: number): THREE.Vector2 => new THREE.Vector2(a, c);
/** Across her at `x`: the quilt's line over what lies in her, the rail, and her side. */
const overHer = (x: number, body: number): THREE.Vector2[] => {
  const t = x / HULL.long, b = wide(t), g = rail(t);
  return [v2(-b * 0.93, g - 0.1), v2(-b * 0.7, 0.33), v2(-b * 0.3, 0.37 + body * 0.85), v2(0.02, 0.39 + body), v2(b * 0.45, 0.375 + body * 0.6), v2(b * 0.82, g - 0.03), v2(b + 0.03, g + 0.075), v2(b + 0.115, g - 0.02), v2(b + 0.13, g - 0.2), v2(b + 0.10, g - 0.414)];
};
/** Across a cot whose bed is `top` high and half `w` broad, and nearly down to the floor. */
const overCot = (top: number, w: number) => (_x: number, body: number): THREE.Vector2[] => [v2(-w - 0.02, top - 0.1), v2(-w * 0.9, top + 0.01), v2(-w * 0.4, top + 0.03 + body * 0.8), v2(0, top + 0.035 + body), v2(w * 0.45, top + 0.03 + body * 0.7), v2(w * 0.85, top + 0.03), v2(w + 0.06, top + 0.01), v2(w + 0.11, top - 0.08), v2(w + 0.12, top - 0.22), v2(w + 0.1, top - 0.4)];
/**
 * The quilt: over a bed from `from` to `to` along it, from behind it over its near edge and down, as `line` says.
 * `under`: how much of somebody lies under it, 0 to 1. `cols` patches along and `rows` across.
 */
export function quilt(heap: Heap, from: number, to: number, under: number, cols: number, rows: number, line: (x: number, body: number) => THREE.Vector2[] = overHer): void {
  const U = cols * 6, V = rows * 7, lines = Array.from({ length: U + 1 }, (_, i) => { const x = mix(from, to, i / U); return new THREE.SplineCurve(line(x, under * 0.27 * Math.exp(-(((x - (from + 0.2)) / 0.46) ** 2)))); });
  const at = (lift: number) => (u: number, v: number): V3 => {
    const i = Math.round(u * U), hem = 1 + 0.045 * sin(u * 19 + 1) + 0.03 * sin(u * 7), p = lines[i]!.getPoint(min(1, v * 0.985 * (v > 0.75 ? mix(1, hem, (v - 0.75) * 4) : 1))), hung = ramp(v, 0.7, 1);
    const fold = 0.05 * hung * (sin(u * 33 + 2 * sin(v * 4)) + 0.5 * sin(u * 17 + 2)), rumple = 0.012 * (1 - hung) * sin(u * 23 + v * 9) + 0.01 * sin(u * 11 - v * 17);
    return [mix(from, to, u) + 0.03 * sin(v * 6 + 1) * (u - 0.5) + 0.02 * hung * sin(u * 33), p.y + rumple + lift * (1 - hung), p.x + fold + lift * hung];
  };
  const s: Stuff = { color: "#ffffff", of: "quilt", rough: 0.9 };
  heap.sheet(s, U, V, at(0.03), (_x, _y, _z, u, v) => [u * cols, v * rows, 0]);
  // Bound all round in one cloth, and turned back at its head.
  const bound: Stuff = { color: "#b5482e", of: "cloth", rough: 0.9 }, edge = (f: (k: number) => V3) => heap.limb(bound, Array.from({ length: 49 }, (_, i) => f(i / 48)), 0.022, 96, 6);
  edge((k) => at(0.022)(k, 1)); edge((k) => at(0.022)(1, k)); edge((k) => at(0.022)(0, k));
  heap.sheet({ color: "#efe3cb", under: "#cdbda0", of: "cloth", rough: 0.92, thin: 0.1 }, 12, V, (u, w): V3 => { const v = w * 0.86, [x, y, z] = at(0.03)(0, v), out = 0.045 + 0.012 * sin(v * 21); const hung = ramp(v, 0.7, 0.8); return [x + 0.17 - 0.24 * u, y + (1 - hung) * (0.028 + out * sin(u * PI) * 0.8) - 0.03 * u * (1 - hung), z + hung * (0.03 + out * sin(u * PI) * 0.8)]; }, (_x, _y, _z, u, v) => [v * 1.6, u * 0.24, 0]);
}

// ---- The lantern: hung by its ring from 0, its flame a little under half a unit down.
export const FLAME_DOWN = 0.42;
export function lantern(heap: Heap): void {
  const dark: Stuff = { ...iron, color: "#5b4634", metal: 0.85, rough: 0.4 };
  heap.add(new THREE.TorusGeometry(0.045, 0.009, 8, 24).translate(0, -0.035, 0), dark);
  heap.limb(dark, [[-0.105, -0.25, 0], [-0.1, -0.13, 0], [0, -0.075, 0], [0.1, -0.13, 0], [0.105, -0.25, 0]], 0.008, 24, 6);
  heap.turned(dark, [[0, -0.105], [0.03, -0.11], [0.036, -0.15], [0.06, -0.165], [0.064, -0.19], [0.1, -0.215], [0.172, -0.262], [0.176, -0.275], [0.15, -0.278], [0.12, -0.27]], 0, 0, 0, 32);
  heap.turned(brass, [[0.128, -0.276], [0.14, -0.284], [0.128, -0.294]], 0, 0, 0, 32);
  heap.turned(dark, [[0.128, -0.575], [0.15, -0.582], [0.16, -0.605], [0.162, -0.635], [0.13, -0.65], [0, -0.65]], 0, 0, 0, 32).turned(brass, [[0.13, -0.562], [0.142, -0.572], [0.13, -0.582]], 0, 0, 0, 32);
  times(6, (i) => { const a = (i / 6) * TAU + 0.24; heap.limb(dark, [[0.134 * cos(a), -0.285, 0.134 * sin(a)], [0.14 * cos(a), -0.43, 0.14 * sin(a)], [0.134 * cos(a), -0.575, 0.134 * sin(a)]], 0.0075, 6, 5); });
  for (const y of [-0.385, -0.48]) heap.add(new THREE.TorusGeometry(0.14, 0.005, 5, 36).rotateX(PI / 2).translate(0, y, 0), dark);
  heap.turned(brass, [[0, -0.575], [0.05, -0.57], [0.045, -0.545], [0.02, -0.53], [0.018, -0.505], [0, -0.5]], 0, 0, 0, 16);
}
/** Its glass, with the flame in it: white at its heart, and gold where the glass turns away. `burn` is how bright. */
export function lanternGlass(burn: THREE.IUniform<number>, clock: THREE.IUniform<number>): THREE.Mesh {
  return new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.118, 0.285, 32, 10, true).translate(0, -0.43, 0), new THREE.ShaderMaterial({
    uniforms: { burn, clock },
    vertexShader: "varying vec3 n, v; varying vec2 at; void main() { at = vec2(position.x, position.y + .43); vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }",
    fragmentShader: /* glsl */ `varying vec3 n, v; varying vec2 at; uniform float burn, clock;
      void main() {
        vec3 a = normalize(n); float face = abs(dot(a, normalize(v))), side = a.x / max(.2, face);
        // The flame stands on its wick in the middle of the glass, licks to one side and the other, and lights it from there.
        vec2 q = vec2(a.x * .122, at.y + .055); float lean = .012 * sin(clock * 2.9 + q.y * 9.) + .006 * sin(clock * 7.3 + q.y * 22.), high = .165 + .012 * sin(clock * 9.1) + .01 * sin(clock * 5.3);
        float u = clamp(q.y / high, 0., 1.), w = .040 * pow(sin(3.14159 * pow(u, .62)), .9) + .001; float in_ = smoothstep(w * 1.25, w * .55, abs(q.x - lean * u)) * step(0., q.y) * step(q.y, high);
        float glow = exp(-dot(q - vec2(0., .06), q - vec2(0., .06)) * 95.);
        vec3 c = vec3(1., .50, .13) * (.34 + .55 * glow + .3 * pow(face, 2.)) + vec3(1., .80, .38) * glow * .75;
        c = mix(c, mix(vec3(1., .93, .68), vec3(1., .70, .22), smoothstep(.35, 1., u)) * 1.5, in_);
        c = c * (.10 + .92 * min(1.15, burn)) + vec3(.03, .05, .08) * pow(1. - face, 2.);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
}

// ---- The bench.
export function barrel(heap: Heap, x: number, y: number, z: number, r: number, high: number, seed: number): void {
  const N = 15, belly = (v: number) => r * (0.8 + 0.2 * sin(PI * mix(0.12, 0.88, v)) ** 0.8);
  times(N, (i) => {
    const a0 = (i / N) * TAU + seed, a1 = ((i + 1) / N) * TAU + seed, tone = ["#8a5c3a", "#7b5033", "#966541", "#82553a"][(i * 7 + seed * 10) % 4 | 0]!;
    heap.sheet({ color: tone, under: "#432718", of: "wood", rough: 0.66 }, 4, 12, (u, v): V3 => { const a = mix(a0, a1, u), k = belly(v) + 0.012 * sin(PI * u) ** 0.5 - 0.006; return [x + k * sin(a), y + high * (1 - v), z + k * cos(a)]; }, (_x, _y, _z, u, v) => [v * high + i * 1.7, u * 0.12 + i, 0.2]);
  });
  for (const [v, w] of [[0.05, 0.05], [0.25, 0.04], [0.75, 0.04], [0.95, 0.05]] as const) heap.sheet({ ...iron, color: "#544a48", rough: 0.55 }, 40, 3, (u, k): V3 => { const a = u * TAU, q = v + (k - 0.5) * w * 2, out = belly(clamp(q)) + 0.012 + 0.006 * sin(PI * k); return [x + out * sin(a), y + high * (1 - q), z + out * cos(a)]; }, undefined, true);
  heap.turned({ color: "#6b4630", under: "#3a2316", of: "wood", rough: 0.7 }, [[belly(0) - 0.01, high - 0.02], [0, high - 0.02]], x, y, z);
}

/** Thread wound on a reel. */
export function spool(heap: Heap, at: V3, color: string, size = 1, lies = false): void {
  const turn: V3 = lies ? [0, 0.6, PI / 2] : [0, 0, 0], pale: Stuff = { color: "#d8b27a", under: "#8f6a3f", of: "wood", rough: 0.55 }, k = size;
  const place = heap.place.clone();
  heap.place = place.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), new THREE.Vector3(k, k, k)));
  heap.turned(pale, [[0, 0], [0.07, 0], [0.074, 0.012], [0.06, 0.026], [0.036, 0.032]]).turned(pale, [[0.036, 0.158], [0.06, 0.164], [0.074, 0.178], [0.07, 0.19], [0.014, 0.19], [0.012, 0.17]]);
  heap.turned({ color, of: "wool", rough: 0.6 }, Array.from({ length: 27 }, (_, i): [number, number] => [0.058 + 0.004 * (i % 2) - 0.006 * abs(i / 13 - 1) ** 3, 0.032 + (i / 26) * 0.126]), 0, 0, 0, 24);
  heap.place = place;
}
export function scissors(heap: Heap, at: V3, turn: number, size = 1): void {
  const place = heap.place.clone(), steel: Stuff = { color: "#c9d3de", rough: 0.22, metal: 0.9 }, grip: Stuff = { color: "#b5432f", rough: 0.4, metal: 0.1 };
  for (const s of [-1, 1] as const) {
    heap.place = place.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn + s * 0.17, 0)), new THREE.Vector3(size, size, size)));
    const blade = new THREE.Shape([[0.0, -0.012], [0.3, -0.004], [0.32, 0.004], [0, 0.022]].map(([x, y]) => new THREE.Vector2(x, y! * s)));
    heap.add(new THREE.ExtrudeGeometry(blade, { depth: 0.008, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 }).rotateX(-PI / 2).translate(0, 0.004 + 0.008 * (s + 1), 0), steel);
    heap.limb(steel, [[0, 0.014, 0], [-0.06, 0.014, -s * 0.004], [-0.11, 0.014, -s * 0.026]], 0.009, 8, 6);
    heap.add(new THREE.TorusGeometry(0.047, 0.012, 8, 28).scale(1.2, 1, 0.8).rotateX(PI / 2).translate(-0.165, 0.014, -s * 0.052), grip);
  }
  heap.place = place;
  heap.ball(brass, [at[0], at[1] + 0.024, at[2]], 0.012, 0.007, 0.012, 8);
}

/** The wings he is making, as flat silk: the pair of them on one picture, twice as wide as high. */
export function wingPicture(base: readonly [deep: string, mid: string, pale: string], gold: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas"), W = 1024, H = 640;
  [canvas.width, canvas.height] = [W, H];
  const pen = canvas.getContext("2d")!, roll = dice(77);
  pen.lineJoin = pen.lineCap = "round";
  // In a wing's own measure: from its root at (0, 0), 480 long and up to 300 up and 290 down.
  const upper = new Path2D("M14 6 C70 -120 210 -262 360 -286 Q446 -296 470 -252 Q486 -214 462 -170 Q474 -128 440 -92 Q440 -50 392 -26 Q372 8 300 14 Q180 34 14 6Z"), lower = new Path2D("M14 14 Q170 26 296 22 Q372 40 372 96 Q388 140 344 176 Q340 224 288 232 Q262 288 214 262 Q176 288 146 236 Q96 196 14 14Z");
  const RIBS_UP = "M14 6 Q190 -140 420 -262 M14 6 Q220 -110 462 -196 M14 6 Q230 -70 448 -110 M14 6 Q220 -30 396 -36 M200 -122 Q250 -196 330 -274 M250 -86 Q300 -60 330 6", RIBS_LOW = "M14 14 Q190 50 366 90 M14 14 Q170 90 344 170 M14 14 Q130 110 286 226 M14 14 Q100 120 206 258 M200 70 Q240 120 232 250";
  const lobe = (shape: Path2D, ribs: string, from: readonly [number, number], eye: readonly [number, number, number]) => {
    pen.save();
    const silk = pen.createRadialGradient(40, 0, 20, 120, from[1] * 0.4, 470);
    silk.addColorStop(0, base[1]); silk.addColorStop(0.35, base[2]); silk.addColorStop(0.62, base[1]); silk.addColorStop(1, base[0]);
    pen.fillStyle = silk; pen.fill(shape); pen.clip(shape);
    // Scales, laid outward from the root.
    for (let i = 0; i < 9000; i++) { const a = roll() * TAU, r = 480 * sqrt(roll()), x = cos(a) * r, y = sin(a) * r; pen.strokeStyle = i % 3 === 0 ? "#ffffff1c" : i % 3 === 1 ? "#0a123018" : "#d9ecff16"; pen.lineWidth = 1.6; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x * 1.022, y * 1.022); pen.stroke(); }
    const stroke = (what: Path2D, color: string, w: number) => { pen.strokeStyle = color; pen.lineWidth = w; pen.stroke(what); };
    stroke(new Path2D(ribs), "#f4faff55", 7); stroke(new Path2D(ribs), "#16224acc", 3.2);
    for (const [color, w] of [["#141c3e", 74], [gold, 40], ["#141c3e", 34], ["#eef6ff", 9]] as const) stroke(shape, color, w);
    const [x, y, r] = eye;
    for (const [k, color] of [[1.16, "#f6f1dc"], [1.02, "#141c3e"], [0.8, gold], [0.62, "#141c3e"], [0.36, base[2]]] as const) { pen.fillStyle = color; pen.beginPath(); pen.arc(x, y, r * k, 0, TAU); pen.fill(); }
    pen.fillStyle = "#ffffff"; pen.beginPath(); pen.arc(x - r * 0.12, y - r * 0.14, r * 0.14, 0, TAU); pen.fill();
    pen.restore();
  };
  for (const s of [1, -1]) {
    pen.save(); pen.translate(W / 2, 330); pen.scale(s, 1);
    lobe(lower, RIBS_LOW, [0, 200], [252, 128, 34]); lobe(upper, RIBS_UP, [0, -200], [312, -164, 50]);
    // The spots along its edge.
    pen.fillStyle = "#fff6d8";
    for (const [x, y] of [[452, -240], [462, -204], [452, -168], [450, -130], [430, -98], [420, -62], [384, -34], [356, 108], [330, 164], [278, 218], [214, 246], [156, 222]] as const) { pen.beginPath(); pen.arc(x, y, 5.5, 0, TAU); pen.fill(); }
    pen.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
/** The wings themselves, `wide` across: pinned at their edges and loose between, so they stand off the board a little and have a shadow. */
export function wingsMesh(texture: THREE.Texture, wide_: number, shine: number, light: Light): THREE.Mesh {
  const high = wide_ * 0.625, g = new THREE.PlaneGeometry(wide_, high, 40, 24), p = g.getAttribute("position");
  times(p.count, (i) => { const x = p.getX(i) / (wide_ / 2), y = p.getY(i) / (high / 2); p.setZ(i, 0.05 * abs(sin(x * 3.6)) * (1 - 0.3 * y) + 0.035 * abs(x) ** 3 + 0.012 * sin(x * 14 + y * 5)); });
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: new THREE.Color("#ffffff"), emissiveIntensity: shine, side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.42, metalness: 0.05 }));
  edged(m.material, light);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** A stove no higher than Pip, on three feet, its door to us and its pipe going up out of the picture's middle. Its fire is `fire`'s. */
export function stove(heap: Heap): void {
  const cast: Stuff = { color: "#39363c", rough: 0.6, metal: 0.55 };
  times(3, (i) => { const a = (i / 3) * TAU + 0.5; heap.limb(cast, [[0.17 * cos(a), 0.16, 0.17 * sin(a)], [0.24 * cos(a), 0.06, 0.24 * sin(a)], [0.25 * cos(a), 0, 0.25 * sin(a)]], 0.022, 8, 6); });
  heap.turned(cast, [[0, 0.13], [0.2, 0.13], [0.23, 0.16], [0.23, 0.2], [0.2, 0.22], [0.25, 0.34], [0.262, 0.46], [0.245, 0.58], [0.2, 0.68], [0.235, 0.7], [0.24, 0.73], [0.2, 0.75], [0.09, 0.78], [0.075, 0.8]], 0, 0, 0, 32);
  heap.limb(cast, [[0, 0.78, 0], [0, 1.15, 0], [-0.01, 1.4, 0]], 0.065, 10, 14);
  heap.limb(cast, [[-0.01, 1.36, 0], [-0.03, 1.62, -0.02], [-0.16, 1.76, -0.04], [-0.2, 1.98, -0.06]], 0.062, 16, 14);
  for (const y of [1.02, 1.34]) heap.turned({ ...cast, color: "#4a4650" }, [[0.066, y], [0.08, y + 0.01], [0.08, y + 0.04], [0.066, y + 0.05]], -0.004, 0, 0, 20);
  // Her door: a frame, a knob, and the bars the fire is seen between.
  const out = 0.284;
  heap.add(new THREE.TorusGeometry(0.115, 0.016, 8, 28).translate(0, 0.45, out - 0.02), { ...cast, color: "#514c52" });
  times(4, (i) => { const x = -0.066 + i * 0.044; heap.limb(cast, [[x, 0.35, out - 0.012], [x, 0.55, out - 0.012]], 0.0085, 2, 6); });
  heap.ball(brass, [0.135, 0.45, out], 0.018, 0.018, 0.018, 10);
}

/** A kettle for it. */
export function kettle(heap: Heap, x: number, y: number, z: number, k = 1): void {
  const tin: Stuff = { color: "#8c96a3", rough: 0.36, metal: 0.8 };
  heap.turned(tin, [[0, 0], [0.12 * k, 0], [0.135 * k, 0.02 * k], [0.125 * k, 0.1 * k], [0.08 * k, 0.15 * k], [0.03 * k, 0.16 * k], [0.018 * k, 0.175 * k], [0.02 * k, 0.19 * k], [0, 0.2 * k]], x, y, z, 24);
  heap.limb(tin, [[x + 0.11 * k, y + 0.06 * k, z], [x + 0.17 * k, y + 0.1 * k, z], [x + 0.2 * k, y + 0.16 * k, z]], (t) => (0.024 - 0.01 * t) * k, 8, 8);
  heap.limb({ ...iron, color: "#2b2628" }, [[x - 0.1 * k, y + 0.12 * k, z], [x - 0.07 * k, y + 0.25 * k, z], [x + 0.05 * k, y + 0.26 * k, z], [x + 0.09 * k, y + 0.13 * k, z]], 0.01 * k, 16, 6);
}

// ---- What is put up in a cove whole.
/** Puts one of Pip's seats where he takes it. */
export function seated(seat: THREE.Object3D, parent: THREE.Object3D, at: V3, turn: V3, size: number): void {
  parent.add(seat);
  seat.position.set(...at);
  seat.rotation.set(...turn, "YXZ");
  seat.scale.setScalar(size);
}
/** A stove by the bed: cold, until a warm bed is asked for. */
export function stoveAt({ bed, light, onFrame, ember }: Making, at: V3, turn: number): void {
  const heap = new Heap(), all = new THREE.Group();
  stove(heap);
  all.position.set(...at);
  all.rotation.y = turn;
  const embers = new THREE.Mesh(new THREE.CircleGeometry(0.112, 24).translate(0, 0.45, 0.266), new THREE.MeshBasicMaterial({ color: "#000000", fog: false }));
  all.add(heap.mesh(makeStuff(light)), embers);
  const much = { value: 0 };
  all.add(smoke(light, [-0.2, 1.98, -0.06], much, "#8fa4b8", 1.5, 0.3), hotness([0, 0.45, 0.34], 0.9, much));
  ember.position.set(at[0] + 0.55 * sin(turn), at[1] + 0.5, at[2] + 0.55 * cos(turn));
  bed.add(all);
  onFrame(({ doing, time }) => { much.value = doing.warm; embers.material.color.setRGB(1, 0.36, 0.08).multiplyScalar(0.012 + doing.warm * (0.95 + 0.12 * sin(time * 7.3) + 0.08 * sin(time * 12.1))); });
}

/** What he works with, on a bench whose top is `top` high. `silk`: the piece he has cut. */
export function tools(heap: Heap, top: number, silk = "#8fb6dc"): void {
  const y = top + 0.002;
  spool(heap, [-1.24, y, -0.62], "#c9472f"); spool(heap, [-1.05, y, -0.72], "#4f7fc2", 0.92); spool(heap, [-1.2, y + 0.18, -0.68], "#e9dcc0", 0.8); spool(heap, [1.22, y, -0.66], "#dba63c", 1.05); spool(heap, [1.0, y + 0.06, -0.5], "#7d5aa8", 0.8, true);
  scissors(heap, [-0.72, y, -0.5], -0.16, 1.25);
  // A pincushion, a cut piece of silk that hangs over the edge, and a tin of pins.
  heap.ball({ color: "#b83a30", of: "cloth", rough: 0.85 }, [0.62, y + 0.05, -0.55], 0.1, 0.062, 0.1);
  times(9, (i) => { const a = i * 2.4, r = 0.02 + 0.007 * i, x = 0.62 + r * Math.cos(a), z = -0.55 + r * sin(a); heap.limb({ color: "#dfe6ee", rough: 0.25, metal: 0.9 }, [[x, y + 0.08, z], [x + 0.02 * Math.cos(a), y + 0.17, z + 0.02 * sin(a)]], 0.003, 2, 4); heap.ball({ color: ["#f0c25a", "#f4ead2", "#6fb0a8"][i % 3]!, rough: 0.3 }, [x + 0.02 * Math.cos(a), y + 0.172, z + 0.02 * sin(a)], 0.011, 0.011, 0.011, 8); });
  heap.sheet({ color: silk, of: "cloth", rough: 0.55, thin: 0.5 }, 16, 24, (u, v): V3 => { const over = v * 0.62, drop = Math.max(0, over - 0.26); return [0.12 + 0.3 * u + 0.03 * sin(v * 7), y + 0.012 + 0.012 * sin(u * 9 + v * 5) - drop * 0.96, -0.66 + Math.min(over, 0.26) + (drop > 0 ? 0.025 + 0.03 * sin(u * 12) * ramp(drop, 0, 0.2) : 0)]; }, (_x, _y, _z, u, v) => [u * 0.5, v, 0]);
}

/**
 * The cloth of the shelter, hung over all of it and tied back at both sides: near the eye and dark, but where the lantern
 * comes through it. `dyes`: its cloth, the shade of its weave, its seams and what it was mended with. `foot`: how high
 * over the water it ends.
 */
export function curtains({ near, light, onFrame }: Making, dyes: readonly [string, string, string, string], foot: number): void {
  const stuff = makeStuff(light, { sways: true }), TIE = 0.52, sides = ([-1, 1] as const).map((side) => {
    const heap = new Heap(), at = (u: number, v: number): V3 => {
      // Wide over us, gathered where it is tied, and falling from there: the folds run from the tie up and down like rays.
      const over = ramp(v, 0.02, TIE), inner = v < TIE ? mix(4.4, 0.62, over ** 0.62) : mix(0.62, 0.5, ramp(v, TIE, 1.1)), gather = exp(-(((v - TIE) / 0.13) ** 2)), wide = mix(2.6, 1.1, gather);
      const w = u ** 1.15, x = 3.72 - inner + (inner + wide) * w, deep = (0.055 + 0.10 * (1 - gather)) * (0.35 + 0.65 * ramp(u, 0, 0.1));
      const folds = sin(u * 34 + 1.6 * sin(v * 2.1 + side)) * deep * (0.7 + 0.5 * sin(u * 9 + side)) + 0.35 * deep * sin(u * 79 + v * 3 + side);
      return [side * x, mix(4.3, foot, v) + 0.05 * gather * sin(u * 27), 1.05 + folds + 0.3 * u - 0.12 * gather * (1 - u)];
    };
    const held = (v: number): number => 0.85 * ramp(v, 0.02, 0.4) * (1 - exp(-(((v - TIE) / 0.1) ** 2))), canvas: Stuff = { color: dyes[0], under: dyes[1], of: "cloth", rough: 0.96, thin: 0.8 };
    heap.sheet(canvas, 130, 60, at, (_x, _y, _z, u, v) => [u * 4.6, v * 4.4, held(v)]);
    // Its cloths are sewn side by side, and where it tore there is a piece of another on it.
    const on = (u0: number, u1: number, v0: number, v1: number, s: Stuff, across: number, down: number) => heap.sheet(s, across, down, (u, v) => { const [x, y, z] = at(mix(u0, u1, u), mix(v0, v1, v)); return [x, y, z + 0.012]; }, (_x, _y, _z, u, v) => [mix(u0, u1, u) * 4.6 + u0, mix(v0, v1, v) * 4.4, held(mix(v0, v1, v))]);
    for (const u of [0.055, 0.2, 0.4]) on(u, u + 0.012, 0, 1, { ...canvas, color: dyes[2], thin: 0.4 }, 1, 90);
    on(0.075, 0.15, side < 0 ? 0.68 : 0.3, side < 0 ? 0.78 : 0.38, { ...canvas, color: dyes[3], under: dyes[2], thin: 0.5 }, 12, 12);
    // The rope sewn into its edge, and the lashing it is tied back with.
    heap.rope(THINGS.rope, Array.from({ length: 60 }, (_, i): V3 => { const [x, y, z] = at(0, i / 59); return [x - side * 0.008, y, z + 0.012]; }), 0.02, 260);
    const y0 = mix(4.3, 0.2, TIE);
    for (const k of [-1, 0, 1]) heap.rope(THINGS.rope, Array.from({ length: 15 }, (_, i): V3 => { const p = at((i / 14) * 0.7, TIE); return [p[0] - side * 0.015, y0 + k * 0.05 + 0.03 * sin(i * 0.8 + k), p[2] + 0.09]; }), 0.026, 60);
    const [kx, , kz] = at(0.12, TIE);
    times(11, (i) => heap.limb(THINGS.rope, [[kx, y0, kz + 0.12], [kx + (i - 5) * 0.012, y0 - 0.22, kz + 0.13 + 0.01 * sin(i * 2)], [kx + (i - 5) * 0.021, y0 - 0.46 - 0.05 * sin(i * 3.1), kz + 0.12]], 0.008, 8, 4));
    heap.ball(THINGS.rope, [kx, y0 - 0.02, kz + 0.13], 0.06, 0.055, 0.05, 12);
    const g = new THREE.Group();
    g.add(heap.mesh(stuff, false));
    near.add(g);
    return { g, side };
  });
  // It is drawn aside as he comes in, from where the picture ends and not with what stands under it.
  onFrame(({ half, doing }) => { for (const { g, side } of sides) g.position.x = side * ((half - 4.625) * 0.8 + 2.4 * (1 - ramp(doing.comes, 0.25, 1))) - near.position.x; });
}

/** A boat for a bed: heeled over to us, so that what is in her is seen. */
export function hullAt({ bed, light }: Making, at: V3, turn: V3, paint: string): void {
  const heap = new Heap(), all = new THREE.Group();
  boat(heap, paint);
  bedding(heap);
  all.position.set(...at);
  all.rotation.set(...turn, "YXZ");
  all.scale.setScalar(0.9);
  all.add(heap.mesh(makeStuff(light)));
  all.name = "boat";
  bed.add(all);
}
/** Where he lies in a bed along x: on his back, his head to the left and his face turned to us a little. */
function lies(seat: THREE.Object3D, bed: THREE.Object3D, at: V3, size: number): void {
  seat.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0.09, 0.42, -0.9).normalize(), new THREE.Vector3(-0.96, 0.27, 0).normalize(), new THREE.Vector3(0.25, 0.87, 0.42).normalize()));
  seat.position.set(...at);
  seat.scale.setScalar(size);
  bed.add(seat);
}
/** What she is made up with, and where Pip lies in it. `patches`: the cloths of the quilt. */
export function bedclothes({ bed, light, onFrame, seats }: Making, patches?: readonly string[]): void {
  const all = bed.getObjectByName("boat")!;
  lies(seats.sleeps, all, [-0.7, 0.58, 0.06], 1.16);
  const stuff = makeStuff(light, patches === undefined ? {} : { patches }), made = [0, 1].map((under) => { const heap = new Heap(); quilt(heap, under === 1 ? -0.62 : -0.42, 1.36, under, 8, 6); pillow(heap, [-0.86, 0.45 - 0.05 * under, 0.02 - 0.04 * under], [0.16, 0.1, 0.16], 0.31, 0.43 - 0.08 * under, 0.15 - 0.035 * under); const m = heap.mesh(stuff); all.add(m); return m; });
  const head = new Heap();
  // Her painter, coiled on the bow deck and over the side.
  head.rope(THINGS.rope, Array.from({ length: 40 }, (_, i): V3 => { const a = i * 0.52, r = 0.1 - 0.0008 * i; return [-1.42 + r * Math.cos(a), 0.66 + 0.0026 * i, 0.0 + r * sin(a)]; }), 0.018, 240);
  head.rope(THINGS.rope, [[-1.34, 0.74, 0.06], [-1.4, 0.73, 0.2], [-1.44, 0.6, 0.3], [-1.42, 0.2, 0.36], [-1.36, -0.12, 0.44], [-1.1, -0.2, 0.7], [-0.7, -0.24, 0.8]], 0.018);
  all.add(head.mesh(stuff));
  onFrame(({ doing }) => { made[0]!.visible = doing.sleeps < 0.45; made[1]!.visible = !made[0]!.visible; });
}

/** The wings he is making, pinned out flat at `where`; `ink`: their deep, middle and pale silk. */
export function wings({ bench: at, light, onFrame }: Making, where: V3, turn: V3, ink: readonly [string, string, string]): void {
  const silk = wingsMesh(wingPicture(ink, "#f59a2c"), 1.98, 0.2, light), all = new THREE.Group(), heap = new Heap();
  all.position.set(...where);
  all.rotation.set(...turn, "YXZ");
  silk.position.z = 0.03;
  // Pins with round heads, and the thread drawn from one to the next to hold him flat.
  const pins: readonly (readonly [number, number])[] = [[-0.94, 0.52], [-0.99, 0.2], [-0.72, -0.08], [-0.72, -0.44], [-0.34, -0.52], [0.34, -0.52], [0.72, -0.44], [0.72, -0.08], [0.99, 0.2], [0.94, 0.52], [0.3, 0.42], [-0.3, 0.42]];
  for (const [x, y] of pins) { heap.limb({ color: "#dfe6ee", rough: 0.25, metal: 0.9 }, [[x, y, 0.02], [x, y, 0.1]], 0.004, 2, 5); heap.ball({ color: "#e2553c", rough: 0.3 }, [x, y, 0.105], 0.017, 0.017, 0.017, 10); }
  times(pins.length, (i) => { const [a, b] = pins[i]!, [c, d] = pins[(i + 1) % pins.length]!; heap.limb({ color: "#f1dfb4", rough: 0.6 }, [[a, b, 0.086], [(a + c) / 2, (b + d) / 2 - 0.012, 0.08], [c, d, 0.086]], 0.0035, 6, 4); });
  // Where he had got to: a needle, and gold thread through a tear.
  times(5, (i) => heap.limb({ color: "#ffcf6a", rough: 0.4, glow: 0.25 }, [[0.5 + i * 0.03, 0.05 + i * 0.022, 0.075], [0.53 + i * 0.03, 0.03 + i * 0.022, 0.082]], 0.0045, 2, 4));
  heap.limb({ color: "#ffcf6a", rough: 0.4, glow: 0.2 }, [[0.65, 0.14, 0.08], [0.72, 0.05, 0.14], [0.76, -0.12, 0.16], [0.84, -0.2, 0.12]], 0.0035, 14, 4);
  heap.limb({ color: "#e8eef5", rough: 0.18, metal: 0.95 }, [[0.82, -0.18, 0.12], [0.93, -0.3, 0.1]], (t) => 0.0075 - 0.006 * t, 3, 6);
  all.add(silk, heap.mesh(makeStuff(light)));
  at.add(all);
  // They stir on their pins, as if they had air under them.
  onFrame(({ time }) => { silk.rotation.x = 0.006 * sin(time * 0.9); silk.scale.x = 1 + 0.005 * sin(time * 1.3); });
}

/** Land far off over the water: each ridge `z` off, so high, from here to there. */
export function ridges({ far, light, roll }: Making, all: readonly (readonly [z: number, high: number, color: string, from: number, to: number])[]): void {
  const heap = new Heap(), N = 60;
  for (const [z, high, color, from, to] of all) {
    const tops = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return high * sin(PI * u) ** 0.6 * (0.45 + 0.35 * sin(u * 9 + z) + 0.2 * roll()); });
    heap.sheet({ color, of: "stone", rough: 1 }, N, 3, (u, v): V3 => [mix(from, to, u), tops[Math.round(u * N)]! * (1 - v) - 0.4 * v, z + 5 * v]);
  }
  far.add(heap.mesh(makeStuff(light), false));
}

/** A bowl of coals on three legs by the bed: they glow when a warm bed is asked for. */
export function brazier({ bed, light, onFrame, ember }: Making, at: V3, size = 1): void {
  const heap = new Heap(), coals = new Heap(), all = new THREE.Group(), cast: Stuff = { color: "#3b3743", rough: 0.55, metal: 0.6 };
  heap.turned(cast, [[0.05, 0.42], [0.16, 0.45], [0.25, 0.53], [0.285, 0.63], [0.31, 0.64], [0.31, 0.66], [0.27, 0.655], [0.22, 0.57], [0, 0.53]], 0, 0, 0, 32);
  times(3, (i) => { const a = (i / 3) * TAU + 0.4; heap.limb(cast, [[0.3 * cos(a), 0.66, 0.3 * sin(a)], [0.22 * cos(a), 0.42, 0.22 * sin(a)], [0.2 * cos(a), 0.2, 0.2 * sin(a)], [0.3 * cos(a), 0, 0.3 * sin(a)]], 0.017, 14, 6); heap.ball(brass, [0.3 * cos(a), 0.68, 0.3 * sin(a)], 0.026, 0.026, 0.026, 10); });
  times(22, (i) => { const a = i * 2.4, r = 0.045 * sqrt(i); coals.stone({ color: "#1d181c", of: "stone", rough: 0.9 }, [r * cos(a), 0.62 + 0.03 * sin(i * 3.1) - 0.3 * r * r, r * sin(a)], 0.05, 0.036, 0.045, i + 2, 1); });
  const hot = new THREE.MeshBasicMaterial({ color: "#000000" }), under = new THREE.Mesh(new THREE.SphereGeometry(0.235, 20, 8, 0, TAU, 0, PI / 2).scale(1, 0.2, 1).translate(0, 0.598, 0), hot), much = { value: 0 };
  all.position.set(...at);
  all.scale.setScalar(size);
  all.add(heap.mesh(makeStuff(light)), coals.mesh(makeStuff(light)), under, smoke(light, [0, 0.7, 0], much, "#8f9cc4", 1.3, 0.24), hotness([0, 0.7, 0.1], 1.1, much));
  ember.position.set(at[0], at[1] + 0.95 * size, at[2] + 0.1);
  bed.add(all);
  onFrame(({ doing, time }) => { much.value = 0.7 * doing.warm; hot.color.setRGB(1, 0.3, 0.06).multiplyScalar(0.01 + doing.warm * (1 + 0.14 * sin(time * 5.3) + 0.1 * sin(time * 9.7))); });
}

/** A cot of driftwood along x, its head to the left, made up as the boats are; and Pip's place in it. */
export function cot({ bed, light, onFrame, seats }: Making, at: V3, turn: V3, size: number, patches: readonly string[]): void {
  const all = new THREE.Group(), frame = new Heap(), stuff = makeStuff(light, { patches }), long = 2.1, w = 0.46, top = 0.5, pale: Stuff = { color: "#9a7a5c", under: "#4d3528", of: "wood", rough: 0.75 };
  for (const z of [-w - 0.03, w + 0.03]) frame.within([0, top - 0.1, z]).board(pale, long + 0.14, 0.15, 0.045, z * 5 + 3);
  for (const [x, high] of [[-long / 2, 0.95], [long / 2, 0.68]] as const) {
    for (const z of [-w, w]) frame.within([0, 0, 0]).limb(pale, [[x, 0, z], [x + 0.01, high * 0.5, z], [x, high, z]], 0.034, 8, 8, 0.1);
    times(2, (i) => frame.within([x, high - 0.1 - i * 0.16, 0], [0, PI / 2, 0]).board(pale, w * 2, 0.12, 0.028, i + x * 3));
  }
  frame.within([0, 0, 0]).sheet({ color: "#cbbd9f", under: "#8f7f66", of: "cloth", rough: 0.95 }, 24, 12, (u, v): V3 => { const k = mix(-1, 1, v); return [mix(-long / 2 + 0.03, long / 2 - 0.03, u), top - 0.05 + 0.07 * sqrt(max(0, 1 - k ** 6)), k * w]; }, (x, _y, z) => [x, z, 0]);
  all.add(frame.mesh(stuff));
  const head = -long / 2 + 0.34, made = [0, 1].map((under) => { const heap = new Heap(); quilt(heap, head + 0.4 - 0.16 * under, long / 2 - 0.06, under, 7, 6, overCot(top, w)); pillow(heap, [head, top + 0.13 - 0.04 * under, 0.02], [0.14, 0.06, 0.2 - 0.05 * under], 0.29, 0.4, 0.14 - 0.035 * under); const m = heap.mesh(stuff); all.add(m); return m; });
  onFrame(({ doing }) => { made[0]!.visible = doing.sleeps < 0.45; made[1]!.visible = !made[0]!.visible; });
  lies(seats.sleeps, all, [head + 0.13, top + 0.22, 0.04], 1.16);
  seats.sleeps.rotateY(-0.4);
  all.position.set(...at);
  all.rotation.set(...turn, "YXZ");
  all.scale.setScalar(size);
  bed.add(all);
}
