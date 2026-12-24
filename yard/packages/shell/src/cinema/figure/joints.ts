// A file whose joints lie side by side under one node, each where it stands and by its name (`extras.joint`), with all of
// the figure in one mesh: its joints are hung on each other as a body's are, and what it carries is made a part by itself,
// so that such a file is one like any other from there on (read.ts). What it has to say of that stands in its scene's
// `extras.figure`: `holds`, the joint that has hold of what it carries; `hangs`, what swings on a joint (hangs.ts);
// `crouch`, how much his hips sink in what he does, and `tips`, how far over he goes as he falls (read.ts `Figure`); `after`, what
// goes its own way then (`Apart`); `hinge`, what is joined to a thing he carries by a pin
// and goes wherever that goes (hinge.ts); `curls`, his fingers; `faces`, how the joints of his face make one (features.ts).

import * as THREE from "three";

/** What swings: the joint it hangs from, how fast it is brought back to where it hangs and how soon that is spent, how much of the thigh over it a piece of a coat goes along with, and of the whole leg under it, hip to ankle, one that hangs to his feet, and how much that goes by a bent knee and not by his foot; and how far under its end its lowest strips hang, as a share of its length from its joint; `plumb`: it hangs the way it was painted, spread as it is over an arm, and goes by how that is turned only as far as is wanting from 1. */
export type Hangs = { readonly on: string; readonly stiff: number; readonly slow: number; readonly plumb?: number; readonly thigh?: number; readonly leg?: number; readonly knee?: number; readonly low?: number; readonly drift?: Drift } & Partial<Door>;
/** Cloth and hair of one who hangs in the air: it goes with what it is on, and by itself so many degrees to and fro, once in so many seconds, beginning at such a share of that. */
export type Drift = readonly [turned: number, every: number, from: number];
/** A door, a shutter: it only turns about the upright line of him it is on, so many degrees either way at the most (`door`), creaks to and fro so many as he stands (`sway`), and is pressed shut so many as he lies on it (`shut`). */
export type Door = { readonly door: number; readonly sway: number; readonly shut: number };
/** What is joined to another thing by a pin, the second of two boards, a jaw, a lid: the joint that thing hangs on; and in degrees further open than the file has it, how far it falls open as he is struck, how far it opens and shuts as he stands, and where it is once he lies (below 0: shut further); `late`: how far down in his fall that begins, 0 to 1: a rod that breaks last of all. */
export type Hinge = { readonly on: string; readonly gape?: number; readonly breath?: number; readonly shut?: number; readonly late?: number };
/** One who hangs in the air goes up and down by so much, in his heights, once in so many seconds. */
export type Hover = { readonly rise: number; readonly every: number };
/** A joint of a finger: what it is on, the line it shuts about, in the figure as its file has it, and how far, radians; `open`: how far it opens in place of that, where a hand painted shut has each of its joints open in its own way. */
export type Curl = { readonly on: string; readonly about: readonly [number, number, number]; readonly most: number; readonly open?: number };
/** A hand painted shut on what it holds, as far as `shut`, that keeps hold of it as he falls until `from` of that time is over, and is open so long after, a share of it as well. */
export type Opens = { readonly shut: number; readonly from: number; readonly over: number };
/** What rolls away from him as he falls (falls.ts): how big round it is, how far from its joint its middle is, which way its flat looks as he stands, how far it goes, in his heights, and how far round it comes on its way, radians. */
export type Rolls = { readonly r: number; readonly from?: number; readonly face: readonly [number, number, number]; readonly far: number; readonly bend: number };
/** A face, by the joints of it: how far each goes from where it is painted, in his heights, and is turned, degrees about each line. */
export type Face = Readonly<Record<string, readonly [number, number, number, number, number, number]>>;
type Says = { readonly tall?: number; readonly pocket?: Readonly<Record<string, string>>; readonly hover?: Hover; readonly curls?: Readonly<Record<string, Curl>>; readonly faces?: Readonly<Record<string, Face>>; readonly blinks?: number; readonly ends?: string; readonly rolls?: Rolls; readonly sits?: number; readonly hinge?: Readonly<Record<string, Hinge>>; readonly holds?: Readonly<Record<string, string>>; readonly hangs?: Readonly<Record<string, Hangs>>; readonly crouch?: number; readonly kind?: string; readonly crawl?: { readonly root?: number }; readonly apart?: Readonly<Record<string, Apart["goes"]>>; readonly after?: Readonly<Record<string, readonly (readonly [at: number, x: number, y: number, z: number, tipped: number, round: number, turned: number])[]>>; readonly tips?: number; readonly nape?: number; readonly shut?: Readonly<Record<string, number>>; readonly letsAt?: readonly [from: number, over: number]; readonly bends?: Readonly<Record<string, readonly [number, number, number]>>; readonly wide?: Readonly<Record<string, number>>; readonly looks?: readonly Glance[] };

