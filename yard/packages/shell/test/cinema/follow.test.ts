// A file's figure that goes where a game's own poses put it (cinema/figure/follow.ts), on a rig posed by hand: what a
// player sees of it is where its hands, its soles, its knees and its head are.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Cast } from "../../src/cinema/scene.tsx";
import { follow } from "../../src/cinema/figure/follow.ts";
import { figureOf } from "../../src/cinema/figure/read.ts";

type P = readonly [number, number, number];
/** Where each joint of the file stands as it was made, 2 high, its elbows and knees a little bent. */
const FILE: Readonly<Record<string, readonly [over: string | null, at: P]>> = {
  root: [null, [0, 0, 0]], body: ["root", [0, 1, 0]], crown: ["body", [0, 1.66, 0]],
  sleeve1: ["body", [-0.24, 1.6, 0]], fore1: ["sleeve1", [-0.34, 1.22, -0.03]], fist1: ["fore1", [-0.36, 0.86, 0.05]],
  "sleeve-1": ["body", [0.24, 1.6, 0]], "fore-1": ["sleeve-1", [0.34, 1.22, -0.03]], "fist-1": ["fore-1", [0.36, 0.86, 0.05]],
  leg1: ["body", [-0.13, 0.98, 0]], shin1: ["leg1", [-0.14, 0.52, 0.05]], shoe1: ["shin1", [-0.14, 0.12, 0]],
  "leg-1": ["body", [0.13, 0.98, 0]], "shin-1": ["leg-1", [0.14, 0.52, 0.05]], "shoe-1": ["shin-1", [0.14, 0.12, 0]],
};
function file(): THREE.Group {
  const scene = new THREE.Group(), bones = new Map<string, THREE.Bone>();
  for (const [name, [over, at]] of Object.entries(FILE)) {
    const bone = Object.assign(new THREE.Bone(), { name }), parent = over === null ? null : FILE[over]![1];
    bone.position.set(at[0] - (parent?.[0] ?? 0), at[1] - (parent?.[1] ?? 0), at[2] - (parent?.[2] ?? 0));
    (over === null ? scene : bones.get(over)!).add(bone);
    bones.set(name, bone);
  }
  scene.updateMatrixWorld(true);
  const all = [...bones.values()], shape = new THREE.BoxGeometry(0.6, 2, 0.3).translate(0, 1, 0), n = shape.getAttribute("position").count;
  shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(new Array(n * 4).fill(0), 4));
  shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
  const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
  mesh.name = "coat";
  scene.add(mesh);
  mesh.bind(new THREE.Skeleton(all), new THREE.Matrix4());
  return scene;
}

/** The game's own: joints on one ground, 1 high, posed by where each is. Its soles are 0.05 under its ankles. */
type Pose = { readonly [joint: string]: P };
const STANDS: Pose = {
  body: [0, 0.5, 0], crown: [0, 0.83, 0], board: [0, 0.02, 0],
  sleeve1: [-0.12, 0.8, 0], fore1: [-0.2, 0.62, 0], fist1: [-0.2, 0.45, 0.05], "sleeve-1": [0.12, 0.8, 0], "fore-1": [0.2, 0.62, 0], "fist-1": [0.2, 0.45, 0.05],
  leg1: [-0.07, 0.49, 0], shin1: [-0.09, 0.27, 0.05], shoe1: [-0.09, 0.05, 0], "leg-1": [0.07, 0.49, 0], "shin-1": [0.09, 0.27, 0.05], "shoe-1": [0.09, 0.05, 0],
};
type Posed = { now: Pose; turn?: number };
function rig(pose: Posed): Cast {
  const root = new THREE.Group(), joints = new Map<string, THREE.Group>();
  for (const name of Object.keys(STANDS)) {
    const joint = Object.assign(new THREE.Group(), { name });
    joint.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshBasicMaterial()));
    joints.set(name, joint);
    if (name !== "crown") root.add(joint);
  }
  joints.get("body")!.add(joints.get("crown")!);
  return {
    root,
    animate() {
      for (const [name, joint] of joints) joint.position.set(...(pose.now[name] ?? STANDS[name]!));
      joints.get("crown")!.position.sub(joints.get("body")!.position);
      joints.get("body")!.rotation.set(0, pose.turn ?? 0, 0);
    },
  };
}
const GROUND = 0;
function posed(now: Pose, turn = 0) {
  const pose: Posed = { now: {} }, cast = follow(rig(pose), figureOf(file(), []), { height: 1, ground: GROUND, keeps: ["board"] });
  Object.assign(pose, { now, turn });
  cast.animate(0, 0, 0, null, null);
  cast.root.updateMatrixWorld(true);
  const bones = cast.root.children[1]!;
  return { cast, at: (name: string): THREE.Vector3 => bones.getObjectByName(name)!.getWorldPosition(new THREE.Vector3()) };
}

describe("a file's figure in a game's own poses", () => {
  it("stands on its soles, its hands where the pose has them", () => {
    const { at } = posed({});
    for (const side of [1, -1]) {
      // Its own ankle is higher than the game's; its sole is on the same floor.
      expect(at(`shoe${side}`).y).toBeCloseTo(0.06, 2);
      expect(at(`fist${side}`).distanceTo(new THREE.Vector3(...STANDS[`fist${side}`]!))).toBeLessThan(0.01);
    }
  });

  it("bends its elbows and knees to the side the pose names, over limbs of its own lengths", () => {
    const { at } = posed({ body: [0, 0.34, 0], shin1: [-0.3, 0.2, 0.02], "shin-1": [0.09, 0.2, 0.3], fist1: [-0.05, 0.4, 0.2], fore1: [-0.4, 0.5, 0.1] });
    const long = (a: string, b: string) => at(a).distanceTo(at(b));
    const was = (a: string, b: string) => new THREE.Vector3(...FILE[a]![1]).distanceTo(new THREE.Vector3(...FILE[b]![1])) / 2;
    for (const [a, b] of [["sleeve1", "fore1"], ["fore1", "fist1"], ["leg1", "shin1"], ["shin1", "shoe1"], ["leg-1", "shin-1"], ["shin-1", "shoe-1"]] as const) expect(long(a, b), `${a} ${b}`).toBeCloseTo(was(a, b), 4);
    expect(at("fist1").distanceTo(new THREE.Vector3(-0.05, 0.4, 0.2))).toBeLessThan(0.01);
    // One knee out to her right, the other to the front.
    expect(at("shin1").x).toBeLessThan(at("shoe1").x - 0.05);
    expect(at("shin-1").z).toBeGreaterThan(at("shoe-1").z + 0.05);
  });

  it("turns as the pose turns, and stops short of what it cannot reach", () => {
    const { at } = posed({ fist1: [-3, 0.8, 0], fore1: [-1, 0.8, 0.2] }, Math.PI / 2);
    // A quarter turn to its left: its right shoulder comes to the front.
    expect(at("sleeve1").z).toBeGreaterThan(0.08);
    expect(at("fist1").distanceTo(at("sleeve1"))).toBeLessThan(0.4);
    expect(at("fist1").x).toBeLessThan(at("sleeve1").x - 0.25);
  });

  it("is seen in place of the game's own figure, but for what that one stands on", () => {
    const { cast } = posed({}), seen: string[] = [];
    cast.root.traverseVisible((node) => {
      if (node instanceof THREE.Mesh) seen.push(node.name || node.parent!.name);
    });
    expect(seen.sort()).toEqual(["board", "coat"]);
  });
});
