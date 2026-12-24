// What hangs on a figure and swings: a thing on a hook, the tails of a coat (joints.ts `Hangs`). Each is a weight at the end
// of its joint, drawn towards where it hangs, so that it stays behind as he goes, swings on when he stops, and is still
// after that. What it lies on when he does is the floor. One whose end stands well off the plumb in the file is no weight on a
// string: a tuft on a hood, the strips at a back. It goes with what it is on, and only gives. And a door only turns on its pin.

import * as THREE from "three";
import type { Hangs } from "./joints.ts";
import { cornerOf, holderOf, meshesOf } from "./read.ts";

/** How much of the way he goes a coat that lies on his legs is left behind by, of what a thing that hangs free is. */
const LEFT = 0.3;
/** How far off his legs such a coat is ever blown, rad: his boots stay by its hem however fast he goes. How far a thing that hangs free ever swings out; and one that hangs on his trunk and lies against him, as a coil on his shoulder does, all the lengths of it: it has weight, and never stands off his back like a wing. */
const BLOWN = 0.12, SWUNG = 0.7, LAIN = 0.3;
/** And a hat on his head only nods: it sits there, whatever a blow does to him. */
const HAT = /^hang-hat/, NODS = 0.1;
const TRUNK = /^(body|chest)$/;
/** And one that goes with his thighs, out before him: going home backwards he would show nothing but the dark inside of it. Behind him it flies as it will. So with the back of a coat, which would come out through his own legs. */
const FLARES = 0.12, BACK = /^skirtb/;
/** How much a long coat over a bent knee goes by that and not by his foot, where its file does not say (joints.ts `Hangs.knee`). */
const KNEE = 0.75;
/** Reckoned in steps of so many seconds; and after a gap longer than this it is found hanging still. */
const STEP = 1 / 120, GAP = 0.2;
/** How much of its length a coat is drawn in by as he sits down in it. */
const SITS = 0.46;
/** How much further down than its end its lowest strips hang, of its length: as he sits they are not to go into the floor. */
const HEM = 0.4;
/** One who sits down on his behind in an apron: which way each piece of it lies out over his legs, by its joint (those of his two legs, that between them, what hangs behind him), in the place, his left to the right of the picture; and how far its joint, which is inside him, goes down for that, of its length, or his lap would come up over his belt. `LAPS`: how much of its length it is drawn in by: his knees and boots stand out from under the hem of it. */
const LAP: readonly (readonly [name: RegExp, to: readonly [number, number, number], down: number])[] = [[/^skirt-1$/, [-0.5, -0.5, 0.7], 0], [/^skirt1$/, [0.36, -0.7, 0.62], 0], [/back/, [0, -0.3, -0.95], 0], [/^skirt/, [0, -0.766, 0.643], 0.17]];
const LAPS = 0.4;
/** How far off the plumb, degrees. */
const STANDS = 20;
/** So many times a wide cloth is looked through for a corner under the floor: each time it is brought up, another may be the lowest. */
const CORNERS = 4;
/** How fast a door on him creaks to and fro, radians a second. */
const CREAKS = 1.1;

type Hung = {
  readonly bone: THREE.Object3D;
  readonly by: Hangs;
  /** It goes with what it is on. */
  readonly stands: boolean;
  /** It hangs on his trunk, or is the next length of what does (`hang-rope2` on `hang-rope`). */
  readonly lain: boolean;
  /** How it is turned as it hangs still: on its joint, and in the figure; and that way, and where its end is, from it. */
  readonly rest: THREE.Quaternion;
  readonly upright: THREE.Quaternion;
  readonly end: THREE.Vector3;
  /** Where it lies once he sits, how far its joint is down for it, and where that is while he stands; or null for what goes on hanging. */
  readonly lap: { readonly to: THREE.Vector3; readonly down: number; readonly from: THREE.Vector3 } | null;
  readonly thigh: { readonly bone: THREE.Object3D; readonly rest: THREE.Quaternion } | null;
  /** A door: which way its pin stands, from it. */
  readonly pin: THREE.Vector3 | null;
  /** The leg a long coat lies on: its joints, and the way from one to the other as he stands, in the figure. */
  readonly leg: { readonly hip: THREE.Object3D; readonly knee: THREE.Object3D; readonly ankle: THREE.Object3D; readonly rest: THREE.Vector3 } | null;
  /** The furthest corners of a coat's piece each way, from its joint; none of one that is not to lie on the floor. */
  readonly corners: readonly THREE.Vector3[];
  /** Where its end is from the joint now, how fast it goes, and where the joint was. */
  readonly out: THREE.Vector3;
  readonly goes: THREE.Vector3;
  readonly was: THREE.Vector3;
};

