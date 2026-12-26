// One of his paws by itself, for the cards on which no more of him is to be seen (../hands.ts has where each is held): cut
// out of the body in his file as a pose has it, so the fingers, the pads and the fur are his own. It is a shape that stands
// still: its bones are done with, but for one that carries all of it, by which his fur hangs on it.

import * as THREE from "three";
import { meshesOf, type Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import { embodied, handed, type Body } from "./bones.ts";
import { faceAs } from "./faces.ts";
import { finest } from "./fur-much.ts";
import { furred, growsOn } from "./fur.ts";
import { HIM, type PawAt, type Paws } from "./man.ts";
import { poseOf, sideOf, type Pose, type Side } from "./pose.ts";

const V = THREE.Vector3;
/** Of all the fur on him so much is on one arm. */
const SHARE = 0.2;

type Stand = { readonly body: Body; readonly place: THREE.Group; readonly pose: Pose };
const stands = new WeakMap<Figure, Stand>();
/** Him, whom nobody sees, to be posed for each. */
function standOf(file: Figure): Stand {
  const had = stands.get(file);
  if (had !== undefined) return had;
  const place = new THREE.Group(), body = embodied(file, place, { tall: HIM.tall, front: HIM.front }), pose = poseOf(), { measure } = body;
  pose.hips.at.copy(measure.hips);
  for (const i of [0, 1] as const) pose.feet[i].at.set(measure.thighs[i].x, measure.ankle, 0);
  const made = { body, place, pose };
  stands.set(file, made);
  return made;
}

/** What is cut out of him for `at`, and the fur that stands on it, a little at a time. */
function* cutting(file: Figure, at: PawAt): Generator<void, void> {
  const stand = standOf(file);
  yield;
  const cut = cutFrom(stand, file, at);
  known.set(file, (known.get(file) ?? new Map<PawAt, Cut>()).set(at, cut));
  yield;
  for (const { shape } of cut.parts) yield* growsOn(shape, file, Math.round(finest() * SHARE));
}
/** Those that are on their way (`pawSteps`). */
const coming = new WeakMap<Figure, Map<PawAt, Generator<void, void>>>();
const comes = (file: Figure, at: PawAt): Generator<void, void> => {
  const all = coming.get(file) ?? new Map<PawAt, Generator<void, void>>(), one = all.get(at) ?? cutting(file, at);
  coming.set(file, all.set(at, one));
  return one;
};
/** So long one of the steps takes, ms, and so many of them there are: enough where the page is quick, and the last of it is done as the paw is held. */
const STEP = 5, STEPS = 12;
/** The work of a paw in pieces, each done in a moment the page has for it. */
const pawSteps = (file: Figure, at: PawAt): readonly (() => void)[] => Array.from({ length: STEPS }, () => () => {
  const all = comes(file, at);
  for (const since = performance.now(); performance.now() - since < STEP; ) if (all.next().done === true) return;
});

/** A paw as `at` has it, in the lengths `at` is in. */
function pawOf(file: Figure, at: PawAt): THREE.Group {
  const all = comes(file, at);
  while (all.next().done !== true);
  const had = known.get(file)!.get(at)!, group = new THREE.Group();
  for (const { name, shape, of, says } of had.parts) {
    const bone = new THREE.Bone(), skin = new THREE.SkinnedMesh(shape, of.clone());
    skin.material.onBeforeCompile = of.onBeforeCompile;
    skin.name = name;
    Object.assign(skin.userData, says);
    // His fur hangs on the bone of his hips (fur.ts).
    bone.name = "body";
    skin.add(bone);
    skin.updateMatrixWorld(true);
    skin.bind(new THREE.Skeleton([bone]));
    skin.frustumCulled = false;
    group.add(skin);
  }
  furred(group, file, true, SHARE);
  group.scale.setScalar(had.size);
  group.position.set(...at.at);
  return new THREE.Group().add(group);
}

/** What is cut out of him for one of them, for as often as it is held. */
type Cut = { readonly parts: readonly { readonly name: string; readonly shape: THREE.BufferGeometry; readonly of: THREE.Material; readonly says: object }[]; readonly size: number };
const known = new WeakMap<Figure, Map<PawAt, Cut>>();
function cutFrom(stand: Stand, file: Figure, at: PawAt): Cut {
  if (at.head === true) return headFrom(stand, file, at.long);
  const { body, place, pose } = stand;
  const { measure } = body, i: Side = at.side, hand = pose.hands[i];
  // Held out to his side with its palm to us; how his arm comes to it is asked for as it will be seen, so that is turned back into here.
  const along = new V(sideOf(i), 0, 0), palm = new V(0, 0, 1), wants = handed(new V(...at.along).normalize(), new V(...at.palm).normalize()), turn = wants.clone().multiply(handed(along, palm).invert());
  const arm = new V(...(at.arm ?? at.along)).normalize().applyQuaternion(turn.clone().invert()), long = measure.arm[2];
  hand.along.copy(along);
  hand.palm.copy(palm);
  hand.own = 1;
  hand.large = 1;
  hand.at.copy(measure.shoulders[i]).addScaledVector(arm, (measure.arm[0] + measure.arm[1]) * 0.985).addScaledVector(along, long);
  for (let k = 0; k < 5; k++) hand.shut[k] = typeof at.shut === "number" ? at.shut : at.shut[k]!;
  body.wears(pose, faceAs("grin"), 0, new V());
  place.updateMatrixWorld(true);
  const from = body.palm(i, new V()), size = measure.tall / file.tall;
  // From where he stands into the picture: its palm where it is asked for, as large as it is asked for.
  const into = new THREE.Matrix4().makeRotationFromQuaternion(turn).multiply(new THREE.Matrix4().makeScale(1 / size, 1 / size, 1 / size)).multiply(new THREE.Matrix4().makeTranslation(-from.x, -from.y, -from.z)), keeps = new RegExp(`^(fist|curl\\d[ab]|thumbb?|fore${at.sleeve === false ? "" : "|sleeve"})${sideOf(i)}$`);
  return { parts: partsOf(body, into, keeps), size: (at.long * size) / (long * REACH) };
}
/** What of him hangs on the bones `keeps` names, laid by `into`. */
const partsOf = (body: Body, into: THREE.Matrix4, keeps: RegExp): Cut["parts"] => meshesOf(body.model).flatMap((mesh) => {
  if (!(mesh instanceof THREE.SkinnedMesh) || mesh.name === "fur") return [];
  const cut = cutOut(mesh, into, (bone) => keeps.test(bone));
  return cut === null ? [] : [{ name: mesh.name, shape: cut, of: [mesh.material].flat()[0]!, says: mesh.userData }];
});
/** His head as he grins at us, the middle of his face in the middle, `wide` across. */
function headFrom({ body, place, pose }: Stand, file: Figure, wide: number): Cut {
  body.wears(pose, faceAs("grin"), 0, new V());
  place.updateMatrixWorld(true);
  const middle = body.eyes(new V()).lerp(body.mouth(new V()), 0.5), size = body.measure.tall / file.tall;
  const into = new THREE.Matrix4().makeScale(1 / size, 1 / size, 1 / size).multiply(new THREE.Matrix4().makeTranslation(-middle.x, -middle.y, -middle.z));
  return { parts: partsOf(body, into, /^(crown|face-.*|hang-quiff)$/), size: (wide * size) / (2 * body.measure.head.wide) };
}
/** From his wrist to the tips of his fingers, of the way to the middle of his palm. */
const REACH = 1.75;

/** The corners of a mesh that hang on what is kept, where its bones have them, laid by `into`; null where there are none. */
function cutOut(mesh: THREE.SkinnedMesh, into: THREE.Matrix4, keeps: (bone: string) => boolean): THREE.BufferGeometry | null {
  const from = mesh.geometry as THREE.BufferGeometry, list = from.getIndex()!, held = new Map<number, boolean>(), to = new Map<number, number>(), index: number[] = [];
  const names = mesh.skeleton.bones.map((bone) => keeps(bone.name)), { skinIndex: on, skinWeight: by } = from.attributes;
  // By the bone that holds most of it.
  const kept = (k: number): boolean => { const had = held.get(k); if (had !== undefined) return had; let best = 0; for (let c = 1; c < 4; c++) if (by!.getComponent(k, c) > by!.getComponent(k, best)) best = c; const is = names[on!.getComponent(k, best)]!; held.set(k, is); return is; };
  for (let t = 0; t < list.count; t += 3) {
    const abc = [list.getX(t), list.getX(t + 1), list.getX(t + 2)];
    if (!abc.every(kept)) continue;
    for (const k of abc) { if (!to.has(k)) to.set(k, to.size); index.push(to.get(k)!); }
  }
  if (to.size === 0) return null;
  const out = new THREE.BufferGeometry().setIndex(index), n = to.size, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), at = new V(), way = new V(), bent = new THREE.Matrix4(), one = new THREE.Matrix4(), all = into.clone().multiply(mesh.matrixWorld), { skinIndex, skinWeight, _fur: fur } = from.attributes, { bones, boneInverses } = mesh.skeleton;
  const of = bones.map((bone, k) => new THREE.Matrix4().copy(mesh.bindMatrixInverse).multiply(bone.matrixWorld).multiply(boneInverses[k]!).multiply(mesh.bindMatrix)), lies = fur === undefined ? null : new Float32Array(n * 4);
  for (const [k, i] of to) {
    bent.elements.fill(0);
    for (let c = 0; c < 4; c++) { const much = skinWeight!.getComponent(k, c); if (much !== 0) of[skinIndex!.getComponent(k, c)]!.elements.forEach((v, e) => { bent.elements[e]! += much * v; }); }
    one.multiplyMatrices(all, bent);
    at.fromBufferAttribute(from.getAttribute("position"), k).applyMatrix4(one).toArray(position, i * 3);
    way.fromBufferAttribute(from.getAttribute("normal"), k).transformDirection(one).toArray(normal, i * 3);
    if (lies === null) continue;
    way.set(fur!.getX(k), fur!.getY(k), fur!.getZ(k));
    if (way.lengthSq() > 1e-6) way.transformDirection(one);
    lies.set([way.x, way.y, way.z, fur!.getW(k)], i * 4);
  }
  const alone = (name: string, data: Float32Array, size: number): void => void out.setAttribute(name, new THREE.BufferAttribute(data, size));
  alone("position", position, 3);
  alone("normal", normal, 3);
  if (lies !== null && lies.some((v, k) => k % 4 === 3 && v > 0)) alone("_fur", lies, 4);
  // Whatever else its corners carry goes along as it is (where its picture is, and the plain plate's colours).
  for (const [name, had] of Object.entries(from.attributes)) {
    if (out.getAttribute(name) !== undefined || /^skin|^_fur$|^furOut$/.test(name)) continue;
    const data = new Float32Array(n * had.itemSize);
    for (const [k, i] of to) for (let c = 0; c < had.itemSize; c++) data[i * had.itemSize + c] = had.getComponent(k, c);
    alone(name, data, had.itemSize);
  }
  out.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint16Array(n * 4), 4));
  out.setAttribute("skinWeight", new THREE.BufferAttribute(Float32Array.from({ length: n * 4 }, (_, k) => (k % 4 === 0 ? 1 : 0)), 4));
  return out;
}

export const paws: Paws = { held: pawOf, steps: pawSteps };
