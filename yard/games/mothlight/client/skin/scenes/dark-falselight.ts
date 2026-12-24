// The False Light, from out at sea, low between the waves: the ribs of a ship that steered by it stand up close by, and far
// off, on a rock, the fire still burns that brought her here. Pip is up there beside it.

import * as THREE from "three";
import type { Pose } from "../poses.ts";
import { POSES } from "../poses.ts";
import { smoke } from "./cove-air.ts";
import { Heap, PI, TAU, abs, cos, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { THINGS, ridges } from "./cove-things.ts";
import { Embers, blaze, sparks } from "./dark-flame.ts";
import { buttons, chest } from "./dark-gold.ts";
import { ocean, shells, weed } from "./dark-sea.ts";
import type { Making, Scene } from "./scene.ts";

const EYE: V3 = [0, 1.1, 6], EDGE = -0.42;
/** The point `z` toward us that is seen there on the glass: across from the middle of what is free, and up; the sea's edge is at `EDGE`. */
const seen = (x: number, y: number, z: number): V3 => { const k = (EYE[2] - z) / 5; return [EYE[0] + x * k, EYE[1] + (y - EDGE) * k, z]; };

/** Her ribs, the nearest first: how far off each stands, how thick it is, and the way it goes from her keel up, on the glass. */
type Rib = { readonly z: number; readonly thick: number; readonly way: readonly (readonly [x: number, y: number])[] };
const RIBS: readonly Rib[] = [
  { z: 3, thick: 0.122, way: [[-1.95, -2.9], [-2.42, -1.7], [-2.68, -0.4], [-2.5, 0.75], [-1.98, 1.62], [-1.3, 2.12], [-0.72, 2.24]] },
  { z: 1.7, thick: 0.15, way: [[-0.75, -2.7], [-1.24, -1.85], [-1.55, -1.0], [-1.58, -0.3], [-1.38, 0.32], [-1.02, 0.74]] },
  { z: 0.2, thick: 0.15, way: [[0.1, -2.5], [-0.42, -1.85], [-0.76, -1.1], [-0.78, -0.45], [-0.5, 0.15], [0.12, 0.6]] },
  { z: -1.1, thick: 0.15, way: [[0.42, -2.1], [0.1, -1.62], [-0.14, -1.15], [-0.2, -0.62]] },
  { z: -2.2, thick: 0.15, way: [[0.84, -2.0], [0.5, -1.6], [0.26, -1.15], [0.2, -0.72], [0.31, -0.36]] },
  { z: -3.6, thick: 0.15, way: [[1.05, -1.7], [0.8, -1.42], [0.62, -1.18], [0.56, -0.92]] },
];
const curves = RIBS.map(({ z, way }) => { const all = way.map(([x, y]) => new THREE.Vector3(...seen(x, y, z))); return new THREE.CatmullRomCurve3([all[0]!.clone().multiplyScalar(2).sub(all[1]!), ...all]); });
/** Where each comes up through the water. */
const FEET = RIBS.map(({ thick }, i): readonly [number, number, number] => { const c = curves[i]!; let t = 0; while (t < 1 && c.getPointAt(t).y < 0) t += 0.01; const p = c.getPointAt(min(1, t)); return [p.x, p.z, thick * 1.05]; });

/** A squared timber, grown to its curve: its corners worn, its grain along it, broken off at its head. */
function timber(i: number) {
  return ({ far, stuff, roll }: Making): void => {
    const { thick, z } = RIBS[i]!, curve = curves[i]!, long = curve.getLength(), rows = i < 3 ? 44 : 26, round = i < 3 ? 32 : 20, heap = new Heap(), wood: Stuff = { color: "#80808a", under: "#2a2c3a", of: "wood", rough: 0.74 };
    const way = new THREE.Vector3(), side = new THREE.Vector3(), front = new THREE.Vector3(0, 0, 1), tone = new THREE.Color();
    const at = (u: number, v: number): V3 => {
      const t = 1 - v, a = u * TAU + 0.4, p = curve.getPointAt(t); curve.getTangentAt(t, way); side.crossVectors(way, front).normalize();
      // Square with worn corners; its head is splinters.
      const c = cos(a), s = sin(a), k = 1 / (abs(c) ** 7 + abs(s) ** 7) ** (1 / 7), w = thick * mix(1.12, 0.8, t) * (1 + 0.05 * sin(t * 19 + i * 3) + 0.03 * sin(t * 47 + a * 2)), end = ramp(v, 0.075, 0) * (0.09 * abs(sin(a * 2.5 + i)) + 0.10 * abs(sin(a * 4.5 + i * 2.3))) * long * 0.32 * (i === 0 ? 0.5 : 1);
      return [p.x + side.x * c * k * w + way.x * end, p.y + side.y * c * k * w + way.y * end, p.z + s * k * w * 1.25];
    };
    heap.sheet(wood, round, rows, at, (_x, _y, _z, u, v) => [v * long * 1.5 + i * 7, u * thick * 6 + i * 1.7 + 0.9, 0.4], true, (u, v, _x, y) => tone.set("#80808a").lerp(new THREE.Color("#8d6f55"), 0.75 * ramp(v, 0.045, 0)).lerp(new THREE.Color("#28382f"), 0.7 * ramp(y + 0.1 * sin(u * 12 + i), 0.75, 0.1)).multiplyScalar(0.85 + 0.25 * sin(v * 9 + i * 2) ** 2).clone());
    heap.sheet({ color: "#8d6f55", under: "#4b3527", of: "wood", rough: 0.9 }, round, 1, (u, v) => { const p = curve.getPointAt(1), [x, y, zz] = at(u, 0); return [mix(p.x, x, v), mix(p.y - 0.05, y - 0.01, v), mix(p.z, zz, v)]; });
    // What her planks were held on by.
    if (i < 5) times(i < 3 ? 9 : 5, (n) => { const [x, y, zz] = at(0.19 + 0.06 * (n % 2 === 0 ? 1 : -0.6), 0.1 + 0.075 * n + 0.02 * roll()); heap.within([x, y, zz], [PI / 2, 0, 0]).turned({ color: "#232532", rough: 0.7 }, [[0, 0.004], [0.017, 0.004], [0.02, -0.01]], 0, 0, 0, 8).turned({ ...THINGS.iron, color: "#6b5a52" }, [[0, 0.02], [0.009, 0.016], [0.011, 0]], 0, 0, 0, 7).within([0, 0, 0]); });
    far.add(heap.mesh(stuff({ bounce: 0, rim: 0.3 }), false));
    const low: (readonly [V3, V3])[] = [], grown = new Heap(), hung = new Heap();
    times(60, () => { const u = 0.02 + 0.42 * roll(), v = 0.45 + 0.5 * roll(), p = at(u, v), q = at(u, v - 0.01), c = curve.getPointAt(1 - v); if (p[1] > 0.04 && p[1] < 0.9) low.push([p, [p[0] - c.x + (q[0] - p[0]) * 0, 0.12, max(0.05, p[2] - z)]]); });
    shells(grown, low, i < 3 ? 60 : 22, roll, 0.62);
    weed(hung, low, i < 3 ? 13 : 5, 0.3, roll);
    if (!grown.empty) far.add(grown.mesh(stuff({ bounce: 0, rim: 0.3 }), false));
    if (!hung.empty) far.add(hung.mesh(stuff({ sways: true, bounce: 0, rim: 0.4 }), false));
  };
}

/** What still holds some of them together: a plank, and a rope over the first. */
function holds({ far, stuff }: Making): void {
  const heap = new Heap(), a = new THREE.Vector3(...seen(-3.1, -0.58, 3.22)), b = new THREE.Vector3(...seen(-1.36, -0.94, 1.95)), m = a.clone().add(b).multiplyScalar(0.5), d = b.clone().sub(a);
  heap.within([m.x, m.y, m.z], [0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z))]).board({ color: "#4a4854", under: "#16161e", of: "wood", rough: 0.8 }, d.length() + 0.14, 0.17, 0.05, 3.3, 0.03);
  for (const x of [-0.42, 0.36]) for (const y of [-0.04, 0.045]) heap.ball({ ...THINGS.iron, color: "#7a6a60" }, [x * d.length(), y, 0.03], 0.014, 0.014, 0.008, 7);
  heap.within([0, 0, 0]);
  const r: Stuff = { color: "#7d7362", under: "#332e28", of: "wool", rough: 0.9 };
  const [p, q] = [curves[0]!.getPointAt(0.68), curves[1]!.getPointAt(0.82)];
  heap.rope(r, [[p.x + 0.13, p.y - 0.02, p.z - 0.1], [p.x + 0.02, p.y + 0.15, p.z - 0.02], [p.x - 0.12, p.y + 0.03, p.z + 0.14], [p.x + 0.0, p.y - 0.14, p.z + 0.2], [p.x + 0.08, p.y - 0.5, p.z + 0.12], [mix(p.x, q.x, 0.5), min(p.y, q.y) - 0.34, mix(p.z, q.z, 0.5)], [q.x - 0.12, q.y - 0.14, q.z + 0.22], [q.x + 0.05, q.y + 0.05, q.z + 0.2], [q.x + 0.2, q.y + 0.02, q.z], [q.x + 0.05, q.y - 0.05, q.z - 0.2]], 0.017, 130);
  heap.rope(r, [[p.x + 0.0, p.y - 0.12, p.z + 0.19], [p.x + 0.015, p.y - 0.4, p.z + 0.2], [p.x - 0.01, p.y - 0.72, p.z + 0.19]], 0.017, 40);
  far.add(heap.mesh(stuff({ bounce: 0, rim: 0.7 }), false));
}