const DOWN = new THREE.Vector3(0, -1, 0), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
/** How much of its drift is to and from the one who looks. */
const DEEP = 0.8;

/** Every way out of a joint: along its lines, its edges and its corners. */
const WAYS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => new THREE.Vector3(x, y, z)))).filter((way) => way.lengthSq() > 0);
/** The corners of what a joint holds that stand out furthest each way, in its own lengths. */
export function cornersOf(model: THREE.Object3D, bone: THREE.Object3D): readonly THREE.Vector3[] {
  const all = meshesOf(model).flatMap((mesh) => Array.from({ length: Math.ceil(mesh.geometry.getAttribute("position").count / 3) }, (_, i) => i * 3).flatMap((i) => (holderOf(mesh, i) === bone.name ? [bone.worldToLocal(cornerOf(mesh, i, new THREE.Vector3()))] : [])));
  return all.length === 0 ? [] : [...new Set(WAYS.map((way) => all.reduce((far, p) => (p.dot(way) > far.dot(way) ? p : far))))];
}
/** Turns it about its own length, the shorter way, until none of it is under the floor: a coat's tail lies on its flat there, and not on its edge. */
function flat(bone: THREE.Object3D, corners: readonly THREE.Vector3[], at: THREE.Vector3, along: THREE.Vector3, floor: number): void {
  const up = new THREE.Vector3(0, 1, 0).addScaledVector(along, -along.y), high = up.length(), above = bone.parent!.getWorldQuaternion(new THREE.Quaternion());
  if (high < 1e-3) return;
  up.divideScalar(high);
  // One corner after another, for what brings one of them up may take another down.
  for (let i = 0; i < 3; i++) {
    const low = corners.map((c) => bone.localToWorld(c.clone())).reduce((a, b) => (b.y < a.y ? b : a)), out = low.clone().sub(at), long = out.dot(along);
    if (low.y >= floor - 1e-4) return;
    out.addScaledVector(along, -long);
    const wide = out.length() * high;
    if (wide < 1e-4) return;
    const is = Math.atan2(new THREE.Vector3().crossVectors(up, out).dot(along), up.dot(out)), to = Math.acos(THREE.MathUtils.clamp((floor - at.y - long * along.y) / wide, -1, 1));
    bone.quaternion.premultiply(above.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(along, (is < 0 ? -to : to) - is)).multiply(above));
    bone.updateMatrixWorld(true);
  }
}

/**
 * `model`: the figure as its file has it, standing; `turned`: the node that turns it about its upright. Answers with what
 * swings it (`sits`: as he falls he sits down on his behind, joints.ts `sitsIn`; `tails`: what of his coat reaches the floor then lies on its flat), `spreads`: how far a coat that lies on his thighs has sat down on the floor with him, drawn in and no longer theirs, `lies`: how far he lies on what is a door; `gone`: what of it has come off him and goes its own way (joints.ts `Apart`); by a clock that runs, s: where that stands at 0 (motion off, a page held still) it hangs still.
 */
