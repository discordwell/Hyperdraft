import * as T from 'three';
import { cornerOf, holderOf, meshesOf, settle } from '../../../../packages/shell/src/cinema/figure/read.ts';
import type { Pt } from './materials.ts';

// Puts the limbs of one who moves by himself (sitter.ts) where a picture of the story wants them. A fight asks of him only
// what his file has bones for; a scene has him bend down, sit, hold what the story puts into his hand. So he is given the
// joints his file lacks, his elbows and his knees, and his limbs are laid by the same two places as a drawn one's are
// (blocking.ts `reach`, `bendLeg`): where the elbow is and where the hand, in units of which he is 94 high.

/** A joint a file lacks: whose half it takes over from there on, where it is in the file as he stands, which way the limb goes on, and over how much of it the bend is spread. */
type More = { readonly name: string; readonly of: string; readonly at: Pt; readonly along: Pt; readonly gives: number };
type Build = {
  /** The upper bone of each limb where the file calls it something else. */
  readonly called?: Readonly<Record<string, string>>;
  readonly more: readonly More[];
  /** The middle of each hand, in the file, and the bone it is on. */
  readonly hands: Readonly<Record<string, { readonly on: string; readonly at: Pt }>>;
  /** What is left of a thing he carries on other meshes, once he goes without it: crumbs smaller than this, in the file's lengths. */
  readonly crumbs?: number;
};
/** Each by a mesh its file alone has. */
const BUILDS: readonly { readonly has: string; readonly is: Build }[] = [
  { has: 'weapon-crate', is: {
    called: { 'sleeve-1': 'weapon-arm' },
    more: [
      { name: 'fore-1', of: 'weapon-arm', at: [-.68, 1.53, .1], along: [-.42, .25, .26], gives: .09 },
      { name: 'fore1', of: 'sleeve1', at: [.66, 1.47, -.72], along: [.12, -.42, .3], gives: .1 },
      { name: 'shin1', of: 'leg1', at: [-.36, .42, .34], along: [0, -1, .1], gives: .1 },
      { name: 'shin-1', of: 'leg-1', at: [.24, .42, -.6], along: [0, -1, .1], gives: .1 },
    ],
    hands: { 'fist-1': { on: 'fore-1', at: [-1.1, 1.78, .36] }, fist1: { on: 'fore1', at: [.78, 1.02, -.42] } },
    crumbs: .13,
  } },
  { has: 'weapon-rifle', is: {
    more: [
      { name: 'shin1', of: 'leg1', at: [-.17, .3, .3], along: [0, -1, 0], gives: .07 },
      { name: 'shin-1', of: 'leg-1', at: [.2, .3, -.1], along: [0, -1, 0], gives: .07 },
    ],
    hands: { 'fist-1': { on: 'weapon-hold', at: [-.06, 1.2, .3] }, fist1: { on: 'weapon-hold', at: [.2, 1.02, .2] } },
  } },
];

export type Limbs = {
  /** Turns a part of him by so much, radians, about the axes he is seen by: x to the right, y up, z to the one who looks, in this order. */
  turn(part: string, x: number, y: number, z: number): void;
  /** Lays an arm: over the elbow to the hand. His arms are as long as they are, so what is told are the ways. */
  reach(side: number, elbow: Pt, hand: Pt): void;
  /** Lays a leg over the knee to the ankle, its foot as level as it was. */
  bendLeg(side: number, knee: Pt, ankle: Pt): void;
  /** A place in his hand that goes with it: its axes are the picture's as he is now, its unit is a 94th of him. */
  hand(side: number): T.Group;
  /** Has what hangs on a bone of his stand at a place, in the hand's axes and units, and go with that bone from then on. */
  pinned(on: T.Group, at: Pt, turned?: Pt): void;
  /** How far to the front the cloth or the skin of a mesh of his reaches at a place on him, in the hand's units. */
  front(mesh: string, x: number, y: number, round: number): number;
  /** Leaves out meshes of his file. */
  without(...meshes: readonly string[]): void;
};

