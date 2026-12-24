// A Wreck, met in any act and under its sky: a ship that has run up on the rocks and lies over, her side stove in between two
// frames of her. What her last voyage was for is still in the hold, and shines out between her ribs.

import * as THREE from "three";
import type { Pose } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, PI, abs, clamp, cos, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { THINGS, ridges } from "./cove-things.ts";
import { buttons, chest } from "./dark-gold.ts";
import { rock, shells, wash, weed } from "./dark-sea.ts";
import type { Making, Scene } from "./scene.ts";

/** How she lies: her middle, turned with her bow a little toward us, up at the bow, and over, away from us. */
const LIES = new THREE.Matrix4().compose(new THREE.Vector3(-0.12, 0.12, -0.75), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.13, 0.2, -0.085, "YXZ")), new THREE.Vector3(1, 1, 1));
const inPlace = (at: V3): V3 => { const p = new THREE.Vector3(...at).applyMatrix4(LIES); return [p.x, p.y, p.z]; };

// Her own measure: along x, her bow at the left; 0 the waterline she had, z out to us.
const LONG = 3.05, STRAKES = 13;
const wide = (t: number): number => (t < 0 ? 1.0 * max(0, 1 - (-t) ** 2.5) ** 0.72 : 1.0 * (1 - 0.36 * t ** 2.6));
const rail = (t: number): number => 1.28 + 0.98 * max(0, -t) ** 2.2 + 0.42 * max(0, t) ** 2;
const keel = (t: number): number => -0.62 + 1.0 * max(0, -t) ** 4.5 + 0.22 * max(0, t) ** 3;
/** A point of her side: `x` along, `s` up it, 0 at the keel and 1 at the rail; `by` out from it. */
function side(x: number, s: number, way: 1 | -1 = 1, by = 0): V3 {
  const t = clamp(x / LONG, -1, 1), z = wide(t) * (1 - (1 - min(1, s)) ** 2.6) ** 0.85 * (1 - 0.13 * ramp(s, 0.62, 1.05)), y = mix(keel(t), rail(t), s ** 1.2);
  const rakes = t < -0.5 ? -0.62 * ((-t - 0.5) / 0.5) ** 2.2 * s ** 1.4 : 0.3 * s * ramp(t, 0.86, 1);
  return [x + rakes, y - by * 0.3 * (1 - s), way * (z + by)];
}
/** Where her side is stove in: at each strake from here to there; and which of them still go across. */
const FROM = [0.62, 0.5, 0.42, 0.46, 0.3, 0.4, 0.22, 0.36, 0.3, 0.5, 0.46, 0.66, 0.6], TO = [1.7, 1.8, 1.94, 1.84, 2.1, 1.96, 2.16, 2.0, 2.06, 1.88, 1.96, 1.78, 1.84];
/** Where a plank more is gone. */
const GONE: Readonly<Record<number, readonly [from: number, to: number]>> = { 7: [-1.95, -1.5], 10: [-0.98, -0.42], 5: [-1.12, -0.86] };

const TAR = ["#4f4249", "#453b45", "#5a4a4e", "#403844", "#54464a"] as const;
const old: Stuff = { color: "#5b4246", under: "#20151a", of: "wood", rough: 0.8 }, pale: Stuff = { color: "#a87d55", under: "#5a3620", of: "wood", rough: 0.72 };

