// Pip in a cove: sitting by the lantern, asleep in the bed, at work at the bench, and on his way between them. He is the
// body the fights are fought with (pip.ts), put in the stance of what he does there, at the seats the place has for it.

import * as THREE from "three";
import { takesUp } from "../held.ts";
import { makePip } from "../pip.ts";
import type { Now, Seats } from "./cove.ts";
import type { Light, V3 } from "./cove-stuff.ts";
import { PI, edged, max, mix, ramp, sin, throwsLess } from "./cove-stuff.ts";

/** How he holds himself: his head nods and tilts, each wing folds back and is raised, each leg goes forward and out, and his two arms point some way, as he himself sees it. */
type Pose = { readonly nod: number; readonly tilt: number; readonly look: number; readonly wings: readonly [number, number]; readonly up: number; readonly legs: readonly [number, number]; readonly arm: V3; readonly hand: V3; readonly eyes: number; readonly beat: number };
const POSES = {
  sits: { nod: 0.02, tilt: 0.03, look: 0.05, wings: [0.62, 0.62], up: 0.02, legs: [-0.95, -1.15], arm: [0.86, -0.3, 0.42], hand: [-0.35, -0.62, 0.7], eyes: 1, beat: 0 },
  // On his back, his wings under him.
  sleeps: { nod: 0.1, tilt: 0.12, look: 0.16, wings: [0.1, 0.1], up: -1.35, legs: [0, 0], arm: [0.3, -0.9, 0.1], hand: [-0.2, -0.8, 0.5], eyes: 0, beat: 0 },
  // Where he sits, his chin on his chest and his wings round him.
  dozes: { nod: 0.42, tilt: 0.14, look: 0.1, wings: [0.95, 0.95], up: -0.3, legs: [-0.95, -1.15], arm: [0.45, -0.85, 0.3], hand: [-0.3, -0.75, 0.55], eyes: 0, beat: 0 },
  // Before the board, a needle in his hand.
  works: { nod: 0.05, tilt: -0.06, look: 0, wings: [0.55, 0.55], up: 0.1, legs: [0.2, -0.05], arm: [0.5, 0.2, 0.85], hand: [-0.2, 0.15, 0.95], eyes: 1, beat: 0.35 },
  flies: { nod: 0, tilt: 0, look: 0, wings: [0.4, 0.4], up: 0.2, legs: [0.5, 0.2], arm: [0.9, -0.1, 0.4], hand: [-0.6, -0.5, 0.5], eyes: 1, beat: 1 },
} as const satisfies Readonly<Record<string, Pose>>;

const mid = (a: Pose, b: Pose, k: number): Pose => {
  const two = (x: V3, y: V3): V3 => [mix(x[0], y[0], k), mix(x[1], y[1], k), mix(x[2], y[2], k)], pair = (x: readonly [number, number], y: readonly [number, number]) => [mix(x[0], y[0], k), mix(x[1], y[1], k)] as const, one = (key: "nod" | "tilt" | "look" | "up" | "eyes" | "beat") => mix(a[key], b[key], k);
  return { nod: one("nod"), tilt: one("tilt"), look: one("look"), up: one("up"), eyes: one("eyes"), beat: one("beat"), wings: pair(a.wings, b.wings), legs: pair(a.legs, b.legs), arm: two(a.arm, b.arm), hand: two(a.hand, b.hand) };
};
const from = new THREE.Vector3(), to = new THREE.Vector3();
/** Turns a limb that was built along `rest` to point `way`. */
const aim = (o: THREE.Object3D, rest: V3, way: V3): void => { o.quaternion.setFromUnitVectors(from.set(...rest).normalize(), to.set(...way).normalize()); };

