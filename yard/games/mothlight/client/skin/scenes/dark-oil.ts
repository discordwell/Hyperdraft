// The Oil Boat: adrift, and seen from over her, with the moon broken up in the water beside her. Barrels stand all down
// her length, priced in chalk; the lamp that somebody left alight among them is what the place is lit by. Pip has come
// down on her rail.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { Heap, PI, TAU, abs, clamp, cos, max, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { town } from "./dark-moths.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** How she lies: her bow away from us and to the right. In her own measure her bow is at z -2.45 and her stern at 2.1. */
const LIES = { at: [0.0, 0, 0.12] as V3, turn: -0.42 }, BOW = -2.45, STERN = 2.1;
const world = ([x, y, z]: V3): V3 => { const c = cos(LIES.turn), s = sin(LIES.turn); return [LIES.at[0] + x * c + z * s, y, LIES.at[2] - x * s + z * c]; };
const along = (z: number): number => clamp((z - BOW) / (STERN - BOW));
const beam = (z: number): number => { const k = along(z); return 1.06 * (k < 0.6 ? sin((PI / 2) * max(0.0001, k / 0.6)) ** 0.8 : 1 - 0.36 * ((k - 0.6) / 0.4) ** 1.8); };
const rail = (z: number): number => { const k = along(z); return 0.60 + 0.20 * (1 - k) ** 2.4 + 0.05 * k ** 3; };
/** Everything that is her, and goes with her. */
const hers = (it: Making): THREE.Group => { let g = SHIPS.get(it.near); if (g === undefined) { const made = new THREE.Group(); SHIPS.set(it.near, (g = made)); it.near.add(made); it.onFrame((f) => { const [x, , z] = goes(f); made.position.set(LIES.at[0] + x, 0.012 * sin(f.time * 0.9), LIES.at[2] + z); made.rotation.set(0.010 * sin(f.time * 0.7), LIES.turn + 0.008 * sin(f.time * 0.31), 0.014 * sin(f.time * 0.83 + 1), "YXZ"); }); } return g; };
const SHIPS = new WeakMap<THREE.Object3D, THREE.Group>();
/** How far she has gone, once he has her oars. */
const OFF = 1.5, goes = (f: Now): V3 => { const k = OFF * f.did("oars", 560, 1760); return [-sin(LIES.turn) * k, 0, -cos(LIES.turn) * k]; };

const PAINT: Stuff = { color: "#4f6f86", under: "#1f3247", of: "wood", rough: 0.72 }, OAK: Stuff = { color: "#a9764a", under: "#5a3822", of: "wood", rough: 0.6 }, FLOOR: Stuff = { color: "#6d4a33", under: "#2c1b14", of: "wood", rough: 0.8 }, IRON: Stuff = { color: "#4b4650", rough: 0.45, metal: 0.7 }, CHALK: Stuff = { color: "#ece8dc", rough: 1, glow: 0.10 };

