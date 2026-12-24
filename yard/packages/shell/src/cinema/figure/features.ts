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

/** Whose finger a joint is, by its name: a hand of his own, or the one that is the end of what he carries (`curl0aw`: carved, on a rod). */
const handOf = (curl: string): string => (curl.endsWith("w") ? "end" : curl.endsWith("-1") ? "fist-1" : "fist1");
/** How far a hand still is shut that has let go of what it held, of its `most`. */
const LOOSE = 0.2;
/**
 * What moves his fingers: `lets`, how far he has let go of what he holds, 0 to 1 (every hand he is painted with shut on
 * something opens, by its file's own `most`); `grips`, how much further shut than painted each hand is by itself, by whose it is (below 0: open).
 */
export function fingersOf(model: THREE.Object3D, curls: Readonly<Record<string, Curl>>, shut: Readonly<Record<string, number>> | null): ((lets: number, grips: Readonly<Record<string, number>>) => void) | null {
  model.updateWorldMatrix(true, true);
  const all = Object.entries(curls).flatMap(([name, { about, most }]) => {
    const bone = model.getObjectByName(name), hand = handOf(name), painted = shut?.[hand];
    return bone?.parent == null ? [] : [{ bone, most, hand, opens: shut === null ? 1 : painted === undefined ? 0 : LOOSE - painted, turn: bone.quaternion.clone(), about: new THREE.Vector3(...about).applyQuaternion(standsOf(bone.parent, model).turn.invert()).normalize() }];
  });
  return all.length === 0 ? null : (lets, grips) => {
    for (const { bone, most, hand, opens, turn, about } of all) bone.quaternion.copy(turn).premultiply(new THREE.Quaternion().setFromAxisAngle(about, most * (opens * lets + (grips[hand] ?? 0))));
  };
}

/** When he shuts his eyes for a moment, about once in `every` seconds: how far they are shut at `time`, by a clock of his own that is `own` of a round ahead. */
export function blinkAt(time: number, every: number, own: number): number {
  const t = time + own * every, n = Math.floor(t / every), at = t - n * every - (0.3 + 0.5 * ((n * 0.618) % 1)) * every;
  return at < 0 || at > 0.2 ? 0 : at < 0.07 ? at / 0.07 : at < 0.11 ? 1 : (0.2 - at) / 0.09;
}
