// How Pip holds himself, by the name of what he does: in the pictures of the road (figures.ts), and in the places of the
// stage that stand in their stead (scenes/scene-pip.ts).

import * as THREE from "three";
import type { Stance } from "../road/skin/pictures/cast.ts";
import type { Joints } from "./pip.ts";

export type V3 = readonly [x: number, y: number, z: number];
/** Directions as we see them, before the figure is turned to the left: right, up, toward us. Angles in radians. */
export type Pose = {
  /** The lantern's arm and the free hand; in a stance that reaches, the longer arm does, and the lantern hangs from the other hand. */
  readonly arm: V3; readonly hand: V3; readonly swaps?: true;
  /** How far the wings are folded back, each, and how far they are raised. */
  readonly wings: readonly [near: number, far: number, raised: number];
  /** The wings lie back flat, as far as this, for an eye over him. */
  readonly flat?: number;
  /** Each leg: forward, and out. */
  readonly legs: readonly [readonly [number, number], readonly [number, number]];
  /** The whole of him leans: forward, and over. */
  readonly lean?: readonly [forward: number, over: number];
  readonly nod?: number; readonly tilt?: number;
  /** 1 open, 0 shut. */
  readonly eyes?: number;
  readonly scarf?: number;
  /** The lantern is not in his hand: where it is, from the ground under him, and how it lies. */
  readonly down?: { readonly at: V3; readonly roll: number };
  /** He sits on an edge: his feet hang over it, and the ground is what he sits on. */
  readonly edge?: true;
  /** He lies on his back, and we look straight down on him: what is up is toward us. */
  readonly lain?: true;
  /** Hands opened toward us, with fingers: the free one, or both. */
  readonly open?: "free" | "both";
  /** An edge stands before him: his trunk and his legs are not seen below it, in his own measure from the middle of him. */
  readonly behind?: number;
  /** The ground under him is not seen: he throws no shadow on it. */
  readonly aloft?: true;
};
export const POSES: Readonly<Record<Stance, Pose>> = {
  stands: { arm: [0.86, -0.12, 0.5], hand: [-0.5, -0.8, 0.35], wings: [0.62, 0.5, 0.04], legs: [[0.06, 0.1], [-0.1, 0.1]] },
  lifts: { arm: [0.95, 0.6, 0.12], hand: [-0.66, -0.66, 0.3], wings: [0.5, 0.36, 0.16], legs: [[0.16, 0.08], [-0.26, 0.12]], lean: [0.02, 0.07], tilt: -0.05, scarf: -0.3 },
  sails: { arm: [0.95, 0.5, 0.2], hand: [-0.5, -0.8, 0.35], wings: [0.9, 0.42, 0.36], legs: [[0.2, 0.08], [-0.3, 0.12]], lean: [0.08, 0.02], scarf: -0.3 },
  reaches: { arm: [0.96, 0.2, 0.16], hand: [-0.12, -0.3, 0.9], swaps: true, wings: [0.7, 0.5, 0.14], legs: [[0.3, 0.06], [-0.42, 0.1]], lean: [0.2, 0], nod: 0.04, scarf: -0.36 },
  sits: { arm: [0.8, -0.3, 0.6], hand: [-0.3, -0.75, 0.6], wings: [0.8, 0.7, -0.1], legs: [[-1.3, 0.16], [-1.18, 0.2]], tilt: 0.05 },
  turns: { arm: [0.96, 0.42, -0.1], hand: [-0.2, -0.95, 0.2], wings: [1.12, 0.8, 0.1], legs: [[0.12, 0.06], [-0.2, 0.08]], scarf: -0.2 },
  sleeps: { arm: [0.8, -0.3, 0.5], hand: [0.2, 0.3, 0.9], wings: [1.36, 1.2, -0.1], legs: [[-0.7, 0.05], [-0.4, 0.05]], lean: [0, 1.35], tilt: 0.12, eyes: 0, down: { at: [-0.76, 0.37, 0.1], roll: 0 } },
  lands: { arm: [0.72, 0.5, 0.5], hand: [-0.72, 0.5, 0.5], wings: [0.02, 0.02, 0.2], flat: -1.35, legs: [[0.7, 0.24], [0.35, 0.3]], lean: [0.34, 0], nod: -0.5 },
  warms: { arm: [0.5, 0.1, 0.86], hand: [-0.5, 0.1, 0.86], wings: [0.42, 0.42, 0.1], legs: [[0, 0.1], [0, 0.1]], down: { at: [0.45, 0.37, -0.2], roll: 0 }, open: "both", aloft: true },
  leans: { arm: [0.3, -0.95, 0.3], hand: [-0.7, -0.5, 0.5], wings: [0.5, 0.4, 0.3], legs: [[0, 0.1], [0, 0.1]], lean: [0.5, 0], behind: -0.2, aloft: true },
  gropes: { arm: [0.84, 0.16, 0.5], hand: [-0.2, -0.12, 0.97], wings: [0.5, 0.4, 0.1], legs: [[0, 0.1], [0, 0.1]], lean: [0.1, 0], open: "free", aloft: true },
  dozes: { arm: [0.8, -0.3, 0.5], hand: [0.2, 0.3, 0.9], wings: [1.36, 1.2, -0.1], legs: [[-0.7, 0.05], [-0.4, 0.05]], lean: [0, 1.35], tilt: 0.12, eyes: 0, scarf: -1.5, down: { at: [-0.8, 0.27, 0.1], roll: 0 } },
  fallen: { arm: [0.95, -0.1, 0.3], hand: [-0.7, -0.4, 0.6], wings: [1.2, 0.86, -0.5], legs: [[-0.5, 0.1], [0.24, 0.16]], lean: [0.1, 1.6], tilt: -0.1, eyes: 0, scarf: 0.5, down: { at: [0.72, 0.085, 0.16], roll: -1.36 } },
  perches: { edge: true, arm: [0.92, 0.04, 0.4], hand: [-0.8, -0.62, 0.3], wings: [0.5, 0.42, 0.12], legs: [[0.02, 0.2], [-0.42, 0.26]], tilt: 0.06 },
  lies: { lain: true, arm: [0.92, 0.1, 0.3], hand: [-0.9, 0.3, 0.3], wings: [0.12, 0.12, 0.12], legs: [[-0.1, 0.34], [0.05, 0.22]], lean: [0, 0.36], tilt: -0.1, scarf: -0.5, down: { at: [0.5, 0.34, 0.1], roll: 0.2 } },
  abed: { lain: true, arm: [0.4, -0.8, 0.4], hand: [-0.3, -0.5, 0.8], wings: [1.36, 1.36, -0.2], legs: [[0, 0.05], [0, 0.05]], lean: [0, 1.15], tilt: 0.14, eyes: 0, down: { at: [-0.187, -0.161, 0.1], roll: 0 } },
};

