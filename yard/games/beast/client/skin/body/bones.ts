// The Beast's body, out of a file (skin/figures/beast.glb): its bones put where a pose has his joints (pose.ts).
//
// The bones it has to have are the workshop's: `body` (hips to neck), `crown`, and on either side (-1 the picture's left, and
// 1) `sleeve`, `fore`, `fist`, `leg`, `shin`, `shoe`. What else it may have: `hips`, fingers (`curl0a-1` ... `curl3b-1`,
// the first finger to the little one, `thumb-1`, `thumbb-1`), a face (`face-...`, with `faces` in the file; faces.ts names
// them), eyes that turn (`face-eye1`, `face-eye-1`), a `belly` and a `hood` that come late, and what swings on him (`hangs`).

import * as THREE from "three";
import type { Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import { swinging } from "../../../../../packages/shell/src/cinema/figure/cloth.ts";
import { copyOf } from "../../../../../packages/shell/src/cinema/figure/copy.ts";
import { elbows } from "../../../../../packages/shell/src/cinema/figure/elbows.ts";
import type { Stands } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { part, since, smooth } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { cornerOf, holderOf, meshesOf, settle } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import NEEDS from "../figures/needs.json" with { type: "json" };
import { MOUTHS, lipsOf, type Face as Shows } from "./faces.ts";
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
/** What of him comes late. */
const LATE = /^(hang-)?(belly|hood)/;
/** How far his trunk gives as his belly comes after him, at the most, where the file has no belly of its own: as a share. */
const WOBBLES = 0.045;
/** What of his face is his mouth, and what of that his round lips lie on, turned away behind it (faces.ts `lipsOf`). */
const MOUTH = /^face-(jaw|teeth|tongue|chin|lip|mouth)/, RING = "face-tongue";
/** How wide and how high that ring is as it begins to open out of a line, of all of it. */
const OPENS = { wide: 0.86, high: 0.09 } as const;
/** How much of the turn of a hand about its arm the forearm goes along with. */
const TWISTS = 0.55;

type Curl = { readonly name: string; readonly on: string; readonly hand: Side; readonly finger: number; readonly about: THREE.Vector3; readonly most: number };
/** How far each feature goes from how it is painted: a way in his heights, and turns in degrees. */
type Features = Readonly<Record<string, readonly number[]>>;
type P = readonly [number, number, number];
/** Where the tip of his nose, his mouth and the middle between his eyes are, from his neck, in the file's own lengths, for a file whose shape does not say it (`placesOf`). */
type Told = { readonly nose?: P; readonly mouth?: P; readonly eyes?: P };
type Says = Told & { readonly curls?: Readonly<Record<string, { readonly on: string; readonly about: P; readonly most: number }>>; readonly faces?: Readonly<Record<string, Features>>; readonly tall?: number };
const saysOf = (scene: THREE.Object3D): Says => { const told = scene.userData as { readonly figure?: Says; readonly kit?: Says }; return told.figure ?? told.kit ?? {}; };

/** How a file stands in the drawn one's lengths: turned `front` degrees about its upright, and `tall` high from its soles to its highest. */
export type Sized = { readonly tall: number; readonly front?: number };
/** How far his belly and his hood are behind the rest of him, in the lengths he stands in. */
export type Late = THREE.Vector3;

export type Body = {
  readonly model: THREE.Group;
  readonly measure: Measure;
  /** Puts it in the pose and the face; `time` is what swings on it goes by, `late` how far his belly is behind him. */
  readonly wears: (pose: Pose, face: Shows, time: number, late: Late) => void;
  /** Where one of its joints is now, in what it stands in; the middle of a palm, its mouth, the tip of its nose, and how it holds its head. */
  readonly at: (joint: string) => THREE.Vector3;
  readonly palm: (i: Side, into: THREE.Vector3) => THREE.Vector3;
  readonly mouth: (into: THREE.Vector3) => THREE.Vector3;
  readonly nose: (into: THREE.Vector3) => THREE.Vector3;
  /** The middle between his eyes, and how his head is turned from facing us. */
  readonly eyes: (into: THREE.Vector3) => THREE.Vector3;
  readonly facing: (into: THREE.Quaternion) => THREE.Quaternion;
};

/** Part of the way from one direction to another, round and never through the middle. */
const swings = (from: THREE.Vector3, to: THREE.Vector3, w: number): THREE.Vector3 => from.applyQuaternion(part(new Q().setFromUnitVectors(from, to), w));
const flatten = (v: THREE.Vector3, along: THREE.Vector3): THREE.Vector3 => v.addScaledVector(along, -v.dot(along));
/** The turn that has a hand's fingers along `along` and its palm look to `palm`. */
export const handed = (along: THREE.Vector3, palm: THREE.Vector3): THREE.Quaternion => {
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
  figure.scene.updateMatrixWorld(true);
  const size = sized.tall / figure.tall;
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
  if (wants.length > 0) throw new Error(`his body has no bone ${wants.join(", ")}`);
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
  const says = saysOf(figure.scene), own = (at: P | undefined): THREE.Vector3 | undefined => (at === undefined ? undefined : new V(...at).multiplyScalar(size).applyQuaternion(turned));
  const asked = `${size} ${front}`, had = known.get(figure), seen = had?.asked === asked ? had.places : placesOf(model, place, middle, at);
  known.set(figure, { asked, places: seen });
  const fingersOf = Object.keys(says.curls ?? {}).filter((name) => /^curl\da1$/.test(name) && bones.has(name)).length;
  const eyeAt = ["face-eye-1", "face-eye1"].filter((name) => rest.has(name)).map(at), looked = eyeAt.length === 2 ? eyeAt[0]!.clone().add(eyeAt[1]!).multiplyScalar(0.5).sub(at("crown")) : undefined;
  const nose = own(says.nose) ?? seen.nose, high = seen.head.high;
  const measure: Measure = {
    tall: figure.tall * size, hips: at("body").clone(), neck: at("crown").clone(),
    shoulders: [at("sleeve-1").clone(), at("sleeve1").clone()],
    arm: [at("sleeve1").distanceTo(at("fore1")), at("fore1").distanceTo(at("fist1")), tipOf("fist1").length() * PALM],
    thighs: [at("leg-1").clone(), at("leg1").clone()],
    leg: at("leg1").distanceTo(at("shin1")) + at("shin1").distanceTo(at("shoe1")), ankle: (at("shoe1").y + at("shoe-1").y) / 2,
    nose, mouth: own(says.mouth) ?? nose.clone().add(new V(0, -0.2 * high, -0.12 * high)), eyes: own(says.eyes) ?? looked ?? nose.clone().add(new V(0, 0.17 * high, -0.2 * high)),
    trunk: seen.trunk, head: seen.head, fingers: fingersOf,
  };
  const limb = (names: readonly [string, string, string]) => {
    const [p, r, s] = names.map(at) as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
    return { names, long: [p.distanceTo(r), r.distanceTo(s)] as const, ways: [r.clone().sub(p).normalize(), s.clone().sub(r).normalize()] as const };
  };
  const arms = BOTH.map((i) => limb([`sleeve${END[i]!}`, `fore${END[i]!}`, `fist${END[i]!}`])), legs = BOTH.map((i) => limb([`leg${END[i]!}`, `shin${END[i]!}`, `shoe${END[i]!}`]));

  // ---- its hands as the file has them: which way the fingers lie and which way the palm looks
  const fingers: Curl[] = Object.entries(says.curls ?? {}).filter(([name, { on }]) => rest.has(name) && rest.has(on)).map(([name, { on, about, most }]) => ({
    name, on, hand: name.endsWith("-1") ? 0 : 1, finger: name.startsWith("thumb") ? 0 : 1 + min(3, Number(/\d/.exec(name)?.[0] ?? 0)), about: new V(...about).applyQuaternion(turned).normalize(), most,
  }));
  const hands = BOTH.map((i) => {
    const long = fingers.filter((f) => f.hand === i && f.finger > 0), along = tipOf(`fist${END[i]!}`).normalize(), palm = new V();
    for (const { about } of long) palm.add(about);
    // A finger shuts about a line across the hand: from that and the way the fingers lie, the palm. A file with none has a hand that hangs, its palm to his leg.
    if (palm.lengthSq() > 0) palm.normalize().cross(along); else palm.set(-sideOf(i), 0, -0.25);
    return { along, palm, frame: handed(along, palm), long: tipOf(`fist${END[i]!}`).length() * PALM };
  });
  const cloth = swinging(figure.hangs, bones, rest, now, { size, turned, tall: measure.tall, ground: 0 }), clear = elbows(now, measure.tall, { trunk: (0.75 * (measure.trunk.wide + measure.trunk.front)) / 2 / measure.tall, thigh: 0.1, arm: 0.045 });
  const looks = says.faces ?? {}, features = [...bones.keys()].filter((name) => name.startsWith("face-")), looksTall = says.tall ?? 1;
  const given = new Map<string, number>(), larger = [1, 1];
  /** How far the ring of his "oh" is open, null while it waits. */
  let round: number | null = null;
  // His belly and his hood come after him, by bones of their own where the file has them.
  const comes = [...bones.keys()].filter((name) => LATE.test(name)), onTrunk = comes.filter((name) => figure.hangs[name] === undefined);
  // What nothing here moves (a thing the painter gave him) is put away, or it would stand where it was painted while he goes on.
  const moved = new Set([...BONES, "hips", ...comes, ...fingers.map((f) => f.name), ...features, ...Object.keys(figure.hangs).filter((name) => bones.has(name))]);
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

  /** Which way a forearm points whose hand goes on straight from it, its palm at `to`. */
  function straight({ long }: (typeof arms)[number], from: THREE.Vector3, to: THREE.Vector3, out: THREE.Vector3, hand: number, into: THREE.Vector3): void {
    way.copy(to).sub(from);
    const l1 = long[0], l2 = long[1] + hand, far = max(1e-6, way.length()), end = THREE.MathUtils.clamp(far, abs(l1 - l2) * 1.05, (l1 + l2) * STRETCH);
    way.divideScalar(far);
    const up = (end * end + l1 * l1 - l2 * l2) / (2 * end), off = sqrt(max(0, l1 * l1 - up * up));
    flatten(aside.copy(out), way);
    if (aside.lengthSq() < 1e-6) flatten(aside.set(0, -0.3, -1), way);
    into.copy(way).multiplyScalar(end - up).addScaledVector(aside.normalize(), -off).normalize();
  }

  function wears(pose: Pose, face: Shows, time: number, late: Late): void {
    const { hips, chest } = pose;
    set("body", hips.at, chest);
    if (rest.has("hips")) set("hips", s.copy(at("hips")).sub(measure.hips).applyQuaternion(hips.turn).add(hips.at), hips.turn);
    set("crown", s.copy(measure.neck).sub(measure.hips).applyQuaternion(chest).add(hips.at).add(way.set(0, pose.nape, 0)), pose.head);
    for (const i of BOTH) {
      const foot = pose.feet[i], [x, , z] = legs[i]!.names;
      const from = at(x).clone().sub(measure.hips).applyQuaternion(hips.turn).add(hips.at);
      // His thigh goes the way his knee does, not the way his chest leans.
      const end = bend(legs[i]!, from, new V().copy(foot.at), pose.knees[i], hips.turn, GIVES.leg, null, time);
      set(z, end, foot.turn);
    }
    for (const i of BOTH) {
      const { names: [x, , z] } = arms[i]!, hand = pose.hands[i], own = hands[i]!, far = own.long * hand.large;
      const from = at(x).clone().sub(measure.hips).add(s.set(0, pose.shrug[i], 0)).applyQuaternion(chest).add(hips.at);
      const out = pose.elbows[i].clone();
      if (out.lengthSq() === 0) usual(i, s.copy(hand.at).sub(from).applyQuaternion(chest.clone().invert()).normalize(), out);
      out.applyQuaternion(chest);
      // His hand goes on the way his forearm points, and that points to his palm: as if the two were one piece, his elbow where it goes by itself.
      straight(arms[i]!, from, hand.at, out, far, along);
      if (hand.own > 0) swings(along, hand.along, hand.own);
      const wrist = new V().copy(hand.at).addScaledVector(along, -far);
      wrist.copy(bend(arms[i]!, from, wrist, out, chest, GIVES.arm, x, time));
      along.copy(wrist).sub(now.get(`fore${END[i]!}`)!.at).normalize();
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
    feature(face);
    for (const name of onTrunk) follows(name, "body");
    cloth(time);
    for (const name of comes) now.get(name)!.at.addScaledVector(late, name.includes("belly") ? 1 : 0.6);
    const gives = comes.some((name) => name.includes("belly")) ? 0 : max(-WOBBLES, min(WOBBLES, late.y / measure.tall));
    for (const [name, bone] of bones) {
      const { at: where, turn } = now.get(name)!;
      bone.position.copy(where).applyMatrix4(inward);
      bone.quaternion.copy(turn).premultiply(aback);
      const hand = /^(fist|curl|thumb)/.test(name) ? larger[name.endsWith("-1") ? 0 : 1]! : 1;
      bone.scale.set(hand, (given.get(name) ?? 1) * hand, hand);
      if (name === "body") bone.scale.set(1 - 0.6 * gives, 1 + gives, 1 - 0.6 * gives);
      if (name === RING && round !== null) bone.scale.set(OPENS.wide + (1 - OPENS.wide) * round, OPENS.high + (1 - OPENS.high) * round, 1);
    }
  }
  const lowerOf = (i: Side, fore: Stands): THREE.Quaternion => fore.turn.clone().multiply(rest.get(`fore${END[i]!}`)!.turn.clone().invert());

  /** Which way a palm looks when nobody says: to his leg on an arm that hangs, to the front of him on one that is up. */
  function natural(i: Side, along: THREE.Vector3, chest: THREE.Quaternion, into: THREE.Vector3): void {
    const up = along.dot(s.set(0, 1, 0).applyQuaternion(chest)), front = smooth((up + 0.15) / 0.85);
    into.set(-sideOf(i) * (1 - front), 0, front - 0.18 * (1 - front)).applyQuaternion(chest);
    if (flatten(aside.copy(into), along).lengthSq() < 0.02) into.set(0, 1, 0).applyQuaternion(chest);
  }

  /** Has a bone go along with another as if it were a part of it. */
  function follows(name: string, over: string): void {
    const o = now.get(over)!, r = rest.get(over)!, by = since(r, o), n = now.get(name)!;
    n.at.copy(at(name)).sub(r.at).applyQuaternion(by).add(o.at);
    n.turn.copy(rest.get(name)!.turn).premultiply(by);
  }

  /** His face, where the file has one: each feature from how it is painted, by how much of each of its faces he makes, his lids over that, and his eyes on what he looks at. */
  function feature(face: Shows): void {
    if (features.length === 0) return;
    const crown = now.get("crown")!, by = since(rest.get("crown")!, crown), six = [0, 0, 0, 0, 0, 0], lips = lipsOf(face);
    const adds = (to: readonly number[] | undefined, w: number): void => { if (to !== undefined && w !== 0) for (let k = 0; k < 6; k++) six[k]! += w * to[k]!; };
    round = lips.ring;
    for (const name of features) {
      six.fill(0);
      const isMouth = MOUTH.test(name), out = name === RING && lips.ring !== null;
      for (const mouth of MOUTHS) adds(looks[mouth]?.[name], !isMouth ? face[mouth] : mouth === "oh" ? (out ? 1 : lips.ring === null ? 0 : 1 - lips.line) : face[mouth] * lips.others);
      if (isMouth && !out) adds((looks["line"] ?? looks["small"])?.[name], lips.line);
      for (const lids of ["blink", "wink"] as const) {
        const to = looks[lids]?.[name], w = face[lids];
        if (to !== undefined && w !== 0) for (let k = 0; k < 6; k++) six[k]! += w * (to[k]! - six[k]!);
      }
      const r = rest.get(name)!, n = now.get(name)!, eye = /^face-eye/.test(name), RAD = PI / 180;
      s.set(six[0]!, six[1]!, six[2]!).multiplyScalar(looksTall * size).applyQuaternion(turned);
      n.at.copy(r.at).sub(at("crown")).add(s).applyQuaternion(by).add(crown.at);
      n.turn.copy(turned).multiply(new Q().setFromEuler(new THREE.Euler(six[3]! * RAD, six[4]! * RAD, six[5]! * RAD))).multiply(aback);
      // His eyes turn about his own upright, whichever way the painter had his head.
      if (eye) n.turn.premultiply(new Q().setFromEuler(new THREE.Euler(-face.up, face.aside, 0, "YXZ")));
      n.turn.premultiply(by).multiply(r.turn);
    }
  }

  const from = (offset: THREE.Vector3) => (into: THREE.Vector3): THREE.Vector3 => { const crown = now.get("crown")!; return into.copy(offset).applyQuaternion(since(rest.get("crown")!, crown)).add(crown.at); };
  return {
    model, measure, wears,
    at: (name) => now.get(name)!.at,
    palm: (i, into) => { const fist = now.get(`fist${END[i]!}`)!; return into.copy(hands[i]!.along).multiplyScalar(hands[i]!.long * larger[i]!).applyQuaternion(since(rest.get(`fist${END[i]!}`)!, fist)).add(fist.at); },
    mouth: from(measure.mouth), nose: from(measure.nose), eyes: from(measure.eyes),
    facing: (into) => into.copy(since(rest.get("crown")!, now.get("crown")!)),
  };
}

type Places = { readonly nose: THREE.Vector3; readonly trunk: Measure["trunk"]; readonly head: Measure["head"] };
/** What was read off a file's shape, for every time he is stood up again: a tenth of a second's work, and a fight begins with it. */
const known = new WeakMap<Figure, { readonly asked: string; readonly places: Places }>();
/** The same for a file made of another, whose build it has (print.ts). */
export function sameBuild(of: Figure, as: Figure): void { const had = known.get(of); if (had !== undefined) known.set(as, had); }

/** The share `k` of the way through a row of numbers, from the least to the greatest. */
const ranked = (all: number[], k: number): number => (all.length === 0 ? 0 : all.sort((a, b) => a - b)[Math.floor(k * (all.length - 1))]!);

/**
 * What his shape says of him: how broad and how thick his trunk is, how broad and high his head, and where his nose is, the
 * foremost of the middle of his face. His horns, a few corners of many, are no part of his height here.
 */
function placesOf(model: THREE.Object3D, place: THREE.Object3D, middle: THREE.Vector3, joint: (name: string) => THREE.Vector3): Places {
  const into = place.matrixWorld.clone().invert(), at = new V(), trunk: THREE.Vector3[] = [], head: THREE.Vector3[] = [], neck = joint("crown"), hips = joint("body");
  for (const mesh of meshesOf(model)) for (let i = 0; i < mesh.geometry.getAttribute("position").count; i += 2) {
    const on = holderOf(mesh, i);
    if (on !== "crown" && on !== "body" && !/^face|belly/.test(on)) continue;
    (on === "crown" || on.startsWith("face") ? head : trunk).push(cornerOf(mesh, i, at).clone().applyMatrix4(into).sub(middle));
  }
  const sides = (all: readonly THREE.Vector3[], x: number, k: number): number => ranked(all.map((v) => abs(v.x - x)), k);
  const high = ranked(head.map((v) => v.y - neck.y), 0.95), wide = sides(head.filter((v) => v.y - neck.y < 0.6 * high), neck.x, 0.95);
  const nose = head.filter((v) => v.y > neck.y + 0.25 * high && v.y < neck.y + 0.68 * high && abs(v.x - neck.x) < 0.3 * wide).reduce((best, v) => (v.z > best.z ? v : best), neck.clone().add(new V(0, 0.45 * high, 0))).clone();
  nose.x = neck.x;
  const fallen = 0.05 * (neck.y - hips.y);
  return { nose: nose.sub(neck), head: { wide: max(wide, fallen), high: max(high, fallen) }, trunk: { wide: max(fallen, sides(trunk, hips.x, 0.96)), front: max(fallen, ranked(trunk.map((v) => v.z - hips.z), 0.96)), back: max(fallen, -ranked(trunk.map((v) => v.z - hips.z), 0.04)) } };
}