export function hanging(model: THREE.Object3D, turned: THREE.Object3D, all: Readonly<Record<string, Hangs>>, sits = false, tails = false): ((time: number, floor: number, spreads?: number, lies?: number, gone?: ReadonlySet<THREE.Object3D>) => void) | null {
  const things = Object.entries(all).flatMap(([name, by]): readonly Hung[] => {
    const bone = model.getObjectByName(name), tip = (bone?.userData as { readonly tip?: readonly [number, number, number] } | undefined)?.tip;
    if (bone === undefined || tip === undefined) return [];
    const upright = model.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    const side = name.replace(/^[a-z]+/, ""), hip = model.getObjectByName(`leg${side}`) ?? null, knee = model.getObjectByName(`shin${side}`) ?? null, ankle = model.getObjectByName(`shoe${side}`) ?? null, thigh = by.thigh === undefined ? null : hip;
    const leg = by.leg === undefined || hip === null || knee === null || ankle === null ? null : { hip, knee, ankle, rest: model.worldToLocal(ankle.getWorldPosition(new THREE.Vector3())).sub(model.worldToLocal(hip.getWorldPosition(new THREE.Vector3()))).normalize() };
    const stands = thigh === null && leg === null && by.plumb === undefined && (by.drift !== undefined || DOWN.angleTo(new THREE.Vector3(...tip)) > THREE.MathUtils.degToRad(STANDS));
    const lain = by.door === undefined && TRUNK.test(name.replace(/\d+$/, "") === by.on ? all[by.on]!.on : by.on);
    return [{ bone, by, stands, lain, rest: bone.quaternion.clone(), upright, end: new THREE.Vector3(...tip).applyQuaternion(upright.clone().invert()), lap: sits ? (LAP.flatMap(([of, to, down]) => (of.test(name) ? [{ to: new THREE.Vector3(...to).normalize(), down, from: bone.position.clone() }] : []))[0] ?? null) : null, thigh: thigh && { bone: thigh, rest: thigh.quaternion.clone().invert() }, corners: (tails && /^skirt/.test(name)) || by.plumb !== undefined || (sits && LAP.some(([of]) => of.test(name))) ? cornersOf(model, bone) : [], pin: by.door === undefined ? null : new THREE.Vector3(0, 1, 0).applyQuaternion(upright.clone().invert()), leg, out: new THREE.Vector3(), goes: new THREE.Vector3(), was: new THREE.Vector3() }];
  });
  if (things.length === 0) return null;
  let last = Number.NaN;
  const at = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3(), way = new THREE.Vector3(), above = new THREE.Quaternion(), hangs = new THREE.Quaternion(), turn = new THREE.Quaternion(), figure = new THREE.Quaternion(), lies = new THREE.Quaternion(), rest = new THREE.Vector3(), size = new THREE.Vector3(), front = new THREE.Vector3();
  return (time, floor, spreads = 0, lain = 0, loose) => {
    model.updateWorldMatrix(true, true);
    const gone = time - last, still = time === 0 || !(gone >= 0 && gone <= GAP);
    last = time;
    for (const it of things) {
      const { bone, by, out, goes, was } = it;
      if (loose?.has(bone)) continue;
      if (it.thigh !== null || it.lap !== null) {
        bone.scale.y = 1 - (sits ? LAPS : SITS) * spreads;
        bone.updateMatrixWorld(true);
      }
      if (it.lap !== null) {
        bone.position.copy(it.lap.from);
        bone.parent!.localToWorld(at.copy(it.lap.from)).y -= it.lap.down * spreads * it.end.length() * bone.parent!.getWorldScale(size).y;
        bone.position.copy(bone.parent!.worldToLocal(at));
        bone.updateMatrixWorld(true);
      }
      bone.getWorldPosition(at);
      bone.parent!.getWorldQuaternion(above);
      if (it.leg !== null) {
        // It hangs with him as he is turned and leans, and lies on the leg under it: on the knee, where that stands out further to the front than the foot does either way.
        figure.copy(model.getWorldQuaternion(hangs));
        it.leg.hip.getWorldPosition(to);
        it.leg.ankle.getWorldPosition(from).sub(to).normalize();
        it.leg.knee.getWorldPosition(way).sub(to).normalize();
        to.set(0, 0, 1).applyQuaternion(figure);
        rest.copy(it.leg.rest).applyQuaternion(figure);
        if (way.dot(to) - rest.dot(to) > Math.abs(from.dot(to) - rest.dot(to))) from.lerp(way, by.knee ?? KNEE).normalize();
        hangs.multiply(it.upright).premultiply(turn.identity().slerp(lies.setFromUnitVectors(rest, from), by.leg!));
      } else if (it.stands) hangs.copy(above).multiply(it.rest);
      else if (by.plumb !== undefined) {
        // The way it was painted, spread as it is, his front where that is now; and a little as what it is on is turned.
        hangs.copy(above).multiply(it.rest).slerp(turned.getWorldQuaternion(lies).multiply(it.upright), by.plumb);
      } else if (it.thigh === null) {
        // Straight down, whatever it hangs on is turned to, its face where his is.
        hangs.copy(turned.getWorldQuaternion(hangs)).multiply(it.upright);
        way.copy(it.end).applyQuaternion(hangs).normalize();
        hangs.premultiply(turn.setFromUnitVectors(way, DOWN));
      } else hangs.copy(above).multiply(turn.identity().slerp(it.thigh.bone.quaternion.clone().multiply(it.thigh.rest), by.thigh! * (1 - spreads))).multiply(it.rest);
      to.copy(it.end).multiplyScalar(bone.getWorldScale(size).y).applyQuaternion(hangs);
      if (by.drift !== undefined && time !== 0) {
        const [turned, every, starts] = by.drift, at_ = ((time / every + starts) * 2 * Math.PI), much = THREE.MathUtils.degToRad(turned);
        to.applyAxisAngle(Z, much * Math.sin(at_)).applyAxisAngle(X, DEEP * much * Math.sin(at_ * 0.73 + 1.1));
      }
      const long = to.length();
      if (it.lap !== null && spreads > 0) {
        way.copy(to).divideScalar(long);
        hangs.premultiply(turn.setFromUnitVectors(way, rest.copy(way).lerp(it.lap.to, spreads).normalize()));
        to.copy(rest).multiplyScalar(long);
      }
      if (still || out.lengthSq() === 0) {
        out.copy(to);
        goes.set(0, 0, 0);
      } else {
        // Its end is where it was, and the joint has gone on from there.
        const steps = Math.max(1, Math.ceil(gone / STEP)), h = gone / steps;
        for (let k = 0; k < steps && gone > 0; k++) {
          from.subVectors(at, was).multiplyScalar(it.leg === null ? 1 : LEFT).divideScalar(steps);
          goes.addScaledVector(to, by.stiff * h).addScaledVector(out, -by.stiff * h).multiplyScalar(Math.exp(-by.slow * h));
          out.addScaledVector(goes, h).sub(from);
          // No further from the joint than it is long, and it goes no faster than that has it.
          const far = out.length() || 1;
          out.multiplyScalar(long / far);
          goes.addScaledVector(out, -goes.dot(out) / (long * long));
          const before = (it.thigh !== null || BACK.test(bone.name)) && from.subVectors(out, to).dot(front.set(0, 0, 1).applyQuaternion(model.getWorldQuaternion(turn))) > 0;
          const most = it.leg !== null ? BLOWN : before ? FLARES : it.thigh !== null ? Number.POSITIVE_INFINITY : it.lain ? LAIN : HAT.test(bone.name) ? NODS : SWUNG, off = out.angleTo(to);
          if (off > most) {
            out.lerpVectors(to, out, most / off).setLength(long);
            goes.set(0, 0, 0);
          }
        }
      }
      was.copy(at);
      if (it.pin !== null) {
        // Of all that throws it about, only what turns it on its pin.
        const pin = rest.copy(it.pin).applyQuaternion(hangs), high = to.dot(pin), goal = from.copy(to).addScaledVector(pin, -high), most = THREE.MathUtils.degToRad(by.door!);
        way.copy(out).addScaledVector(pin, -out.dot(pin));
        const swung = Math.atan2(size.crossVectors(goal, way).dot(pin), goal.dot(way)), creaks = Math.sin(time * CREAKS + it.end.x * 7) * (by.sway ?? 0) * (1 - lain) - (by.shut ?? 0) * lain;
        out.copy(goal.applyAxisAngle(pin, THREE.MathUtils.clamp(swung, -most, most) * (1 - lain) + THREE.MathUtils.degToRad(creaks))).addScaledVector(pin, high);
      }
      // What reaches the floor lies out along it; what is over his lap comes down before him by itself, as far in front of its joint as his belly is, and swings no deeper than it will lie.
      const reach = (floor - at.y) / ((by.low ?? 1) + HEM * (it.thigh === null ? 0 : spreads)), under = spreads > 0 && it.lap !== null && it.lap.down > 0 ? Math.min(reach, to.y) : reach;
      if (out.y < under && it.pin === null) {
        // A coil on his trunk runs on along him there, one length of it after the other, and not back under him.
        if (it.lain) out.addScaledVector(from.copy(it.end).applyQuaternion(lies.copy(above).multiply(it.rest)).normalize(), 2 * (under - out.y));
        const level = Math.sqrt(Math.max(0, long * long - under * under)), flat = Math.hypot(out.x, out.z);
        if (flat < 1e-6) out.set(level, under, 0);
        else out.set((out.x / flat) * level, under, (out.z / flat) * level);
      }
      above.invert();
      to.normalize();
      const goesAs = (): void => {
        way.copy(out).normalize();
        bone.quaternion.copy(above).multiply(turn.setFromUnitVectors(to, way)).multiply(hangs);
        bone.updateMatrixWorld(true);
      };
      goesAs();
      if (it.corners.length === 0 || (it.lap !== null && (spreads === 0 || it.lap.down > 0))) continue;
      if (it.lap === null) flat(bone, it.corners, at, way, floor);
      // A wide cloth lies on its lowest corner, which hangs under its end: its end is up by as much as that would be under the floor.
      else for (let k = 0; k < CORNERS; k++) {
        const low = Math.min(...it.corners.map((c) => bone.localToWorld(rest.copy(c)).y)), up = Math.min(long, out.y + floor - low), wide = Math.hypot(out.x, out.z);
        if (low >= floor - 1e-3 * long || wide < 1e-6) break;
        const level = Math.sqrt(Math.max(0, long * long - up * up)) / wide;
        out.set(out.x * level, up, out.z * level);
        goesAs();
      }
      // What of it is under the floor by the joint itself comes up with that.
      if (by.plumb !== undefined) {
        const low = Math.min(...it.corners.map((c) => bone.localToWorld(rest.copy(c)).y));
        if (low < floor) {
          bone.position.copy(bone.parent!.worldToLocal(at.setY(at.y + floor - low)));
          bone.updateMatrixWorld(true);
        }
      }
    }
  };
}