const KNOWN = new WeakMap<T.Object3D, Limbs>();
export function limbs(a: T.Object3D): Limbs {
  const known = KNOWN.get(a);
  if (known) return known;
  settle(a);
  const skins = meshesOf(a).filter((m): m is T.SkinnedMesh => m instanceof T.SkinnedMesh), first = skins[0]!, model = first.parent!;
  const build: Build = BUILDS.find(({ has }) => a.getObjectByName(has))?.is ?? { more: [], hands: {} };
  const named = (part: string): T.Object3D => {
    const bone = a.getObjectByName(build.called?.[part] ?? part);
    if (!bone) throw new Error(`${a.name} has no ${part}`);
    return bone;
  };
  for (const skin of skins) skin.geometry = heldAnew(skin.geometry as T.BufferGeometry);
  for (const more of build.more) jointed(model, skins, named(more.of) as T.Bone, more);
  settle(a);

  /** Where he has it, in his own axes: outside of the picture's yaw and its mirror. */
  const within = (o: T.Object3D): T.Matrix4 => { const m = new T.Matrix4(); for (let at: T.Object3D | null = o; at && at !== a; at = at.parent) { at.updateMatrix(); m.premultiply(at.matrix); } return m; };
  const turnOf = (o: T.Object3D): T.Quaternion => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(within(o)));
  const placeOf = (o: T.Object3D): T.Vector3 => new T.Vector3().setFromMatrixPosition(within(o));
  const by = (bone: T.Object3D, turn: T.Quaternion): void => {
    const over = turnOf(bone.parent!);
    bone.quaternion.premultiply(over.clone().invert().multiply(turn).multiply(over));
  };
  const seen = ([x, y, z]: Pt): T.Vector3 => new T.Vector3(x/94, y/94-.5, z/94);
  const inFile = (at: Pt): T.Vector3 => new T.Vector3(...at).applyMatrix4(within(model));
  /** The middle of a hand on its bone, wherever that is now. */
  const palms = new Map(Object.entries(build.hands).map(([part, { on, at }]) => {
    const bone = named(on);
    return [part, { bone, at: inFile(at).applyMatrix4(within(bone).invert()) }];
  }));
  const palmOf = (side: number): { readonly bone: T.Object3D; readonly at: T.Vector3 } => palms.get(`fist${side}`) ?? { bone: named(`fist${side}`), at: new T.Vector3() };
  const placed = ({ bone, at }: { readonly bone: T.Object3D; readonly at: T.Vector3 }): T.Vector3 => at.clone().applyMatrix4(within(bone));
  /** Turns a bone so that what goes from it to `now` goes that way. */
  const lay = (bone: T.Object3D, now: T.Vector3, way: T.Vector3): void => by(bone, new T.Quaternion().setFromUnitVectors(now.sub(placeOf(bone)).normalize(), way.clone().normalize()));

  const pin = (on: T.Group, at: T.Vector3, turned: Pt): void => {
    const bone = on.parent!, over = within(bone);
    on.position.copy(at).applyMatrix4(over.clone().invert());
    on.quaternion.copy(turnOf(bone).invert()).multiply(new T.Quaternion().setFromEuler(new T.Euler(...turned)));
    on.scale.setScalar(1/94/over.getMaxScaleOnAxis());
  };
  const made: Limbs = {
    turn(part, x, y, z) { by(named(part), new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'ZYX'))); },
    reach(side, elbow, hand) {
      const upper = named(`sleeve${side}`), fore = named(`fore${side}`), bent = seen(elbow);
      lay(upper, placeOf(fore), bent.clone().sub(placeOf(upper)));
      lay(fore, placed(palmOf(side)), seen(hand).sub(bent));
    },
    bendLeg(side, knee, ankle) {
      const leg = named(`leg${side}`), shin = named(`shin${side}`), bent = seen(knee), down = new T.Vector3(0, -1, 0);
      // One whose file has his knees and his feet: a foot is where its bone is.
      if (!build.more.some(({ name }) => name === shin.name)) {
        const foot = named(`shoe${side}`), stood = turnOf(foot);
        lay(leg, placeOf(shin), bent.clone().sub(placeOf(leg)));
        lay(shin, placeOf(foot), seen(ankle).sub(bent));
        return by(foot, stood.multiply(turnOf(foot).invert()));
      }
      lay(leg, placeOf(shin), bent.clone().sub(placeOf(leg)));
      by(shin, new T.Quaternion().setFromUnitVectors(down.clone().applyQuaternion(turnOf(leg)).normalize(), seen(ankle).sub(bent).normalize()));
    },
    hand(side) {
      const palm = palmOf(side), on = new T.Group();
      palm.bone.add(on);
      pin(on, placed(palm), [0, 0, 0]);
      return on;
    },
    pinned: (on, at, turned = [0, 0, 0]) => pin(on, seen(at), turned),
    front(name, x, y, round) {
      const skin = a.getObjectByName(name) as T.SkinnedMesh, from = a.matrixWorld.clone().invert(), corner = new T.Vector3();
      settle(a);
      let far = -Infinity;
      for (let i = 0; i < skin.geometry.getAttribute('position').count; i++) {
        cornerOf(skin, i, corner).applyMatrix4(from);
        if (Math.hypot(corner.x*94-x, (corner.y+.5)*94-y) < round) far = Math.max(far, corner.z*94);
      }
      return far;
    },
    without(...meshes) {
      for (const name of meshes) a.getObjectByName(name)!.visible = false;
      if (build.crumbs !== undefined) for (const skin of skins) skin.geometry = swept(skin, ['weapon-arm', 'fore-1'], build.crumbs);
    },
  };
  KNOWN.set(a, made);
  return made;
}