/** A board that lies flat, along x, or turned from it. */
const flat = (heap: Heap, s: Stuff, at: V3, [long, broad, thick]: V3, turn = 0): void => { heap.within(at, [PI / 2, turn, 0]).board(s, long, broad, thick, at[0] * 3 + at[2]).within([0, 0, 0]); };
function hull(it: Making): void {
  const heap = new Heap(), g = hers(it), rows = 46;
  for (const s of [-1, 1]) {
    // Four strakes without, each a little over the next; and one skin within.
    times(4, (j) => heap.sheet(PAINT, rows, 2, (u, v): V3 => { const z = mix(BOW, STERN, s > 0 ? u : 1 - u), t = (j + v) / 4, y = mix(rail(z) - 0.02, -0.12, t); return [s * beam(z) * mix(1, 0.72, t ** 1.6) + s * 0.016 * (v - 0.2), y, z]; }, (_x, _y, z, _u, v) => [z, v * 0.18 + j, 0.4 * s]));
    heap.sheet(FLOOR, rows, 6, (u, v): V3 => { const z = mix(BOW + 0.06, STERN, s > 0 ? 1 - u : u), y = mix(rail(z) - 0.012, 0.06, v); return [s * (beam(z) - 0.062) * mix(1, 0.74, v ** 1.6), y, z]; }, (_x, _y, z, _u, v) => [z, v * 0.5, 1.3 * s]);
    // Her rail, broad and worn pale where hands go.
    heap.sheet(OAK, rows, 8, (u, v): V3 => { const z = mix(BOW - 0.05, STERN + 0.02, s > 0 ? u : 1 - u), a = v * TAU, c = cos(a), n = sin(a), box = 1 / max(abs(c), abs(n)) ** 0.7; return [s * (beam(z) - 0.012) + 0.085 * c * box, rail(z) + 0.034 * n * box, z]; }, (_x, _y, z, _u, v) => [z, v * 0.3, s], true);
    // Her frames.
    times(7, (i) => { const z = -1.5 + i * 0.52; heap.limb({ ...OAK, color: "#7c5437" }, [[s * (beam(z) - 0.1), rail(z) - 0.06, z], [s * (beam(z) - 0.13) * 0.92, 0.32, z], [s * beam(z) * 0.6, 0.1, z]], 0.034, 8, 6); });
  }
  // Her stern is flat, and her stem stands up over the rail.
  const w = beam(STERN), high = rail(STERN);
  heap.sheet(PAINT, 12, 4, (u, v): V3 => [mix(-1, 1, u) * w * mix(1, 0.72, v ** 1.6), mix(high - 0.01, -0.12, v), STERN + 0.03 + 0.05 * v], (x, y) => [x, y, 2.2]);
  flat(heap, OAK, [0, high + 0.004, STERN + 0.005], [w * 2 + 0.16, 0.15, 0.075]);
  heap.limb(OAK, [[0, 0.1, BOW + 0.02], [0, 0.5, BOW - 0.09], [0, 0.92, BOW - 0.10]], 0.058, 12, 8);
  // Her floor, a board at a time, over what is dark below them.
  heap.sheet({ ...FLOOR, color: "#3a261c" }, 4, 24, (u, v): V3 => { const z = mix(BOW + 0.1, STERN, v); return [mix(-0.78, 0.78, u) * beam(z), 0.056, z]; }, (x, _y, z) => [z, x, 3]);
  times(7, (i) => { const x = (i - 3) * 0.215; flat(heap, { ...FLOOR, color: ["#6d4a33", "#5f3f2c", "#75513a"][i % 3]! }, [x, 0.075, 0.12 + 0.02 * (i % 2)], [3.5 - abs(i - 3) * 0.42, 0.2, 0.03], PI / 2); });
  // A deck before, and a bench behind.
  times(5, (i) => { const z = -2.18 + i * 0.145; flat(heap, OAK, [0, rail(z) - 0.055, z], [max(0.1, (beam(z) - 0.06) * 2), 0.137, 0.035]); });
  times(2, (i) => flat(heap, { ...OAK, color: "#8d6240" }, [0, 0.42, 1.60 + i * 0.19], [(beam(1.65) - 0.08) * 2, 0.18, 0.045]));
  g.add(heap.mesh(it.stuff(), false));
}

