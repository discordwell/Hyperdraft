// They Came Back: the small moths Pip helped, and each has a light of its own now, that hangs under it on a thread. They
// come down to his boat out of a high dark night in one long swarm, and black water without a breath on it has them all
// a second time.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, PI, TAU, cos, exp, floor, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { boat } from "./cove-things.ts";
import { swarm } from "./dark-moth.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** From where it is seen, and how much larger than over a fight. */
const EYE: V3 = [0, 0.62, 5.2], NEAR = 1.3;
/** The boat's middle, how large she is and how she lies; and where he stands in her. */
const HERS: V3 = [0.12, 0.1, -0.1], SIZE = 0.52, LIES = 0.2, STANDS: V3 = [HERS[0] + 0.12, HERS[1] + 0.11, HERS[2] + 0.02];
/** Where they lead him: straight out, a little to the left; how far he gets before the chart comes. */
const LEADS = new THREE.Vector3(-0.1, 0, -1), GOES = 4.4, going = (f: Pick<Now, "did">): number => GOES * f.did("lead", 420, 2500);

/** What is seen `x` across and `y` over the edge of the sea on the glass, `deep` before the eye. */
const seen = (x: number, y: number, deep: number): THREE.Vector3 => new THREE.Vector3(EYE[0] + (x * deep) / (5 * NEAR), EYE[1] + (y * deep) / (5 * NEAR), EYE[2] - deep);
/** Their way: a thread far off and high up, that swings to and fro and is wider each time, and round to his lantern. */
const WAY = new THREE.CatmullRomCurve3([seen(2.35, 2.62, 72), seen(1.3, 2.5, 53), seen(0, 2.28, 38), seen(-1.35, 2.05, 27), seen(-2.05, 1.72, 20), seen(-1.5, 1.42, 15.5), seen(-0.2, 1.38, 12.5), seen(1.1, 1.6, 10), seen(1.95, 1.75, 8.4), seen(2.1, 1.1, 6.9), seen(1.2, 0.68, 5.7)], false, "centripetal");

/** How many there are, how many of them near enough to be seen as moths, and how many right before us. */
const MANY = 250, MOTHS = 46, CLOSE = 6;
/** Those before us, who are there already: where, how large, how turned. */
const FIRST: readonly (readonly [at: THREE.Vector3, size: number, turn: number])[] = [
  [seen(-1.72, 0.95, 2.2), 0.2, 0.45], [seen(-0.75, 1.95, 3.4), 0.18, 0.2], [seen(1.0, 2.35, 3.0), 0.17, -0.5], [seen(1.95, 0.2, 3.2), 0.17, -0.7], [seen(-2.3, -0.42, 3.3), 0.17, 0.8], [seen(-0.95, 0.72, 4.5), 0.17, 0.5],
];
/** For each what sets it apart: three numbers, 0 to 1. */
const own = (i: number): readonly [number, number, number] => [(i * 0.618034) % 1, (i * 0.754878) % 1, (i * 0.56984) % 1];