/** The rock: its middle, its foot and its top; where the fire stands, and he. */
const ROCK = { x: 1.55, z: -9.4, high: 5.62, foot: 2.75, top: 1.5 }, FIRE: V3 = [1.62, ROCK.high + 1.02, -9.2], CAMP: V3 = [2.36, ROCK.high + 0.02, -8.75];
function crag({ far, stuff }: Making): void {
  const heap = new Heap(), dark = new THREE.Color("#2c3444"), dry = new THREE.Color("#5a5c66"), c = new THREE.Color();
  const R = (a: number, h: number): number => {
    const steps = h * 5.2 + 0.4 * sin(a * 3 + 1), ledge = Math.floor(steps), in_ = steps - ledge, wide = mix(ROCK.foot, ROCK.top, 1 - (1 - h) ** 1.5) + 0.16 * (0.5 - ramp(in_, 0.55, 1)), N = 11, turn = ledge * 0.9, face = ((((a + turn) % (TAU / N)) + TAU / N) % (TAU / N)) - PI / N;
    const crack = abs(sin(a * 4.5 + 0.7 * sin(h * 7) + 0.3)) ** 0.35;
    return wide * (0.955 + 0.045 / cos(face)) * (0.90 + 0.1 * crack) + 0.05 * sin(a * 9 + h * 21) + 0.035 * sin(a * 23 + h * 13);
  };
  heap.sheet({ color: "#5a5c66", under: "#1d2230", of: "stone", rough: 0.95 }, 132, 56, (u, v): V3 => { const a = u * TAU + PI, h = 1 - v, r = R(a, h); return [ROCK.x + r * sin(a), h * ROCK.high - 0.3 * v, ROCK.z + 0.8 * r * cos(a)]; }, (x, y, z) => [x * 0.8, y * 0.8, z * 0.8], true, (u, v) => { const a = u * TAU + PI; return c.copy(dry).lerp(dark, 0.35 + 0.5 * (1 - abs(sin(a * 4.5 + 0.7 * sin((1 - v) * 7) + 0.3)) ** 0.4) + 0.25 * ramp(v, 0.75, 1)).clone(); });
  // Stones along its edge have the most of the fire.
  times(17, (i) => { const a = PI * (0.42 + 1.2 * ((i * 0.618) % 1)) + PI, r = R(a - PI, 1) * (0.86 + 0.1 * ((i * 0.37) % 1)), k = 0.09 + 0.1 * ((i * 0.754) % 1); heap.stone({ color: "#77716c", under: "#3a3a42", of: "stone", rough: 0.95 }, [ROCK.x - r * sin(a), ROCK.high + 0.02, ROCK.z - 0.8 * r * cos(a)], k * 1.3, k * 0.8, k, i + 2, 2); });
  heap.sheet({ color: "#6a6764", under: "#33343d", of: "stone", rough: 1 }, 44, 9, (u, v): V3 => { const a = u * TAU + PI, r = R(a, 1) * (1 - v); return [ROCK.x + r * sin(a), ROCK.high + 0.07 * sin(r * 7 + a * 3) * sin(v * PI) + 0.03 * v, ROCK.z + 0.8 * r * cos(a)]; }, (x, _y, z) => [x, z, 0], true);
  far.add(heap.mesh(stuff({ bounce: 0.3, rim: 0.2 }), false));
}

