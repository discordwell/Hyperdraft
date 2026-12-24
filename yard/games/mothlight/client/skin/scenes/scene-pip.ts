// Pip before what stands in the dark water: the body the fights are fought with (pip.ts) in the stances of the painted
// road (poses.ts), breathing, and on his way from one of them to the next as an answer has him go.

import * as THREE from "three";
import type { Stance } from "../../road/skin/pictures/cast.ts";
import { behindGlass } from "../eye.ts";
import type { Eye } from "../eye.ts";
import { takesUp } from "../held.ts";
import { makePip } from "../pip.ts";
import type { Guest } from "../places.ts";
import type { Pose, V3 } from "../poses.ts";
import { POSES, openHand, strike } from "../poses.ts";
import type { Light } from "./cove-stuff.ts";
import { PI, edged, max, min, mix, ramp, sin, throwsLess } from "./cove-stuff.ts";

/** Where he is and how: his soles, how tall he is, what he does and how he is turned to whoever looks, in degrees as in the paintings (cast.ts `Figure.look`). */
export type Stand = { readonly at: V3; readonly tall: number; readonly as: Stance | Pose; readonly look: readonly [turn: number, up: number]; readonly flip?: boolean; /** His wings beat, 0 to 1: he is in the air there. */ readonly beats?: number; /** His face fills the picture, where the lids that show from afar how badly he is hurt are two lumps: he has them up. */ readonly awake?: true };
/** Where an answer has him go, from when, and in how long, in ms at the plain speed; and how far over the way he flies. */
export type Step = { readonly from: number; readonly ms: number; readonly to: Partial<Stand>; readonly over?: number };

/** From his soles to his feelers, as he is built. */
const TALL = 0.93;
const FLIES: Pose = { arm: [0.9, -0.1, 0.4], hand: [-0.6, -0.5, 0.5], wings: [0.4, 0.4, 0.2], legs: [[0.5, 0.18], [0.2, 0.18]], lean: [0.12, 0] };
/** Flat as he is, he never turns quite edge on. */
const EDGEWISE = 0.3;

type Held = { readonly turns: readonly THREE.Quaternion[]; readonly scarf: number; readonly eyes: number; /** What his lantern hangs from: a hand, or the ground. */ readonly from: "arm" | "hand" | V3; readonly rolls: number; /** How his lantern is turned: its star to us, or away with him. */ readonly yaws: number; readonly low: number };

