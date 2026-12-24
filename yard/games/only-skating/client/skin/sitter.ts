import * as T from 'three';
import { cornerOf, holderOf, meshesOf, settle } from '../../../../packages/shell/src/cinema/figure/read.ts';
import type { Told } from '../../../../packages/shell/src/stage/director.ts';
import { DRAWN_SHARE, FEET_DROP, heroGodsOf } from '../shape.tsx';
import { HELD } from '../blows.ts';
import { BODIES, aboardOf, whoseBody, type Body, type BodyId } from '../bodies.ts';
import { DIE } from './below/names.ts';
import { makeCast, type Cast } from './cast.ts';
import { embodied, manned, stoodAlone } from './figures.ts';
import { EYES, given } from './given.ts';
import { join } from './limbs.ts';
import { buildAt, group, type Pt } from './materials.ts';
import type { Step } from './palette.ts';
import type { Move } from './poses.ts';
import { TALL, type Stance } from './tricks.ts';
import type { TrickMark } from './ui.ts';

// Who sits for a picture (cover.ts, stage.ts): one of the cast in the body he has on the stage (bodies.ts), by the same way
// (figures.ts); one who has none there is the figure drawn in code. Of one who is posed by the drawn one, that stays in the
// picture unseen, and a picture may put its joints where it likes: its body goes there at the next `settle`.

export type Sitter = {
  readonly root: T.Group;
  /** Poses him; `from`: the moments he comes through on the way to it, first to last, and how long that takes, s: his cloth swings by it. */
  pose(move: Move, time: number, attack?: number, hit?: number, trick?: Stance | null, from?: { readonly through: readonly Stance[]; readonly long: number }): void;
  /** Has his body where the joints are now, what the picture has taken from him gone, and what it hung on him in its place. */
  settle(): void;
  /** A place that goes with a part of him, at that part of the body that is seen, with the axes and the measure of the drawn one's. */
  on(part: string): T.Group;
  /** Leaves these parts of his body in the picture and no other. */
  only(parts: readonly string[]): void;
  /** Corners of him as he is seen now, all of him or a part, in the world; none where the drawn one is what is seen. */
  corners(part?: string): readonly T.Vector3[];
};

/** What the pictures call some of them by, and whom the stage knows them as. */
const ON_STAGE: Readonly<Record<string, string>> = { hero: 'player', scuff: 'player', levy: 'trooper', bailiff: 'rails_bailiff', villain: 'velvet', unbending: 'knight' };
/** Drawn copies of a bone a part has besides its own: the fingers go with the hand. */
const partOf = (bone: string): string => /^(curl|thumb)/.test(bone) ? `fist${bone.endsWith('-1') ? '-1' : '1'}` : bone;
/** Whether the joints of the one whose root this is are no picture's to put anywhere: he moves by himself. */
export const byHimself = (root: T.Object3D): boolean => root.userData['moves'] === 'by himself';
/** How far into his blow a picture has him: just before it lands, and one whose arm goes past before his face till then, as it lands. */
const STRIKING = .92, LANDING: Readonly<Record<string, number>> = { oathless: 1 };
/** Every so many corners of him are asked where they are. */
const EVERY = 6;

const SEATED = new WeakMap<T.Object3D, { readonly sitter: Sitter; readonly part: string | undefined }>();
/** The corners of a joint of one whose body is seen in place of it (`undefined`: it is no such joint). */
export const cornersAt = (joint: T.Object3D): readonly T.Vector3[] | undefined => { const at = SEATED.get(joint); return at && at.sitter.corners(at.part); };

export function sitter(key: string, rank = 0, step: Step = 'asked', close = false, gods: readonly TrickMark[] = [], eyesClosed = false): Sitter {
  const name = ON_STAGE[key] ?? key, alone = stoodAlone(name);
  if (alone) return byItself(key, name, highOf(name, rank), alone, eyesClosed);
  const drawn = makeCast(key, rank, step, close, gods, eyesClosed);
  const body = embodied(name, drawn.root);
  if (!body && aboardOf(name)) return withRider(name, drawn);
  if (!body) return { root: drawn.root, pose: (...told) => drawn.pose(told[0], told[1], told[2], told[3], told[4]), settle() {}, only() {}, corners: () => [], on: part => group(drawn.root.getObjectByName(part)!) };
  return posed(drawn, body, gods.length > 0 ? gods : heroGodsOf(name) ?? [], close);
}