/** Where the `i`th of them is at `time`, and how much of it is there. */
function flies(i: number, time: number, into: THREE.Vector3): number {
  const [a, b, c] = own(i);
  if (i < CLOSE) { into.copy(FIRST[i]![0]); into.x += 0.06 * sin(time * 0.7 + i * 2) + 0.02 * sin(time * 2.9 + i); into.y += 0.05 * sin(time * 1.1 + i * 3) + 0.018 * sin(time * 3.7 + i); into.z += 0.05 * cos(time * 0.8 + i); return 1; }
  // Those that are seen as moths are on the near half of the way; of the others there are only the lights.
  const u = i < MOTHS + CLOSE ? mix(0.42, 1, ((a + time * 0.012) % 1) ** 1.35) : mix(0, 0.7, (a + time * 0.008) % 1);
  WAY.getPoint(u, into);
  const wide = 0.03 * (EYE[2] - into.z) * (0.25 + 1.8 * c * c) + 0.07 + 0.24 * ramp(u, 0.62, 0.86) * c, t = time * (0.5 + 0.5 * b) + i * 2.4;
  into.x += wide * sin(t); into.y = max(into.y + 0.8 * wide * sin(t * 1.3 + i), 0.3 + 0.1 * b); into.z += 1.4 * wide * cos(t * 0.8);
  return ramp(u, 0, 0.03) * ramp(u, 1, 0.96);
}
/** Where it goes once he has given his answer. */
const to = new THREE.Vector3();
function answers(i: number, f: Now, at: THREE.Vector3): void {
  const { time } = f, [a, b, c] = own(i), ms = max(f.since("dance"), f.since("lead"), f.since("take"));
  if (ms < 0) return;
  if (f.since("dance") >= 0) {
    // Two rings round him, one in the other and each its own way about, higher behind him than before him; and the rest of them round and up, wider and wider.
    const ring = i < 26 ? 0 : i < 76 ? 1 : 2, k = (i - [0, 26, 76][ring]!) / [26, 50, MANY - 76][ring]!, r = [1.08, 1.75 + 0.16 * (c - 0.5), 1.7 + 2.4 * k + 1.2 * c][ring]!, w = k * TAU * [1, 1, 4][ring]! + time * [1.7, -0.9, 0.5][ring]!, x = r * cos(w), z = r * sin(w);
    to.set(f.pip.x + 0.04 + x, f.pip.y + [0.12, 0.2 + 0.1 * b, 0.9 + 3 * k + 0.9 * b][ring]! + 0.12 * x - [0.6, 0.46, 0.2][ring]! * z + 0.04 * sin(time * 3 + i), f.pip.z + z);
    at.lerp(to, ramp(ms, 120 + 260 * a, 760 + 380 * a));
  } else if (f.since("lead") >= 0) {
    // Two rows with the way between them, from beside us to the edge of the sea; the boat goes in under them.
    const side = i % 2 ? 1 : -1, n = floor(i / 2), far = n * 0.58 + 0.12 * a - 2.3;
    to.copy(LEADS).multiplyScalar(far).add(at0);
    to.x += side * (0.92 + 0.08 * c); to.y = 1.36 + 0.16 * b + 0.07 * sin(time * 1.6 + i);
    at.lerp(to, ramp(ms, 100 + 5 * n, 640 + 7 * n));
  } else {
    // Without their lights they go round him.
    const r = 0.5 + 0.5 * c, w = i * 2.4 + time * (0.9 + 0.5 * b);
    if (i < MOTHS + CLOSE) at.lerp(to.set(f.pip.x + r * cos(w), f.pip.y + 0.35 + 0.9 * a, f.pip.z + r * sin(w)), 0.8 * ramp(ms, 500 + 900 * a, 1700 + 900 * a));
  }
}
const at0 = new THREE.Vector3(...HERS);

