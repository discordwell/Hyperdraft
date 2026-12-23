// A cove to rest at: a bed, a lantern and a bench where Pip works on his wings, each act's another place of the same
// three. One warm light stands in the middle of it, and all else is seen by that or by the moon.

import * as THREE from "three";
import type { Glow } from "../night.ts";
import type { Doing, Elsewhere, Guest, Within } from "../places.ts";
import { dice } from "../paint.ts";
import { halo, moths, motes } from "./cove-air.ts";
import { makeGuest } from "./cove-pip.ts";
import { beach } from "./cove-beach.ts";
import { choir } from "./cove-choir.ts";
import { cliff } from "./cove-cliff.ts";
import { planOf } from "./cove-plan.ts";
import type { CovePlan } from "./cove-plan.ts";
import type { Light, V3 } from "./cove-stuff.ts";
import { Heap, makeLight, makeStuff, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Skies } from "../night.ts";

/** What an act's own cove is made of. */
export type Cove = {
  readonly skies: Skies;
  /** Where on the glass the water lies. */
  readonly water: number;
  /** Its lights: the moon's own way in, how bright, and the sky's over and under. */
  readonly moon: { readonly color: string; readonly way: V3; readonly shine: number }; readonly over: string; readonly under: string; readonly dim: number;
  /** How much of the way in what stands far off comes along: 0 for land over the sea, more for walls. */
  readonly along?: number;
  /** Where its three stand, if not as in the others; and how deep in it the glass is measured for each. */
  readonly plan?: (half: number) => CovePlan; readonly depths?: V3;
  /** How far the lantern's light goes over its water, and how bright. */
  readonly spill?: readonly [reach: number, power: number];
  /** Each puts one part of it together: no longer than a frame has room for. */
  readonly pieces: readonly ((it: Making) => void)[];
};
export type Making = {
  readonly light: Light;
  /** What stands by itself; what is so near that the water has no picture of it; and the three groups that keep to their boards. */
  readonly far: THREE.Group; readonly near: THREE.Group; readonly bed: THREE.Group; readonly lamp: THREE.Group; readonly bench: THREE.Group;
  /** What it does each frame. */
  readonly moves: (now: Now) => void;
  onFrame(move: (now: Now) => void): void;
  /** Where the flame hangs from: a point of `lamp`, and how far under it. */
  hang(at: V3, long: number, what: THREE.Object3D): void;
  /** The light of the fire by the bed, in `bed`; out, till a warm bed is asked for. */
  readonly ember: THREE.PointLight;
  readonly seats: Seats;
  readonly roll: () => number;
};
/** Where Pip is in it: the middle of him, how he is turned, and his size, all in whatever he sits, lies or stands at. */
export type Seats = Readonly<Record<"sits" | "sleeps" | "works", THREE.Object3D>>;
export type Now = Within & { readonly plan: CovePlan; readonly doing: Doing; /** How bright the lantern burns, flicker and all. */ readonly burn: number; /** Where its flame is. */ readonly flame: THREE.Vector3 };

const COVES: Readonly<Record<1 | 2 | 3, () => Cove>> = { 1: beach, 2: choir, 3: cliff };
const EYE = 5;

