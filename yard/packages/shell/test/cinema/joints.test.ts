// A figure whose file lays its joints side by side and says by name what they are (cinema/figure/joints.ts), with all of it
// in one mesh and no clips: it stands, breathes, takes a blow and strikes as any other does, and what hangs on what it
// carries swings as it moves and stops (cinema/figure/hangs.ts).

import * as THREE from "three";
import { beforeEach, describe, expect, it } from "vitest";
import type { Cast } from "../../src/cinema/scene.tsx";
import { hanging } from "../../src/cinema/figure/hangs.ts";
import { stand } from "../../src/cinema/figure/index.ts";
import { cornerOf, figureOf, meshesOf, settle } from "../../src/cinema/figure/read.ts";
import type { Told } from "../../src/stage/director.ts";

type P = readonly [number, number, number];
const JOINTS: Readonly<Record<string, P>> = {
  hips: [0, 0.95, 0], body: [0, 0.95, 0], crown: [0, 1.52, 0.02],
  sleeve1: [0.2, 1.42, 0], fore1: [0.25, 1.14, 0], fist1: [0.27, 0.9, 0.1], "sleeve-1": [-0.2, 1.42, 0], "fore-1": [-0.25, 1.14, 0], "fist-1": [-0.27, 0.9, 0.1],
  leg1: [0.1, 0.92, 0], shin1: [0.12, 0.5, 0.04], shoe1: [0.13, 0.09, 0], "leg-1": [-0.1, 0.92, 0], "shin-1": [-0.12, 0.5, 0.04], "shoe-1": [-0.13, 0.09, 0],
  weapon: [-0.27, 0.9, 0.1], "hang-sign": [-0.27, 0.92, 0.85],
};
const PARTS: readonly (readonly [on: string, size: P, at: P])[] = [
  ["body", [0.34, 0.6, 0.24], [0, 1.2, 0]], ["crown", [0.22, 0.28, 0.24], [0, 1.66, 0.03]], ["fore1", [0.08, 0.26, 0.08], [0.26, 1.02, 0.05]], ["fore-1", [0.08, 0.26, 0.08], [-0.26, 1.02, 0.05]],
  ["leg1", [0.12, 0.42, 0.12], [0.11, 0.71, 0.02]], ["leg-1", [0.12, 0.42, 0.12], [-0.11, 0.71, 0.02]], ["shoe1", [0.1, 0.09, 0.26], [0.13, 0.045, 0.06]], ["shoe-1", [0.1, 0.09, 0.26], [-0.13, 0.045, 0.06]],
  ["weapon", [0.06, 0.06, 0.8], [-0.27, 0.92, 0.45]],
];
/** Every joint under one node, and one mesh for all of it; a sign hangs on the end of what it carries. */
function file(): THREE.Group {
  const scene = new THREE.Group(), over = new THREE.Group(), names = Object.keys(JOINTS);
  scene.userData = { figure: { holds: { "fist-1": "weapon" }, hangs: { "hang-sign": { on: "weapon", stiff: 70, slow: 2.5 } } } };
  scene.add(over);
  const bones = names.map((name) => Object.assign(new THREE.Bone(), { name, userData: { joint: name, tip: [0, -0.2, 0] } }));
  bones.forEach((bone, i) => over.add(bone).children[i]!.position.set(...JOINTS[names[i]!]!));
  scene.updateMatrixWorld(true);
  const all = { position: [] as number[], normal: [] as number[], skinIndex: [] as number[], skinWeight: [] as number[] }, index: number[] = [];
  for (const [on, size, at] of PARTS) {
    const shape = new THREE.BoxGeometry(...size, 2, 4, 4).translate(...at), first = all.position.length / 3, n = shape.getAttribute("position").count;
    all.position.push(...shape.getAttribute("position").array);
    all.normal.push(...shape.getAttribute("normal").array);
    for (let i = 0; i < n; i++) {
      all.skinIndex.push(names.indexOf(on), 0, 0, 0);
      all.skinWeight.push(1, 0, 0, 0);
    }
    index.push(...Array.from(shape.index!.array, (i) => i + first));
  }
  const shape = new THREE.BufferGeometry().setIndex(index);
  shape.setAttribute("position", new THREE.Float32BufferAttribute(all.position, 3));
  shape.setAttribute("normal", new THREE.Float32BufferAttribute(all.normal, 3));
  shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(all.skinIndex, 4));
  shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(all.skinWeight, 4));
  const mesh = Object.assign(new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial()), { name: "figure" });
  scene.add(mesh);
  mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  bones.at(-1)!.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.02).translate(0, -0.1, 0), new THREE.MeshStandardMaterial()), { name: "sign-one" }));
  return scene;
}

const told = (t: Partial<Told>): Told => ({ struck: null, walked: null, ...t });
let cast: Cast;
beforeEach(() => {
  cast = stand(figureOf(file(), []), { height: 1, ground: 0, turn: -33, falls: "folds", goes: "stamps", strikes: { blow: "crook" } });
});
const at = new THREE.Vector3();
const cornersOf = (name: string): readonly THREE.Vector3[] => {
  settle(cast.root);
  const mesh = meshesOf(cast.root).find((m) => m.name === name)!;
  return Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => cornerOf(mesh, i, at).clone());
};
/** How far the sign hangs out of the plumb, radians. */
function leans(): number {
  settle(cast.root);
  const sign = cast.root.getObjectByName("sign-one")!, end = sign.localToWorld(new THREE.Vector3(0, -0.2, 0)).sub(sign.getWorldPosition(new THREE.Vector3()));
  return end.angleTo(new THREE.Vector3(0, -1, 0));
}

