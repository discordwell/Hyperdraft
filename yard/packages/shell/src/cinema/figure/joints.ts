// A file whose joints lie side by side under one node, each where it stands and by its name (`extras.joint`), with all of
// the figure in one mesh: its joints are hung on each other as a body's are, and what it carries is made a part by itself,
// so that such a file is one like any other from there on (read.ts). What it has to say of that stands in its scene's
// `extras.figure`: `holds`, the joint that has hold of what it carries; `hangs`, what swings on a joint (hangs.ts);
// `crouch`, how much his hips sink in what he does (read.ts `Figure`); `hinge`, what is joined to a thing he carries by a pin
// and goes wherever that goes (hinge.ts).

import * as THREE from "three";

/** What swings: the joint it hangs from, how fast it is brought back to where it hangs and how soon that is spent, how much of the thigh over it a piece of a coat goes along with, and of the whole leg under it, hip to ankle, one that hangs to his feet, and how much that goes by a bent knee and not by his foot; and how far under its end its lowest strips hang, as a share of its length from its joint. */
export type Hangs = { readonly on: string; readonly stiff: number; readonly slow: number; readonly thigh?: number; readonly leg?: number; readonly knee?: number; readonly low?: number; readonly drift?: Drift } & Partial<Door>;
/** Cloth and hair of one who hangs in the air: it goes with what it is on, and by itself so many degrees to and fro, once in so many seconds, beginning at such a share of that. */
export type Drift = readonly [turned: number, every: number, from: number];
/** A door, a shutter: it only turns about the upright line of him it is on, so many degrees either way at the most (`door`), creaks to and fro so many as he stands (`sway`), and is pressed shut so many as he lies on it (`shut`). */
export type Door = { readonly door: number; readonly sway: number; readonly shut: number };
/** What is joined to another thing by a pin, the second of two boards, a jaw, a lid: the joint that thing hangs on; and in degrees further open than the file has it, how far it falls open as he is struck, how far it opens and shuts as he stands, and where it is once he lies (below 0: shut further). */
export type Hinge = { readonly on: string; readonly gape?: number; readonly breath?: number; readonly shut?: number };
type Says = { readonly hinge?: Readonly<Record<string, Hinge>>; readonly holds?: Readonly<Record<string, string>>; readonly hangs?: Readonly<Record<string, Hangs>>; readonly crouch?: number; readonly kind?: string; readonly crawl?: { readonly root?: number }; readonly apart?: Readonly<Record<string, Apart>>; readonly pocket?: Readonly<Record<string, string>>; readonly hover?: Hover; readonly curls?: Readonly<Record<string, Curl>>; readonly faces?: Faces; readonly blinks?: number };
/** One who hangs in the air goes up and down by so much, in his heights, once in so many seconds. */
export type Hover = { readonly rise: number; readonly every: number };
/** A joint of a finger: what it is on, the line it bends about, as the file stands, and how far it does in a hand that is shut, radians. */
export type Curl = { readonly on: string; readonly about: readonly [number, number, number]; readonly most: number };
/** Faces by name: how each joint of a face goes from how it was painted, across, up and to the one who looks, in his heights, and turned about those three, degrees; as he was painted, and his head's own. */
export type Faces = Readonly<Record<string, Readonly<Record<string, readonly number[]>>>>;

/** Which joint each is on, whatever side it is of. */
const ON: Readonly<Record<string, string>> = { body: "hips", crown: "body", sleeve: "body", fore: "sleeve", fist: "fore", leg: "hips", shin: "leg", shoe: "shin" };
const SIDE = /-?1$/;