/** Which hand, by the names of its joints. */
type Side = 1 | -1;
/** Which joint each is on, whatever side it is of. */
const ON: Readonly<Record<string, string>> = { body: "hips", crown: "body", sleeve: "body", fore: "sleeve", fist: "fore", leg: "hips", shin: "leg", shoe: "shin" };
const SIDE = /-?1$/;
/** The joints of a face, all of them on his head. */
export const FACE = /^face-/;

/** Where he looks as he falls, one who looks after what he lets go of: at such a share of that time, his head turned so far to that side, and down, degrees. */
export type Glance = readonly [at: number, turned: number, down: number];
const saysOf = (scene: THREE.Object3D): Says => (scene.userData as { readonly figure?: Says }).figure ?? {};
export const crouchIn = (scene: THREE.Object3D): number => saysOf(scene).crouch ?? 1;
export const glancesIn = (scene: THREE.Object3D): readonly Glance[] => saysOf(scene).looks ?? [];
/** Whether what he holds keeps the side of it to us that it has as he stands, however his hand turns: `wide` says how much of that it goes along with, and of a quill it is nothing. */
export const broadIn = (scene: THREE.Object3D): boolean => Object.values(saysOf(scene).holds ?? {}).some((thing) => saysOf(scene).wide?.[thing] === 0 && thing !== bearsIn(scene));
export const tipsIn = (scene: THREE.Object3D): number => saysOf(scene).tips ?? 1;
/** How much of what his trunk leans and turns his head goes along with: all of it where it is a bell set down on his shoulders, or there would be a gap under it. */
export const napeIn = (scene: THREE.Object3D): number => saysOf(scene).nape ?? 0;
/** What the file reckons his heights by. */
export const tallIn = (scene: THREE.Object3D): number | null => saysOf(scene).tall ?? null;
/** Which hands of his keep hold of what they have as he falls, and when they let go of it. */
export function opensIn(scene: THREE.Object3D): Readonly<Partial<Record<Side, Opens>>> | null {
  const { shut, letsAt } = saysOf(scene);
  return shut === undefined || letsAt === undefined ? null : Object.fromEntries(Object.entries(shut).map(([hand, far]) => [hand.endsWith("-1") ? -1 : 1, { shut: far, from: letsAt[0], over: letsAt[1] }]));
}
/** For a body of rings on many feet (crawl.ts): which of its rings stays where it is as its front goes up, counted from its head. Null for any other. */
export type Crawl = { readonly root: number };
export const crawlIn = (scene: THREE.Object3D): Crawl | null => {
  const { kind, crawl } = saysOf(scene);
  return kind === "crawl" ? { root: crawl?.root ?? 7 } : null;
};
/**
 * How a thing goes its own way as he falls, a piece of what he bore, a staff he lets go of that stands on by itself, a hat:
 * at such a share of that time (0 to 1), how far it is from its place as he stands, ahead of him (below 0), up and to the one
 * who plays, in his heights; how far its top has gone over ahead of him, and to the one who plays, and how far it is turned
 * about its upright, degrees. Until the first of them it is his. `tips`: it is laid over to the one who plays after it was
 * turned, and not before. A hand of his may go so as well, with its arm after it: `elbow` is the way his elbow is then.
 */