export const up = new THREE.Vector3(0, 1, 0);
export const v = (a: V3) => new THREE.Vector3(...a);
export const turnOf = (o: THREE.Object3D) => o.getWorldQuaternion(new THREE.Quaternion());
/** Points a limb that was built along `rest` the way we should see it go. */
function aim(limb: THREE.Object3D, rest: V3, to: V3) {
  const way = v(to).normalize().applyQuaternion(turnOf(limb.parent!).invert());
  limb.quaternion.setFromUnitVectors(v(rest).normalize(), way);
  limb.updateMatrixWorld(true);
}

/** Puts him in a pose, turned and looking so many degrees. */
export function strike(j: Joints, pose: Pose, [turn, look]: readonly [number, number]) {
  const yaw = (turn * Math.PI) / 180, away = Math.abs(yaw) > 1.7;
  // He turns about his own middle first and then leans, or lies down, as we see it.
  j.flight.quaternion.setFromEuler(new THREE.Euler(0, 0, pose.lean?.[1] ?? 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.lean?.[0] ?? 0, yaw, 0, "YXZ")));
  j.body.rotation.set(0, 0, 0);
  j.head.rotation.set((pose.nod ?? 0) - (look * Math.PI) / 180, 0.1, pose.tilt ?? 0, "YXZ");
  j.eyes.scale.y = Math.max(0.1, pose.eyes ?? 1);
  j.scarf.rotation.z = pose.scarf ?? 0;
  const [near, folded, raised] = pose.wings;
  // The far wing opens as he turns from us: folded, it would be seen from its edge.
  const far = away || pose.eyes === 0 ? folded : folded * Math.max(0, 1 - Math.abs(turn) / 52);
  j.wings.forEach((wing, i) => { const side = i === 0 ? -1 : 1; wing.rotation.set(pose.flat ?? 0, side * (side === 1 ? far : near), side * raised, "ZYX"); });
  j.feet.forEach((leg, i) => leg.rotation.set(pose.legs[i]![0], 0, (i === 0 ? -1 : 1) * pose.legs[i]![1]));
  j.flight.updateMatrixWorld(true);
  aim(j.arm, [0.203, 0, 0.081], pose.swaps === true ? [pose.arm[0], pose.arm[1] + look / 40, pose.arm[2]] : pose.arm);
  aim(j.hand, [-0.107, -0.135, 0.074], pose.hand);
  if (pose.swaps === true) {
    j.hand.add(j.lantern);
    j.lantern.position.set(-0.108, -0.137, 0.075);
    j.lantern.updateMatrixWorld(true);
  }
  // The lantern hangs straight whatever holds it, its star to us, or away with him.
  j.lantern.quaternion.copy(turnOf(j.lantern.parent!).invert().multiply(new THREE.Quaternion().setFromAxisAngle(up, away ? 2.7 : 0.2)));
  j.flight.updateMatrixWorld(true);
}