function posed(drawn: Cast, goes: NonNullable<ReturnType<typeof embodied>>, gods: readonly TrickMark[], close: boolean): Sitter {
  const { root } = drawn, bones = new Map<string, T.Bone>(), skins = meshesOf(root).filter(mesh => mesh instanceof T.SkinnedMesh);
  // As both stand at rest, a place on the one is found on the other.
  goes(0); settle(root);
  for (const skin of skins) for (const bone of skin.skeleton.bones) bones.set(bone.name, bone);
  buildAt(close ? 'close' : 'stage', () => given(root, gods));
  const held = skins.map(skin => {
    const { count } = skin.geometry.getAttribute('position');
    return { skin, all: Array.from({ length: Math.ceil(count/EVERY) }, (_, i) => ({ i: i*EVERY, part: partOf(holderOf(skin, i*EVERY)) })) };
  });
  const cornersOf = (part?: string): readonly T.Vector3[] => held.flatMap(({ skin, all }) => all.filter(c => part === undefined ? shown(c.part) : c.part === part).map(({ i }) => cornerOf(skin, i, new T.Vector3())));
  const shown = (part: string): boolean => { const joint = root.getObjectByName(part); return joint === undefined || joint.visible; };
  const middle = (of: readonly T.Vector3[]) => new T.Box3().setFromPoints([...of]).getCenter(new T.Vector3());

  /** Where a drawn joint would be on the body that is seen, by its bone, and how it would be turned from how it is. */
  const places = new Map<string, { readonly bone: T.Bone; readonly at: T.Vector3; readonly turn: T.Quaternion }>();
  const placeOf = (part: string) => {
    const known = places.get(part);
    if (known) return known;
    throw new Error(`no place on her for ${part}`);
  };
  for (const part of ['board', 'crown', 'fist1', 'fist-1', 'shoe1', 'shoe-1']) {
    const bone = bones.get(part), joint = root.getObjectByName(part);
    if (!bone || !joint) continue;
    const turned = joint.getWorldQuaternion(new T.Quaternion()), at = joint.getWorldPosition(new T.Vector3()), faces = new T.Quaternion();
    if (part === 'crown') {
      // Her face by her eyes: where they are, and which way they look, across the line from one to the other.
      const eyes = EYES.map(eye => bone.localToWorld(new T.Vector3(...eye.at))), line = eyes[0]!.clone().sub(eyes[1]!);
      const looks = new T.Vector3(0, 1, 0).cross(line).setY(0).normalize(), now = new T.Vector3(0, 0, 1).applyQuaternion(turned).setY(0).normalize();
      if (looks.dot(now) < 0) looks.negate();
      faces.setFromUnitVectors(now, looks);
      const face = new T.Vector3(0, .03, 5.73).multiply(joint.getWorldScale(new T.Vector3())).applyQuaternion(turned).applyQuaternion(faces);
      at.copy(eyes[0]!).lerp(eyes[1]!, .5).sub(face);
    } else {
      at.add(middle(cornersOf(part))).sub(middle(drawnCorners(joint)));
      if (part === 'board') {
        const tip = (bone.userData as { readonly tip: readonly [number, number, number] }).tip, along = bone.localToWorld(new T.Vector3(...tip)).sub(bone.getWorldPosition(new T.Vector3())).setY(0).normalize();
        faces.setFromUnitVectors(new T.Vector3(1, 0, 0).applyQuaternion(turned).setY(0).normalize(), along);
      }
    }
    places.set(part, { bone, at: bone.worldToLocal(at), turn: turned.clone().invert().multiply(faces).multiply(turned) });
  }

  let time = 0;
  let hung: readonly { readonly part: string; readonly on: T.Group }[] = [];
  const sitter: Sitter = {
    root,
    pose(move, t, attack, hit, trick = null, from) {
      const all = from?.through ?? [];
      time += 10;
      all.forEach((stance, i) => { drawn.pose(move, t, attack, hit, stance); time += i === 0 ? 0 : from!.long/all.length; goes(time); });
      drawn.pose(move, t, attack, hit, trick);
      sitter.settle();
    },
    settle() {
      time += 1/240;
      goes(time);
      for (const [part, bone] of bones) if (!shown(partOf(part))) bone.scale.setScalar(1e-4);
      settle(root);
      hung = hung.filter(({ on }) => on.parent !== null);
      for (const { part, on } of hung) {
        const { bone, at, turn } = placeOf(part);
        on.quaternion.copy(turn);
        on.position.copy(on.parent!.worldToLocal(bone.localToWorld(at.clone())));
        on.updateMatrixWorld(true);
      }
    },
    on(part) {
      const on = group(root.getObjectByName(part)!);
      if (places.has(part)) { hung = [...hung, { part, on }]; sitter.settle(); }
      return on;
    },
    only(parts) { for (const skin of skins) skin.geometry = cut(skin, skin.geometry as T.BufferGeometry, parts); },
    corners: cornersOf,
  };
  SEATED.set(root.getObjectByName('stance')!, { sitter, part: undefined });
  for (const part of places.keys()) SEATED.set(root.getObjectByName(part)!, { sitter, part });
  return sitter;
}