export type Apart = { readonly goes: readonly (readonly [at: number, x: number, y: number, z: number, turned: number, tipped: number, round?: number])[]; readonly tips: boolean; readonly elbow?: readonly [number, number, number] };
export function apartIn(scene: THREE.Object3D): Readonly<Record<string, Apart>> {
  const { apart = {}, after = {}, bends = {} } = saysOf(scene);
  return Object.fromEntries([
    ...Object.entries(apart).map(([name, goes]): [string, Apart] => [name, { goes, tips: false }]),
    ...Object.entries(after).map(([name, all]): [string, Apart] => {
      const elbow = bends[`${name.replace("fist", "sleeve")} down`];
      return [name, { goes: all.map(([at, x, y, z, tipped, round, turned]) => [at, x, y, z, turned, tipped, round] as const), tips: true, ...(elbow === undefined ? {} : { elbow }) }];
    }),
  ]);
}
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
/** The joint a file calls so: its node may go by another name. */
function jointOf(scene: THREE.Object3D, name: string): THREE.Object3D | null {
  let found: THREE.Object3D | null = null;
  scene.traverse((node) => {
    if ((node.userData as { readonly joint?: unknown }).joint === name) found = node;
  });
  return found;
}
/** His fingers (none in a file that has them in one with the hand), his faces, how often he blinks, s, and the one he is left with as he lies. */
export const curlsIn = (scene: THREE.Object3D): Readonly<Record<string, Curl>> => saysOf(scene).curls ?? {};
export type Looks = { readonly faces: Readonly<Record<string, Face>>; readonly blinks: number | null; readonly ends: string | null; /** What the file reckons his heights by. */ readonly tall: number | null };
export const looksIn = (scene: THREE.Object3D): Looks | null => {
  const { faces, blinks = null, ends = null, tall = null } = saysOf(scene);
  return faces === undefined ? null : { faces, blinks, ends, tall };
};
/** Whether he sits down on his behind as he falls, what hangs from his belt over his legs before him (hangs.ts). */
export const sitsIn = (scene: THREE.Object3D): boolean => (saysOf(scene).sits ?? 0) > 0;
export const rollsIn = (scene: THREE.Object3D): Rolls | null => saysOf(scene).rolls ?? null;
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
  for (const [thing, { on }] of [...Object.entries(says.hangs ?? {}), ...Object.entries(says.hinge ?? {}), ...Object.entries(says.curls ?? {})]) over[thing] = on;
  scene.updateMatrixWorld(true);
  for (const joint of joints) {
    const side = SIDE.exec(joint.name)?.[0] ?? "", on = says.kind === "crawl" ? undefined : FACE.test(joint.name) ? "crown" : ON[joint.name.replace(SIDE, "")];
    const above = joints.find((j) => j.name === (over[joint.name] ?? (on === undefined ? "" : on + (/^(hips|body|crown)$/.test(on) ? "" : side))));
    if (above !== undefined && joint.parent !== above) above.attach(joint);
  }
  scene.updateMatrixWorld(true);
  // What he bears is nothing he strikes with (read.ts `isWeapon`), whatever its joint is called.
  const bears = bearsIn(scene);
  for (const [, thing] of held) split(scene, [thing], thing === bears ? BORNE : `${thing}-held`);
  // The far half of a rod that is on a pin in the near one, and the hand carved at its end, are what he carries as well.
  for (const [thing, { on }] of Object.entries(says.hinge ?? {})) {
    if (on === bears || held.some(([, it]) => it === thing) || !held.some(([, it]) => it === on)) continue;
    const far: string[] = [];
    scene.getObjectByName(thing)?.traverse(({ name }) => void far.push(name));
    split(scene, far, `${thing}-held`);
  }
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

/** The mesh of what he bears. */
export const BORNE = "borne";
/** Has what hangs on these joints alone drawn as a mesh by itself, called `as`, beside the one it was in. */
function split(scene: THREE.Object3D, names: readonly string[], as: string): void {
  const whole: THREE.SkinnedMesh[] = [];
  scene.traverse((node) => {
    if (node instanceof THREE.SkinnedMesh && !node.name.startsWith(names[0]!) && node.name !== BORNE) whole.push(node);
  });
  for (const mesh of whole) {
    const shape = mesh.geometry as THREE.BufferGeometry, on = new Set(mesh.skeleton.bones.flatMap((b, i) => (names.includes(b.name) ? [i] : []))), { skinIndex, skinWeight } = shape.attributes;
    if (shape.index === null || on.size === 0) continue;
    const faces: [number[], number[]] = [[], []];
    for (let i = 0; i < shape.index.count; i += 3) {
      const corner = shape.index.getX(i);
      faces[[0, 1, 2, 3].reduce((sum, k) => sum + (on.has(skinIndex!.getComponent(corner, k)) ? skinWeight!.getComponent(corner, k) : 0), 0) > 0.5 ? 1 : 0].push(i);
    }
    if (faces.some((f) => f.length === 0)) continue;
    const held = new THREE.SkinnedMesh(part(shape, faces[1]), mesh.material);
    held.name = as;
    mesh.parent!.add(held);
    held.bind(mesh.skeleton, mesh.bindMatrix);
    mesh.geometry = part(shape, faces[0]);
    shape.dispose();
  }
}
