// What is small on a figure out of a file: its face, by the joints of it (joints.ts `Looks`), and its fingers. Each is put
// where it stands once for a picture, on whatever the rest of him has done with his head and his hands.

import * as THREE from "three";
import type { Curl, Looks } from "./joints.ts";
import { standsOf } from "./limbs.ts";

/** Faces by their names, and how much of each he makes, 0 to 1. */
export type Made = readonly (readonly [name: string, much: number])[];
/** One face over another: what the new one takes, the ones before it give up. */
export const worn = (made: Made, name: string, much: number): Made => (much <= 0 ? made : [...made.map(([was, k]) => [was, k * (1 - much)] as const), [name, much]]);

const rad = THREE.MathUtils.degToRad, NONE = new THREE.Quaternion();

/** `turned`: how far he is turned from how his file has him, degrees, in the place his faces are told of; `heights`: his height in his file's lengths. */
export function faceOf(model: THREE.Object3D, { faces, tall }: Looks, turned: number, heights: number): ((made: Made) => void) | null {
  model.updateWorldMatrix(true, true);
  const crown = model.getObjectByName("crown"), names = [...new Set(Object.values(faces).flatMap((face) => Object.keys(face)))];
  const all = names.flatMap((name) => {
    const bone = model.getObjectByName(name);
    return bone === undefined || crown === undefined || bone.parent !== crown ? [] : [{ name, bone, at: bone.position.clone(), turn: bone.quaternion.clone() }];
  });
  if (all.length === 0) return null;
  // From how he is turned on his place into his file, and from there onto his head.
  const into = standsOf(crown!, model).turn.invert().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rad(-turned))), back = into.clone().invert(), long = tall ?? heights;
  const goes = new Map(Object.entries(faces).map(([name, face]) => [name, new Map(Object.entries(face).map(([joint, [x, y, z, a, b, c]]) => [joint, { by: new THREE.Vector3(x, y, z).multiplyScalar(long).applyQuaternion(into), turn: into.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(a), rad(b), rad(c), "YXZ"))).multiply(back) }]))]));
  return (made) => {
    for (const { name, bone, at, turn } of all) {
      bone.position.copy(at);
      bone.quaternion.copy(turn);
      for (const [face, much] of made) {
        const it = goes.get(face)?.get(name);
        if (it === undefined) continue;
        bone.position.addScaledVector(it.by, much);
        bone.quaternion.premultiply(NONE.clone().slerp(it.turn, much));
      }
    }
  };
}

/** Whose finger a joint is, by its name: a hand of his own, by its side, or the one that is the end of what he carries (`curl0aw`: carved, on a rod). */
export type Fingers = 1 | -1 | "carved";
const whose = (curl: string): Fingers => (curl.endsWith("w") ? "carved" : curl.endsWith("-1") ? -1 : 1);
/** Has such a hand as far as its file's own `most`, 0 to 1 and a little over either: open, where it is painted shut on what it holds; or shut, where it is painted open. Below 0 it goes the other way, by its file's own `open` where it says one. */
export function fingersOf(model: THREE.Object3D, curls: Readonly<Record<string, Curl>>): ((of: Fingers, far: number) => void) | null {
  model.updateWorldMatrix(true, true);
  const all = Object.entries(curls).flatMap(([name, { about, most, open = most }]) => {
    const bone = model.getObjectByName(name);
    return bone?.parent == null ? [] : [{ bone, hand: whose(name), most, open, turn: bone.quaternion.clone(), about: new THREE.Vector3(...about).applyQuaternion(standsOf(bone.parent, model).turn.invert()).normalize() }];
  });
  return all.length === 0 ? null : (of, far) => {
    for (const { bone, hand, most, open, turn, about } of all) if (hand === of) bone.quaternion.copy(turn).premultiply(new THREE.Quaternion().setFromAxisAngle(about, (far < 0 ? open : most) * far));
  };
}

/** When he shuts his eyes for a moment, about once in `every` seconds: how far they are shut at `time`, by a clock of his own that is `own` of a round ahead. */
export function blinkAt(time: number, every: number, own: number): number {
  const t = time + own * every, n = Math.floor(t / every), at = t - n * every - (0.3 + 0.5 * ((n * 0.618) % 1)) * every;
  return at < 0 || at > 0.2 ? 0 : at < 0.07 ? at / 0.07 : at < 0.11 ? 1 : (0.2 - at) / 0.09;
}
