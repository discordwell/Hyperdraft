import * as T from 'three';
import { eyeLight, plaster } from './changes.ts';
import { limbCracks } from './cracks.ts';
import { darkGlass } from './gods.ts';
import { egg, group, type Pt } from './materials.ts';
import { P } from './palette.ts';
import type { TrickMark } from './ui.ts';

// What each god has changed on her (changes.ts), where she stands in the body out of her file: the same pieces, hung on
// the bones of that file, at places read off its surface.

/** A place on her: the bone it goes with, how far from its joint, which way it faces and which way is up on it, in the file's own measure. */
export type On = { readonly bone: string; readonly at: Pt; readonly out: Pt; readonly up: Pt };
/** The way a limb goes, along its own bone. */
const ALONG: Pt = [0, 1, 0];
/** One of the units the pieces are drawn in (she is 94 of them high), in the file's. */
const UNIT = 1.8 / 94;

/** The arm the gods' cracks go over (cracks.ts): its joints from the knuckles up to the shoulder, and whose corners lie on it, up to how far from its middle. */
const ARM = ['curl1a-1', 'fist-1', 'fore-1', 'sleeve-1'] as const, HELD: Readonly<Record<string, number>> = { 'fist-1': .13, 'fore-1': .13, 'sleeve-1': .13, 'body': .085 };
/** How far past her shoulder the arm goes on, and how far over its cloth the cracks lie. */
const PAST = .14, ON_IT = .0015;
const ELBOW: On = { bone: 'sleeve1', at: [0, .225, 0], out: [.74, 0, .67], up: ALONG };
const KNEE: On = { bone: 'shin1', at: [0, .012, 0], out: [-.5, 0, -.87], up: ALONG };
/** Her eyes look past the one who plays, so their light is turned to him. */
export const EYES: readonly On[] = ([[.29, .19, .121], [.313, .195, .013]] as const).map(at => ({ bone: 'crown', at: [...at], out: [.545, 0, .839], up: ALONG }));
/** Where the fingers and the thumb come out of the cloth round each hand, on the side that is seen. */
const KNUCKLES: Readonly<Record<string, readonly Pt[]>> = {
  'fist-1': [[.05, .222, -.057], [.032, .238, -.027], [.009, .245, .004], [-.022, .24, .042], [-.034, .156, .067]],
  'fist1': [[-.088, .228, -.006], [-.051, .25, .014], [-.004, .25, .011], [.07, .172, .014]]
};
/** A finger: the bones of its two joints, `curl0a1` and `curl0b1`, `thumb1` and `thumbb1`. */
const FINGER = /^(curl\d|thumb)([ab]?)(-?1)$/;
/** Her fingers have a joint too many: how much longer they are than the ones she came with, and by how much they lie over those; and how far under the eye on its knuckle each comes out of the cloth. */
const LONGER = .34, OVER = .004, UNDER = .009;
/** How far from its middle line a finger's surface is at the most, and how far under the cloth its last corners lie. */
const THICK = .036, SUNK = .06;

export function given(her: T.Object3D, gods: readonly TrickMark[]): void {
  const bones = new Map<string, T.Bone>(), skins: T.SkinnedMesh[] = [];
  her.traverse(node => {
    if (node instanceof T.SkinnedMesh) skins.push(node);
    if (node instanceof T.Bone) bones.set(node.name, node);
  });
  const mount = ({ bone, at, out, up }: On, god: TrickMark, across = 1, along = across) => {
    const on = group(bones.get(bone)!, ...at), z = new T.Vector3(...out), y = new T.Vector3(...up);
    y.addScaledVector(z.normalize(), -y.dot(z)).normalize();
    on.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z));
    on.scale.set(across, along, across).multiplyScalar(UNIT);
    on.name = 'change:' + god;
    return on;
  };
  for (const god of new Set(gods)) {
    if (god === 'spin') for (const skin of skins) crackedArm(skin);
    if (god === 'grind') {
      plaster(mount(ELBOW, god, 1.04, 1), false);
      plaster(mount(KNEE, god, 1.62, 1.3), true);
    }
    if (god === 'flip') for (const eye of EYES) {
      const on = mount(eye, god);
      eyeLight(on, 4.37);
      egg(on, P.violet, 0, 0, 0, .9);
    }
    if (god === 'hands') {
      const glass = darkGlass(1.14, true);
      for (const skin of skins) longFingers(skin, glass);
      for (const [bone, all] of Object.entries(KNUCKLES)) for (const at of all) {
        const on = mount({ bone, at, out: [0, 0, 1], up: ALONG }, god);
        egg(on, P.violet, 0, 0, 0, .75);
      }
    }
  }
}

