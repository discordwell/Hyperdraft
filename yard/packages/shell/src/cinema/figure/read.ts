// Reads a figure out of a file (.glb: its shapes with bones, one or two surfaces, and the clips `idle`, `attack`, `hit`
// and `walk`, of those it has), and gets it ready to be stood on a stage as often as it is asked for (cast.ts). Only a
// game that has such files loads this (scene.tsx `Cinema.makeCast` is the game's own).

import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Apart, Crawl, Curl, Glance, Hangs, Hover, Looks, Rolls } from "./joints.ts";
import { apartIn, bearsIn, broadIn, crawlIn, crouchIn, curlsIn, glancesIn, hangsIn, hingeIn, hoverIn, joined, looksIn, napeIn, opensIn, piecesIn, pocketIn, ridesIn, rollsIn, sitsIn, tallIn, tipsIn } from "./joints.ts";
import type { Legs } from "./legs.ts";
import { giveLegs } from "./legs.ts";

export const CLIPS = ["idle", "attack", "hit", "walk"] as const;
export type Clips = Partial<Record<(typeof CLIPS)[number], THREE.AnimationClip>>;

/** A file's figure, as every one of its kind on the stage is copied from it. Lengths are the file's own. */
export type Figure = {
  readonly scene: THREE.Group;
  readonly clips: Clips;
  /** From its soles to its crown, whatever it carries left out. */
  readonly tall: number;
  /** How high its soles stand in the file. */
  readonly low: number;
  readonly legs: Legs;
  /** Points of its body by which it is laid on the floor, however it lies. */
  readonly points: readonly Point[];
  /** Points of the doors it wears, for one that lies on those too (falls.ts `broad`). */
  readonly sides: readonly Point[];
  /** What swings on it, by its joint's name (hangs.ts). */
  readonly hangs: Readonly<Record<string, Hangs>>;
  /** How much of what a blow takes his hips down is his: little in a coat that lies on his legs to the ankle, which a bent knee would come through. */
  readonly crouch: number;
  /** How much of the way over he goes as he falls in one piece: less for one who leans back as he stands, or his head would be in the floor. */
  readonly tips: number;
  /** How much of what his trunk does his head goes along with, 0 to 1 (joints.ts `napeIn`). */
  readonly nape: number;
  /** Whether what he holds keeps its broad side to us. */
  readonly broad: boolean;
  /** What it is told by, where it is no man's body but rings on many feet (crawl.ts). */
  readonly crawl: Crawl | null;
  /** What of it is on a hinge (hinge.ts). */
  readonly hinge: ReturnType<typeof hingeIn>;
  /** The joint of the thing he bears in his other hand (joints.ts `bearsIn`), and the pieces it is made of. */
  readonly bears: string | null;
  readonly loose: ReturnType<typeof piecesIn>;
  /** What goes its own way as he falls, by its joint's name. */
  readonly apart: Readonly<Record<string, Apart>>;
  /** Where he looks meanwhile. */
  readonly glances: readonly Glance[];
  /** The joint of the board both its feet are on, which of its hands is in a pocket and what that goes with, and how it hangs in the air (joints.ts). */
  readonly rides: string | null;
  readonly pocket: ReturnType<typeof pocketIn>;
  readonly hover: Hover | null;
  readonly sits: boolean;
  /** How that rolls away from him as he falls, where it is round. */
  readonly rolls: Rolls | null;
  /** His faces, and his fingers (features.ts). */
  readonly looks: Looks | null;
  readonly curls: Readonly<Record<string, Curl>>;
  /** Which hands keep hold of what they have as he falls, and until when; null: both open as he begins to. */
  readonly opens: ReturnType<typeof opensIn>;
  /** What the ways of `apart` are told in, in the file's lengths: his height without what stands over his crown. */
  readonly heights: number;
};
/** `leg`: the leg it is part of, by its name (legs.ts), or null. */
export type Point = { readonly mesh: string; readonly at: number; readonly leg: string | null };

const nameOf = (clip: THREE.AnimationClip): string => clip.name.toLowerCase().replace(/^.*[|/]/, "");
/** What it carries is named so, one thing or two, and is no part of its height; nor is what swings on that, which is no part of what it strikes with either. */
export const isHung = (node: THREE.Object3D | null): boolean => node !== null && (/^hang/i.test(node.name) || isHung(node.parent));
export const isWeapon = (node: THREE.Object3D | null): boolean => node !== null && !isHung(node) && (/^(weapon|second)/i.test(node.name) || isWeapon(node.parent));

export const meshesOf = (root: THREE.Object3D): readonly THREE.Mesh[] => {
  const all: THREE.Mesh[] = [];
  root.traverse((node) => {
    if (node instanceof THREE.Mesh) all.push(node);
  });
  return all;
};

/** Brings everything under `root` to where it stands now. (A mesh with bones learns its own place from `updateMatrixWorld` alone.) */
export function settle(root: THREE.Object3D): void {
  root.updateWorldMatrix(true, false);
  root.updateMatrixWorld(true);
}

/** Where a corner of a mesh stands in the world as its bones have it now. */
export function cornerOf(mesh: THREE.Mesh, i: number, into: THREE.Vector3): THREE.Vector3 {
  into.fromBufferAttribute((mesh.geometry as THREE.BufferGeometry).getAttribute("position"), i);
  if (mesh instanceof THREE.SkinnedMesh) mesh.applyBoneTransform(i, into);
  return into.applyMatrix4(mesh.matrixWorld);
}

