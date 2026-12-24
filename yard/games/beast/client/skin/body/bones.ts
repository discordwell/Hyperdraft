// One of his bodies, out of a painting (skin/figures/*.glb): its bones put where a pose has the man's joints (pose.ts). Each
// body has limbs of its own lengths, so its elbows and knees are its own; hips, neck, hands and soles are where the pose
// has them for both, or the two halves would not meet on the line.
//
// The bones it has to have are the workshop's: `body` (hips to neck), `crown`, and on either side (-1 the picture's left, and
// 1) `sleeve`, `fore`, `fist`, `leg`, `shin`, `shoe`. What else it may have: `hips`, fingers (`curl0a-1` ... `curl3b-1`,
// the first finger to the little one, `thumb-1`, `thumbb-1`), a face (`face-...`, with `faces` in the file: `open`, `shut`,
// `blink`, `wide`), and what swings on it (`hangs`).

import * as THREE from "three";
import type { Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import { swinging } from "../../../../../packages/shell/src/cinema/figure/cloth.ts";
import { copyOf } from "../../../../../packages/shell/src/cinema/figure/copy.ts";
import { elbows } from "../../../../../packages/shell/src/cinema/figure/elbows.ts";
import type { Stands } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { part, since, smooth } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { cornerOf, holderOf, meshesOf, settle } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import NEEDS from "../figures/needs.json" with { type: "json" };
import { sideOf, type Measure, type Pose, type Side } from "./pose.ts";

const { abs, max, min, sqrt, PI } = Math;
const V = THREE.Vector3, Q = THREE.Quaternion;
const BOTH: readonly Side[] = [0, 1], END = ["-1", "1"] as const;

/** The bones a body cannot do without: a build of the game stops at a file that lacks one (the shell's node/figures.ts). */
export const BONES: readonly string[] = NEEDS.joints;

/** How far a limb gives in its length for what it is to reach. */
const GIVES = { arm: 1.08, leg: 1.03 } as const;
const STRETCH = 0.992;
/** Where the middle of a palm is, of the way to the end of its bone. */
const PALM = 0.8;
/** How much of the turn of a hand about its arm the forearm goes along with. */
const TWISTS = 0.55;

type Curl = { readonly name: string; readonly on: string; readonly hand: Side; readonly finger: number; readonly about: THREE.Vector3; readonly most: number };
type Face = Readonly<Record<string, readonly number[]>>;
type Says = { readonly curls?: Readonly<Record<string, { readonly on: string; readonly about: readonly [number, number, number]; readonly most: number }>>; readonly faces?: Readonly<Record<string, Face>>; readonly tall?: number; /** The tip of its nose from its neck, in the file's own lengths. The line goes through it, and a copy with half the shapes has it elsewhere by a finger. */ readonly nose?: readonly [number, number, number] };
const saysOf = (scene: THREE.Object3D): Says => { const told = scene.userData as { readonly figure?: Says; readonly kit?: Says }; return told.figure ?? told.kit ?? {}; };

/** How a file stands in the drawn one's lengths: turned `front` degrees about its upright, and so large that its neck is `neck` off the ground, or, where that is not said, all of it `tall` high. */
export type Sized = { readonly tall: number; readonly front?: number; readonly neck?: number; /** How high the ankles are of the body the pose is worked out for, where that is another one. */ readonly ankle?: number };

export type Body = {
  readonly model: THREE.Group;
  readonly measure: Measure;
  /** Puts it in the pose; `time` is what swings on it goes by. */
  readonly wears: (pose: Pose, time: number) => void;
  /** Where one of its joints is now, in what it stands in; the middle of a palm, its mouth, the tip of its nose, and how it holds its head. */
  readonly at: (joint: string) => THREE.Vector3;
  readonly palm: (i: Side, into: THREE.Vector3) => THREE.Vector3;
  readonly mouth: (into: THREE.Vector3) => THREE.Vector3;
  readonly nose: (into: THREE.Vector3) => THREE.Vector3;
  readonly crown: THREE.Object3D;
  /** From where to where it reaches along `way` now, its cloth and its fingers reckoned on. */
  readonly reach: (way: THREE.Vector3) => readonly [from: number, to: number];
};

/** Part of the way from one direction to another, round and never through the middle. */
const swings = (from: THREE.Vector3, to: THREE.Vector3, w: number): THREE.Vector3 => from.applyQuaternion(part(new Q().setFromUnitVectors(from, to), w));
const flatten = (v: THREE.Vector3, along: THREE.Vector3): THREE.Vector3 => v.addScaledVector(along, -v.dot(along));
/** The turn that has a hand's fingers along `along` and its palm look to `palm`. */
const handed = (along: THREE.Vector3, palm: THREE.Vector3): THREE.Quaternion => {
  const z = flatten(palm.clone(), along).normalize();
  return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(along.clone().cross(z), along, z));
};