describe("a file that names its joints side by side", () => {
  it("has them hung on each other, and what it carries as a part of its own that its height leaves out", () => {
    const over = (name: string): string => cast.root.getObjectByName(name)!.parent!.name;
    expect(["body", "crown", "fist-1", "weapon", "hang-sign", "shoe1", "leg-1"].map(over)).toEqual(["hips", "body", "fore-1", "fist-1", "weapon", "shin1", "hips"]);
    expect(meshesOf(cast.root).map((m) => m.name).toSorted()).toEqual(["figure", "sign-one", "weapon-held"]);
    cast.animate(0, 0, 0, null, told({}));
    const body = cornersOf("figure").map((c) => c.y);
    expect(Math.max(...body) - Math.min(...body)).toBeCloseTo(1, 1);
  });

  it("breathes as it stands and gives way to a blow with no clip for either, its feet where they were", () => {
    const heads = [0, 0.8, 1.3].map((t) => (cast.animate(t, 0, 0, null, told({})), cornersOf("figure").filter((c) => c.y > 0.85).map((c) => c.toArray().map((v) => v.toFixed(3)).join()).join(" ")));
    expect(new Set(heads).size).toBe(3);
    const front = (): number => cornersOf("figure").filter((c) => c.y > 0.85).reduce((n, c, _, all) => n + c.x / all.length, 0), stood = front(), sole = Math.min(...cornersOf("figure").map((c) => c.y));
    cast.animate(1.7, 0, 1, null, told({}));
    expect(front() - stood).toBeGreaterThan(0.05);
    expect(Math.min(...cornersOf("figure").map((c) => c.y))).toBeCloseTo(sole, 1);
  });

  it("strikes past its front foot with the end of what it carries, which has run back through its hand", () => {
    const swing = { at: 1, left: 1, by: "blow", held: 0, went: 0.14, gone: 0 } as const;
    cast.animate(0, 0, 0, null, told({ swing }));
    const feet = cornersOf("figure").filter((c) => c.y < 0.06), tip = Math.min(...cornersOf("weapon-held").map((c) => c.x)), hand = cast.root.getObjectByName("fist-1")!.getWorldPosition(new THREE.Vector3());
    expect(Math.min(...feet.map((c) => c.x)) - tip).toBeGreaterThan(0.3);
    expect(Math.max(...cornersOf("weapon-held").map((c) => c.x))).toBeGreaterThan(hand.x + 0.1);
  });

  it("has what hangs on it plumb as it stands, swinging once it has gone somewhere, and still again soon after", () => {
    let t = 0, most = 0;
    const goes = (s: number, speed: number): void => {
      for (let i = 0; i < s * 60; i++) {
        cast.root.position.x += speed / 60;
        cast.animate((t += 1 / 60), 0, 0, null, told({}));
        most = Math.max(most, leans());
      }
    };
    goes(0.5, 0);
    expect(most).toBeLessThan(0.05);
    goes(0.4, -2);
    expect(most).toBeGreaterThan(0.25);
    goes(5, 0);
    expect(leans()).toBeLessThan(0.05);
  });
});

describe("a coil of rope on his trunk, in two lengths, one on the other", () => {
  const bone = (name: string, on: THREE.Object3D, at: P): THREE.Bone => {
    const made = Object.assign(new THREE.Bone(), { name, userData: { tip: [0, -0.2, 0] } });
    made.position.set(...at);
    on.add(made);
    return made;
  };
  const model = new THREE.Group(), body = bone("body", model, [0, 1, 0]), first = bone("hang-rope", body, [0, 0.4, 0]), next = bone("hang-rope2", first, [0, -0.2, 0]);
  const swings = hanging(model, model, { "hang-rope": { on: "body", stiff: 160, slow: 14 }, "hang-rope2": { on: "hang-rope", stiff: 110, slow: 9 } })!;
  const end = (of: THREE.Bone): THREE.Vector3 => of.localToWorld(new THREE.Vector3(0, -0.2, 0));

  it("stays by him in all its lengths however fast he goes", () => {
    let t = 0, most = 0;
    for (let i = 0; i < 40; i++) {
      model.position.x -= 0.08;
      swings((t += 1 / 60), 0);
      most = Math.max(most, end(next).sub(next.getWorldPosition(new THREE.Vector3())).angleTo(new THREE.Vector3(0, -1, 0)));
    }
    expect(most).toBeGreaterThan(0.1);
    expect(most).toBeLessThan(0.35);
  });

  it("lies out along him on the floor, one length after the other, and none of it is under that", () => {
    let t = 100;
    for (let i = 0; i <= 60; i++) {
      model.rotation.z = (-Math.PI / 2) * Math.min(1, i / 20);
      model.position.y = 0.1 * Math.min(1, i / 20);
      swings((t += 1 / 60), 0);
    }
    const [shoulder, middle, last] = [first.getWorldPosition(new THREE.Vector3()), end(first), end(next)];
    expect(Math.min(middle.y, last.y)).toBeGreaterThan(-0.01);
    expect(shoulder.x - middle.x).toBeGreaterThan(0.1);
    expect(middle.x - last.x).toBeGreaterThan(0.15);
  });
});