/** A strake of her side from `x0` to `x1`, laid over the one below; an end that broke is splinters. */
function strake(heap: Heap, k: number, x0: number, x1: number, broke: readonly [boolean, boolean], n: number): void {
  const thick = k === 9 || k === 12 ? 0.075 : 0.042, s0 = k / STRAKES, s1 = (k + 1.12) / STRAKES, wet = k < 5;
  const tip = (v: number, end: number) => (0.05 + 0.07 * ((k * 0.618 + end * 0.37) % 1)) * sin(v * (8 + 9 * ((k * 0.754) % 1)) + k * 2.7 + end * 4) + 0.045 * sin(v * 31 + k * 5.1 + end);
  const x = (u: number, v: number) => mix(x0 + (broke[0] ? tip(v, 0) : 0), x1 + (broke[1] ? tip(v, 1) : 0), u);
  const tone = new THREE.Color(wet ? ["#38393a", "#33413a", "#3c3c3e"][k % 3]! : TAR[k % 5]!), mine = new THREE.Color();
  const color = (u: number, v: number) => { const at = x(u, v); return mine.copy(tone).multiplyScalar(0.84 + 0.24 * sin(Math.floor(at / 1.15 + k * 0.37) * 5.3 + k) + 0.12 * sin(at * 23 + sin(at * 7) * 3) * ramp(sin(at * 2.3 + 1), -0.4, 0.8)).multiplyScalar(abs(((at / 1.15 + k * 0.37) % 1 + 1) % 1 - 0.5) > 0.488 ? 0.45 : 1).clone(); };
  const grain = (at: number, v: number): V3 => [at * 1.1 + k * 3.1, v * 0.2 + k, 0.3];
  const out = (u: number, v: number, by: number): V3 => side(x(u, v), mix(s1, s0, v), 1, by * mix(0.35, 1, v));
  heap.sheet(old, n, 4, (u, v) => out(u, v, thick), (_x, _y, _z, u, v) => grain(x(u, v), v), false, color);
  heap.sheet(old, n, 1, (u, v) => out(u, 1, thick * (1 - v)), (_x, _y, _z, u) => grain(x(u, 1), 1), false, (u) => color(u, 1).multiplyScalar(0.7));
  // Where it broke, the wood is pale yet.
  for (const e of [0, 1] as const) if (broke[e]) heap.sheet(pale, 4, 1, (u, v) => out(e, u, thick * (1 - v)), (px, py) => [px, py, 0]);
}
function hull(low: number, high: number) {
  return ({ far, near, stuff }: Making): void => {
    const heap = new Heap();
    heap.place.copy(LIES);
    for (let k = low; k < high; k++) {
      const gone = GONE[k];
      if (gone === undefined) strake(heap, k, -LONG, FROM[k]!, [false, true], 34);
      else { strake(heap, k, -LONG, gone[0], [false, true], 16); strake(heap, k, gone[1], FROM[k]!, [true, true], 16); }
      strake(heap, k, TO[k]!, LONG, [true, false], 14);
    }
    if (low === 0) {
      // Her shadow is a plain shape's: the same side with the same hole, and the ribs in it.
      const shade = new Heap();
      shade.place.copy(LIES);
      for (const [a, b] of [[-LONG, 0.36], [2.0, LONG]] as const) shade.sheet({ color: "#000" }, 8, 5, (u, v) => side(mix(a, b, u), 1.03 - v, 1, 0.02));
      for (const [x, s0, s1] of STAND) rib(shade, x, s0, s1, 1, 0.085, 0.1, "#000", false, 5);
      near.add(shade.mesh(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })));
      // Behind the planks it is dark; and the beam they are all made fast to at her bow.
      heap.sheet({ color: "#0d0a0d", rough: 1 }, 20, 8, (u, v) => side(mix(-LONG, 0.2, u), 1 - v, 1, -0.05));
      heap.sheet({ ...old, color: "#4a363a" }, 8, 14, (u, v) => { const [x, y] = side(-LONG, 1.06 - v * 1.02), a = u * PI * 2; return [x + 0.03 + 0.075 * cos(a), y, 0.075 * sin(a)]; }, (_x, y, _z, u) => [y, u * 0.3, 0], true);
    }
    far.add(heap.mesh(stuff({ bounce: 0.03, rim: 0.3 }), false));
  };
}