/** One drawn in code with him on it who has its gun fired (bodies.ts `ABOARD`): his arm up for it, and down as it goes off. */
function withRider(name: string, drawn: Cast): Sitter {
  let over = false;
  const { root } = drawn, both = manned(name, { ...drawn, animate: (time, attack, hit, act) => over ? drawn.animate(time, attack, hit, act) : undefined });
  return {
    root,
    pose(move, time, attack = +(move === 'attack'), hit = +(move === 'hit')) {
      over = move === 'defeat';
      if (!over) drawn.pose(move, time, attack, hit);
      const waits = { ...PLAIN, ready: 'fires' }, end = over ? { name: DIE, began: 0, at: 1, to: null, blows: { landed: 0, of: 0, next: 0 } } : null;
      both.animate(time, 0, 0, null, waits);
      both.animate(time+1, 0, hit, end, { ...waits, ...(attack > 0 ? { swing: { by: 'blow', with: 'fires', at: STRIKING*attack, left: 1 } } : {}) });
    },
    settle() { settle(root); },
    only() {},
    on: part => group(root.getObjectByName(part) ?? root),
    corners: () => [],
  };
}

/** The faces of a body whose corners are all held by those parts. */
function cut(skin: T.SkinnedMesh, whole: T.BufferGeometry, parts: readonly string[]): T.BufferGeometry {
  const { index } = whole, left = Array.from({ length: whole.getAttribute('position').count }, (_, i) => parts.includes(partOf(holderOf(skin, i)))), faces: number[] = [];
  for (let i = 0; i < (index?.count ?? left.length); i += 3) {
    const face = [i, i+1, i+2].map(k => index?.getX(k) ?? k);
    if (face.every(k => left[k])) faces.push(...face);
  }
  const piece = new T.BufferGeometry();
  for (const [name, all] of Object.entries(whole.attributes)) piece.setAttribute(name, all);
  return piece.setIndex(faces);
}

/** Her board by itself, in the axes and the measure of the drawn one (props.ts `board`): as she has it on the stage. Null where only the drawn one is here. */
export function herBoard(): T.Mesh | null {
  const { root, on } = sitter('player', 0, 'asked', true);
  const skin = meshesOf(root).find((mesh): mesh is T.SkinnedMesh => mesh instanceof T.SkinnedMesh);
  if (!skin) return null;
  const shape = (skin.geometry as T.BufferGeometry).index ? (skin.geometry as T.BufferGeometry).toNonIndexed() : skin.geometry as T.BufferGeometry;
  const whole = new T.SkinnedMesh(shape), { position, normal, uv } = shape.attributes as Record<'position' | 'normal' | 'uv', T.BufferAttribute>;
  whole.skeleton = skin.skeleton; whole.bindMatrix.copy(skin.bindMatrix); whole.bindMatrixInverse.copy(skin.bindMatrixInverse); whole.matrixWorld.copy(skin.matrixWorld);
  const place = on('board'), into = place.matrixWorld.clone().invert(), bone = skin.skeleton.bones.findIndex(b => b.name === 'board');
  const turns = new T.Matrix3().getNormalMatrix(into.clone().multiply(skin.skeleton.bones[bone]!.matrixWorld).multiply(skin.skeleton.boneInverses[bone]!).multiply(skin.bindMatrix));
  const at: number[] = [], out: number[] = [], paint: number[] = [], v = new T.Vector3();
  for (let i = 0; i < position.count; i += 3) {
    if ([0, 1, 2].some(k => holderOf(whole, i+k) !== 'board')) continue;
    for (const k of [i, i+1, i+2]) {
      at.push(...cornerOf(whole, k, v).applyMatrix4(into).toArray());
      out.push(...v.fromBufferAttribute(normal, k).applyMatrix3(turns).normalize().toArray());
      paint.push(uv.getX(k), uv.getY(k));
    }
  }
  const wood = new T.BufferGeometry();
  for (const [name, all, size] of [['position', at, 3], ['normal', out, 3], ['uv', paint, 2]] as const) wood.setAttribute(name, new T.Float32BufferAttribute(all, size));
  return new T.Mesh(wood, skin.material);
}