/** Where a barrel stands, and what is chalked on its lid; the lamp has the sixth. */
const R = 0.292, TALL = 0.52;
const STAND: readonly (readonly [x: number, z: number, high: number])[] = [[-0.31, -1.22, 1.0], [0.32, -1.16, 1.06], [-0.57, -0.62, 1.04], [0.04, -0.60, 0.98], [0.64, -0.56, 1.02], [0.03, 0.02, 1.0], [-0.60, 0.0, 0.96], [0.655, 0.07, 1.05], [-0.58, 0.62, 1.05], [0.05, 0.64, 1.0], [0.65, 0.69, 0.98], [-0.32, 1.20, 1.0], [0.33, 1.24, 1.05]];
const LAMP = 5, OPENS = 8;
type Strokes = readonly (readonly (readonly [number, number])[])[];
const FOUR: Strokes = [[[0.03, 0.1], [0.035, -0.1], [-0.07, 0.03], [0.08, 0.035]]], TWO: Strokes = [[[-0.06, -0.05], [-0.02, -0.1], [0.05, -0.07], [0.03, 0.0], [-0.06, 0.1], [0.07, 0.09]]], TALLY: Strokes = [...[-0.075, -0.025, 0.025, 0.075].map((x) => [[x, -0.09], [x + 0.008, 0.09]] as const), [[-0.12, 0.06], [0.12, -0.05]]], SEVEN: Strokes = [[[-0.07, -0.09], [0.07, -0.1], [-0.01, 0.1]], [[-0.04, 0.0], [0.06, -0.005]]], CROSS: Strokes = [[[-0.08, -0.08], [0.08, 0.09]], [[0.08, -0.09], [-0.07, 0.08]]], RING: Strokes = [Array.from({ length: 13 }, (_, i) => [0.055 * sin(i * 0.5), -0.075 * cos(i * 0.5)] as const)];
/** Lines of chalk on what lies flat: broken where the wood is rough. */
function chalk(heap: Heap, strokes: Strokes, at: V3, turn: number, size: number, thick = 0.017): void {
  const place = heap.place.clone();
  heap.place = place.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(size, 1, size)));
  for (const [n, line] of strokes.entries()) {
    const curve = new THREE.CatmullRomCurve3(line.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "catmullrom", 0.12), rows = 8 * line.length;
    heap.sheet(CHALK, 1, rows, (u, v): V3 => { const p = curve.getPoint(v), t = curve.getTangent(v), k = (u - 0.5) * (thick / size) * (0.8 + 0.35 * sin(v * 31 + n * 5)); return [p.x + t.z * k * 2, 0, p.z - t.x * k * 2]; }, undefined, false, (_u, v) => new THREE.Color("#ece8dc").lerp(new THREE.Color("#7b5a42"), 0.75 * ramp(sin(v * rows * 1.9 + n * 3) + 0.6 * sin(v * rows * 4.7), 0.9, 1.5)));
  }
  heap.place = place;
}
/** A lid of four boards. */
function lid(heap: Heap, s: Stuff): void {
  const r = R * 0.84, xs = [-r, -0.115, 0.004, 0.12, r];
  times(4, (i) => {
    const [a, b] = [xs[i]! + 0.004, xs[i + 1]! - 0.004], shape = new THREE.Shape(), arc = (x: number) => Math.sqrt(max(0, r * r - x * x));
    times(7, (k) => { const x = mix(a, b, k / 6); if (k === 0) shape.moveTo(x, arc(x)); else shape.lineTo(x, arc(x)); });
    times(7, (k) => { const x = mix(b, a, k / 6); shape.lineTo(x, -arc(x)); });
    heap.add(new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, steps: 1 }).rotateX(-PI / 2), { ...s, color: new THREE.Color(s.color).multiplyScalar([1, 0.86, 1.08, 0.93][i]!) }, (x, y, z) => [z, x + i * 0.7, y + i]);
  });
  heap.turned({ color: "#c69a5e", under: "#7a5228", of: "wood", rough: 0.5 }, [[0.034, 0.02], [0.032, 0.036], [0.0, 0.038]], 0.0, 0, 0.165, 12);
}
function barrels(it: Making): void {
  const heap = new Heap(), top = new Heap(), g = hers(it), staves = 15, belly = (v: number) => R * (0.86 + 0.14 * sin(PI * mix(0.06, 0.94, v)) ** 0.8), wood: Stuff = { color: "#b07a4c", under: "#5c3820", of: "wood", rough: 0.62 };
  times(staves, (i) => { const a0 = (i / staves) * TAU, a1 = ((i + 1) / staves) * TAU, tone = ["#a87246", "#94623c", "#b8814f", "#9d6a42"][(i * 7) % 4]!; heap.sheet({ ...wood, color: tone }, 3, 7, (u, v): V3 => { const a = mix(a0, a1, u), k = belly(v) + 0.010 * sin(PI * u) ** 0.5 - 0.005; return [k * sin(a), TALL * (1 - v), k * cos(a)]; }, (_x, _y, _z, u, v) => [v * TALL + i * 1.7, u * 0.12 + i, 0.2]); });
  // The staves stand up a little round the lid, and are seen from their ends.
  heap.sheet({ ...wood, color: "#c08a58" }, 45, 2, (u, v): V3 => { const a = u * TAU, r = belly(0) - [0, 0.028, 0.032][Math.round(v * 2)]!; return [r * sin(a), TALL - (v > 0.9 ? 0.05 : 0), r * cos(a)]; }, (x, _y, z, u) => [x + z, u * 4, 0.6], true, (u) => new THREE.Color(abs(((u * staves) % 1) - 0.5) > 0.42 ? "#5a3820" : "#c08a58"));
  for (const [v, w] of [[0.07, 0.05], [0.28, 0.035], [0.75, 0.04]] as const) heap.sheet(IRON, 30, 2, (u, k): V3 => { const a = u * TAU, q = v + (k - 0.5) * w * 2, out = belly(clamp(q)) + 0.010 + 0.006 * sin(PI * k); return [out * sin(a), TALL * (1 - q), out * cos(a)]; }, undefined, true);
  lid(top.within([0, TALL - 0.05, 0]), wood);
  const stuff = it.stuff(), n = STAND.length, body = heap.mesh(stuff, false), all = new THREE.InstancedMesh(body.geometry, stuff, n), lids = new THREE.InstancedMesh(top.mesh(stuff, false).geometry, stuff, n), shades = new THREE.InstancedMesh(new THREE.CylinderGeometry(R * 0.86, R * 0.95, TALL - 0.12, 12, 1).translate(0, TALL / 2 - 0.06, 0), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), tint = new THREE.Color();
  shades.castShadow = true; all.receiveShadow = lids.receiveShadow = true;
  const put = (i: number, off: number, up: number) => {
    const [x, z, high] = STAND[i]!;
    q.setFromEuler(new THREE.Euler(0.02 * sin(i * 5), i * 2.4, 0.02 * sin(i * 3 + 1)));
    m.compose(new THREE.Vector3(x + off, 0.09 + up, z + off * 0.3), q, new THREE.Vector3(1, high, 1));
    return m;
  };
  STAND.forEach((_, i) => { tint.setScalar(0.86 + 0.26 * abs(sin(i * 4.1))); all.setMatrixAt(i, put(i, 0, 0)); lids.setMatrixAt(i, m); shades.setMatrixAt(i, m); all.setColorAt(i, tint); lids.setColorAt(i, tint); });
  g.add(all, lids, shades);
  // The oil, where a lid has been put aside.
  const [ox, oz, oh] = STAND[OPENS]!, oil = new THREE.Mesh(new THREE.CircleGeometry(R * 0.84, 28).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: { much: { value: 0 }, clock: it.light.clock, ripples: { value: it.maps.ripples } }, vertexShader: "varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float much, clock; uniform sampler2D ripples; varying vec2 at; void main() { float r = length(at), a = texture2D(ripples, at * .35 + clock * .05).b, b = texture2D(ripples, at * .6 - clock * .04).b; gl_FragColor = vec4(mix(vec3(.05, .012, .002), vec3(1., .36, .04), much * (.5 + .9 * a * b) * (1.15 - .5 * r)) + vec3(.8, .50, .18) * much * smoothstep(.60, .84, a * .6 + b * .4), 1.);\n#include <colorspace_fragment>\n}" }));
  oil.position.set(ox, 0.09 + (TALL - 0.052) * oh, oz);
  g.add(oil);
  it.onFrame((f) => {
    const open = f.did("buy", 200, 520);
    lids.setMatrixAt(OPENS, put(OPENS, -0.30 * open, 0.05 * open + 0.10 * sin(PI * open)));
    lids.instanceMatrix.needsUpdate = true;
    oil.material.uniforms["much"]!.value = open * (1 - 0.8 * f.dark);
    oil.visible = open > 0;
  });
}
/** What is written on them, and along her rail. */
function prices(it: Making): void {
  const heap = new Heap(), on = (i: number, strokes: Strokes, turn: number, size = 1.3) => { const [x, z, high] = STAND[i]!; chalk(heap, strokes, [x, 0.09 + (TALL - 0.022) * high + 0.004, z], turn, size); };
  on(1, TALLY, 0.5); on(4, TWO, 0.42); on(10, FOUR, 0.5); on(9, SEVEN, 0.3); on(2, CROSS, 0.1, 1.1); on(12, TALLY, 0.7, 1.15);
  const side = (z: number, strokes: Strokes) => { chalk(heap, strokes, [beam(z) - 0.012, rail(z) + 0.036, z], PI / 2 + 0.05, 0.62, 0.012); };
  ([[-0.95, TALLY], [-0.78, RING], [-0.62, TWO], [0.35, RING], [0.52, TALLY], [0.72, CROSS], [0.9, FOUR]] as const).forEach(([z, s]) => { side(z, s); });
  const g = hers(it), m = heap.mesh(it.stuff(), false);
  g.add(m);
}

