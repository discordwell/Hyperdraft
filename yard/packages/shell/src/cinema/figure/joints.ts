// A file whose joints lie side by side under one node, each where it stands and by its name (`extras.joint`), with all of
// the figure in one mesh: its joints are hung on each other as a body's are, and what it carries is made a part by itself,
// so that such a file is one like any other from there on (read.ts). What it has to say of that stands in its scene's
// `extras.figure`: `holds`, the joint that has hold of what it carries; `hangs`, what swings on a joint (hangs.ts);
// `crouch`, how much his hips sink in what he does (read.ts `Figure`).

import * as THREE from "three";

/** What swings: the joint it hangs from, how fast it is brought back to where it hangs and how soon that is spent, how much of the thigh over it a piece of a coat goes along with, and of the whole leg under it, hip to ankle, one that hangs to his feet. */
export type Hangs = { readonly on: string; readonly stiff: number; readonly slow: number; readonly thigh?: number; readonly leg?: number };
type Says = { readonly holds?: Readonly<Record<string, string>>; readonly hangs?: Readonly<Record<string, Hangs>>; readonly crouch?: number };

/** Which joint each is on, whatever side it is of. */
const ON: Readonly<Record<string, string>> = { body: "hips", crown: "body", sleeve: "body", fore: "sleeve", fist: "fore", leg: "hips", shin: "leg", shoe: "shin" };
const SIDE = /-?1$/;

const saysOf = (scene: THREE.Object3D): Says => (scene.userData as { readonly figure?: Says }).figure ?? {};
export const crouchIn = (scene: THREE.Object3D): number => saysOf(scene).crouch ?? 1;
export const hangsIn = (scene: THREE.Object3D): Readonly<Record<string, Hangs>> => saysOf(scene).hangs ?? {};

/** Hangs the joints of such a file on each other, each staying where it stands; any other file is let be. */
export function joined(scene: THREE.Object3D): void {
  const joints: THREE.Object3D[] = [];
  scene.traverse((node) => {
    if (typeof (node.userData as { readonly joint?: unknown }).joint === "string") joints.push(node);
  });
  if (joints.length === 0) return;
  const says = saysOf(scene), over: Record<string, string> = {};
  for (const [hand, thing] of Object.entries(says.holds ?? {})) over[thing] = hand;
  for (const [thing, { on }] of Object.entries(says.hangs ?? {})) over[thing] = on;
  scene.updateMatrixWorld(true);
  for (const joint of joints) {
    const side = SIDE.exec(joint.name)?.[0] ?? "", on = ON[joint.name.replace(SIDE, "")];
    const above = joints.find((j) => j.name === (over[joint.name] ?? (on === undefined ? "" : on + (/^(hips|body)$/.test(on) ? "" : side))));
    if (above !== undefined && joint.parent !== above) above.attach(joint);
  }
  scene.updateMatrixWorld(true);
  for (const thing of Object.values(says.holds ?? {})) split(scene, thing);
}

/** The corners of a shape that `keeps` says, as a shape of their own. */
function part(shape: THREE.BufferGeometry, faces: readonly number[]): THREE.BufferGeometry {
  const index = shape.index!, to = new Map<number, number>(), turned: number[] = [];
  for (const face of faces) for (let k = 0; k < 3; k++) {
    const corner = index.getX(face + k), known = to.get(corner) ?? to.size;
    to.set(corner, known);
    turned.push(known);
  }
  const out = new THREE.BufferGeometry();
  for (const [name, all] of Object.entries(shape.attributes)) {
    const [from, wide, first] = all instanceof THREE.InterleavedBufferAttribute ? [all.data.array, all.data.stride, all.offset] : [all.array, all.itemSize, 0];
    const mine = new (from.constructor as new (n: number) => THREE.TypedArray)(to.size * all.itemSize);
    for (const [corner, at] of to) for (let k = 0; k < all.itemSize; k++) mine[at * all.itemSize + k] = from[corner * wide + first + k]!;
    out.setAttribute(name, new THREE.BufferAttribute(mine, all.itemSize, all.normalized));
  }
  return out.setIndex(turned);
}

/** Has what hangs on the joint `name` alone drawn as a mesh of that name, beside the one it was in. */
function split(scene: THREE.Object3D, name: string): void {
  const whole: THREE.SkinnedMesh[] = [];
  scene.traverse((node) => {
    if (node instanceof THREE.SkinnedMesh && !node.name.startsWith(name)) whole.push(node);
  });
  for (const mesh of whole) {
    const shape = mesh.geometry as THREE.BufferGeometry, on = mesh.skeleton.bones.findIndex((b) => b.name === name), { skinIndex, skinWeight } = shape.attributes;
    if (shape.index === null || on < 0) continue;
    const faces: [number[], number[]] = [[], []];
    for (let i = 0; i < shape.index.count; i += 3) {
      const corner = shape.index.getX(i);
      faces[[0, 1, 2, 3].reduce((sum, k) => sum + (skinIndex!.getComponent(corner, k) === on ? skinWeight!.getComponent(corner, k) : 0), 0) > 0.5 ? 1 : 0].push(i);
    }
    if (faces.some((f) => f.length === 0)) continue;
    const held = new THREE.SkinnedMesh(part(shape, faces[1]), mesh.material);
    held.name = `${name}-held`;
    mesh.parent!.add(held);
    held.bind(mesh.skeleton, mesh.bindMatrix);
    mesh.geometry = part(shape, faces[0]);
    shape.dispose();
  }
}