function flock({ far, near, light, onFrame }: Making): void {
  const all = swarm(light, MOTHS, 0.16, 0.95), close = swarm(light, CLOSE, 0.7, 0.6), at = new THREE.InterleavedBuffer(new Float32Array((MANY + 1) * 4), 4), points = new THREE.BufferGeometry();
  points.setAttribute("position", new THREE.InterleavedBufferAttribute(at, 3, 0));
  points.setAttribute("size", new THREE.InterleavedBufferAttribute(at, 1, 3));
  const tall = { value: 1 }, much = { value: 1 }, glow = new THREE.Points(points, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, tall, much }, ...LIGHT,
    vertexShader: "attribute float size; uniform float tall; varying float id, small; void main() { id = fract(float(gl_VertexID) * .618); vec4 e = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * e; float px = tall * .5 * size * projectionMatrix[1][1] / -e.z; small = smoothstep(.030, .008, px / tall); gl_PointSize = size <= 0. ? 0. : max(px, .0056 * tall); }",
    fragmentShader: `uniform float clock, much; varying float id, small; void main() { float r = length(gl_PointCoord - .5) * 2., w = .82 + .12 * sin(clock * (5. + 4. * id) + id * 50.) + .06 * sin(clock * 13. + id * 90.);
      vec3 c = vec3(1., .46, .11) * (.50 * exp(-r * r * 7.) + .07 * max(0., 1. - r)) + vec3(1., .74, .34) * exp(-r * r * mix(70., 8., small)) * mix(.5, 1., small); gl_FragColor = vec4(c * w * much * max(0., 1. - r * r), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  glow.frustumCulled = false;
  glow.renderOrder = 58;
  // A point is as large as what it is drawn on lets it be: the water's picture is smaller than the screen.
  glow.onBeforeRender = (renderer) => { tall.value = renderer.getRenderTarget()?.height ?? renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  far.add(all.moths, all.lamps, glow);
  near.add(close.moths, close.lamps);
  const falls = new THREE.PointLight("#ffb15e", 0, 0, 2);
  near.add(falls);
  const p = new THREE.Vector3(), next = new THREE.Vector3(), lamp = new THREE.Vector3(), bow = new THREE.Vector3();
  onFrame((f) => {
    const { time, pip, flame, since } = f, taken = since("take");
    times(MANY, (i) => {
      const [a, b] = own(i), first = i < CLOSE, shown = flies(i, time, p), size = first ? FIRST[i]![1] : 0.15 + 0.06 * b, set = first ? close : all, k = first ? i : i - CLOSE;
      flies(i, time + 0.08, next);
      const dx = next.x - p.x;
      answers(i, f, p);
      lamp.set(p.x + 0.1 * size * sin(time * 2.1 + i), p.y - 1.02 * size, p.z);
      // Into his lantern one after another, the nearest first, each in a bow of its own.
      const from = first ? 60 + 60 * i : i < MOTHS + CLOSE ? 240 + 700 * (1 - ((a + time * 0.012) % 1)) : 600 + 1400 * a, gone = taken < 0 ? 0 : ramp(taken, from, from + 420), has = 1 - ramp(gone, 0.86, 1);
      if (gone > 0) { bow.copy(lamp).lerp(flame, 0.5).add(to.set(0.5 * (b - 0.5), 0.45 + 0.3 * a, 0.3)); lamp.lerp(bow, gone).lerp(bow.lerp(flame, gone), gone); }
      if (i < MOTHS + CLOSE) set.set(k, p, size * shown, first ? FIRST[i]![2] : 0.9 * sin(i * 2.7 + time * 0.3), first ? 0.2 * sin(time * 0.6 + i) : max(-0.7, min(0.7, -dx * 9)), lamp, has, 1 - gone);
      at.set([lamp.x, lamp.y, lamp.z, shown * has * (first ? 0.2 : i < MOTHS + CLOSE ? 0.22 : 0.29) * (1 - 0.45 * f.did("dance", 200, 800))], i * 4);
    });
    // All they gave him burns in one flame.
    const into = f.did("take", 380, 1300);
    at.set([flame.x, flame.y, flame.z, 1.5 * into * (1 + 0.05 * sin(time * 17))], MANY * 4);
    at.needsUpdate = true;
    all.done(); close.done();
    much.value = 1 - 0.9 * f.dark;
    // What falls on him of all their light; and it is in his lantern at last.
    falls.position.set(pip.x - 0.5, pip.y + 1.3, pip.z + 0.9).lerp(flame, into);
    falls.intensity = (2.4 + 5 * into + 1.6 * f.did("dance", 400, 1000)) * (1 - f.dark);
  });
}

/** His skiff, on her own picture in the water. */
function skiff({ far, stuff, onFrame }: Making): void {
  const heap = new Heap(), all = new THREE.Group(), wood: Stuff = { color: "#a87a4c", under: "#5e3d22", of: "wood", rough: 0.7 };
  boat(heap, "#7c3f3a");
  heap.sheet(wood, 6, 8, (u, v): V3 => [mix(0.06, 0.42, u), 0.2 + 0.015 * sin(u * PI), mix(-0.58, 0.58, v)], (x, _y, z) => [z, x, 0]);
  times(5, (i) => heap.add(new THREE.TorusGeometry(0.2 - 0.012 * i, 0.034, 6, 22).rotateX(PI / 2).translate(-0.86 + 0.01 * i, 0.12 + 0.05 * i, 0.02), { color: "#c2a878", under: "#6d5434", of: "wool", rough: 0.95 }));
  all.add(heap.mesh(stuff(), false));
  all.scale.setScalar(SIZE);
  far.add(all);
  onFrame((f) => {
    const { time, did, rings } = f, k = going(f), turns = did("lead", 260, 1100);
    all.position.set(HERS[0], HERS[1] + 0.006 * sin(time * 1.1), HERS[2]).addScaledVector(LEADS, k);
    all.rotation.set(0, mix(LIES, -1.2, turns), 0.008 * sin(time * 0.9) + 0.03 * did("dance", 60, 260) * exp(-max(0, f.since("dance") - 260) / 500) * sin(time * 9));
    // The only rings on all that water are hers.
    const u = (time * 0.16) % 1;
    rings.push({ x: all.position.x, z: all.position.z + 0.1, r: 0.5 + 1.6 * u, power: 0.35 * (1 - u) * ramp(u, 0, 0.2) });
  });
}
/** No star is out: the sky is shut, and what light there is they have. */
function shut({ near }: Making): void {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(420, 130).translate(0, 65, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: "varying float up; void main() { up = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying float up; void main() { gl_FragColor = vec4(mix(vec3(.012, .008, .030), vec3(.0022, .0020, .008), smoothstep(0., 45., up)), mix(.55, .97, smoothstep(0., 9., up)));
      #include <colorspace_fragment>
    }` }));
  m.position.set(0, 0, -100);
  m.renderOrder = 1;
  near.add(m);
}