export function makeGuest(light: Light, seats: Seats, needle: THREE.Object3D) {
  const pip = makePip(), root = new THREE.Group(), { joints: j } = pip;
  root.add(pip.root);
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.receiveShadow = true;
    // His eyes and buttons throw none that is seen.
    o.geometry.computeBoundingSphere();
    o.castShadow = o.geometry.boundingSphere!.radius > 0.09;
    if (o.castShadow) throwsLess(o, 0.05);
    edged(o.material as THREE.Material, light, j.wings.some((w) => w.children[0] === o) ? 0.5 : 0);
  });
  const looks = takesUp(pip, () => {});
  j.hand.add(needle);
  needle.position.set(-0.108, -0.137, 0.075);
  const spot = [0, 1].map(() => ({ at: new THREE.Vector3(), turn: new THREE.Quaternion(), size: new THREE.Vector3() })) as [Spot, Spot];
  type Spot = { readonly at: THREE.Vector3; readonly turn: THREE.Quaternion; readonly size: THREE.Vector3 };
  /** Where a seat is, in the place's own measure. */
  const seatAt = (s: Spot, seat: THREE.Object3D, place: THREE.Object3D): Spot => {
    seat.updateWorldMatrix(true, false);
    inside.copy(place.matrixWorld).invert().multiply(seat.matrixWorld).decompose(s.at, s.turn, s.size);
    return s;
  };
  const inside = new THREE.Matrix4();
  return {
    root,
    set({ time, guest, ground, eye, doing }: Now) {
      root.visible = guest !== null && guest.shown > 0.01;
      looks();
      if (guest === null || root.parent === null) return;
      const k = max(doing.sleeps, doing.works), there = doing.works > doing.sleeps ? "works" as const : doing.bed === true ? "sleeps" as const : "dozes" as const;
      // He sets out at once, and is down before the lantern is.
      const gone = ramp(k, 0, 0.62), a = seatAt(spot[0], seats.sits, root.parent), b = seatAt(spot[1], seats[there === "dozes" ? "sits" : there], root.parent), high = there === "dozes" ? 0 : Math.sin(gone * PI);
      root.position.lerpVectors(a.at, b.at, gone);
      root.position.y += 0.42 * high;
      root.position.z += 0.25 * high;
      root.quaternion.slerpQuaternions(a.turn, b.turn, ramp(gone, 0.35, 1));
      root.scale.lerpVectors(a.size, b.size, gone);
      const comes = ramp(doing.comes, 0.1, 1);
      if (comes < 1) {
        // From where the page before had him, over the water.
        const z = 0.3, far = (eye.z - z) / eye.z;
        from.set(eye.x + (guest.x - eye.x) * far, eye.y + (guest.y - eye.y) * far - ground, z).sub(root.parent.position);
        root.position.lerp(from, 1 - comes);
        root.position.y += 0.3 * Math.sin(comes * PI);
        root.scale.lerp(to.setScalar(guest.size * far), 1 - comes);
      }
      root.scale.multiplyScalar(guest.shown);
      const air = max(max(0, high) ** 0.6, 1 - ramp(doing.comes, 0.7, 1)), p = mid(mid(POSES.sits, POSES[there], gone), POSES.flies, air), breath = sin(time * 1.6), low = guest.worn * 0.16 * (1 - air), beat = sin(time * mix(9, 24, air)) * p.beat;
      pip.worn(guest.worn);
      pip.animate(time * 0.5, 0, 0);
      j.flight.rotation.set(0, 0, 0);
      j.flight.position.y = 0;
      j.body.rotation.set(0, 0, 0);
      j.head.rotation.set(p.nod + 0.02 * breath + low * 0.5, p.look, p.tilt + 0.015 * breath);
      if (p.eyes < 0.9) j.eyes.scale.y = max(0.1, p.eyes);
      j.wings.forEach((w, i) => { const side = i === 0 ? -1 : 1; w.rotation.set(0, side * (p.wings[i]! + 0.05 * breath * (1 - p.beat) + 0.42 * beat), side * (p.up + 0.015 * breath - low), "ZYX"); w.scale.setScalar(1 - 0.4 * (there === "sleeps" ? gone : 0)); });
      j.feet.forEach((leg, i) => leg.rotation.set(p.legs[i]! + 0.04 * sin(time * 1.3 + i * 2), 0, (i === 0 ? -1 : 1) * 0.18));
      aim(j.arm, [0.203, 0, 0.081], p.arm);
      // He sews: small stitches, and now and then the thread drawn long.
      const stitch = doing.works * (1 - air), draws = ramp(sin(time * 1.1), 0.3, 1);
      aim(j.hand, [-0.107, -0.135, 0.074], [p.hand[0] - 0.5 * stitch * draws, p.hand[1] + stitch * (0.14 * sin(time * 5.2) * (1 - draws) + 0.3 * draws), p.hand[2] - 0.5 * stitch * draws]);
      needle.visible = stitch > 0.5;
      // His own lantern hangs straight from his hand; he puts it down to sleep and to sew.
      j.lantern.quaternion.copy(j.arm.quaternion).invert();
      j.lantern.scale.setScalar(max(0.001, 1 - ramp(gone, 0.1, 0.5)));
      pip.light(0.5 * (1 - 0.8 * doing.sleeps));
    },
  };
}