/** The lamp among them: four panes that lean out at the foot, and a roof with a ring to it. */
const FLAME: V3 = [STAND[LAMP]![0], 0.09 + TALL + 0.20, STAND[LAMP]![1]];
function lamp(it: Making): void {
  const heap = new Heap(), g = hers(it), dark: Stuff = { color: "#3a3440", rough: 0.42, metal: 0.65 }, foot = 0.205, top = 0.125, y0 = 0.05, y1 = 0.36, at: V3 = [FLAME[0], 0.09 + TALL - 0.03, FLAME[2]], turn = 0.36;
  heap.within([at[0], at[1] + 0.025, at[2]], [PI / 2, turn, 0]).board(dark, foot * 2 + 0.06, foot * 2 + 0.06, 0.05).within(at, [0, turn, 0]);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) heap.limb(dark, [[a * foot, y0, b * foot], [a * (foot + top) / 2, (y0 + y1) / 2, (b * (foot + top)) / 2], [a * top, y1, b * top]], 0.016, 4, 6);
  for (const [y, r] of [[y0 + 0.01, foot], [y1, top]] as const) for (const k of [0, 1]) for (const s of [-1, 1]) heap.limb(dark, k === 0 ? [[-r, y, s * r], [0, y, s * r], [r, y, s * r]] : [[s * r, y, -r], [s * r, y, 0], [s * r, y, r]], 0.014, 3, 6);
  heap.add(new THREE.ConeGeometry((top + 0.05) * Math.SQRT2, 0.13, 4, 1).rotateY(PI / 4).toNonIndexed().translate(0, y1 + 0.065, 0), dark);
  heap.ball(dark, [0, y1 + 0.13, 0], 0.035, 0.035, 0.035, 10).add(new THREE.TorusGeometry(0.055, 0.011, 8, 20).rotateX(1.1).translate(0, y1 + 0.17, 0.03), { ...dark, color: "#8a6a48" });
  g.add(heap.mesh(it.stuff(), false));
  const panes = new Heap().within(at, [0, turn, 0]), burn = { value: 1 };
  for (const k of [0, 1, 2, 3]) panes.sheet({ color: "#ffffff" }, 6, 6, (u, v): V3 => { const r = mix(top, foot, v), x = mix(-r, r, u), y = mix(y1, y0, v), [a, b] = [[x, r], [r, -x], [-x, -r], [-r, x]][k]!; return [a!, y, b!]; }, (_x, _y, _z, u, v) => [u, v, k]);
  const glass = new THREE.Mesh(panes.mesh(it.stuff(), false).geometry, new THREE.ShaderMaterial({ uniforms: { burn, clock: it.light.clock }, side: THREE.DoubleSide, vertexShader: "attribute vec3 grain; varying vec3 at; void main() { at = grain; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform float burn, clock; varying vec3 at; void main() { vec2 q = vec2(at.x - .5 - .03 * sin(clock * 3. + at.y * 5.), at.y - .62); float g = exp(-dot(q * vec2(1.3, 1.), q * vec2(1.3, 1.)) * 7.), f = exp(-pow(q.x / (.10 * smoothstep(-.34, .16, q.y) + .004), 2.)) * smoothstep(-.36, -.2, q.y) * smoothstep(.3, .14, q.y); gl_FragColor = vec4((mix(vec3(.95, .42, .10), vec3(1., .80, .40), g) + vec3(.5, .42, .25) * f) * burn, 1.);\n#include <colorspace_fragment>\n}" }));
  const more = new THREE.PointLight("#ffbe7c", 0, 0, 2.2);
  more.position.set(...FLAME).setY(FLAME[1] + 0.35);
  g.add(glass, more);
  it.onFrame((f) => { const [x, , z] = goes(f), lit = world(FLAME); f.flame.set(lit[0] + x, lit[1], lit[2] + z); const his = f.did("sell", 380, 640), fed = his * (1 + 0.5 * sin(PI * f.did("sell", 420, 900))); burn.value = (0.92 + 0.10 * sin(f.time * 9.1) * sin(f.time * 5.3) + 0.35 * fed) * (1 - 0.92 * f.dark); more.intensity = 9 * fed * (1 - f.dark); });
}