/** He stands up in her to see them, his lantern as high as he gets it. */
const GREETS: Pose = { ...POSES.lifts, arm: [0.74, 0.86, 0.3], hand: [-0.8, 0.1, 0.5], wings: [0.42, 0.3, 0.2] };
/** Seen from behind, his lantern out at his side. */
const AHEAD: Pose = { ...POSES.turns, arm: [-0.94, 0.5, 0.24], wings: [0.75, 0.6, 0.2], legs: [[0.16, 0.16], [-0.12, 0.16]] };

export const lights = (): Scene => ({
  eye: { at: EYE, to: [0, EYE[1], 0], up: -0.22, near: NEAR, upright: true },
  tight: { near: 1.16 },
  // Not a glass, which would have stars in it; but he is in the water as she is.
  still: () => 0,
  moon: { at: [9, 3.4, 0.3], way: [-0.5, 0.62, -0.6], shine: 0.35 },
  over: "#54489a", under: "#0c0a18", dim: 0.3, bounce: 0.25, bare: true,
  skies: { cloud: [0.7, 0.98], swell: 0.007, haze: "#1a1129", upper: "#0b0a1e", zenith: "#030309", fog: 0.2 }, afar: false,
  lamp: { power: 0.8, spill: [2.2, 0.4] },
  pip: { at: STANDS, tall: 0.84, as: GREETS, look: [-16, 26] },
  marks: { gives: [-0.75, 0, 0.7], from: [0, 1.75, 0.2], flame: [-0.3, 1.6, 0.4] },
  answers: {
    take: [{ from: 60, ms: 340, to: { look: [-4, 34] } }],
    dance: [{ from: 0, ms: 620, to: { at: [0.02, 1.0, 0.1], as: "sails", look: [-10, 12], beats: 1 } }],
    lead: [{ from: 60, ms: 340, to: { as: AHEAD, look: [212, 8] } }, { from: 420, ms: 2080, to: { at: [STANDS[0] + GOES * LEADS.x - 0.1, STANDS[1], STANDS[2] - GOES] } }],
  },
  pieces: [shut, skiff, flock],
});