/** An arm like hers and no more of her, its hand at a place, bent by the way from the shoulder over the elbow. Null where only the drawn one is here. */
export function herArm(p: T.Object3D, shoulder: Pt, elbow: Pt, hand: Pt): T.Group | null {
  const who = sitter('player', 0, 'asked', true), { root } = who, from = root.getObjectByName('sleeve1')!.position;
  if (who.corners().length === 0) return null;
  const by = (to: Pt): Pt => [from.x+to[0]-shoulder[0], from.y+to[1]-shoulder[1], from.z+to[2]-shoulder[2]];
  who.only(['sleeve1', 'fore1', 'fist1']);
  const [sleeve, fore, fist] = ['sleeve1', 'fore1', 'fist1'].map(part => root.getObjectByName(part) as T.Group) as [T.Group, T.Group, T.Group];
  join(sleeve, from.toArray(), by(elbow)); join(fore, by(elbow), by(hand)); fist.position.set(...by(hand)); root.scale.setScalar(TALL); p.add(root); who.settle();
  const is = who.on('fist1').getWorldPosition(new T.Vector3());
  root.position.add(new T.Vector3(...hand).sub(p.worldToLocal(is))); settle(root);
  return root;
}

const drawnCorners = (joint: T.Object3D): T.Vector3[] => meshesOf(joint).filter(mesh => !(mesh instanceof T.SkinnedMesh)).flatMap(mesh => { const at = (mesh.geometry as T.BufferGeometry).getAttribute('position'); return Array.from({ length: at.count }, (_, i) => cornerOf(mesh, i, new T.Vector3())); });

const PLAIN: Told = { struck: null, walked: null } as Told;
/** How high the pictures stand whoever moves by himself, where that is not 1: with what he holds over his head, or stooped. */
const HIGH: Readonly<Partial<Record<BodyId, number>>> = { attendant: 1.37, oathless: 1.34, brute: .91, cook: .91 };
/** The men of a file are not all of one height: `rank` says which of them he is. */
const highOf = (key: string, rank: number): number => (HIGH[whoseBody(key)!.body] ?? 1)*(1-.03*Math.sin(rank*2.41));
/** What a picture calls how one of them is there, and what he stands ready for then (blows.ts `waits`). */
const WAITS: Readonly<Partial<Record<Move, string>>> = { sit: 'sit', hang: HELD };
/** One of theirs, who moves by himself, his feet half a height under the middle he is placed by. */
function byItself(key: string, name: string, high: number, cast: NonNullable<ReturnType<typeof stoodAlone>>, eyesClosed: boolean): Sitter {
  const root = new T.Group(), size = high*DRAWN_SHARE, body: Body = BODIES[whoseBody(name)!.body], strikes = body.posed ? {} : body.strikes ?? {};
  root.name = key; root.userData['moves'] = 'by himself'; root.add(cast.root);
  cast.root.scale.setScalar(size);
  return {
    root,
    pose(move, time, attack = +(move === 'attack'), hit = +(move === 'hit')) {
      const ready = WAITS[move], waits = { ...(ready !== undefined && ready in strikes ? { ready } : {}), ...(eyesClosed ? { mood: { blink: 1 } } : {}) };
      cast.animate(time, 0, 0, null, { ...PLAIN, ...waits });
      cast.animate(time+1, 0, move === 'recover' ? .3 : hit, null, { ...PLAIN, ...waits, ...(attack > 0 ? { swing: { by: 'blow', with: null, at: (LANDING[key] ?? STRIKING)*attack, left: 1 } } : {}), ...(move === 'march' || move === 'roll' ? { steps: { at: 1.4+time%1, of: 6, way: -1 } } : {}), ...(move === 'defeat' ? { felled: { ms: 4000, left: 1 } } : {}) } as unknown as Told);
      cast.root.position.y = -.5-(FEET_DROP-.53/DRAWN_SHARE)*size;
    },
    settle() { settle(root); },
    only() {},
    on: part => group(root.getObjectByName(part) ?? root),
    corners: () => [],
  };
}