/** On her deck and her bench: the coil, with its end over the side; a funnel, a measure, a cup. */
function gear(it: Making): void {
  const heap = new Heap(), g = hers(it), line: Stuff = { color: "#d8bd8a", under: "#8a6c44", of: "wool", rough: 0.95 }, copper: Stuff = { color: "#c9764a", rough: 0.32, metal: 0.8 }, tin: Stuff = { color: "#aeb4c0", rough: 0.35, metal: 0.75 };
  const y = rail(-1.95) - 0.02, coil: V3[] = Array.from({ length: 58 }, (_, i): V3 => { const a = i * 0.42, r = 0.045 + 0.0036 * i; return [r * cos(a), y + 0.012 + 0.010 * sin(i * 1.3), -1.83 + r * sin(a)]; }), last = coil[coil.length - 1]!;
  heap.rope(line, [...coil, [last[0] + 0.1, y + 0.05, last[2] - 0.06], [beam(-1.9) + 0.02, rail(-1.9) + 0.06, -1.92], [beam(-1.9) + 0.16, 0.3, -1.98], [beam(-1.9) + 0.26, 0.03, -2.1], [1.02, 0.025, -2.36], [1.18, 0.02, -2.72], [1.5, 0.02, -2.86], [1.76, 0.02, -3.2]], 0.021, 260);
  heap.turned(copper, [[0.02, -0.10], [0.024, -0.02], [0.04, 0.0], [0.125, 0.075], [0.132, 0.082], [0.12, 0.08], [0.03, 0.005], [0.0, 0.0]], -0.36, 0.53, 1.62, 26);
  heap.limb(copper, [[-0.48, 0.60, 1.62], [-0.55, 0.595, 1.66], [-0.55, 0.56, 1.69]], 0.010, 6, 6);
  heap.turned(tin, [[0.085, 0], [0.09, 0.01], [0.078, 0.14], [0.084, 0.15], [0.074, 0.146], [0.08, 0.02], [0, 0.016]], 0.30, 0.445, 1.74, 24).limb(tin, [[0.38, 0.57, 1.74], [0.44, 0.55, 1.76], [0.43, 0.49, 1.75], [0.385, 0.475, 1.74]], 0.010, 8, 6);
  // Cleats on the rail.
  for (const s of [-1, 1]) heap.limb(IRON, [[s * (beam(1.45) - 0.02), rail(1.45) + 0.05, 1.33], [s * (beam(1.45) - 0.02), rail(1.45) + 0.075, 1.45], [s * (beam(1.45) - 0.02), rail(1.45) + 0.05, 1.57]], 0.016, 8, 6);
  g.add(heap.mesh(it.stuff(), false));
}