/** Where an elbow goes by itself, in the chest's own ways: back on an arm that hangs, down on one held out, out to its side on one that is up. Never the way the arm itself points, or it would turn about that from one picture to the next. */
function usual(i: Side, way: THREE.Vector3, into: THREE.Vector3): void {
  into.set(sideOf(i) * (0.45 + 0.6 * max(0, way.y)), -(1 - way.y * way.y), -(0.3 + 0.8 * max(0, -way.y)));
}

/** Stands a body in `place`, sized, its soles on the ground. */
export function embodied(figure: Figure, place: THREE.Object3D, sized: Sized): Body {
  const model = copyOf(figure), front = THREE.MathUtils.degToRad(sized.front ?? 0);
  const neckOf = (): number => { let y = 0; figure.scene.traverse((node) => { if (node.name === "crown") y = node.getWorldPosition(new V()).y; }); return y; };
  figure.scene.updateMatrixWorld(true);
  const size = sized.neck === undefined ? sized.tall / figure.tall : sized.neck / (neckOf() - figure.low);
  model.scale.setScalar(size);
  model.rotation.y = front;
  model.position.y = -figure.low * size;
  place.add(model);
  settle(place);

  const bones = new Map<string, THREE.Bone>();
  for (const mesh of meshesOf(model)) {
    mesh.frustumCulled = false;
    if (mesh instanceof THREE.SkinnedMesh) for (const bone of mesh.skeleton.bones) bones.set(bone.name, bone);
  }
  const wants = BONES.filter((name) => !bones.has(name));
  if (wants.length > 0) throw new Error(`a body of his has no bone ${wants.join(", ")}`);
  // Each bone is put where it stands by itself, so none hangs on another.
  for (const bone of bones.values()) model.attach(bone);
  const into = place.matrixWorld.clone().invert(), restOf = (bone: THREE.Object3D): Stands => {
    const at = new V(), turn = new Q();
    into.clone().multiply(bone.matrixWorld).decompose(at, turn, new V());
    return { at, turn };
  };
  const rest = new Map([...bones].map(([name, bone]) => [name, restOf(bone)])), now = new Map([...rest].map(([name, r]): [string, Stands] => [name, { at: r.at.clone(), turn: r.turn.clone() }]));
  const turned = model.quaternion.clone(), aback = turned.clone().invert(), inward = (model.updateMatrix(), model.matrix.clone().invert());
  // Between the feet, whichever way the painter had him stand.
  const middle = rest.get("body")!.at.clone().setY(0);
  for (const r of rest.values()) r.at.sub(middle);
  model.position.sub(middle);
  model.updateMatrix();
  inward.copy(model.matrix).invert();
  const at = (name: string): THREE.Vector3 => rest.get(name)!.at;
  const tipOf = (name: string): THREE.Vector3 => {
    const tip = (bones.get(name)!.userData as { readonly tip?: readonly [number, number, number] }).tip ?? [0, -0.1, 0];
    return new V(...tip).multiplyScalar(size).applyQuaternion(turned);
  };

  // ---- what it measures
  const told = saysOf(figure.scene).nose, face = told === undefined ? faceOf(model, place, rest.get("crown")!.at.clone().add(middle)) : faceAt(new V(...told).multiplyScalar(size).applyQuaternion(turned), figure.tall * size), palmLong = tipOf("fist1").length() * PALM;
  const measure: Measure = {
    tall: figure.tall * size, hips: at("body").clone(), neck: at("crown").clone(),
    shoulders: [at("sleeve-1").clone(), at("sleeve1").clone()],
    arm: [at("sleeve1").distanceTo(at("fore1")), at("fore1").distanceTo(at("fist1")), palmLong],
    thighs: [at("leg-1").clone(), at("leg1").clone()],
    leg: at("leg1").distanceTo(at("shin1")) + at("shin1").distanceTo(at("shoe1")), ankle: (at("shoe1").y + at("shoe-1").y) / 2,
    mouth: face.mouth, nose: face.nose,
  };
  const limb = (names: readonly [string, string, string]) => {
    const [p, r, s] = names.map(at) as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
    return { names, long: [p.distanceTo(r), r.distanceTo(s)] as const, ways: [r.clone().sub(p).normalize(), s.clone().sub(r).normalize()] as const };
  };
  const arms = BOTH.map((i) => limb([`sleeve${END[i]!}`, `fore${END[i]!}`, `fist${END[i]!}`])), legs = BOTH.map((i) => limb([`leg${END[i]!}`, `shin${END[i]!}`, `shoe${END[i]!}`]));

  // ---- its hands as the file has them: which way the fingers lie and which way the palm looks
  const says = saysOf(figure.scene), fingers: Curl[] = Object.entries(says.curls ?? {}).filter(([name, { on }]) => rest.has(name) && rest.has(on)).map(([name, { on, about, most }]) => ({
    name, on, hand: name.endsWith("-1") ? 0 : 1, finger: name.startsWith("thumb") ? 0 : 1 + min(3, Number(/\d/.exec(name)?.[0] ?? 0)), about: new V(...about).applyQuaternion(turned).normalize(), most,
  }));
  const hands = BOTH.map((i) => {
    const long = fingers.filter((f) => f.hand === i && f.finger > 0), along = tipOf(`fist${END[i]!}`).normalize(), palm = new V();
    for (const { about } of long) palm.add(about);
    // A finger shuts about a line across the hand: from that and the way the fingers lie, the palm. A file with none has a hand that hangs, its palm to his leg.
    if (palm.lengthSq() > 0) palm.normalize().cross(along); else palm.set(-sideOf(i), 0, -0.25);
    return { along, palm, frame: handed(along, palm), long: tipOf(`fist${END[i]!}`).length() * PALM };
  });
  const cloth = swinging(figure.hangs, bones, rest, now, { size, turned, tall: measure.tall, ground: 0 }), clear = elbows(now, measure.tall);
  const looks = says.faces ?? {}, features = [...bones.keys()].filter((name) => name.startsWith("face-")), looksTall = says.tall ?? 1;
  const ankles = sized.ankle ?? measure.ankle, given = new Map<string, number>(), larger = [1, 1];
  // What nothing here moves (a sword the painter gave him) is put away, or it would stand where it was painted while he goes on; figures.test.ts says so of a file that has any.
  const moved = new Set([...BONES, "hips", ...fingers.map((f) => f.name), ...features, ...Object.keys(figure.hangs).filter((name) => bones.has(name))]);
  for (const [name, bone] of bones) if (!moved.has(name)) { bone.scale.setScalar(1e-5); bones.delete(name); }

  const set = (name: string, where: THREE.Vector3, turn: THREE.Quaternion): void => { const n = now.get(name)!; n.at.copy(where); n.turn.copy(turn).multiply(rest.get(name)!.turn); };
  const p = new V(), s = new V(), way = new V(), aside = new V(), joint = new V(), along = new V(), palm = new V(), swung = new Q(), lower = new Q();

  /** Bends a limb from `from` to `to`, its middle joint out to `aside`; how far it has to give for that. */
  function bend({ names: [x, y], long, ways }: (typeof arms)[number], from: THREE.Vector3, to: THREE.Vector3, out: THREE.Vector3, base: THREE.Quaternion, gives: number, clears: string | null, time: number): THREE.Vector3 {
    way.copy(to).sub(from);
    const far = max(1e-6, way.length()), most = (long[0] + long[1]) * STRETCH, give = far > most ? min(gives, far / most) : 1, [l1, l2] = [long[0] * give, long[1] * give];
    way.divideScalar(far);
    const end = max(min(far, most * give), abs(l1 - l2) * 1.05), up = THREE.MathUtils.clamp((end * end + l1 * l1 - l2 * l2) / (2 * end), -l1, l1), off = sqrt(max(0, l1 * l1 - up * up));
    flatten(aside.copy(out), way);
    if (aside.lengthSq() < 1e-6) flatten(aside.set(0, -0.3, -1), way);
    aside.normalize();
    p.copy(from).addScaledVector(way, end);
    if (clears !== null && off > 0.012 * measure.tall) clear.clear(clears, { from, along: way, up, out: off, hand: p }, aside, time);
    joint.copy(from).addScaledVector(way, up).addScaledVector(aside, off);
    // Each part swings the shortest way from how it hangs on what is over it, so no cloth is wrung.
    swung.setFromUnitVectors(s.copy(ways[0]).applyQuaternion(base), way.copy(joint).sub(from).normalize()).multiply(base);
    set(x, from, swung);
    lower.setFromUnitVectors(s.copy(ways[1]).applyQuaternion(swung), way.copy(p).sub(joint).normalize()).multiply(swung);
    set(y, joint, lower);
    given.set(x, give).set(y, give);
    return p;
  }

  function wears(pose: Pose, time: number): void {
    const { hips, chest } = pose;
    set("body", hips.at, chest);
    if (rest.has("hips")) set("hips", s.copy(at("hips")).sub(measure.hips).applyQuaternion(hips.turn).add(hips.at), hips.turn);
    set("crown", s.copy(measure.neck).sub(measure.hips).applyQuaternion(chest).add(hips.at), pose.head);
    for (const i of BOTH) {
      const foot = pose.feet[i], [x, , z] = legs[i]!.names;
      const from = at(x).clone().sub(measure.hips).applyQuaternion(hips.turn).add(hips.at);
      // His thigh goes the way his knee does, not the way his chest leans.
      // Both stand on one floor, on soles of their own: one in thick shoes, one on bare feet.
      const ankle = new V().copy(foot.at).add(s.set(0, measure.ankle - ankles, 0));
      const end = bend(legs[i]!, from, ankle, pose.knees[i], hips.turn, GIVES.leg, null, time);
      set(z, end, foot.turn);
    }
    for (const i of BOTH) {
      const { names: [x, , z] } = arms[i]!, hand = pose.hands[i], own = hands[i]!, far = own.long * hand.large;
      const from = at(x).clone().sub(measure.hips).add(s.set(0, pose.shrug[i], 0)).applyQuaternion(chest).add(hips.at);
      const out = pose.elbows[i].clone();
      if (out.lengthSq() === 0) usual(i, s.copy(hand.at).sub(from).applyQuaternion(chest.clone().invert()).normalize(), out);
      out.applyQuaternion(chest);
      // Twice: his hand goes on the way his forearm points, and that points to his wrist.
      along.copy(hand.at).sub(from).normalize();
      const wrist = new V();
      for (let k = 0; k < 2; k++) {
        const w = hand.own;
        if (w > 0) swings(along, hand.along, w);
        wrist.copy(hand.at).addScaledVector(along, -far);
        const end = bend(arms[i]!, from, wrist, out, chest, GIVES.arm, x, time);
        wrist.copy(end);
        along.copy(end).sub(now.get(`fore${END[i]!}`)!.at).normalize();
      }
      natural(i, along, chest, palm);
      if (hand.bent !== 0) {
        s.copy(along).cross(flatten(palm.clone(), along).normalize());
        along.applyAxisAngle(s, hand.bent);
        palm.applyAxisAngle(s, hand.bent);
      }
      if (hand.own > 0) { swings(along, hand.along, hand.own); palm.lerp(hand.palm, hand.own); }
      const turn = handed(along, palm).multiply(own.frame.clone().invert());
      set(z, wrist, turn);
      // What the hand is turned about its arm the forearm goes along with half, so the wrist is not wrung.
      const fore = now.get(`fore${END[i]!}`)!, about = s.copy(wrist).sub(fore.at).normalize(), wrung = turn.clone().multiply(lowerOf(i, fore).invert());
      const by = 2 * Math.atan2(wrung.x * about.x + wrung.y * about.y + wrung.z * about.z, wrung.w), short = by > PI ? by - 2 * PI : by < -PI ? by + 2 * PI : by;
      fore.turn.premultiply(new Q().setFromAxisAngle(about, short * TWISTS));
      larger[i] = hand.large;
    }
    for (const f of fingers) {
      const over = now.get(f.on)!, by = since(rest.get(f.on)!, over), scale = larger[f.hand]!;
      now.get(f.name)!.at.copy(at(f.name)).sub(at(f.on)).multiplyScalar(scale).applyQuaternion(by).add(over.at);
      now.get(f.name)!.turn.copy(rest.get(f.name)!.turn).premultiply(by).premultiply(new Q().setFromAxisAngle(s.copy(f.about).applyQuaternion(by).normalize(), f.most * pose.hands[f.hand].shut[f.finger]!));
    }
    feature(pose);
    cloth(time);
    for (const [name, bone] of bones) {
      const { at: where, turn } = now.get(name)!;
      bone.position.copy(where).applyMatrix4(inward);
      bone.quaternion.copy(turn).premultiply(aback);
      const hand = /^(fist|curl|thumb)/.test(name) ? larger[name.endsWith("-1") ? 0 : 1]! : 1;
      bone.scale.set(hand, (given.get(name) ?? 1) * hand, hand);
    }
  }
  const lowerOf = (i: Side, fore: Stands): THREE.Quaternion => fore.turn.clone().multiply(rest.get(`fore${END[i]!}`)!.turn.clone().invert());

  /** Which way a palm looks when nobody says: to his leg on an arm that hangs, to the front of him on one that is up. */
  function natural(i: Side, along: THREE.Vector3, chest: THREE.Quaternion, into: THREE.Vector3): void {
    const up = along.dot(s.set(0, 1, 0).applyQuaternion(chest)), front = smooth((up + 0.15) / 0.85);
    into.set(-sideOf(i) * (1 - front), 0, front - 0.18 * (1 - front)).applyQuaternion(chest);
    if (flatten(aside.copy(into), along).lengthSq() < 0.02) into.set(0, 1, 0).applyQuaternion(chest);
  }

  /** His face, where the file has one: each feature from how it is painted, by how much of each of its faces he makes. */
  function feature(pose: Pose): void {
    if (features.length === 0) return;
    const crown = now.get("crown")!, by = since(rest.get("crown")!, crown), much: Readonly<Record<string, number>> = {
      open: min(1.2, max(0, pose.jaw)), shut: max(0, min(1, -pose.jaw)), blink: max(0, min(1, 1 - pose.eyes)), wide: max(0, min(1, (pose.eyes - 1) / 0.4)),
    };
    for (const name of features) {
      const r = rest.get(name)!, n = now.get(name)!, goes = new V(), turns = new THREE.Euler();
      for (const [face, w] of Object.entries(much)) {
        const to = looks[face]?.[name];
        if (to === undefined || w === 0) continue;
        goes.add(s.set(to[0]!, to[1]!, to[2]!).multiplyScalar(w * looksTall * size));
        turns.x += w * THREE.MathUtils.degToRad(to[3]!); turns.y += w * THREE.MathUtils.degToRad(to[4]!); turns.z += w * THREE.MathUtils.degToRad(to[5]!);
      }
      n.at.copy(r.at).sub(at("crown")).add(goes.applyQuaternion(turned)).applyQuaternion(by).add(crown.at);
      n.turn.copy(turned).multiply(new Q().setFromEuler(turns)).multiply(aback).premultiply(by).multiply(r.turn);
    }
  }

  const from = (offset: THREE.Vector3) => (into: THREE.Vector3): THREE.Vector3 => { const crown = now.get("crown")!; return into.copy(offset).applyQuaternion(since(rest.get("crown")!, crown)).add(crown.at); };
  /** How far each bone's own part stands out round it, so that the reach is asked of a dozen joints and not of twenty thousand corners. */
  const broad = [["crown", 0.13], ["sleeve-1", 0.07], ["sleeve1", 0.07], ["fore-1", 0.06], ["fore1", 0.06], ["fist-1", 0.12], ["fist1", 0.12], ["shoe-1", 0.13], ["shoe1", 0.13], ["shin-1", 0.07], ["shin1", 0.07], ["body", 0.13]] as const;
  return {
    model, measure, wears, crown: bones.get("crown")!,
    at: (name) => now.get(name)!.at,
    palm: (i, into) => { const fist = now.get(`fist${END[i]!}`)!; return into.copy(hands[i]!.along).multiplyScalar(hands[i]!.long * larger[i]!).applyQuaternion(since(rest.get(`fist${END[i]!}`)!, fist)).add(fist.at); },
    mouth: from(measure.mouth), nose: from(measure.nose),
    reach: (way) => broad.reduce<[number, number]>(([left, right], [name, wide]) => { const x = now.get(name)!.at.dot(way); return [min(left, x - wide * measure.tall), max(right, x + wide * measure.tall)]; }, [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]),
  };
}