/** Not what it lies on: a hand hangs lower than the rest of it, and so does a coat, on the bone that is left over its legs, and what swings on it. */
const HANGS = /^(sleeve|fore|fist|curl|thumb|weapon|second|root|skirt|hang)/;
const LEG = /^(leg|shin|shoe|foot|feel)/;
/** The bone that holds most of each corner, by a shape's weights: a body's corners are asked many times over as one is stood in it. */
const HOLDERS = new WeakMap<object, Uint16Array>();
function holdersOf({ skinIndex, skinWeight }: THREE.BufferGeometry["attributes"]): Uint16Array {
  const known = HOLDERS.get(skinWeight!) ?? Uint16Array.from({ length: skinWeight!.count }, (_, at) => {
    let most = 0;
    for (let k = 1; k < 4; k++) if (skinWeight!.getComponent(at, k) > skinWeight!.getComponent(at, most)) most = k;
    return skinIndex!.getComponent(at, most);
  });
  HOLDERS.set(skinWeight!, known);
  return known;
}
/** The bone that holds most of a corner. */
export function holderOf(mesh: THREE.Mesh, at: number): string {
  if (!(mesh instanceof THREE.SkinnedMesh)) return "";
  return mesh.skeleton.bones[holdersOf((mesh.geometry as THREE.BufferGeometry).attributes)[at]!]!.name;
}
/** How many corners of a body are asked where they are while it falls. */
const ASKED = 260;

/** Every way out of the middle of a thing: along its sides, its edges and its corners. */
const WAYS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => new THREE.Vector3(x, y, z)))).filter((way) => way.lengthSq() > 0);
/** Those corners of its legs that stand out furthest, each way, by the bone they hang on: a boot is laid on its side or its toe, and few corners of one are among those asked of all of him. */
function furthest(meshes: readonly THREE.Mesh[]): readonly { readonly mesh: string; readonly at: number; readonly on: string }[] {
  const by = new Map<string, { far: number; at: number }>(), at = new THREE.Vector3();
  for (const mesh of meshes) for (let i = 0; i < mesh.geometry.getAttribute("position").count; i += 3) {
    const on = holderOf(mesh, i);
    if (!LEG.test(on)) continue;
    cornerOf(mesh, i, at);
    WAYS.forEach((way, k) => {
      const key = `${mesh.name} ${on} ${k}`, far = at.dot(way), most = by.get(key);
      if (most === undefined || far > most.far) by.set(key, { far, at: i });
    });
  }
  return [...by].map(([key, { at: i }]) => ({ mesh: key.split(" ")[0]!, on: key.split(" ")[1]!, at: i }));
}

/** Its file is a megabyte and more, asked for ahead of the fight that wants it: whatever the page draws now goes before it on the line. */
export async function readFigure(url: string): Promise<Figure> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const file = await fetch(url, { priority: "low" });
  if (!file.ok) throw new Error(`${url}: ${file.status}`);
  const { scene, animations } = await loader.parseAsync(await file.arrayBuffer(), "");
  return figureOf(scene, animations);
}

/** What a file held, made ready. */
export function figureOf(scene: THREE.Group, animations: readonly THREE.AnimationClip[]): Figure {
  joined(scene);
  const clips: Clips = Object.fromEntries(CLIPS.flatMap((name) => {
    const clip = animations.find((c) => nameOf(c) === name);
    return clip === undefined ? [] : [[name, clip]];
  }));
  if (clips.idle !== undefined) {
    const mixer = new THREE.AnimationMixer(scene);
    mixer.clipAction(clips.idle).play();
    mixer.update(0);
    mixer.stopAllAction();
    mixer.uncacheRoot(scene);
  }
  scene.updateMatrixWorld(true);
  const meshes = meshesOf(scene), at = new THREE.Vector3(), bears = bearsIn(scene);
  let low = Number.POSITIVE_INFINITY, high = Number.NEGATIVE_INFINITY, corners = 0;
  for (const mesh of meshes) {
    // Its bones carry it past the box its shape was measured in.
    mesh.frustumCulled = false;
    if (isWeapon(mesh) || isHung(mesh)) continue;
    const { count } = mesh.geometry.getAttribute("position");
    corners += count;
    for (let i = 0; i < count; i++) {
      // The frame he stands in is over his head, and is not how tall he is.
      if (bears !== null && holderOf(mesh, i).startsWith(bears)) continue;
      const { y } = cornerOf(mesh, i, at);
      low = Math.min(low, y);
      high = Math.max(high, y);
    }
  }
  const crawl = crawlIn(scene), legs: Legs = crawl === null ? giveLegs(scene, low, high - low) : { hip: low, apart: [] }, every = Math.max(1, Math.floor(corners / ASKED));
  const own = meshes.filter((m) => !isWeapon(m) && !isHung(m)), all = own.flatMap((m) => Array.from({ length: Math.floor(m.geometry.getAttribute("position").count / every) }, (_, i) => ({ mesh: m.name, at: i * every, on: holderOf(m, i * every) })));
  const points = [...all, ...furthest(own)].filter(({ on }) => !HANGS.test(on)).map(({ mesh, at, on }) => ({ mesh, at, leg: LEG.test(on) ? on.replace(LEG, "leg") : null })), hangs = hangsIn(scene);
  const sides = all.filter(({ on }) => hangs[on]?.door !== undefined).map(({ mesh, at }) => ({ mesh, at, leg: null }));
  return { scene, clips, tall: high - low, low, legs, points, sides, hangs, crouch: crouchIn(scene), tips: tipsIn(scene), nape: napeIn(scene), broad: broadIn(scene), crawl, hinge: hingeIn(scene), bears, loose: piecesIn(scene), apart: apartIn(scene), glances: glancesIn(scene), rides: ridesIn(scene), pocket: pocketIn(scene), hover: hoverIn(scene), sits: sitsIn(scene), rolls: bears === null ? null : rollsIn(scene), looks: looksIn(scene), curls: curlsIn(scene), opens: opensIn(scene), heights: tallIn(scene) ?? high - low };
}