/** The cloth of one arm of a mesh once more, with nothing on it but the gods' cracks, on the same bones. */
function crackedArm(skin: T.SkinnedMesh): void {
  const { index, attributes: { position, normal, skinIndex, skinWeight } } = skin.geometry, { bones, boneInverses } = skin.skeleton;
  const joints = ARM.map(name => new T.Vector3().setFromMatrixPosition(boneInverses[bones.findIndex(bone => bone.name === name)]!.clone().multiply(skin.bindMatrix).invert()));
  // Laid open: how far a corner is along the arm from its knuckles, and how far across and out from its middle.
  const way = joints[3]!.clone().sub(joints[0]!).normalize(), across = new T.Vector3(0, 1, 0).cross(way).normalize(), out = way.clone().cross(across);
  const p = new T.Vector3(), q = new T.Vector3(), n = new T.Vector3();
  const laid = (i: number): T.Vector3 | null => {
    const most = [0, 1, 2, 3].reduce((a, k) => skinWeight!.getComponent(i, k) > skinWeight!.getComponent(i, a) ? k : a, 0);
    let off = HELD[bones[skinIndex!.getComponent(i, most)]!.name];
    if (off === undefined) return null;
    p.fromBufferAttribute(position!, i);
    let far = 0, nearest: T.Vector3 | null = null;
    joints.slice(1).forEach((b, k) => {
      const a = joints[k]!, long = a.distanceTo(b), t = q.copy(p).sub(a).dot(n.copy(b).sub(a))/long, at = T.MathUtils.clamp(t, k === 0 ? -Infinity : 0, k === 2 ? long+PAST : long);
      q.copy(a).addScaledVector(n.normalize(), at).sub(p).negate();
      if (q.length() < off!) { off = q.length(); nearest = new T.Vector3(far+at, q.dot(across), q.dot(out)).divideScalar(UNIT); }
      far += long;
    });
    return nearest;
  };
  const kept = new Map<number, number | null>(), faces: number[] = [], at: number[] = [], facing: number[] = [], limb: number[] = [], held: number[] = [], much: number[] = [];
  const corner = (i: number): number | null => {
    const known = kept.get(i);
    if (known !== undefined) return known;
    const lies = laid(i), next = lies && at.length/3;
    kept.set(i, next);
    if (!lies) return null;
    limb.push(...lies.toArray());
    at.push(...p.fromBufferAttribute(position!, i).addScaledVector(n.fromBufferAttribute(normal!, i).normalize(), ON_IT).toArray());
    facing.push(...n.toArray());
    for (let k = 0; k < 4; k++) { held.push(skinIndex!.getComponent(i, k)); much.push(skinWeight!.getComponent(i, k)); }
    return next;
  };
  for (let k = 0; k < index!.count; k += 3) {
    const face = [0, 1, 2].map(j => corner(index!.getX(k+j)));
    if (face.every(i => i !== null)) faces.push(...face);
  }
  if (faces.length === 0) return;
  const shape = new T.BufferGeometry().setIndex(faces), long = joints.slice(1).reduce((far, b, k) => far+b.distanceTo(joints[k]!), 0)/UNIT;
  shape.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  shape.setAttribute('normal', new T.Float32BufferAttribute(facing, 3));
  shape.setAttribute('limb', new T.Float32BufferAttribute(limb, 3));
  shape.setAttribute('skinIndex', new T.Uint16BufferAttribute(held, 4));
  shape.setAttribute('skinWeight', new T.Float32BufferAttribute(much, 4));
  overHer(skin, shape, limbCracks(long+7), 'spin');
}