/** One oar has gone over the side, and lies on the water by her till somebody takes it. */
const DRIFTS = { at: [1.62, 0.02, 1.28] as V3, turn: -1.03 };
function oar(it: Making): void {
  const heap = new Heap(), ash: Stuff = { color: "#b98a58", under: "#6a4528", of: "wood", rough: 0.55 }, blade: Stuff = { color: "#7088a8", under: "#34455f", of: "wood", rough: 0.6 };
  heap.limb(ash, [[-1.25, 0, 0], [-0.4, 0.004, 0], [0.5, 0, 0]], (t) => mix(0.034, 0.029, t) * (t < 0.12 ? 0.8 : 1), 24, 10);
  heap.limb({ color: "#4a2f26", of: "cloth", rough: 0.8 }, [[-0.62, 0, 0], [-0.5, 0.003, 0], [-0.38, 0, 0]], 0.041, 4, 12);
  heap.sheet(blade, 20, 12, (u, v): V3 => { const t = u, a = v * TAU, w = 0.03 + 0.115 * ramp(t, 0.0, 0.5) * (1 - 0.35 * ramp(t, 0.86, 1)); return [0.42 + 0.92 * t, 0.018 * sin(a) * (1 - 0.6 * t) + 0.012 * sin(t * PI), w * cos(a) * (t > 0.985 ? 0.7 : 1)]; }, (x, _y, z) => [x, z, 0.3], true, (u) => (u > 0.72 && u < 0.86 ? "#b9563f" : "#7088a8"));
  const m = heap.mesh(it.stuff(), false), from = new THREE.Vector3(...DRIFTS.at), to = new THREE.Vector3(), a = new THREE.Quaternion(), b = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, LIES.turn + 0.2, 0.42, "YXZ"));
  it.near.add(m);
  it.onFrame((f) => {
    const k = f.did("oars", 120, 460), [x, , z] = goes(f), pull = f.did("oars", 560, 1000) - f.did("oars", 1000, 1420);
    a.setFromEuler(new THREE.Euler(0.05 * sin(f.time * 0.8), DRIFTS.turn + 0.035 * sin(f.time * 0.35), 0.02 * sin(f.time * 0.9 + 1), "YXZ"));
    // Over her side by the stern, its blade in the water; and he pulls.
    to.set(...world([1.42, 0.42, 1.0 + 0.4 * pull])); to.x += x; to.z += z;
    b.setFromEuler(new THREE.Euler(0, LIES.turn - 0.25 + 0.6 * pull, -0.36, "YXZ"));
    m.position.lerpVectors(from, to, k); m.position.y += 0.014 * sin(f.time * 0.9) * (1 - k) + 0.5 * sin(PI * k);
    m.quaternion.slerpQuaternions(a, b, k);
  });
}

/**
 * The moon in the water. The sea has only its brightness, as a road; so near and from so high it is to be known for the
 * moon, with what the Eclipse has had of it: each small wave has a piece of it, and between them it is gone.
 */
