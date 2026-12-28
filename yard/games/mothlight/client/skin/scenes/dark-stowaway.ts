// The Stowaway: the harbour cat (dark-cat.ts) asleep in Pip's boat out on the open water, seen from over the bow. She fills the boat from
// rail to rail, and what is left of it for him is the bow deck, where he sits with the lantern held low.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { THINGS, boat } from "./cove-things.ts";
import { curledCat, turnedBy } from "./dark-curled.ts";
import { town } from "./dark-moths.ts";
import { motes, moths } from "./cove-air.ts";
import { wash } from "./dark-sea.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** Where the boat lies, how large she is, and how she is turned: her bow to the left and to us. */
const HERS: V3 = [0.2, 0.02, 0], SIZE = 0.92, TURN = 0.5;
/** The cat's size, and where she lies in the boat. */
const CAT = 0.94, LIES: V3 = [0.14, 0.05, -0.06];
/** A point of the boat, in the place. */
const aboard = (x: number, y: number, z: number): V3 => { const [a, b, c] = turnedBy(TURN, [x, y, z]); return [HERS[0] + a, HERS[1] + b, HERS[2] + c]; };
/** How far she has gone where the cat's nose points, and how long that takes. */
const GOES = { from: 420, ms: 2300, far: 3 } as const, goes = ({ did }: Pick<Now, "did">): number => GOES.far * did("nose", GOES.from, GOES.from + GOES.ms);

const ridesOn = (all: THREE.Object3D) => (now: Now): void => {
  const { time } = now, g = goes(now), [x, y, z] = turnedBy(TURN, [-g, 0, 0]);
  all.position.set(HERS[0] + x, HERS[1] + y + 0.018 * sin(time * 1.1), HERS[2] + z);
  all.rotation.set(0.022 * sin(time * 0.9), TURN, 0.016 * sin(time * 0.8 + 1) - 0.03 * ramp(g, 0, 0.6), "YXZ");
};

const skiff = (all: THREE.Group) => ({ far, near, light, stuff, onFrame }: Making): void => {
  const heap = new Heap(), wood: Stuff = { color: "#a87a4c", under: "#5e3d22", of: "wood", rough: 0.7 };
  boat(heap, "#7c3f3a");
  heap.within([0, 0, 0]);
  // Boards over her bilge.
  times(5, (i) => heap.sheet(wood, 12, 1, (u, v): V3 => [mix(-0.8, 1.45, u), 0.06, -0.4 + 0.16 * i + 0.15 * v], (x, _y, z) => [x, z + i, 0]));
  heap.rope(THINGS.rope, [[-1.62, 0.8, 0], [-1.5, 0.78, 0.12], [-1.4, 0.62, 0.34], [-1.46, 0.3, 0.42]], 0.018);
  const hull = heap.mesh(stuff(), 0.14);
  hull.scale.setScalar(SIZE);
  all.add(hull);
  far.add(all);
  const white = wash(light, [{ at: [0, 0], wide: 1.42, deep: 0.36, much: 0.32 }]);
  near.add(white);
  onFrame((now) => { ridesOn(all)(now); white.position.set(all.position.x, 0, all.position.z); white.rotation.y = TURN; });
};

/** What she has caught since: on the bench in the stern, and one over the rail. */
const bones = (all: THREE.Group) => ({ stuff }: Making): void => {
  const heap = new Heap(), white: Stuff = { color: "#d9d3bf", rough: 0.55 }, wood: Stuff = { color: "#a87a4c", under: "#5e3d22", of: "wood", rough: 0.7 };
  heap.sheet(wood, 6, 8, (u, v): V3 => [mix(1.12, 1.52, u), 0.33, mix(-0.44, 0.44, v)], (x, _y, z) => [z, x, 0]);
  for (const [at, turn, size] of [[[1.3, 0.36, 0.1], [0.2, 0.9, 0.1], 1], [[1.22, 0.38, -0.2], [0, -0.5, 0.1], 0.86], [[1.42, 0.37, -0.12], [0.3, 2.1, 0], 0.7]] as const) {
    heap.within(at, turn, size).limb(white, [[-0.24, 0, 0], [0, 0.012, 0.01], [0.26, 0, 0]], 0.009, 14, 5);
    times(8, (i) => { const x = -0.14 + i * 0.042, l = 0.085 * sin(Math.PI * (0.25 + i * 0.085)); for (const s of [-1, 1]) heap.limb(white, [[x, 0.005, 0], [x + 0.02, 0.02, s * l * 0.6], [x + 0.045, 0, s * l]], (t) => 0.006 * (1 - 0.6 * t), 5, 4); });
    heap.ball(white, [-0.27, 0.012, 0], 0.062, 0.034, 0.045, 12).ball({ color: "#15131a" }, [-0.285, 0.036, 0.018], 0.013, 0.01, 0.013, 8);
    for (const s of [-1, 1]) heap.limb(white, [[0.25, 0, 0], [0.31, 0.006, s * 0.04], [0.35, 0, s * 0.075]], (t) => 0.012 * (1 - 0.8 * t), 6, 4);
  }
  const m = heap.mesh(stuff(), false);
  m.scale.setScalar(SIZE);
  all.add(m);
};

