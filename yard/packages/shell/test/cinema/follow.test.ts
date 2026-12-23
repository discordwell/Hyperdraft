// A file's figure that goes where a game's own poses put it (cinema/figure/follow.ts), on a rig posed by hand: what a
// player sees of it is where its hands, its soles and its elbows are, and how what hangs on it swings.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Cast } from "../../src/cinema/scene.tsx";
import { follow } from "../../src/cinema/figure/follow.ts";
import { figureOf } from "../../src/cinema/figure/read.ts";

type P = readonly [number, number, number];
/** Where each joint stands as it rests, 1 high on a board, her front to the one who looks. The game's own and the file's alike, but for the file's size. */
const STANDS: Readonly<Record<string, readonly [over: string | null, at: P]>> = {
  board: [null, [0, 0.08, 0]], body: [null, [0, 0.5, 0]], crown: ["body", [0, 0.83, 0]],
  sleeve1: [null, [0.12, 0.78, 0]], fore1: [null, [0.24, 0.66, -0.06]], fist1: [null, [0.36, 0.56, 0.04]],
  "sleeve-1": [null, [-0.12, 0.78, 0]], "fore-1": [null, [-0.24, 0.66, -0.06]], "fist-1": [null, [-0.36, 0.56, 0.04]],
  leg1: [null, [0.06, 0.48, 0]], shin1: [null, [0.16, 0.3, 0.1]], shoe1: [null, [0.18, 0.14, 0]],
  "leg-1": [null, [-0.06, 0.48, 0]], "shin-1": [null, [-0.16, 0.3, 0.1]], "shoe-1": [null, [-0.18, 0.14, 0]],
};
const SIZE = 2;
/** The file: its joints side by side, and a tail of cloth on the trunk. */
function file(): THREE.Group {
  const scene = new THREE.Group(), all: THREE.Bone[] = [];
  const bone = (name: string, at: P, tip?: P): void => {
    const b = Object.assign(new THREE.Bone(), { name });
    b.position.set(...at).multiplyScalar(SIZE);
    if (tip) b.userData["tip"] = tip.map((x) => x * SIZE);
    scene.add(b);
    all.push(b);
  };
  for (const [name, [, at]] of Object.entries(STANDS)) bone(name, at);
  bone("hang-tail", [0, 0.6, -0.1], [0, -0.3, 0]);
  scene.userData["figure"] = { hangs: { "hang-tail": { on: "body", stiff: 90, slow: 6 } } };
  scene.updateMatrixWorld(true);
  const shape = new THREE.BoxGeometry(0.4, 1, 0.2).translate(0, 0.5, 0).scale(SIZE, SIZE, SIZE), n = shape.getAttribute("position").count;
  // Its coat hangs on the trunk, and what it stands on is the board's.
  shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: n }, (_, i) => [shape.getAttribute("position").getY(i) > 0 ? 1 : 0, 0, 0, 0]).flat(), 4));
  shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
  const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
  mesh.name = "coat";
  scene.add(mesh);
  mesh.bind(new THREE.Skeleton(all), new THREE.Matrix4());
  return scene;
}

/** What a pose changes: where joints go, and how the board and all of her are turned about the axis to the one who looks, radians, and how high all of her is. */
type Pose = { readonly goes?: Readonly<Record<string, P>>; readonly board?: number; readonly whole?: number; readonly up?: number };
function rig(now: { pose: Pose }): Cast {
  const root = new THREE.Group(), stance = Object.assign(new THREE.Group(), { name: "stance" }), joints = new Map<string, THREE.Group>();
  root.add(stance);
  for (const [name, [over]] of Object.entries(STANDS)) {
    const joint = Object.assign(new THREE.Group(), { name });
    joint.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), new THREE.MeshBasicMaterial()));
    (over === null ? stance : joints.get(over)!).add(joint);
    joints.set(name, joint);
  }
  // As high as the file is, from the ground up.
  joints.get("crown")!.children[0]!.position.y = 0.16;
  joints.get("board")!.children[0]!.position.y = -0.07;
  return {
    root,
    animate() {
      const { goes = {}, board = 0, whole = 0, up = 0 } = now.pose;
      for (const [name, joint] of joints) {
        const [over, at] = STANDS[name]!, from = over === null ? null : (goes[over] ?? STANDS[over]![1]), to = goes[name] ?? at;
        joint.position.set(to[0] - (from?.[0] ?? 0), to[1] - (from?.[1] ?? 0), to[2] - (from?.[2] ?? 0));
      }
      joints.get("board")!.rotation.z = board;
      stance.rotation.z = whole;
      stance.position.y = up;
    },
  };
}
function posed(pose: Pose = {}, tall?: number) {
  const now: { pose: Pose } = { pose: {} }, cast = follow(rig(now), figureOf(file(), []), { tall });
  now.pose = pose;
  let time = 0;
  const draw = (seconds = 0, next?: Pose): void => {
    if (next) now.pose = next;
    time += seconds;
    cast.animate(time, 0, 0, null, null);
    cast.root.updateMatrixWorld(true);
  };
  draw(5);
  const model = cast.root.children[1]!, bone = (name: string): THREE.Object3D => model.getObjectByName(name)!;
  const at = (name: string): THREE.Vector3 => bone(name).getWorldPosition(new THREE.Vector3());
  /** Where a point of a bone is: `tip` in the file's units from its joint as it rests. */
  const end = (name: string): THREE.Vector3 => bone(name).localToWorld(new THREE.Vector3(...(bone(name).userData["tip"] as P)));
  return { cast, at, end, draw };
}
const of = (name: string): THREE.Vector3 => new THREE.Vector3(...STANDS[name]![1]);