/** An open hand at the end of an arm, four fingers and a thumb spread. `side`: which way its thumb goes. */
export function openHand(at: THREE.Object3D, end: V3, side: 1 | -1, lifted: { readonly tips: number; readonly big: number }) {
  const hand = new THREE.Group(), leather = new THREE.MeshStandardMaterial({ color: "#b0554a", roughness: 0.7 }), cuff = new THREE.MeshStandardMaterial({ color: "#ffa122", roughness: 0.7 });
  const add = (m: THREE.Material, shape: THREE.BufferGeometry) => { hand.add(new THREE.Mesh(shape, m)); };
  // Built with its fingers up and its palm toward us.
  add(leather, new THREE.SphereGeometry(1, 24, 16).scale(0.05, 0.052, 0.026).translate(0, 0.03, 0));
  add(cuff, new THREE.TorusGeometry(0.036, 0.014, 10, 24).rotateX(Math.PI / 2).translate(0, -0.018, 0));
  for (const [i, long] of [0.05, 0.062, 0.058, 0.044].entries()) add(leather, new THREE.CapsuleGeometry(0.0145, long, 6, 12).translate(0, long / 2, 0).rotateZ(-side * (i - 1.5) * 0.2).rotateX(0.12).translate(side * (i - 1.5) * 0.026, 0.062, 0.002));
  add(leather, new THREE.CapsuleGeometry(0.0155, 0.04, 6, 12).translate(0, 0.02, 0).rotateZ(side * 1.05).translate(-side * 0.036, 0.022, 0.006));
  hand.position.set(...end);
  at.add(hand);
  // Bent up at the wrist, its palm to us and its fingers `tips` toward us; pale in the palm, where the glove is worn.
  at.updateWorldMatrix(true, false);
  hand.quaternion.copy(turnOf(at).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(lifted.tips, 0, side * 0.16))));
  hand.scale.setScalar(lifted.big);
  add(new THREE.MeshStandardMaterial({ color: "#ffc48e", roughness: 0.8 }), new THREE.SphereGeometry(1, 24, 16).scale(0.036, 0.036, 0.012).translate(0, 0.03, 0.019));
}