/** A frame of her: a beam along her side from `s0` up to `s1`, square, with its outer face against the planks. */
function rib(heap: Heap, x: number, s0: number, s1: number, way: 1 | -1, w: number, d: number, color: string, broke = false, N = 14): void {
  const s = { color, under: "#4d2d1a", of: "wood", rough: 0.74 } as const;
  const at = (v: number, across: number, deep: number): V3 => { const u = mix(s0, s1, v) + (broke ? 0.05 * sin(across * 60 + deep * 80) * ramp(v, 0.8, 1) : 0), [px, y, z] = side(x, u, way, -0.012 - deep); return [px + across + 0.012 * sin(v * 9 + x * 7), y, z]; };
  const corners = [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]] as const;
  times(4, (i) => { const a = corners[i]!, b = corners[(i + 1) % 4]!; heap.sheet(s, 2, N, (u, v) => at(1 - v, mix(a[0], b[0], u), mix(a[1], b[1], u)), (_x, _y, _z, u, v) => [v * 1.6 + x * 5, u * 0.08 + i, 0.2]); });
  heap.sheet({ ...s, color: "#d3a874" }, 2, 2, (u, v) => at(1, mix(-w / 2, w / 2, u), d * v));
}
/** Those that stand in the hole, and from where up to where. */
const STAND = [[0.3, 0.05, 1.0], [0.6, 0.05, 1.03], [0.91, 0.05, 0.97], [1.22, 0.05, 0.36], [1.52, 0.05, 1.04], [1.82, 0.05, 0.98], [2.1, 0.05, 1.0]] as const;
/** What is seen of her through the hole: ribs, the inside of her other side, a bulkhead at each end, sand she has shipped, her deck over it. */
function hold({ far, stuff, roll }: Making): void {
  const heap = new Heap();
  heap.place.copy(LIES);
  for (const [x, s0, s1] of STAND) rib(heap, x, s0, s1, 1, 0.085, 0.1, "#86603f", s1 < 0.9);
  // One hangs by its head, broken off below.
  rib(heap, 1.21, 0.76, 1.02, 1, 0.08, 0.1, "#86603f");
  for (let x = 0.3; x < 2.3; x += 0.27) rib(heap, x, 0.1, 0.99, -1, 0.07, 0.08, "#7a5334");
  times(9, (k) => heap.sheet({ color: ["#6e4a30", "#64422b", "#775237"][k % 3]!, under: "#2f1a10", of: "wood", rough: 0.85 }, 10, 2, (u, v) => side(mix(0.1, 2.3, u), (k + 1 - v * 0.94) / 9, -1, -0.004 * k), (x, _y, _z, _u, v) => [x + k * 2.3, v * 0.14 + k, 0]));
  for (const x of [0.12, 2.26]) times(5, (i) => heap.sheet({ color: "#5a3c29", under: "#26140d", of: "wood", rough: 0.9 }, 4, 6, (u, v): V3 => { const s = 1 - v, [, y, z] = side(x, s); return [x + 0.02 * (i % 2), y, mix(-z, z, (i + 0.03 + u * 0.94) / 5)]; }, (_x, y, _z, u) => [y, u * 0.2 + i, x]));
  heap.sheet({ color: "#4a3226", under: "#1c100b", of: "wood", rough: 0.9 }, 6, 6, (u, v): V3 => { const x = mix(0.1, 2.3, u), [, y, z] = side(x, 0.86); return [x, y, mix(-z, z, v)]; }, (x, _y, z) => [x, z, 0]);
  heap.sheet({ color: "#77624a", under: "#3d2f24", of: "stone", rough: 1 }, 18, 12, (u, v): V3 => { const x = mix(0.2, 2.2, u), z = mix(-0.8, 0.98, v); return [x, 0.12 + 0.09 * sin(x * 4 + z * 3) * sin(z * 5 + 1) + 0.03 * sin(x * 11 + z * 7) - 0.32 * ramp(z, 0.45, 1), z]; }, (x, _y, z) => [x * 2, z * 2, 1]);
  far.add(heap.mesh(stuff({ rim: 0.15, bounce: 0.14 }), false));
  // What came off her lies about, and leans on her.
  const loose = new Heap();
  for (const [at, turn, long] of [[[0.3, 0.1, 0.9], [0.5, 0.25, 1.15], 0.95], [[1.98, 0.12, 0.62], [-0.3, -0.3, 1.9], 0.9], [[1.32, 0.02, 1.05], [PI / 2 - 0.1, 0.5, 0.2], 0.8], [[-1.55, 0.02, 1.0], [PI / 2, 0.3, -0.3], 0.7]] as const) loose.within(at, turn).board({ color: TAR[Math.floor(roll() * 5)]!, under: "#20151a", of: "wood", rough: 0.75 }, long, 0.13, 0.035, long * 9);
  far.add(loose.mesh(stuff({ rim: 0.12 }), false));
}