describe("a file's figure in a game's own poses", () => {
  it("rests as its file has it, at the height of the drawn one or a share of that, on the same ground", () => {
    const { at } = posed(), small = posed({}, 0.9);
    for (const name of Object.keys(STANDS)) expect(at(name).distanceTo(of(name)), name).toBeLessThan(/^(fore|shin)/.test(name) ? 0.03 : 0.012);
    expect(small.at("crown").y).toBeCloseTo(0.9 * at("crown").y, 2);
  });

  it("keeps both feet on the board as that tips, and on its belly once it lies on its back", () => {
    for (const board of [0.4, -0.5]) {
      const { at } = posed({ board, goes: Object.fromEntries(["shoe1", "shoe-1"].map((n) => [n, of(n).sub(of("board")).applyAxisAngle(new THREE.Vector3(0, 0, 1), board).add(of("board")).toArray()])) });
      for (const shoe of ["shoe1", "shoe-1"]) expect(at(shoe).sub(at("board")).applyAxisAngle(new THREE.Vector3(0, 0, 1), -board).distanceTo(of(shoe).sub(of("board"))), shoe).toBeLessThan(0.02);
    }
    const { at } = posed({ board: Math.PI });
    for (const shoe of ["shoe1", "shoe-1"]) expect(at(shoe).y, shoe).toBeGreaterThan(at("board").y + 0.02);
  });

  it("lays a hand on the board where the pose does, and goes down to it where her arm is too short", () => {
    const hand: P = [0.1, 0.1, 0.09], { at } = posed({ goes: { fist1: hand, fore1: [0.3, 0.4, 0.1], body: [0, 0.4, 0], crown: [0, 0.73, 0] } });
    expect(at("fist1").distanceTo(new THREE.Vector3(...hand))).toBeLessThan(0.02);
    expect(at("body").y).toBeLessThan(0.38);
  });

  it("bends over limbs of its own lengths, and lets go of what is out of reach", () => {
    const { at } = posed({ goes: { fist1: [3, 0.8, 0], fore1: [1, 0.8, 0.2], body: [0, 0.42, 0] } });
    const long = (a: string, b: string): number => at(a).distanceTo(at(b)) / of(a).distanceTo(of(b));
    for (const [a, b] of [["sleeve1", "fore1"], ["fore1", "fist1"], ["sleeve-1", "fore-1"], ["fore-1", "fist-1"]] as const) expect(long(a, b), `${a} ${b}`).toBeLessThan(1.16);
    for (const [a, b] of [["leg1", "shin1"], ["shin1", "shoe1"], ["leg-1", "shin-1"], ["shin-1", "shoe-1"]] as const) expect(long(a, b), `${a} ${b}`).toBeCloseTo(1, 2);
    // Towards it all the same.
    expect(at("fist1").x).toBeGreaterThan(0.4);
  });

  it("turns over whole, its limbs with it", () => {
    const { at } = posed({ whole: Math.PI, up: 1.5 });
    for (const name of ["crown", "shoe1", "shin1", "fore-1"]) expect(at(name).distanceTo(of(name).applyAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI).add(new THREE.Vector3(0, 1.5, 0))), name).toBeLessThan(0.03);
  });

  it("lies on the ground, and not in it, however low a pose has its trunk", () => {
    const { at } = posed({ whole: Math.PI / 2, up: 0.05 });
    expect(at("crown").y).toBeGreaterThan(0.15);
    expect(at("crown").x).toBeLessThan(-0.7);
  });

  it("has what hangs on it stay behind, swing on and come to rest; and the same moment drawn twice is the same", () => {
    const { end, draw } = posed(), hung = end("hang-tail"), all = ["body", "crown", "board", ...Object.keys(STANDS).filter((n) => /1$/.test(n))];
    const over: Pose = { goes: Object.fromEntries(all.map((n) => [n, [of(n).x + 0.3, of(n).y, of(n).z]])) };
    draw(0.03, over);
    const behind = end("hang-tail");
    expect(behind.x).toBeLessThan(hung.x + 0.27);
    draw(0);
    expect(end("hang-tail").distanceTo(behind)).toBeLessThan(1e-6);
    let most = 0;
    for (let i = 0; i < 90; i++) {
      draw(0.033);
      most = Math.max(most, end("hang-tail").x);
    }
    expect(most).toBeGreaterThan(hung.x + 0.302);
    expect(end("hang-tail").x).toBeCloseTo(hung.x + 0.3, 2);
  });

  it("is seen in place of the game's own figure", () => {
    const { cast } = posed(), seen: string[] = [];
    cast.root.traverseVisible((node) => {
      if (node instanceof THREE.Mesh) seen.push(node.name || node.parent!.name);
    });
    expect(seen.sort()).toEqual(["coat"]);
  });
});
