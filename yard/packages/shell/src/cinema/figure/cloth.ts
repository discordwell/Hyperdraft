// The cloth and the bag of a figure that is posed joint by joint (follow.ts): each is a weight at the end of its own bone
// that is drawn back to where it hung on her, so it stays behind as she goes and swings on as she stops. It keeps to her
// body more than what hangs on a hook (hangs.ts): a coat goes with the thigh under it, falls the other way as she hangs
// upside down, does not fold back through her, and lies on the ground where that is higher than it would hang.

import * as THREE from "three";
import type { Hangs } from "./joints.ts";
import type { Stands } from "./limbs.ts";
import { part, since } from "./limbs.ts";

/** Reckoned in steps of so many seconds; and after a gap longer than this it is found hanging still. */
const STEP = 0.008, GAP = 0.25;
/** How much of it hangs down whatever way she is turned. */
const FALLS = 0.3;
/** The cosine of the furthest it swings from where it belongs, about 50 degrees. */
const NO_FURTHER = 0.64;
/** What is cloth of all that hangs, and what of that is her coat's skirts, whose hems hang `HEM` of a bone under their joints. */
const CLOTH = /^(skirt|hang-tail)/, SKIRT = /^skirt/, HEM = 1.25;

const UP = new THREE.Vector3(0, 1, 0);

type Sizes = { /** The file's units in the rig's. */ readonly size: number; /** How the file is turned. */ readonly turned: THREE.Quaternion; readonly tall: number; readonly ground: number };
type Piece = { readonly name: string; readonly by: Hangs; readonly long: number; /** Which way it hangs as the file has it. */ readonly way: THREE.Vector3; readonly thigh: string | null; readonly tip: THREE.Vector3; readonly goes: THREE.Vector3; readonly to: THREE.Vector3; hung: boolean };

/** Hangs each piece on its joint and swings it, once the others are where they are now. */
export function swinging(hangs: Readonly<Record<string, Hangs>>, bones: ReadonlyMap<string, THREE.Object3D>, rest: ReadonlyMap<string, Stands>, now: ReadonlyMap<string, Stands>, { size, turned, tall, ground }: Sizes): (time: number) => void {
  const pieces = Object.entries(hangs).flatMap(([name, by]): readonly Piece[] => {
    const tip = (bones.get(name)?.userData as { readonly tip?: readonly [number, number, number] } | undefined)?.tip;
    if (tip === undefined || !rest.has(by.on)) return [];
    const way = new THREE.Vector3(...tip).multiplyScalar(size).applyQuaternion(turned), leg = `leg${name.endsWith("-1") ? "-1" : "1"}`;
    return [{ name, by, long: way.length(), way: way.normalize(), thigh: by.thigh !== undefined && rest.has(leg) ? leg : null, tip: new THREE.Vector3(), goes: new THREE.Vector3(), to: new THREE.Vector3(), hung: false }];
  });
  let last = Number.NaN;
  return (time) => {
    const gone = time - last;
    last = time;
    for (const it of pieces) {
      const { name, by, long, tip, goes } = it, piece = now.get(name)!, r = rest.get(name)!, over = now.get(by.on)!, overRest = rest.get(by.on)!, turn = since(overRest, over);
      piece.at.copy(r.at).sub(overRest.at).applyQuaternion(turn).add(over.at);
      piece.turn.copy(r.turn).premultiply(turn);
      const way = it.way.clone().applyQuaternion(turn).addScaledVector(UP, -FALLS).addScaledVector(UP.clone().applyQuaternion(turn), FALLS).normalize();
      if (it.thigh !== null) way.applyQuaternion(part(since(rest.get(it.thigh)!, now.get(it.thigh)!).multiply(turn.clone().invert()), by.thigh!));
      const to = way.clone().multiplyScalar(long).add(piece.at);
      if (it.hung && gone > 0 && gone < GAP) {
        const steps = Math.ceil(gone / STEP), h = gone / steps;
        for (let k = 0; k < steps; k++) {
          goes.addScaledVector(to, by.stiff * h).addScaledVector(tip, -by.stiff * h).multiplyScalar(Math.exp(-by.slow * h));
          tip.addScaledVector(goes, h);
        }
      } else if (!(it.hung && gone === 0 && it.to.distanceToSquared(to) < 1e-10)) {
        // The same moment drawn twice stays as it is; any other gap finds it hanging still.
        tip.copy(to);
        goes.set(0, 0, 0);
        it.hung = true;
      }
      it.to.copy(to);
      const out = tip.clone().sub(piece.at).normalize();
      if (out.dot(way) < NO_FURTHER) out.copy(way).multiplyScalar(0.9).add(tip.clone().sub(piece.at).normalize()).normalize();
      if (CLOTH.test(name)) lies(out, (ground + 0.055 * tall - piece.at.y) / long);
      if (SKIRT.test(name)) lies(out, -Math.max(0.1, (piece.at.y - ground - 0.015 * tall) / (HEM * long)));
      piece.turn.premultiply(new THREE.Quaternion().setFromUnitVectors(it.way.clone().applyQuaternion(turn), out));
    }
  };
}

/** Lays what would hang lower than `low` (the height of its end over its joint, in its own lengths) out along the ground. */
function lies(out: THREE.Vector3, low: number): void {
  if (out.y >= low || low >= 0.98) return;
  // One that hangs straight down goes out behind her.
  if (Math.hypot(out.x, out.z) < 0.2) out.set(-0.35, 0, -0.6);
  const flat = Math.sqrt(Math.max(0, 1 - low * low)) / Math.hypot(out.x, out.z);
  out.set(out.x * flat, low, out.z * flat).normalize();
}