/** The lantern's glow in the air, behind her and the boat: she is black before it. It is gone where it comes down to the water. */
function glow({ near, light }: Making): void {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, warmth: light.warm, power: light.power }, ...LIGHT,
    vertexShader: "uniform vec3 lampAt; varying vec2 at; varying float over; void main() { at = position.xy; vec4 p = viewMatrix * vec4(lampAt, 1.); p.xy += position.xy * 3.4; p.z -= 1.7; over = (inverse(viewMatrix) * p).y; gl_Position = projectionMatrix * p; }",
    fragmentShader: `uniform vec3 warmth; uniform float power; varying vec2 at; varying float over; void main() { float r = length(at), a = max(0., 1. - r); gl_FragColor = vec4(warmth * power * a * (.17 * a * a + .34 * exp(-r * r * 26.)) * smoothstep(.02, .5, over), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 23;
  near.add(m, motes(light, 60, [2.2, 1.3, 1.2]), moths(light, 3));
}

/** What the sea gives back of the moon: her back and her flank are seen by it. */
function cool({ near, onFrame }: Making): void {
  const l = new THREE.PointLight("#6f95ea", 1, 0, 2);
  l.position.set(2.3, 1.9, 2.4);
  near.add(l);
  onFrame(({ dark }) => { l.intensity = 9 * (1 - 0.9 * dark); });
}

const SQUEEZED: Pose = { ...POSES.sits, arm: [0.78, -0.3, 0.72], hand: [-0.5, -0.7, 0.4], wings: [0.7, 0.5, 0.12] };
/** Against her shoulder, his head on her fur, the lantern put down by him. */
const LAIN: Pose = { ...POSES.sits, arm: [0.5, -0.5, 0.7], hand: [-0.2, -0.3, 0.9], lean: [-0.2, -0.8], eyes: 0, wings: [1.1, 0.95, -0.2], down: { at: [-0.62, 0.62, 0.1], roll: 0 } };
const PIPS = aboard(-1.02, 0.46, 0.1);

export function stowaway(): Scene {
  const all = new THREE.Group();
  return {
    eye: { at: [-0.4, 1.5, 4.3], to: [0, 0.55, 0], up: -0.62, near: 1.46 }, tight: { near: 1.33 },
    moon: { at: [0.7, 1.75, 0.42], shine: 1 },
    over: "#5a6fd0", under: "#141633", dim: 0.95, bounce: 0.36,
    skies: { cloud: [0.44, 0.84], swell: 0.05, stars: 0.7 }, air: [6, 46],
    bare: true,
    lamp: { power: 1.1, spill: [2.6, 0.4] },
    pip: { at: PIPS, tall: 0.72, as: SQUEEZED, look: [52, -8] },
    marks: { gives: [-0.6, 0.0, 1.2], from: [0.35, 1.3, 0.3] },
    answers: {
      sleep: [{ from: 60, ms: 500, to: { as: LAIN, at: aboard(-0.86, 0.36, 0.2), look: [14, 0] } }],
      nose: [{ from: GOES.from, ms: GOES.ms, to: { at: aboard(-1.02 - GOES.far, 0.44, 0.06), look: [-40, 0] } }],
      hunt: [{ from: 160, ms: 420, to: { at: aboard(0.42, 0.24, 0.12), look: [-34, 12] }, over: 0.5 }],
    },
    pieces: [
      skiff(all), bones(all), cool, glow,
      curledCat(all, CAT, ({ did }) => ({ wakes: did("nose", 60, 420) + did("hunt", 0, 300), rises: did("hunt", 200, 700), eyes: did("nose", 100, 260) + did("hunt", 60, 220), turns: -0.3, nears: did("sleep", 300, 1000) }), (rises) => [[mix(LIES[0], -0.52, rises), mix(LIES[1], 0.34, rises), mix(LIES[2], -0.14, rises)], mix(-0.25, -1.25, rises)]),
      town([[-6.4, -14, 0.62, 1.7, 2.6], [-2.6, -21, 0.55, 1.2, 2.2], [3.1, -19, 0.5, 0.9, 1.7], [7.4, -20, 0.8, 1.8, 3.4]]),
    ],
  };
}
