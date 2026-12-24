// What stands in the sea of the dark water and what the sea does there: rocks, the shells and the weed on them, and the white
// it makes round whatever comes up through it.

import * as THREE from "three";
import type { Light, V3 } from "./cove-stuff.ts";
import { Heap, PI, TAU, cos, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";

/** A rock as the sea leaves it: split along flat faces, its edges worn round. The same for the same seed; dark and green where the tide comes to. What comes back are points of its skin near the water, with the way out from it at each. */
export function rock(heap: Heap, at: V3, size: V3, seed: number, fine = 7, tint = "#59616f"): (readonly [at: V3, out: V3])[] {
  const h = (n: number) => { const x = sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); }, faces = Array.from({ length: 15 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 15, a = i * 2.39996 + seed + 0.6 * h(i), r = Math.sqrt(1 - y * y); return [r * cos(a), y + 0.25 * (h(i + 40) - 0.5), r * sin(a), 0.70 + 0.3 * h(i + 80)] as const; });
  const g = new THREE.IcosahedronGeometry(1, fine), p = g.getAttribute("position"), v = new THREE.Vector3(), known = new Map<string, number>(), points: number[] = [], index: number[] = [];
  times(p.count, (i) => {
    v.fromBufferAttribute(p, i).normalize();
    const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`, had = known.get(key);
    if (had !== undefined) { index.push(had); return; }
    // How far out its nearest faces let it come; soft where two of them meet.
    let sum = 0;
    for (const [x, y, z, d] of faces) { const k = (x * v.x + y * v.y + z * v.z) / d; if (k > 0) sum += k ** 14; }
    const out = min(1.25, sum ** (-1 / 14)) * (1 + 0.035 * sin(v.x * 9 + seed) * sin(v.y * 11 + seed * 2) + 0.02 * sin(v.z * 23 + v.y * 17 + seed));
    known.set(key, points.length / 3); index.push(points.length / 3);
    points.push(at[0] + v.x * out * size[0], at[1] + v.y * out * size[1], at[2] + v.z * out * size[2]);
  });
  g.dispose();
  const whole = new THREE.BufferGeometry(); whole.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); whole.setIndex(index); whole.computeVertexNormals();
  const n = whole.getAttribute("normal"), low: (readonly [V3, V3])[] = [];
  times(points.length / 3, (i) => { const y = points[i * 3 + 1]!; if (y > 0.015 && y < 0.2) low.push([[points[i * 3]!, y, points[i * 3 + 2]!], [n.getX(i), n.getY(i), n.getZ(i)]]); });
  const dry = new THREE.Color(tint).multiplyScalar(0.86 + 0.28 * h(7)), wet = new THREE.Color("#232b2a"), c = new THREE.Color();
  heap.add(whole, { color: tint, under: "#20252f", of: "stone", rough: 0.88 }, (x, y, z) => [x * 1.3 + seed, y * 1.3, z * 1.3], (_u, _v, x, y, z) => c.copy(wet).lerp(dry, ramp(y + 0.04 * sin(x * 7 + z * 5), 0.03, 0.24)).clone());
  return low;
}

/** Shells close together on what the tide comes to. */
export function shells(heap: Heap, low: readonly (readonly [at: V3, out: V3])[], n: number, roll: () => number): void {
  if (low.length > 0) times(n, (i) => {
    const [at, out] = low[Math.floor(roll() * low.length)]!, r = 0.013 + 0.013 * roll() ** 2;
    if (at[1] > 0.17) return;
    heap.within([at[0] + 0.03 * (roll() - 0.5), at[1] + 0.02 * (roll() - 0.5), at[2]], [Math.atan2(Math.hypot(out[0], out[2]), out[1]), Math.atan2(out[0], out[2]), 0]).turned({ color: ["#b9b2a2", "#9d998d", "#c7c0ad"][i % 3]!, under: "#5d5a50", of: "stone", rough: 0.9 }, [[r, -0.006], [r * 0.8, r * 0.5], [r * 0.42, r * 0.95], [r * 0.3, r * 0.7]], 0, 0, 0, 7);
  });
  heap.within([0, 0, 0]);
}
/** Weed that hangs down over it, in tufts; drawn with a stuff that sways. */
export function weed(heap: Heap, low: readonly (readonly [at: V3, out: V3])[], n: number, long: number, roll: () => number): void {
  const high = low.filter(([at, out]) => at[1] > 0.1 && out[1] < 0.75);
  if (high.length > 0) times(n, (i) => {
    const [at, out] = high[Math.floor(roll() * high.length)]!, side = Math.atan2(out[0], out[2]), down = min(at[1] + 0.06, long * (0.7 + 0.6 * roll())), color = ["#22382a", "#2f4226", "#1d3530"][i % 3]!;
    times(7, (k) => { const a = (k - 3) / 3, l = down * (1 - 0.4 * a * a) * (0.75 + 0.4 * roll()), w = 0.017 + 0.01 * roll(); heap.within(at, [0, side, 0]).sheet({ color, under: "#0c1712", of: "cloth", rough: 0.42, thin: 0.2 }, 1, 5, (u, v): V3 => [a * 0.055 * (0.6 + 0.7 * v) + (u - 0.5) * w * (1.15 - v), 0.01 - l * v, 0.006 + 0.03 * sin(min(1, v * 2.4) * PI * 0.5) + max(0, out[1]) * 0.12 * v], (_x, _y, _z, u, v) => [u * 0.03, v * l, v * 0.5]); });
  });
  heap.within([0, 0, 0]);
}

/** Where something comes up through the water: its middle, how far it reaches there along and across, and how it is turned. */
export type Stands = { readonly at: readonly [x: number, z: number]; readonly wide: number; readonly deep: number; readonly turn?: number; /** How much white there is, 1 as round a rock. */ readonly much?: number };
/** The white water round them, that comes and goes with each swell. */
export function wash(l: Light, all: readonly Stands[], high = 0.012): THREE.Mesh {
  const g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [], index: number[] = [], N = 40, R = 3;
  all.forEach(({ at: [x, z], wide, deep, turn = 0, much = 1 }, i) => {
    const from = at.length / 3, c = cos(turn), s = sin(turn);
    times(R + 1, (r) => times(N + 1, (k) => { const a = (k / N) * TAU, out = mix(-0.12, 0.42, r / R), px = (wide + out) * cos(a), pz = (deep + out) * sin(a); at.push(x + c * px + s * pz, high, z - s * px + c * pz); of.push(r / R, i * 7.3, much); }));
    times(R, (r) => times(N, (k) => { const a = from + r * (N + 1) + k, b = a + N + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }));
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("of", new THREE.Float32BufferAttribute(of, 3)); g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { clock: l.clock, lampAt: l.lamp, warmth: l.warm, power: l.power, moon: l.moon }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: "attribute vec3 of; varying vec3 q, p; void main() { q = of; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform float clock, power; uniform vec3 lampAt, warmth, moon; varying vec3 q, p;
      float h1(vec2 a) { a = fract(a * vec2(.1031, .1030)); a += dot(a, a.yx + 33.33); return fract((a.x + a.y) * a.x); }
      float n2(vec2 a) { vec2 i = floor(a), f = fract(a); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
      void main() { float comes = .5 + .5 * sin(clock * .8 + q.y + p.x * .6), r = q.x; vec2 a = p.xz + .06 * vec2(sin(clock * .5 + p.z * 5.), cos(clock * .43 + p.x * 5.));
        float lace = 1. - abs(2. * n2(a * 9. + q.y) - 1.), fine = 1. - abs(2. * n2(a * 23. - clock * .12) - 1.), lips = smoothstep(.10, .0, abs(r - .28 - .42 * comes - .16 * (n2(a * 4.) - .5)));
        float white = max(smoothstep(.62, .95, lace * .6 + fine * .4 + .32 * (1. - r)) * (1. - smoothstep(.25, .3 + .6 * comes, r)), lips * smoothstep(.35, .8, fine + .3 * lace) * .8);
        vec3 to = lampAt - p; vec3 c = vec3(.26, .40, .50) + moon * .16 + warmth * power * 1.5 / (1. + dot(to, to) * .9);
        gl_FragColor = vec4(c / (1. + .3 * max(c.r, c.b)), white * q.z * smoothstep(0., .08, r) * (1. - smoothstep(.8, 1., r)) * .8);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 13;
  return m;
}