/** A mesh's shape without the loose crumbs on those bones: what hangs together and is no larger than that. */
function swept(skin: T.SkinnedMesh, on: readonly string[], least: number): T.BufferGeometry {
  const shape = skin.geometry as T.BufferGeometry, at = shape.getAttribute('position'), index = shape.index!, one = new Map<string, number>(), spot = new T.Vector3();
  const same = Array.from({ length: at.count }, (_, i) => { const k = spot.fromBufferAttribute(at, i).toArray().map(n => n.toFixed(4)).join(), known = one.get(k) ?? i; one.set(k, known); return known; });
  const over = same.map((_, i) => i), top = (i: number): number => { while (over[i] !== i) i = over[i] = over[over[i]!]!; return i; };
  for (let k = 0; k < index.count; k += 3) for (const j of [1, 2]) over[top(same[index.getX(k)]!)] = top(same[index.getX(k+j)]!);
  const boxes = new Map<number, T.Box3>();
  same.forEach((first, i) => { const k = top(first); boxes.set(k, (boxes.get(k) ?? new T.Box3()).expandByPoint(spot.fromBufferAttribute(at, i))); });
  const faces = Array.from({ length: index.count/3 }, (_, k) => [0, 1, 2].map(j => index.getX(3*k+j))).filter(([i]) => boxes.get(top(same[i!]!))!.getSize(spot).length() > least || !on.includes(holderOf(skin, i!))).flat();
  return heldAnew(shape).setIndex(faces);
}

/** A shape whose corners may be held by other bones than those of his kind. */
function heldAnew(shape: T.BufferGeometry): T.BufferGeometry {
  const own = new T.BufferGeometry().setIndex(shape.index);
  for (const [name, all] of Object.entries(shape.attributes)) own.setAttribute(name, name.startsWith('skin') ? all.clone() : all);
  return own;
}

/** Gives him a joint: what `of` holds past it goes with a bone of its own. */
function jointed(model: T.Object3D, skins: readonly T.SkinnedMesh[], of: T.Bone, { name, at, along, gives }: More): void {
  const bone = new T.Bone(), stands = model.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(...at)), way = new T.Vector3(...along).normalize(), from = new T.Vector3(...at);
  bone.name = name;
  of.matrixWorld.clone().invert().multiply(stands).decompose(bone.position, bone.quaternion, bone.scale);
  of.add(bone);
  bone.updateMatrixWorld(true);
  const back = bone.matrixWorld.clone().invert().multiply(of.matrixWorld), inside = model.matrixWorld.clone().invert(), corner = new T.Vector3();
  // How far past the joint each corner is, before any skeleton has the new bone in it.
  const parts = skins.map(skin => ({ skin, held: skin.skeleton.bones.indexOf(of), past: Array.from({ length: skin.geometry.getAttribute('position').count }, (_, i) => T.MathUtils.smoothstep(cornerOf(skin, i, corner).applyMatrix4(inside).sub(from).dot(way), -gives, gives)) }));
  const news = new Map<T.Skeleton, number>();
  for (const { skin: { skeleton }, held } of parts) if (held >= 0 && !news.has(skeleton)) {
    news.set(skeleton, skeleton.bones.length);
    // Copies of a skeleton share this list.
    skeleton.boneInverses = [...skeleton.boneInverses, back.clone().multiply(skeleton.boneInverses[held]!)];
    skeleton.bones.push(bone);
    skeleton.init();
  }
  for (const { skin, held, past } of parts) {
    const next = news.get(skin.skeleton);
    if (held < 0 || next === undefined) continue;
    const { skinIndex, skinWeight } = skin.geometry.attributes as Record<'skinIndex' | 'skinWeight', T.BufferAttribute>, slots = [0, 1, 2, 3];
    past.forEach((much, i) => {
      const its = slots.filter(k => skinIndex.getComponent(i, k) === held && skinWeight.getComponent(i, k) > 0);
      if (much === 0 || its.length === 0) return;
      const whole = its.reduce((sum, k) => sum+skinWeight.getComponent(i, k), 0);
      if (much === 1) return its.forEach(k => skinIndex.setComponent(i, k, next));
      const least = slots.filter(k => !its.includes(k)).reduce((a, b) => (skinWeight.getComponent(i, b) < skinWeight.getComponent(i, a) ? b : a), slots.find(k => !its.includes(k)) ?? 3);
      const lost = skinWeight.getComponent(i, least);
      its.forEach(k => skinWeight.setComponent(i, k, skinWeight.getComponent(i, k)*(1-much)));
      skinIndex.setComponent(i, least, next);
      skinWeight.setComponent(i, least, whole*much+lost);
    });
  }
}