/** Puts a piece on her bones over a mesh of hers. */
function overHer(skin: T.SkinnedMesh, shape: T.BufferGeometry, material: T.Material, god: TrickMark): void {
  const on = new T.SkinnedMesh(shape, material);
  on.name = 'change:'+god;
  on.frustumCulled = false;
  on.position.copy(skin.position);
  on.quaternion.copy(skin.quaternion);
  on.scale.copy(skin.scale);
  skin.parent!.add(on);
  on.bind(skin.skeleton, skin.bindMatrix);
}

/** One finger as its file has it: from where it comes out of the cloth, which way it goes. */
type Finger = { readonly from: T.Vector3; readonly way: T.Vector3 };

/** The fingers of a mesh once more in black glass, longer, on the same bones. */
function longFingers(skin: T.SkinnedMesh, glass: T.Material): void {
  const { index, attributes: { position, normal, skinIndex, skinWeight } } = skin.geometry, { bones, boneInverses } = skin.skeleton;
  const back = boneInverses.map(m => m.clone().multiply(skin.bindMatrix).invert()), joint = (name: string) => new T.Vector3().setFromMatrixPosition(back[bones.findIndex(bone => bone.name === name)]!);
  const fingers = new Map<string, Finger>();
  for (const { name } of bones) {
    const [, which, part, side] = FINGER.exec(name) ?? [];
    if (which === undefined || part === 'b') continue;
    const from = joint(name), way = joint(`${which}b${side}`).sub(from).normalize(), hand = `fist${side}`, fist = back[bones.findIndex(bone => bone.name === hand)]!;
    const eyes = KNUCKLES[hand]!.map(at => new T.Vector3(...at).applyMatrix4(fist).sub(from)), out = eyes.reduce((a, b) => a.length() < b.length() ? a : b);
    // One whose knuckle is not seen from her front begins at its joint.
    fingers.set(which + side, { from: from.addScaledVector(way, out.length() < .06 ? out.dot(way) - UNDER : 0), way });
  }
  const ofHand = bones.map(bone => FINGER.test(bone.name) || /^fist/.test(bone.name)), near = new T.Vector3();
  /** The finger a corner is part of, by where it lies: at its root the hand still has hold of all of it. */
  const fingerOf = (i: number): Finger | null => {
    if (!ofHand[skinIndex!.getX(i)]) return null;
    const off = (finger: Finger): number => {
      const far = near.fromBufferAttribute(position!, i).sub(finger.from).dot(finger.way);
      return far < -SUNK ? Infinity : near.addScaledVector(finger.way, -far).length();
    };
    const nearest = [...fingers.values()].reduce((a, b) => off(a) < off(b) ? a : b);
    return off(nearest) < THICK ? nearest : null;
  };
  const kept = new Map<number, number>(), faces: number[] = [], at: number[] = [], facing: number[] = [], held: number[] = [], much: number[] = [], p = new T.Vector3(), n = new T.Vector3();
  const along = (i: number, { from, way }: Finger): number => p.fromBufferAttribute(position!, i).sub(from).dot(way);
  const corner = (i: number): number => {
    const known = kept.get(i), finger = fingerOf(i)!;
    if (known !== undefined) return known;
    const far = Math.max(0, along(i, finger));
    n.fromBufferAttribute(normal!, i).normalize();
    p.fromBufferAttribute(position!, i).addScaledVector(finger.way, LONGER*far).addScaledVector(n, OVER);
    at.push(...p.toArray());
    facing.push(...n.toArray());
    for (let k = 0; k < 4; k++) { held.push(skinIndex!.getComponent(i, k)); much.push(skinWeight!.getComponent(i, k)); }
    kept.set(i, kept.size);
    return kept.size - 1;
  };
  for (let k = 0; k < index!.count; k += 3) {
    const face = [0, 1, 2].map(j => index!.getX(k + j)), of = face.map(fingerOf);
    if (of.every(finger => finger !== null) && face.some((i, j) => along(i, of[j]!) > UNDER)) faces.push(...face.map(corner));
  }
  if (faces.length === 0) return;
  const shape = new T.BufferGeometry().setIndex(faces);
  shape.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  shape.setAttribute('normal', new T.Float32BufferAttribute(facing, 3));
  shape.setAttribute('skinIndex', new T.Uint16BufferAttribute(held, 4));
  shape.setAttribute('skinWeight', new T.Float32BufferAttribute(much, 4));
  overHer(skin, shape, glass, 'hands');
}