const MOON = { at: [-0.425, 0.875] as const, size: 0.098 };
function moon({ near, light, maps, onFrame }: Making): void {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.0).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms: { ripples: { value: maps.ripples }, face: { value: maps.face }, clock: light.clock, tint: light.moon, moon: { value: new THREE.Vector3(...MOON.at, MOON.size) }, cover: { value: 0 }, live: { value: 1 } }, ...LIGHT,
    vertexShader: "varying vec3 p; varying vec2 at; void main() { at = uv * 2. - 1.; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D ripples, face; uniform float clock, cover, live; uniform vec3 tint, moon; varying vec3 p; varying vec2 at; void main() {
      vec2 q = p.xz * vec2(.19, .3); vec3 a = texture2D(ripples, q + vec2(clock * .021, clock * .034)).rgb, b = texture2D(ripples, q * 2.35 + vec2(-clock * .031, clock * .047)).rgb, s = texture2D(ripples, q * vec2(3.4, 9.) + vec2(clock * .05, -clock * .06)).rgb;
      // Long flat faces, each leaning its own way: what lies in them is drawn out sideways.
      vec2 lean = ((a.xy - .5) + (b.xy - .5) * .8) * vec2(.050, .022) + (s.xy - .5) * vec2(.040, .008); vec3 n = normalize(vec3(lean.x, 1., lean.y)), r = reflect(normalize(p - cameraPosition), n); vec2 on = (r.xy / max(.08, -r.z) - moon.xy) / moon.z; float d = length(on);
      float disc = 1. - smoothstep(.94, 1.06, d), taken = 1. - smoothstep(.94, 1.06, length(on - vec2(.8, .6) * 2.12 * (1. - cover))), rows = .5 + .5 * sin(p.z * 40. + 5. * (b.b - .5) + 3. * (s.b - .5) + clock * .7), broken = smoothstep(.06, .36, rows);
      vec3 c = tint * texture2D(face, on * .5 + .5).r * disc * (1. - taken) * broken * 1.5 + tint * vec3(.35, .55, 1.) * (.16 * exp(-max(d - .8, 0.) * 1.1) * (.4 + .9 * rows * a.b));
      gl_FragColor = vec4(c * live * smoothstep(1., .6, max(abs(at.x), abs(at.y))), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.position.set(-2.05, 0.012, -2.35);
  m.renderOrder = 11;
  near.add(m);
  onFrame((f) => { m.material.uniforms["cover"]!.value = f.cover; m.material.uniforms["live"]!.value = 1 - 0.9 * f.dark; });
}

/** The water about her: rings where she rocks, and the wake as she goes. */
function water({ near, light, maps, onFrame }: Making): void {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 7).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms: { ripples: { value: maps.ripples }, clock: light.clock, lampAt: light.lamp, warmth: light.warm, power: light.power, her: { value: new THREE.Vector3() }, went: { value: 0 }, live: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: "varying vec3 p; void main() { p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
    fragmentShader: `uniform sampler2D ripples; uniform float clock, power, went, live; uniform vec3 lampAt, warmth, her; varying vec3 p; void main() {
      float c = cos(${LIES.turn.toFixed(3)}), s = sin(${LIES.turn.toFixed(3)}); vec2 o = p.xz - her.xy, l = vec2(o.x * c - o.y * s, o.x * s + o.y * c), k = (l - vec2(0., -.05)) / vec2(1.06, 2.35); float a = texture2D(ripples, p.xz * .33 + vec2(clock * .02, 0.)).b, b = texture2D(ripples, p.xz * 1.1 - vec2(0., clock * .03)).b, e = texture2D(ripples, p.xz * 3.1 + vec2(clock * .05, 0.)).b;
      // How far off her side it is, about.
      float off = (length(k) - 1.) * 1.35 + .10 * (a - .5), t = off * 5.2 - clock * .35, line = pow(.5 + .5 * sin(t * 6.283), 14.) * smoothstep(0., .1, off) * exp(-max(off, 0.) * 2.0) * smoothstep(.40, .62, b);
      float lap = exp(-pow((off - .03) * 30., 2.)) * smoothstep(.45, .8, b * .5 + e * .5);
      // Behind her two arms of white, and what the stern leaves between them.
      float back = l.y - 1.9, arm = exp(-pow((abs(l.x) - .55 - .32 * back) * 9., 2.)) + .55 * exp(-pow(l.x * 2.2, 2.)) * smoothstep(.35, .7, b); float wake = went * arm * step(0., back) * exp(-back * .8) * smoothstep(.34, .74, a * .2 + b * .35 + e * .45) * .8;
      vec3 to = lampAt - p; float near_ = 1. / (1. + dot(to, to) * .55), much = min(1., .26 * line * (.4 + 1.2 * a) + .30 * lap + wake) + .16 * near_ * near_ * power;
      gl_FragColor = vec4(vec3(.30, .42, .62) + warmth * power * 2.2 * near_, much * live);
      #include <colorspace_fragment>
    }`,
  }));
  m.position.set(0, 0.014, 0.4);
  m.renderOrder = 12;
  near.add(m);
  onFrame((f) => { const [x, , z] = goes(f); m.material.uniforms["her"]!.value.set(LIES.at[0] + x, LIES.at[2] + z, 0); m.material.uniforms["went"]!.value = f.did("oars", 620, 1100); m.material.uniforms["live"]!.value = 1 - 0.8 * f.dark; });
}