/** Where his nose and his mouth are, from his neck: the foremost of what hangs on his crown, in the middle third of his head. */
function faceOf(model: THREE.Object3D, place: THREE.Object3D, neck: THREE.Vector3): { readonly nose: THREE.Vector3; readonly mouth: THREE.Vector3 } {
  const into = place.matrixWorld.clone().invert(), at = new V(), all: THREE.Vector3[] = [];
  for (const mesh of meshesOf(model)) for (let i = 0; i < mesh.geometry.getAttribute("position").count; i += 2) if (holderOf(mesh, i) === "crown") all.push(cornerOf(mesh, i, at).clone().applyMatrix4(into));
  const top = max(...all.map((v) => v.y)), low = min(...all.map((v) => v.y)), high = top - low;
  const nose = all.filter((v) => v.y > low + 0.4 * high && v.y < low + 0.68 * high && abs(v.x - neck.x) < 0.25 * high).reduce((best, v) => (v.z > best.z ? v : best), new V(neck.x, low + high / 2, neck.z));
  return faceAt(nose.sub(neck), high / HEAD);
}
/** How high a head is, a share of him. */
const HEAD = 0.15;
const faceAt = (nose: THREE.Vector3, tall: number): { readonly nose: THREE.Vector3; readonly mouth: THREE.Vector3 } => ({ nose, mouth: nose.clone().add(new V(0, -0.14 * HEAD * tall, -0.05 * HEAD * tall)) });
/** Where a file's nose is, for its maker to write into it (`nose` above). */
export function noseOf(figure: Figure): readonly [number, number, number] {
  figure.scene.updateMatrixWorld(true);
  const neck = new V(), at = figure.scene.getObjectByName("crown")!;
  at.getWorldPosition(neck);
  return faceOf(figure.scene, new THREE.Group(), neck).nose.toArray();
}