const saysOf = (scene: THREE.Object3D): Says => (scene.userData as { readonly figure?: Says }).figure ?? {};
export const crouchIn = (scene: THREE.Object3D): number => saysOf(scene).crouch ?? 1;
/** For a body of rings on many feet (crawl.ts): which of its rings stays where it is as its front goes up, counted from its head. Null for any other. */
export type Crawl = { readonly root: number };
export const crawlIn = (scene: THREE.Object3D): Crawl | null => {
  const { kind, crawl } = saysOf(scene);
  return kind === "crawl" ? { root: crawl?.root ?? 7 } : null;
};
/** How a piece of what he carries goes its own way as he falls: at such a share of that time (0 to 1), how far it is from its place as he stands, ahead of him (below 0), up and to the one who plays, in his heights; how far its top has gone over ahead of him, and to the one who plays, degrees. */
export type Apart = readonly (readonly [at: number, x: number, y: number, z: number, turned: number, tipped: number])[];
export const apartIn = (scene: THREE.Object3D): Readonly<Record<string, Apart>> => saysOf(scene).apart ?? {};
/** The joint of a thing he bears in one hand while his other has what he strikes with, and that is no half of that: a frame he stands in, a door. */
export function bearsIn(scene: THREE.Object3D): string | null {
  const { holds = {}, hinge = {} } = saysOf(scene), things = [...new Set(Object.values(holds))];
  return things.length < 2 ? null : (things.slice(1).find((thing) => !/^weapon/.test(thing) && hinge[thing] === undefined && scene.getObjectByName(thing) !== undefined) ?? null);
}
/** The board one who hangs in the air stands on with both feet: it hangs on nothing of his, and his feet stay on it (strike.ts). */
export function ridesIn(scene: THREE.Object3D): string | null {
  const { holds = {}, kind } = saysOf(scene), under = holds["shoe1"];
  return kind === "air" && under !== undefined && under === holds["shoe-1"] ? (jointOf(scene, under)?.name ?? null) : null;
}
/** Which joint of his a hand in a pocket stays with, and which hand that is. */
export function pocketIn(scene: THREE.Object3D): { readonly hand: string; readonly on: string } | null {
  const [first] = Object.entries(saysOf(scene).pocket ?? {});
  return first === undefined ? null : { hand: first[0], on: first[1] };
}
export const hoverIn = (scene: THREE.Object3D): Hover | null => saysOf(scene).hover ?? null;
export const curlsIn = (scene: THREE.Object3D): Readonly<Record<string, Curl>> => saysOf(scene).curls ?? {};
/** His faces, and how often he blinks, s. */
export const facesIn = (scene: THREE.Object3D): { readonly all: Faces; readonly blinks: number | null } => ({ all: saysOf(scene).faces ?? {}, blinks: saysOf(scene).blinks ?? null });
/** The joint a file calls so: its node may go by another name. */
function jointOf(scene: THREE.Object3D, name: string): THREE.Object3D | null {
  let found: THREE.Object3D | null = null;
  scene.traverse((node) => {
    if ((node.userData as { readonly joint?: unknown }).joint === name) found = node;
  });
  return found;
}
export const hangsIn = (scene: THREE.Object3D): Readonly<Record<string, Hangs>> => saysOf(scene).hangs ?? {};
/** What of him is on a hinge, by its joint, and which hand has hold of it: the first of them that one has, or that is by itself. */
export function hingeIn(scene: THREE.Object3D): (Hinge & { readonly name: string; readonly hand: string | null }) | null {
  const says = saysOf(scene), bears = bearsIn(scene), [first] = Object.entries(says.hinge ?? {}).filter(([, { on }]) => on !== bears);
  return first === undefined ? null : { ...first[1], name: first[0], hand: Object.entries(says.holds ?? {}).find(([, thing]) => thing === first[0])?.[0] ?? null };
}

/** The pieces a thing he bears is made of, each on a pin in it: how far each gives as he is struck, by its joint. */
export const piecesIn = (scene: THREE.Object3D): readonly (Hinge & { readonly name: string; readonly hand: null })[] => {
  const bears = bearsIn(scene);
  return bears === null ? [] : Object.entries(saysOf(scene).hinge ?? {}).flatMap(([name, by]) => (by.on === bears ? [{ ...by, name, hand: null }] : []));
};

/** Hangs the joints of such a file on each other, each staying where it stands; any other file is let be, and of one made of rings (crawl.ts) all but what swings on it. */
export function joined(scene: THREE.Object3D): void {
  const joints: THREE.Object3D[] = [];
  scene.traverse((node) => {
    if (typeof (node.userData as { readonly joint?: unknown }).joint === "string") joints.push(node);
  });
  if (joints.length === 0) return;
  const says = saysOf(scene), over: Record<string, string> = {};
  const rides = ridesIn(scene), held = Object.entries(says.holds ?? {}).filter(([hand]) => rides === null || !/^shoe/.test(hand));
  for (const [hand, thing] of held) over[thing] = hand;
  // Her fingers are laid by whoever has her go where the drawn one does (follow.ts).
  if (says.kind !== "wheels") for (const [finger, { on }] of Object.entries(says.curls ?? {})) over[finger] = on;
  for (const { name } of joints) if (/^face-/.test(name)) over[name] = "crown";
  for (const [thing, { on }] of [...Object.entries(says.hangs ?? {}), ...Object.entries(says.hinge ?? {})]) over[thing] = on;
  scene.updateMatrixWorld(true);
  for (const joint of joints) {
    const side = SIDE.exec(joint.name)?.[0] ?? "", on = says.kind === "crawl" ? undefined : ON[joint.name.replace(SIDE, "")];
    const above = joints.find((j) => j.name === (over[joint.name] ?? (on === undefined ? "" : on + (/^(hips|body)$/.test(on) ? "" : side))));
    if (above !== undefined && joint.parent !== above) above.attach(joint);
  }
  scene.updateMatrixWorld(true);
  for (const [, thing] of held) split(scene, thing);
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