/** Where the chest is, in her own measure, and in the place; and where the light of it is. */
const CHEST: V3 = [1.24, 0.1, 0.42], GOLD = inPlace([1.24, 0.5, 0.46]), SHINES = inPlace([1.2, 0.86, 0.26]);
function riches({ far, near, light, stuff, roll, onFrame }: Making): void {
  const heap = new Heap(), all = new THREE.Group(), gold = new Heap();
  LIES.decompose(all.position, all.quaternion, all.scale);
  heap.within(CHEST, [0.05, -0.16, 0.02]);
  heap.place.premultiply(LIES);
  chest(heap, 0.78, 0.33, 0.42);
  buttons(gold, [0, 0, 0], 0.34, 0.17, 0.13, 0.066, 40, roll, 10, 0.5);
  const heaped = gold.mesh(stuff({ rim: 0 }), false), spilt = new Heap();
  spilt.place.copy(LIES);
  buttons(spilt, [1.1, 0.13, 0.78], 0.42, 0.1, 0.02, 0.055, 15, roll, 10, 0.3);
  heaped.position.set(CHEST[0], CHEST[1] + 0.27, CHEST[2]);
  heaped.rotation.set(0.05, -0.16, 0.02, "YXZ");
  const left = spilt.mesh(stuff({ rim: 0 }), false);
  all.add(heaped);
  far.add(heap.mesh(stuff({ rim: 0 }), false));
  // The gold itself is not in the water: broken up by its ripples it was red.
  near.add(all, left);
  // They glint, one and another.
  const N = 16, g = new THREE.BufferGeometry(), at: number[] = [];
  times(N, (i) => { const a = i * 2.4, k = Math.sqrt((i + 0.5) / N); at.push(CHEST[0] + 0.33 * k * cos(a), CHEST[1] + 0.33 + 0.13 * (1 - k * k), CHEST[2] + 0.14 * k * sin(a) + 0.03); });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("id", new THREE.Float32BufferAttribute(Array.from({ length: N }, (_, i) => (i * 0.618) % 1), 1));
  const much = { value: 1 }, high = { value: 900 }, glints = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, much, high }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "attribute float id; uniform float clock, high; varying float a; void main() { a = pow(max(0., sin(clock * (.7 + .5 * id) + id * 40.)), 14.); vec4 e = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * e; gl_PointSize = high * .085 * (.5 + a) / -e.z; }",
    fragmentShader: `uniform float much; varying float a; void main() { vec2 q = abs(gl_PointCoord - .5) * 2.; float r = length(q); gl_FragColor = vec4(vec3(1., .86, .56) * a * much * (exp(-r * r * 26.) + .8 * exp(-q.x * 26.) * max(0., 1. - q.y) + .8 * exp(-q.y * 26.) * max(0., 1. - q.x)), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  glints.onBeforeRender = (renderer) => { high.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  glints.renderOrder = 58;
  all.add(glints);
  onFrame(({ did, dark }) => { const gone = did("gold", 360, 720); heaped.visible = gone < 1; heaped.position.y = CHEST[1] + 0.27 - 0.2 * gone; left.visible = gone < 0.5; much.value = (1 - gone) * (1 - dark); });
}

/** Her masts: the one still stands, with a yard and what is left of its sail; the other has gone by the board. */
const MAST = { x: -0.72, foot: 0.3, top: 4.35 }, YARD = { y: 3.72, half: 1.12, turn: 0.32 };
const mastAt = (y: number, x = 0, z = 0): V3 => [MAST.x + 0.02 * y + x, y, z];
function masts({ far, stuff }: Making): void {
  const heap = new Heap(), spar: Stuff = { color: "#5a4037", under: "#1f1411", of: "wood", rough: 0.76 };
  heap.place.copy(LIES);
  heap.limb(spar, [mastAt(MAST.foot), mastAt(2.4), mastAt(MAST.top)], (t) => mix(0.115, 0.05, t), 14, 12, 0.03);
  heap.turned(THINGS.iron, [[0.1, 0], [0.11, 0.02], [0.11, 0.09], [0.1, 0.11]], ...mastAt(2.0), 14).turned(spar, [[0, 0], [0.16, 0], [0.17, 0.03], [0.13, 0.06], [0, 0.06]], ...mastAt(4.0), 14);
  const c = cos(YARD.turn), s = sin(YARD.turn);
  heap.limb(spar, [-1.12, -0.5, 0, 0.5, 1.12].map((k): V3 => mastAt(YARD.y + 0.02 * k * k - 0.09 * k, k * c, 0.12 + k * s)), (t) => 0.056 * (1 - 0.55 * (2 * t - 1) ** 2), 18, 9, 0.02);
  // The bowsprit, and the stump of the second mast with its head hanging from it.
  heap.limb(spar, [side(-2.9, 0.9, 1, -0.2), [-3.95, 2.72, 0], [-4.5, 3.05, 0]], (t) => mix(0.085, 0.04, t), 10, 9);
  heap.limb(spar, [[1.98, 0.5, 0], [2.03, 1.5, 0], [2.08, 2.25, 0]], (t) => mix(0.1, 0.085, t), 10, 11, 0.03);
  times(7, (i) => { const a = i * 0.9; heap.limb(pale, [[2.08 + 0.05 * cos(a), 2.2, 0.05 * sin(a)], [2.09 + 0.055 * cos(a), 2.36 + 0.14 * abs(sin(i * 2.3)), 0.055 * sin(a)]], (t) => 0.03 * (1 - 0.9 * t), 4, 5); });
  heap.limb(spar, [[2.16, 2.42, 0.06], [2.62, 1.92, 0.35], [3.1, 1.36, 0.62]], (t) => mix(0.078, 0.045, t), 10, 9, 0.03);
  // The rail stands a little off her side, on its posts.
  for (const [x0, x1] of [[-2.8, 0.4], [1.7, 2.95]] as const) { const N = Math.round((x1 - x0) / 0.24); times(N + 1, (i) => { const x = mix(x0, x1, i / N), [a, y, z] = side(x, 1, 1, -0.03); if ((i * 7) % 11 !== 3) heap.limb(old, [[a, y - 0.05, z], [a, y + 0.2, z - 0.02]], 0.024, 3, 6); }); heap.limb({ ...old, color: "#6b4c49" }, Array.from({ length: 9 }, (_, i): V3 => { const [a, y, z] = side(mix(x0, x1, i / 8), 1, 1, -0.03); return [a, y + 0.22, z - 0.02]; }), 0.034, 20, 7); }
  far.add(heap.mesh(stuff(), false));
}

/** What holds the mast yet: shrouds with their ratlines, stays, and an end or two that hang. */
function rigging({ far, stuff }: Making): void {
  const heap = new Heap(), line: Stuff = { color: "#4f4640", under: "#211b19", of: "wool", rough: 0.9 }, thin = 0.0135, head = mastAt(4.02, 0, 0.03);
  heap.place.copy(LIES);
  const feet = [-1.18, -0.92, -0.66, -0.4].map((x) => { const [a, y, z] = side(x, 1, 1, 0.03); return [a, y, z] as V3; }), on = (i: number, k: number): V3 => { const f = feet[i]!; return [mix(f[0], head[0], k), mix(f[1], head[1], k), mix(f[2], head[2], k)]; };
  feet.forEach((f) => heap.limb(line, [f, head], thin, 2, 5));
  times(15, (n) => { const k = 0.05 + n * 0.055; if (n === 6 || n === 10) return; heap.limb(line, [on(0, k), on(1, k - 0.004), on(2, k - 0.004), n % 5 === 3 ? on(2, k - 0.05) : on(3, k)], 0.0085, 6, 4); });
  heap.limb(line, [mastAt(4.2), [-2.7, 3.55, 0], [-4.4, 3.02, 0]], thin, 12, 5).limb(line, [mastAt(4.2), [0.6, 3.05, 0], [2.06, 2.12, 0]], thin, 12, 5).limb(line, [mastAt(4.1), [0.3, 2.5, 0.25], side(1.72, 1, 1, -0.02)], thin, 10, 5).limb(line, [[2.08, 2.2, 0], [2.6, 1.98, 0.3], side(2.95, 1, 1, -0.02)], thin, 8, 5);
  far.add(heap.mesh(stuff({ rim: 0.7 }), false));
  const hangs = new Heap(), c = cos(YARD.turn), s = sin(YARD.turn);
  hangs.place.copy(LIES);
  for (const [k, long] of [[1.08, 1.5], [-1.08, 0.8], [0.72, 2.1]] as const) { const [x, y, z] = mastAt(YARD.y - 0.09 * k, k * c, 0.14 + k * s), N = 14; hangs.sheet(line, 5, N, (u, v): V3 => { const a = u * PI * 2, r = 0.013; return [x + r * cos(a) + 0.04 * sin(v * 5 + k * 3) * v, y - long * v, z + r * sin(a)]; }, (_x, _y, _z, u, v) => [v * long, u * 0.1, 1.15 * v], true); }
  far.add(hangs.mesh(stuff({ sways: true, rim: 0.7 }), false));
}

/** The sail: seamed of cloths, bellied by what wind there is, torn from below into rags. */
function sail({ far, stuff }: Making): void {
  const heap = new Heap(), c = cos(YARD.turn), s = sin(YARD.turn), cloth: Stuff = { color: "#7aa2b4", under: "#456878", of: "cloth", rough: 0.85, thin: 0.1, glow: 0.14 }, day = new THREE.Color("#86b2c2"), dusk = new THREE.Color("#365565"), mine = new THREE.Color();
  heap.place.copy(LIES);
  // How far down each part of it still goes.
  const CUTS = [[0, 0.94], [0.07, 1], [0.13, 0.62], [0.17, 0.5], [0.23, 0.86], [0.3, 0.97], [0.36, 0.6], [0.41, 0.43], [0.47, 0.72], [0.55, 0.99], [0.62, 0.82], [0.67, 0.46], [0.72, 0.36], [0.79, 0.7], [0.87, 0.92], [0.93, 0.66], [1, 0.52]] as const;
  const goes = (u: number): number => { let i = 0; while (i < CUTS.length - 2 && CUTS[i + 1]![0] < u) i++; const [a, x] = CUTS[i]!, [b, y] = CUTS[i + 1]!; return mix(x, y, clamp((u - a) / (b - a))) + 0.02 * sin(u * 130); };
  heap.sheet(cloth, 96, 26, (u, v): V3 => {
    const k = mix(-1.04, 1.04, u), d = v * goes(u), [x, y, z] = mastAt(YARD.y - 0.06 - 0.09 * k, k * c * (1 - 0.06 * d), 0.16 + k * s);
    const belly = 0.42 * sin(PI * min(1, d * 0.92 + 0.02)) * (1 - 0.5 * (2 * u - 1) ** 2) + 0.028 * sin(u * 31 + d * 3) * d + 0.05 * sin(u * 11 - d * 5) * d;
    return [x - s * belly, y - 1.62 * d - 0.05 * sin(u * PI * 7) ** 2 * (1 - d), z + c * belly];
  }, (_x, _y, _z, u, v) => [u * 2.1, v * goes(u) * 1.62, 1.05 * (v * goes(u)) ** 1.3 * (0.35 + 0.65 * ramp(v, 0.3, 1))], false, (u, v) => {
    const d = v * goes(u), seam = abs(((u * 7) % 1) - 0.5) > 0.465 ? 0.72 : 1;
    return mine.copy(day).lerp(dusk, 0.25 + 0.55 * d + 0.2 * sin(u * 31 + d * 3)).multiplyScalar(seam * (v < 0.03 ? 0.7 : 1)).clone();
  });
  far.add(heap.mesh(stuff({ sways: true, bounce: 0, rim: 0.6 }), false));
}

/** The light that comes out of her: in the air before the hole, broken by her ribs. */
function streams({ near, light, onFrame }: Making): void {
  const much = { value: 1 }, m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.2), new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, warmth: light.warm, power: light.power, much }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform float clock, power, much; uniform vec3 warmth; varying vec2 q;
      void main() { float r = length(q * vec2(.86, 1.)), a = atan(q.y, q.x), rays = .5 + .28 * sin(a * 9. + .3 * sin(clock * .21)) + .22 * sin(a * 17. + 1.7 + .4 * sin(clock * .17));
        float air = exp(-r * r * 2.2) * .5 + exp(-r * 1.9) * .8 * rays * smoothstep(.2, .8, r);
        gl_FragColor = vec4(warmth * air * power * much * .15 * smoothstep(2.05, 1.2, max(abs(q.x) * .74, abs(q.y))), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  m.position.set(SHINES[0], SHINES[1] - 0.05, 0.75);
  m.renderOrder = 57;
  near.add(m);
  onFrame(({ dark }) => { much.value = 1 - dark; });
}

/** The rocks that hold her, and the one he stands on, set with shells and weed where the tide comes to. */
const ROCK: V3 = [-0.45, 0.0, 1.98];
const ROCKS: readonly (readonly [at: V3, size: V3, seed: number])[] = [[ROCK, [0.86, 0.36, 0.5], 4], [[-1.3, -0.05, 2.0], [0.42, 0.24, 0.34], 7], [[0.44, -0.08, 2.15], [0.36, 0.2, 0.3], 11], [[-3.15, 0.1, 0.35], [0.85, 0.72, 0.6], 2], [[-2.4, -0.02, 0.7], [0.62, 0.4, 0.45], 5], [[-3.8, 0.0, 1.0], [0.66, 0.46, 0.5], 9], [[-1.6, -0.08, 0.66], [0.46, 0.27, 0.34], 13], [[2.45, -0.02, 0.5], [0.55, 0.34, 0.4], 6], [[3.2, 0.02, 0.35], [0.7, 0.5, 0.5], 8], [[0.02, -0.1, 0.72], [0.32, 0.23, 0.26], 17]];
function rocks({ put, near, light, stuff, roll }: Making): void {
  const heap = new Heap(), wet = new Heap(), hung = new Heap();
  ROCKS.forEach(([at, size, seed], i) => { const low = rock(heap, at, size, seed, i === 0 ? 11 : 5).filter(([p, out]) => p[2] > at[2] - 0.1 || out[2] > 0); shells(wet, low, i < 3 ? 32 : 10, roll); weed(hung, low, i < 3 ? 6 : 4, 0.13, roll); });
  put(heap, { of: stuff({ bounce: 0.12, rim: 0.4 }), casts: false });
  near.add(wet.mesh(stuff({ rim: 0.4 }), false), hung.mesh(stuff({ sways: true, rim: 0.3 }), false));
  near.add(wash(light, [...ROCKS.map(([at, size]) => ({ at: [at[0], at[2]] as const, wide: size[0] * 0.95, deep: size[2] * 0.95 })), { at: [-0.4, -0.3], wide: 2.9, deep: 0.72, turn: 0.2, much: 0.7 }]));
}

/** The lantern out before him, to where it glows. */
const SEES: Pose = { ...POSES.lifts, arm: [0.95, 0.42, 0.3], wings: [0.42, 0.3, 0.2] };
const HAS: Pose = { ...POSES.lifts, arm: [0.8, -0.1, 0.6], hand: [-0.35, 0.5, 0.75], wings: [0.2, 0.2, 0.26] };

export const wreck = (): Scene => ({
  eye: { at: [0.12, 1.55, 6.3], to: [0, 1.95, 0], up: 0, upright: true },
  moon: { at: [0.75, 1.32, 0.42], way: [0.42, 0.56, -0.7], shine: 1.5 },
  over: "#5f8ccc", under: "#101a2c", dim: 0.85, bounce: 0.5,
  bare: true,
  lamp: { power: 2.6, spill: [3.2, 0.42] },
  fire: { at: SHINES, color: "#ffb252", power: 1.15, burns: ({ did }) => 1 - 0.72 * did("gold", 380, 760) - 0.28 * max(did("first", 380, 700), did("second", 380, 700)) },
  pip: { at: [-0.5, 0.34, 2.02], tall: 0.8, as: SEES, look: [36, 8] },
  marks: { gives: [-1.3, 0.0, 2.6], from: GOLD },
  answers: Object.fromEntries((["first", "second", "gold"] as const).map((id) => [id, [
    { from: 0, ms: 380, to: { at: [GOLD[0] - 0.42, 0.14, 0.78] as V3, as: "reaches" as const, look: [118, 4] as const }, over: 0.5 },
    { from: 760, ms: 520, to: { at: [GOLD[0] - 1.02, 0.62, 1.3] as V3, as: HAS, look: [24, 4] as const, beats: 1 } },
  ]])),
  pieces: [hull(0, 5), hull(5, 9), hull(9, STRAKES), hold, riches, masts, rigging, sail, streams, rocks, (it) => ridges(it, [[-60, 3.2, "#2d5663", -44, 40], [-74, 4.8, "#2a5060", -26, 66]]), ({ mist }) => { mist([-1, 0.5, -7], 14, 1.5, "#4f8a9c", 0.26); }],
});