/** The night comes down over the water on the side where the boards stand, and at its foot. */
function dusk({ near }: Making): void {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 16).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec3 p; void main() { p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }", fragmentShader: "varying vec3 p; void main() { gl_FragColor = vec4(.0016, .0026, .012, .86 * smoothstep(.9, 4.2, p.x + .22 * p.z) + .30 * smoothstep(.8, 2.6, p.z) * (1. - smoothstep(.9, 4.2, p.x)));\n#include <colorspace_fragment>\n}" }));
  m.position.set(3, 0.006, 0);
  m.renderOrder = 10;
  near.add(m);
}

const PERCH = 0.34, RAIL: V3 = [-(beam(PERCH) - 0.03), rail(PERCH) + 0.03, PERCH];
/** Come down on the rail, his wings still lying flat on the air, and the lantern put forward to read by. */
const COMES: Pose = { arm: [0.9, 0.1, 0.5], hand: [-0.3, 0.2, 0.92], wings: [0.02, 0.02, 0.24], flat: -1.0, legs: [[0.35, 0.2], [0, 0.24]], lean: [0.2, 0], nod: -0.42, scarf: -0.4 };
const POURS: Pose = { ...COMES, arm: [0.8, -0.3, 0.55], hand: [0.5, -0.2, 0.84] };
const GIVES: Pose = { ...COMES, arm: [0.94, -0.12, 0.3], hand: [-0.5, 0.1, 0.8], lean: [0.3, 0] };
const ROWS: Pose = { ...COMES, arm: [0.8, 0.0, 0.6], hand: [0.7, 0.1, 0.7], lean: [-0.12, 0] };
const at = (local: V3, off = 0): V3 => { const p = world(local); return [p[0] - sin(LIES.turn) * off, p[1], p[2] - cos(LIES.turn) * off]; };

export const oil = (): Scene => ({
  eye: { at: [0, 5.3, 3.5], to: [0.02, 0.25, 0.0], up: 0.12, near: 1.22 },
  moon: { way: [MOON.at[0], MOON.at[1], -1], shine: 0.55 },
  over: "#6a80d8", under: "#1a2444", dim: 0.6,
  skies: { at: [MOON.at[0] * 5, MOON.at[1] * 5 + 0.3], size: MOON.size * 5, swell: 0.07, deep: "#111c58", shine: 0.06 },
  air: [12, 60],
  bounce: 0.35,
  fire: { at: world(FLAME), color: "#ffb266", power: 0.62 },
  lamp: { spill: [2.9, 0.4] },
  pip: { at: world(RAIL), tall: 1.0, as: COMES, look: [44, 4] },
  marks: { gives: at([0.1, 0.03, 2.6]), from: at([STAND[OPENS]![0], 0.65, STAND[OPENS]![1]]), flame: world(FLAME), takes: { sell: world(FLAME) } },
  answers: {
    buy: [{ from: 40, ms: 320, to: { at: at([STAND[OPENS]![0] - 0.02, 0.66, STAND[OPENS]![1] - 0.42]), as: POURS, look: [30, -30], beats: 0.5 }, over: 0.2 }],
    sell: [{ from: 40, ms: 300, to: { at: at([STAND[6]![0] + 0.02, 0.62, STAND[6]![1]]), as: GIVES, look: [40, -4] }, over: 0.12 }],
    oars: [{ from: 40, ms: 420, to: { at: at([0.3, 0.46, 1.62]), as: ROWS, look: [24, 0], beats: 0 }, over: 0.5 }, { from: 560, ms: 1200, to: { at: at([0.3, 0.46, 1.62], OFF) } }],
  },
  pieces: [hull, barrels, prices, lamp, gear, oar, moon, dusk, water, town([[-4.3, -5.4, 0.8, 2.6, 3.4]])],
});