export function makeCove(act: 1 | 2 | 3): Elsewhere {
  const cove = COVES[act](), [reach, power] = cove.spill ?? [6.2, 1], root = new THREE.Group(), light = makeLight(cove.moon.color, cove.moon.way), frames: ((now: Now) => void)[] = [];
  const group = (parent: THREE.Object3D) => { const g = new THREE.Group(); parent.add(g); return g; };
  const near = group(root), far = group(root), bed = group(near), lamp = group(near), bench = group(near);
  light.moon.value.multiplyScalar(cove.moon.shine);

  const lantern = new THREE.PointLight("#ffbe7c", 14, 0, 2.2), moon = new THREE.DirectionalLight(cove.moon.color, cove.moon.shine), sky = new THREE.HemisphereLight(cove.over, cove.under, cove.dim);
  lantern.castShadow = true;
  lantern.shadow.mapSize.set(1024, 1024);
  lantern.shadow.camera.near = 0.12;
  lantern.shadow.camera.far = 14;
  lantern.shadow.bias = -0.004;
  lantern.shadow.normalBias = 0.02;
  lantern.shadow.radius = 3.2;
  moon.position.set(...cove.moon.way).multiplyScalar(8);
  root.add(lantern, moon, moon.target, sky);

  const hook = new THREE.Vector3(), flame = new THREE.Vector3(0, 1.6, -1), swings = group(lamp);
  let long = 0.4;
  const making: Making = {
    light, far, near, bed, lamp, bench, ember: new THREE.PointLight("#ff6a2a", 0, 0, 2.2), moves: (now) => { for (const f of frames) f(now); },
    onFrame: (move) => { frames.push(move); },
    hang(at, down, what) { hook.set(...at); long = down; swings.position.set(...at); swings.add(what); },
    roll: dice(4100 + act),
    seats: { sits: group(lamp), sleeps: group(bed), works: group(bench) },
  };
  bed.add(making.ember);
  const pin = new Heap();
  pin.limb({ color: "#f2f6fb", rough: 0.2, glow: 0.5 }, [[0, 0, 0], [-0.03, 0.01, 0.13]], (t) => 0.007 - 0.005 * t, 3, 6);
  const guest = makeGuest(light, making.seats, pin.mesh(makeStuff(light)));
  let made = 0, burn = 1;
  const pieces = [...cove.pieces, () => { near.add(guest.root, halo(light), motes(light, 90, [2.6, 1.5, 1.4]), moths(light, 4)); }];

  return {
    skies: cove.skies, root,
    grow() { pieces[made]?.(making); made = Math.min(pieces.length, made + 1); return made < pieces.length; },
    leave() { lantern.shadow.dispose(); lantern.dispose(); making.ember.dispose(); },
    hosts: {
      water: cove.water, near,
      glow: (): Glow => ({ x: flame.x, y: flame.y + cove.water, z: flame.z, reach, power: power * burn, color: light.warm.value }),
    },
    set(f) {
      const { time, doing, half } = f, plan = (cove.plan ?? planOf)(half), [z0, z1, z2] = cove.depths ?? [-0.5, -0.2, -0.8], in_ = 1 - doing.comes;
      // He turns the lantern low to sleep: it is not put out.
      const flicker = 1 + 0.035 * sin(time * 11.3) + 0.03 * sin(time * 17.9 + 1) + 0.02 * sin(time * 5.1);
      burn = mix(1, 0.17, ramp(doing.sleeps, 0.45, 1)) * flicker * (1 - f.dark);
      // Coming in, he sails round to it: the sea and the sky stay, and it slides in before them from where he was heading.
      near.position.set(2.1 * half * in_, 0, -1.6 * in_);
      far.position.copy(near.position).multiplyScalar(cove.along ?? 0);
      light.clock.value = time;
      light.power.value = burn;
      for (const [g, x, z] of [[bed, plan.bed, z0], [lamp, plan.lamp, z1], [bench, plan.bench, z2]] as const) g.position.x = (x * (EYE - z)) / EYE;
      swings.rotation.z = 0.035 * sin(time * 1.05) + 0.018 * sin(time * 1.73 + 1);
      swings.rotation.x = 0.02 * sin(time * 0.87 + 2);
      swings.updateWorldMatrix(true, false);
      flame.set(0, -long, 0).applyMatrix4(swings.matrixWorld);
      light.lamp.value.copy(flame);
      // The root lies on the water, which a mirror turns over.
      flame.y -= f.ground;
      lantern.position.copy(flame);
      lantern.intensity = 15 * burn;
      making.ember.intensity = 2.4 * doing.warm * (1 + 0.12 * sin(time * 7.3) + 0.08 * sin(time * 12.1));
      moon.intensity = cove.moon.shine * (1 - 0.9 * f.dark);
      sky.intensity = cove.dim * (1 - 0.9 * f.dark);
      const now: Now = { ...f, plan, burn, flame };
      guest.set(now);
      making.moves(now);
    },
  };
}
export type { Guest };
export { ramp, times };
