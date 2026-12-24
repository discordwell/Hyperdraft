// From where the night is seen (night.ts). A fight and a cove are seen through the stage as through a window: the eye
// stands five units before the glass and looks straight through it. A scene of the dark water (scenes/scene.ts) has an
// eye of its own: where it stands, what it looks at, and where on the glass that is, clear of the page's boards.

import * as THREE from "three";
import type { V3 } from "./poses.ts";

export type Eye = {
  readonly at: THREE.Vector3; readonly turn: THREE.Quaternion;
  /** How far the glass is from it: 5 as over a fight, more to see less of a place, and that larger. */
  readonly far: number;
  /** The point of the glass that is straight ahead of it. */
  readonly ahead: THREE.Vector2;
};

/** What a scene says of it, in its own measure: the water at 0, up and toward us above 0. */
export type View = {
  readonly at: V3;
  /** What it looks at, which is seen in the middle of what the boards leave free. */
  readonly to: V3;
  /** 1 as near as a fight is seen; 2 has all of it twice as large. */
  readonly near?: number;
  /** How high on the glass `to` is seen, from -2.5 to 2.5. */
  readonly up?: number;
  /** It looks up or down without leaning: what stands upright is upright on the glass. */
  readonly upright?: true;
  /** It leans over, in radians. */
  readonly roll?: number;
};

/** The middle of what the boards leave free, in shares of the glass's half: they begin at 56 % of its width. */
export const FREE_X = -0.4;

export const eyeAt = (): Eye => ({ at: new THREE.Vector3(), turn: new THREE.Quaternion(), far: 5, ahead: new THREE.Vector2() });

const turned = new THREE.Euler();
/** `into`: the eye of `view` on a glass `half` wide to each side. */
export function look(into: Eye, view: View, half: number): Eye {
  const [x, y, z] = view.at, dx = view.to[0] - x, dy = view.to[1] - y, dz = view.to[2] - z, away = Math.hypot(dx, dz), far = 5 * (view.near ?? 1), up = view.up ?? 0;
  into.at.set(x, y, z);
  into.turn.setFromEuler(turned.set(view.upright === true ? 0 : Math.atan2(dy, away), Math.atan2(-dx, -dz), view.roll ?? 0, "YXZ"));
  into.ahead.set(FREE_X * half, view.upright === true ? up - (far * dy) / Math.max(0.001, away) : up);
  (into as { far: number }).far = far;
  return into;
}

const p = new THREE.Vector3(), back = new THREE.Quaternion();
/** Where a point of the night is seen on the glass, and how large there what is one unit there. */
export function seenAt(eye: Eye, at: THREE.Vector3): { readonly x: number; readonly y: number; readonly k: number } {
  p.copy(at).sub(eye.at).applyQuaternion(back.copy(eye.turn).invert());
  const k = eye.far / Math.max(0.05, -p.z);
  return { x: eye.ahead.x + p.x * k, y: eye.ahead.y + p.y * k, k };
}
/** The point that is seen there on the glass, `deep` before the eye. */
export function behindGlass(eye: Eye, x: number, y: number, deep: number, into: THREE.Vector3): THREE.Vector3 {
  const k = deep / eye.far;
  return into.set((x - eye.ahead.x) * k, (y - eye.ahead.y) * k, -deep).applyQuaternion(eye.turn).add(eye.at);
}