/** The basket of iron the fire burns in, on its pole; and the camp of whoever lit it. */
function camp({ far, near, light, stuff, roll, onFrame }: Making): void {
  const heap = new Heap(), iron: Stuff = { color: "#3d3a40", rough: 0.6, metal: 0.5 }, [x, y, z] = FIRE, foot = ROCK.high;
  heap.limb(iron, [[x, foot - 0.1, z], [x, foot + 0.72, z]], 0.034, 4, 8);
  for (const a of [0, 2.1, 4.2]) heap.limb(iron, [[x + 0.3 * cos(a), foot, z + 0.3 * sin(a)], [x, foot + 0.36, z]], 0.02, 3, 6);
  times(8, (i) => { const a = (i / 8) * TAU; heap.limb(iron, [[x, foot + 0.7, z], [x + 0.17 * cos(a), foot + 0.76, z + 0.17 * sin(a)], [x + 0.24 * cos(a), foot + 0.98, z + 0.24 * sin(a)], [x + 0.29 * cos(a), foot + 1.14, z + 0.29 * sin(a)]], 0.015, 8, 5); });
  for (const [r, h] of [[0.235, 0.96], [0.19, 0.8]] as const) heap.add(new THREE.TorusGeometry(r, 0.016, 5, 22).rotateX(PI / 2).translate(x, foot + h, z), iron);
  // A sail's end for a tent, a chest under it, a box to sit on.
  const cloth: Stuff = { color: "#a58d6c", under: "#5f4d3a", of: "cloth", rough: 0.9, thin: 0.35 }, pole: Stuff = { color: "#6b4f3a", under: "#2f2018", of: "wood", rough: 0.8 }, [cx, cy, cz] = CAMP;
  const ridge = (v: number): V3 => [cx + 0.12 + 0.02 * sin(v * 5), cy + 1.24 - 0.2 * v - 0.05 * sin(v * PI), cz + 0.02 - 1.05 * v];
  heap.limb(pole, [[cx + 0.34, cy, cz + 0.06], [cx + 0.06, cy + 1.4, cz + 0.02]], 0.024, 3, 6).limb(pole, [[cx - 0.12, cy, cz + 0.06], [cx + 0.17, cy + 1.42, cz + 0.0]], 0.024, 3, 6);
  // Its sides go down from the ridge and out, and are turned back at the mouth of it.
  for (const s of [-1, 1]) heap.sheet(cloth, 12, 12, (u, v): V3 => { const [x, y, z] = ridge(v), out = u * (0.7 - 0.08 * v) + 0.035 * sin(v * 9 + s) * u; return [x + s * out, mix(y, cy - 0.01, u) - 0.07 * sin(u * PI), z + 0.05 * sin(u * 7) * (1 - v) + (s > 0 ? 0.12 : 0) * u * (1 - v)]; }, (_x, _y, _z, u, v) => [v, u, 0]);
  heap.within([cx - 0.16, cy, cz + 0.36], [0, -0.3, 0]);
  chest(heap, 0.46, 0.2, 0.26, 1.75);
  heap.within([0, 0, 0]);
  far.add(heap.mesh(stuff({ rim: 0.5 })));
  const gold = new Heap();
  buttons(gold, [0, 0, 0], 0.18, 0.09, 0.05, 0.045, 18, roll, 9, 0.35);
  const own = gold.mesh(stuff(), false);
  own.position.set(cx - 0.16, cy + 0.17, cz + 0.36); own.rotation.y = -0.3;
  far.add(own);
  // What burns: driftwood in the basket, and tongues of it that lean with the wind.
  const coals = new Embers(), hot = { value: 1 }, high = { value: 1 }, flies = { value: 1 }, fumes = { value: 0.35 };
  times(12, (i) => { const a = i * 2.4, r = 0.17 * Math.sqrt((i + 0.5) / 12); coals.lump([x + r * cos(a), y - 0.16 + 0.06 * (1 - r * 5), z + r * sin(a)], 0.075, 1, roll); });
  near.add(coals.mesh(light, hot, [x, y - 0.2, z], 1.2));
  near.add(blaze(light, ([[0, 0, 0.98, 0.26], [-0.12, 0.05, 0.66, 0.17], [0.13, 0.04, 0.72, 0.18], [0.03, 0.12, 0.5, 0.2], [-0.05, 0.1, 0.36, 0.14]] as const).map(([dx, dz, h, w]) => ({ at: [x + dx, y - 0.16, z + dz] as V3, high: h, wide: w })), high, 0.16));
  near.add(sparks(light, [x + 0.05, y + 0.35, z], 46, 3.2, 0.55, flies, 2.4), smoke(light, [x + 0.1, y + 0.5, z], fumes, "#8b7f7a", 3.4, 0.9));
  // The light it has in the air about it.
  const glows = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.ShaderMaterial({
    uniforms: { warmth: light.warm, power: light.power, clock: light.clock }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform vec3 warmth; uniform float power, clock; varying vec2 q; void main() { float r = length(q); vec3 c = warmth * (.62 * exp(-r * 1.7) + .045 * exp(-r * r * .14) + .5 * exp(-r * r * 5.)) * smoothstep(5.4, 2., r); gl_FragColor = vec4(c * power * .8, 1.);
      #include <colorspace_fragment>
    }`,
  }));
  glows.position.set(x, y + 0.1, z - 0.9);
  glows.renderOrder = 57;
  near.add(glows);
  onFrame(({ did, dark }) => {
    const out = did("take", 330, 620), left = 1 - out, up = did("dry", 200, 700) * (1 - 0.5 * did("dry", 1200, 2400));
    hot.value = (1 - 0.8 * out) * (1 - dark); high.value = left * (1 + 0.35 * up) * (1 - dark); flies.value = left * (1 - dark); fumes.value = (0.35 + 0.65 * did("take", 420, 700) * (1 - did("take", 1500, 3200))) * (1 - dark);
    own.visible = did("rob", 380, 420) < 1;
  });
}

/** The warm edge the ribs have of it, from so far off; and steam from his wings. */
function reaches({ near, onFrame, light }: Making): void {
  const l = new THREE.DirectionalLight("#ff9a4e", 0);
  l.position.set(7, 2.4, -2.6);
  near.add(l, l.target);
  const steam = { value: 0 }, off = smoke(light, [0.95, ROCK.high + 1.0, -8.6], steam, "#b9b3ad", 1.8, 0.7);
  near.add(off);
  onFrame(({ burn, did, dark }) => { l.intensity = 1.9 * burn * (1 - dark); steam.value = 0.9 * did("dry", 500, 1100) * (1 - dark); });
}

/** What the sea throws up where it runs against the ribs and the rock. */
function spray({ near, light }: Making): void {
  const N = 170, g = new THREE.BufferGeometry(), from: number[] = [], seed: number[] = [];
  times(N, (i) => { const rock = i % 3 === 0; if (rock) { const a = -1.5 + 3 * ((i * 0.618) % 1); from.push(ROCK.x + 2.8 * sin(a), 0.05, ROCK.z + 2.25 * cos(a), 1.9); } else { const [x, z, r] = FEET[i % 5]!; from.push(x + r * 1.6 * (((i * 0.754) % 1) - 0.5) * 2, 0.02, z + r, 0.75); } seed.push((i * 0.618) % 1, (i * 0.754878) % 1, (i * 0.56984) % 1); });
  g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute("from", new THREE.Float32BufferAttribute(from, 4)); g.setAttribute("seed", new THREE.Float32BufferAttribute(seed, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, high: { value: 900 }, moon: light.moon }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 from; attribute vec3 seed; uniform float clock, high; varying float a; void main() { float beat = clock * .8 / 6.28318 + from.x * .11 + from.z * .07, t = fract(beat + .12 * seed.x), n = floor(beat + .12 * seed.x); vec3 v = vec3((seed.x - .5) * .9, .9 + 1.3 * fract(seed.y + n * .37), .25 + .5 * seed.z) * from.w; float s = t * 1.5;
      vec3 p = from.xyz + v * s * .8; p.y -= 1.15 * from.w * s * s; a = smoothstep(0., .06, t) * smoothstep(.75, .3, t) * step(.35, fract(seed.z * 7. + n * .61)); vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = high * (.008 + .014 * seed.z) * (.6 + .4 * from.w) / -e.z; }`,
    fragmentShader: `uniform vec3 moon; varying float a; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.42, .58, .66) + moon * .15, a * .8 * smoothstep(1., .25, r));
      #include <colorspace_fragment>
    }`,
  }));
  m.onBeforeRender = (renderer) => { m.material.uniforms["high"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.frustumCulled = false;
  m.renderOrder = 45;
  near.add(m);
}

const DRIES: Pose = { ...POSES.warms, arm: [0.7, 0.3, 0.5], hand: [-0.7, 0.3, 0.5], wings: [0.02, 0.02, 0.3] };

export const falselight = (): Scene => ({
  eye: { at: EYE, to: [0, EYE[1] - (EDGE * EYE[2]) / 5, 0], up: 0, upright: true },
  moon: { way: [-0.8, 0.52, 0.12], color: "#b4d2e6", shine: 2.0 },
  over: "#4d78ad", under: "#0f1b2c", dim: 0.75, bounce: 0.3,
  skies: { cloud: [0.42, 0.84], at: [-3.9, 3.8] }, sea: false, bare: true, air: [6, 64],
  lamp: { power: 2.2 },
  fire: { at: [FIRE[0], FIRE[1] + 0.3, FIRE[2] + 0.12], color: "#ff9c46", power: 2.6, burns: ({ did }) => (1 - 0.985 * did("take", 330, 620)) * (1 + 0.3 * did("dry", 200, 700)) },
  pip: { at: [0.72, ROCK.high + 0.03, -8.7], tall: 1.28, as: "lifts", look: [42, 10] },
  marks: { gives: [-0.15, 0.05, 1.9], from: CAMP, flame: FIRE },
  answers: {
    take: [{ from: 0, ms: 330, to: { at: [1.02, ROCK.high + 0.75, -8.75], as: "lifts", look: [56, 14], beats: 1 } }, { from: 760, ms: 700, to: { at: [0.72, ROCK.high + 0.03, -8.6], look: [16, 4], beats: 0 } }],
    rob: [{ from: 0, ms: 370, to: { at: [CAMP[0] - 0.62, ROCK.high + 0.03, CAMP[2] + 0.42], as: "reaches", look: [58, -12] }, over: 0.7 }, { from: 820, ms: 560, to: { at: [CAMP[0] - 0.8, ROCK.high + 0.7, CAMP[2] + 0.5], as: "sails", look: [12, 4], beats: 1 } }],
    dry: [{ from: 0, ms: 380, to: { at: [0.95, ROCK.high + 0.03, -8.45], as: DRIES, look: [0, 4] } }],
  },
  pieces: [
    (it) => ocean(it, EYE, [...FEET, [ROCK.x, ROCK.z, 1.7]]), timber(0), timber(1), timber(2), timber(3), timber(4), timber(5), holds, crag, camp, reaches, spray,
    (it) => ridges(it, [[-52, 2.4, "#2d5663", -38, -12], [-56, 2.8, "#2a5060", 13, 60]]), ({ mist }) => { mist([1.5, 0.7, -7.4], 9, 1.6, "#5f97a8", 0.34); mist([-6, 0.8, -20], 24, 2.4, "#4f8a9c", 0.3); },
  ],
});
