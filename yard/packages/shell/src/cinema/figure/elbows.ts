// Where the elbow of a figure goes that is posed joint by joint (follow.ts): not through her coat and not through a thigh.
// Of all the places it could have on its circle, those near the wished one and clear of trunk and legs count most. None is
// chosen outright, so it does not jump; and where another way round is found, it goes over to that in a tenth of a second
// or two, seen from her own body.

import * as THREE from "three";
import type { Stands } from "./limbs.ts";

/** How thick a body is, as shares of its height: hers, where nobody says. */
export type Thick = { readonly trunk: number; readonly thigh: number; readonly arm: number };
const THICK: Thick = { trunk: 0.118, thigh: 0.088, arm: 0.045 };
/** Where along the arm it is asked whether it is clear: from the shoulder to the elbow, then from that to the hand; and how much each place counts. */
const UPPER = [[0.65, 1], [1, 1.3]] as const, LOWER = [[0.3, 1.2], [0.6, 1], [0.85, 0.7]] as const;
/** How many places on the circle are asked. */
const PLACES = 24;
/** After a gap in the time longer than this it is where it is to be at once. */
const GAP = 0.25;

/** An arm to be bent: from its shoulder `along` to its hand, its elbow `up` along that and `out` from it. */
export type Arm = { readonly from: THREE.Vector3; readonly along: THREE.Vector3; readonly up: number; readonly out: number; readonly hand: THREE.Vector3 };
/** `clear` turns `aside`, the way the elbow stands out, to where the arm is clear. */
export type Elbows = { clear(arm: string, how: Arm, aside: THREE.Vector3, time: number): void };

const on = new THREE.Vector3();
/** How near a point comes to the line from `a` to `b`. */
function off(point: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3): number {
  const [x, y, z] = [b.x - a.x, b.y - a.y, b.z - a.z];
  const part = Math.min(1, Math.max(0, ((point.x - a.x) * x + (point.y - a.y) * y + (point.z - a.z) * z) / (x * x + y * y + z * z + 1e-9)));
  return Math.hypot(point.x - a.x - x * part, point.y - a.y - y * part, point.z - a.z - z * part);
}

export function elbows(now: ReadonlyMap<string, Stands>, tall: number, thick: Thick = THICK): Elbows {
  const [trunk, thigh, arm] = [thick.trunk * tall, thick.thigh * tall, thick.arm * tall];
  /** How deep the arm lies in her with its elbow at `elbow`. */
  function deep(from: THREE.Vector3, elbow: THREE.Vector3, hand: THREE.Vector3): number {
    const hips = now.get("body")!.at, neck = now.get("crown")!.at, legs = ["-1", "1"].flatMap((s) => {
      const [a, b, c] = ["leg", "shin", "shoe"].map((n) => now.get(n + s)?.at);
      return a && b && c ? [[a, b, c] as const] : [];
    });
    let sum = 0;
    const ask = (a: THREE.Vector3, b: THREE.Vector3, places: readonly (readonly [number, number])[]): void => {
      for (const [k, counts] of places) {
        on.copy(a).lerp(b, k);
        sum += counts * Math.max(0, trunk + arm - off(on, hips, neck));
        for (const [hip, knee, foot] of legs) sum += counts * (Math.max(0, thigh + arm - off(on, hip, knee)) + 0.8 * Math.max(0, thigh * 0.75 + arm - off(on, knee, foot)));
      }
    };
    ask(from, elbow, UPPER);
    ask(elbow, hand, LOWER);
    return sum / tall;
  }

  /** Each arm's way out as it was wished last and as it was drawn, in her body's frame. */
  const last = new Map<string, { readonly wished: THREE.Vector3; readonly drawn: THREE.Vector3; time: number }>();
  const side = new THREE.Vector3(), to = new THREE.Vector3(), elbow = new THREE.Vector3(), sum = new THREE.Vector3();
  return {
    clear(name, { from, along, up, out, hand }, aside, time) {
      side.copy(along).cross(aside).normalize();
      sum.set(0, 0, 0);
      let most = 0;
      for (let i = 0; i < PLACES; i++) {
        const round = (i * 2 * Math.PI) / PLACES;
        to.copy(aside).multiplyScalar(Math.cos(round)).addScaledVector(side, Math.sin(round));
        elbow.copy(from).addScaledVector(along, up).addScaledVector(to, out);
        const counts = Math.exp(-2.2 * (1 - Math.cos(round)) - 34 * deep(from, elbow, hand));
        sum.addScaledVector(to, counts);
        most += counts;
      }
      if (most > 1e-9 && sum.length() > 0.02 * most) aside.copy(sum).addScaledVector(along, -sum.dot(along)).normalize();

      const body = now.get("body")!.turn, wished = aside.clone().applyQuaternion(body.clone().invert()), was = last.get(name);
      if (was === undefined) {
        last.set(name, { wished, drawn: wished.clone(), time });
        return;
      }
      const gone = time - was.time;
      // The same moment drawn twice stays as it is.
      if (gone > 0 && gone < GAP) was.drawn.lerp(wished, 1 - Math.exp(-14 * gone));
      else if (gone !== 0 || was.wished.distanceToSquared(wished) > 1e-8) was.drawn.copy(wished);
      was.wished.copy(wished);
      was.time = time;
      if (was.drawn.lengthSq() < 1e-4) was.drawn.copy(wished);
      was.drawn.normalize();
      to.copy(was.drawn).applyQuaternion(body);
      to.addScaledVector(along, -to.dot(along));
      if (to.lengthSq() > 1e-4) aside.copy(to).normalize();
    },
  };
}