export function makeActor(light: Light, first: Stand, answers: Readonly<Record<string, readonly Step[]>>, faces: V3) {
  const pip = makePip(), root = new THREE.Group(), { joints: j } = pip, limbs = [j.flight, j.head, j.wings[0]!, j.wings[1]!, j.feet[0]!, j.feet[1]!, j.arm, j.hand];
  root.add(pip.root);
  const ring = j.lantern.position.clone(), below = new THREE.Box3(), had = new Map<string, Held>(), nameOf = (s: Stand) => JSON.stringify([s.as, s.look]);
  function hold(as: Stance | Pose, look: Stand["look"]): Held {
    const pose = typeof as === "string" ? POSES[as] : as;
    pip.animate(0, 0, 0);
    j.arm.add(j.lantern);
    j.lantern.position.copy(ring);
    root.updateMatrixWorld(true);
    strike(j, pose, look);
    below.makeEmpty();
    const aside = new Set<THREE.Object3D>([...j.wings, j.scarf, j.lantern, ...(pose.edge === true ? j.feet : [])]), count = (o: THREE.Object3D): void => { if (aside.has(o)) return; if (o instanceof THREE.Mesh) below.expandByObject(o, true); else for (const c of o.children) count(c); };
    count(pip.root);
    return { turns: limbs.map((o) => o.quaternion.clone()), scarf: pose.scarf ?? 0, eyes: pose.eyes ?? 1, from: pose.down?.at ?? (pose.swaps === true ? "hand" : "arm"), rolls: pose.down?.roll ?? 0, yaws: Math.abs(look[0]) > 97 ? 2.7 : 0.2, low: below.min.y };
  }
  const stands = Object.fromEntries(Object.entries(answers).map(([id, steps]) => { let now = first; return [id, steps.map((s) => ({ ...s, to: (now = { ...now, ...s.to }) }))] as const; }));
  const poses = [...new Map([first, ...Object.values(stands).flatMap((all) => all.map((s) => s.to))].map((s) => [nameOf(s), s])).entries()];
  let flies: Held | null = null, looks = () => {};
  const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), turn = new THREE.Euler(), about = new THREE.Vector3(0, 1, 0), own = new THREE.Matrix4();
  /** Where his lantern hangs or stands, in his own measure. */
  const hook = (h: Held, into: THREE.Vector3): THREE.Vector3 => typeof h.from !== "string" ? into.set(h.from[0], h.low + h.from[1], h.from[2])
    : (h.from === "arm" ? into.copy(ring) : into.set(-0.108, -0.137, 0.075)).applyMatrix4(own.copy(pip.root.matrixWorld).invert().multiply(j[h.from].matrixWorld));
  const size0 = first.tall / TALL, spot = { at: new THREE.Vector3(first.at[0], first.at[1] + 0.49 * size0, first.at[2]), size: size0 };
  return {
    root,
    /** The middle of him, in the place, and his size. */
    spot,
    lamp: pip.lamp,
    /** A stance at a time; false: he has them all, and is there. */
    grow(): boolean {
      const next = poses.find(([name]) => !had.has(name));
      if (next !== undefined) { had.set(next[0], hold(next[1].as, next[1].look)); return true; }
      if (flies === null) { flies = hold(FLIES, [20, 0]); return true; }
      const open = typeof first.as === "string" ? POSES[first.as].open : first.as.open;
      if (open !== undefined) openHand(j.hand, [-0.112, -0.142, 0.078], -1, { tips: 0.4, big: 1.2 });
      if (open === "both") openHand(j.arm, [0.235, 0, 0.097], 1, { tips: 0.4, big: 1.2 });
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.receiveShadow = true;
        o.geometry.computeBoundingSphere();
        let hangs = false;
        for (let p: THREE.Object3D | null = o; p !== null; p = p.parent) hangs ||= p === j.lantern;
        // What the flame stands in throws no shadow: it would be all of the light's.
        o.castShadow = !hangs && o.geometry.boundingSphere!.radius > 0.09;
        if (o.castShadow) throwsLess(o, 0.05);
        edged(o.material as THREE.Material, light, j.wings.some((x) => x.children[0] === o) ? 0.5 : 0);
      });
      looks = takesUp(pip, () => {});
      pip.root.add(j.lantern);
      return false;
    },
    /** `deed`: the answer given, and ms since. */
    set({ time, guest, eye, comes, burn, deed }: { readonly time: number; readonly guest: Guest | null; readonly eye: Eye; readonly comes: number; readonly burn: number; readonly deed: { readonly answer: string; readonly ms: number } | null }) {
      root.visible = guest !== null && guest.shown > 0.01 && flies !== null;
      looks();
      if (guest === null || flies === null) return;
      let a = first, b = first, k = 0, high = 0, over = 0;
      for (const s of (deed === null ? undefined : stands[deed.answer]) ?? []) {
        if (deed!.ms < s.from) break;
        const u = min(1, (deed!.ms - s.from) / max(1, s.ms));
        [a, b, k, over] = [b, s.to, ramp(u, 0, 1), s.over ?? 0];
        high = over > 0 ? sin(k * PI) : 0;
      }
      const from = had.get(nameOf(a))!, to = had.get(nameOf(b))!, in_ = ramp(comes, 0.05, 1), air = max(max(high ** 0.6, 1 - ramp(comes, 0.72, 1)), mix(a.beats ?? 0, b.beats ?? 0, k)), leaps = max(high ** 0.6, 1 - ramp(comes, 0.72, 1));
      const worn = first.awake === true ? 0 : guest.worn, breath = sin(time * 1.6), beat = sin(time * mix(9, 24, air)) * air, tired = worn * 0.16 * (1 - air), size = mix(a.tall, b.tall, k) / TALL;
      pip.worn(worn);
      pip.animate(time * 0.5, 0, 0);
      j.flight.position.y = 0;
      j.body.rotation.set(0, 0, 0);
      limbs.forEach((o, i) => { o.quaternion.copy(from.turns[i]!).slerp(to.turns[i]!, k); if (leaps > 0) o.quaternion.slerp(flies!.turns[i]!, leaps * (i === 6 || i === 7 ? 0.5 : 0.85)); });
      const small = (o: THREE.Object3D, x: number, y: number, z: number) => o.quaternion.multiply(q.setFromEuler(turn.set(x, y, z)));
      small(j.head, 0.02 * breath + tired * 0.5, 0, 0.015 * breath);
      j.wings.forEach((o, i) => { const side = i === 0 ? -1 : 1; small(o, 0, side * (0.05 * breath * (1 - air) + 0.42 * beat), side * (0.015 * breath - tired)); });
      j.arm.quaternion.premultiply(q.setFromEuler(turn.set(0, 0, 0.018 * breath)));
      j.scarf.rotation.z = mix(from.scarf, to.scarf, k) + 0.05 * sin(time * 2.1) + 0.03 * sin(time * 5.3) - 0.3 * leaps;
      const eyes = mix(from.eyes, to.eyes, k);
      if (eyes < 0.9) j.eyes.scale.y = max(0.1, eyes);
      // His feet, or his middle in the air: from where the page before had him.
      const low = mix(from.low, to.low, k);
      root.position.set(mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k) - low * size + over * high, mix(a.at[2], b.at[2], k));
      root.position.y += 0.03 * air * sin(time * 3.1) * size;
      let scale = size;
      if (in_ < 1) {
        v.copy(root.position).sub(eye.at);
        const deep = max(0.6, -w.copy(v).applyQuaternion(q.copy(eye.turn).invert()).z);
        behindGlass(eye, guest.x, guest.y, deep, v);
        root.position.lerp(v, 1 - in_);
        root.position.y += 0.25 * sin(in_ * PI);
        scale = mix((guest.size * deep) / eye.far, size, in_);
      }
      spot.at.copy(root.position);
      spot.size = scale;
      const side = mix(a.flip === true ? -1 : 1, b.flip === true ? -1 : 1, k), faced = (side < 0 ? -1 : 1) * (EDGEWISE + (1 - EDGEWISE) * Math.abs(side));
      // Not nought: his lantern's place is reckoned through it.
      root.scale.set(scale * faced, scale, scale).multiplyScalar(max(0.01, guest.shown));
      // The stances are as somebody straight before him sees them.
      root.rotation.y = Math.atan2(faces[0] - root.position.x, faces[2] - root.position.z);
      root.updateMatrixWorld(true);
      hook(from, v).lerp(hook(to, w), k);
      j.lantern.position.copy(v);
      const still = typeof to.from === "string" ? 1 : 0;
      j.lantern.quaternion.setFromEuler(turn.set(0, 0, mix(from.rolls, to.rolls, k) + still * (0.05 * sin(time * 1.9) + 0.03 * sin(time * 3.1 + 1)))).multiply(q.setFromAxisAngle(about, mix(from.yaws, to.yaws, k)));
      j.lantern.updateMatrixWorld(true);
      pip.light(burn);
    },
  };
}
