// The Beast's fur (skin/body/fur.ts): what can break with nobody seeing it. How it looks is looked at; no test says anything
// of that. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/fur.test.ts

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterAll, describe, expect, it, vi } from "vitest";
import { lacking } from "../../../../packages/shell/node/figures.ts";
import { lighten, RECIPES } from "../../../../packages/shell/node/lighten.ts";
import { furred } from "../skin/body/fur.ts";
import { lateBones } from "../skin/body/fur-late.ts";
import { paceOf, STEPS } from "../skin/body/fur-much.ts";
import { peltOf, rootsOf, welded } from "../skin/body/fur-roots.ts";

/** The smallest body that has a skin and one bone: a sheet of points in a file, its lower half furry, or with no word of fur. */
function file(fur: boolean): Buffer {
  const n = 7, at: number[] = [], faces: number[] = [], laid: number[] = [], on: number[] = [], by: number[] = [], hair: number[] = [], index: number[] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    at.push(x * 0.1, y * 0.1, 0); faces.push(0, 0, 127, 0); laid.push((x / n) * 65535, (y / n) * 65535); on.push(0, 0, 0, 0); by.push(255, 0, 0, 0);
    hair.push(0, -73, 104, y < 4 ? 100 - 3 * x : 0);
    if (x < n - 1 && y < n - 1) index.push(y * n + x, y * n + x + 1, (y + 1) * n + x, y * n + x + 1, (y + 1) * n + x + 1, (y + 1) * n + x);
  }
  const parts: Buffer[] = [], views: object[] = [], accessors: object[] = [];
  let long = 0;
  const put = (data: THREE.TypedArray, componentType: number, type: string, count: number, more: object = {}, stride?: number): number => {
    const bytes = Buffer.from(data.buffer, data.byteOffset, data.byteLength), pad = (4 - (bytes.length % 4)) % 4;
    views.push({ buffer: 0, byteOffset: long, byteLength: bytes.length, ...(stride === undefined ? {} : { byteStride: stride }) });
    accessors.push({ bufferView: views.length - 1, componentType, count, type, ...more });
    parts.push(bytes, Buffer.alloc(pad));
    long += bytes.length + pad;
    return accessors.length - 1;
  };
  const many = n * n, attributes = {
    POSITION: put(new Float32Array(at), 5126, "VEC3", many, { min: [0, 0, 0], max: [0.6, 0.6, 0] }), NORMAL: put(new Int8Array(faces), 5120, "VEC3", many, { normalized: true }, 4), TEXCOORD_0: put(new Uint16Array(laid), 5123, "VEC2", many, { normalized: true }),
    JOINTS_0: put(new Uint8Array(on), 5121, "VEC4", many), WEIGHTS_0: put(new Uint8Array(by), 5121, "VEC4", many, { normalized: true }), ...(fur ? { _FUR: put(new Int8Array(hair), 5120, "VEC4", many, { normalized: true }) } : {}),
  };
  const gltf = {
    asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0, 1], extras: { figure: fur ? { fur: { long: 0.16 } } : {} } }],
    nodes: [{ name: "figure", mesh: 0, skin: 0 }, { name: "body", extras: { joint: "body" } }], skins: [{ joints: [1] }], materials: [{ pbrMetallicRoughness: {} }],
    meshes: [{ primitives: [{ attributes, indices: put(new Uint16Array(index), 5123, "SCALAR", index.length), material: 0 }] }], accessors, bufferViews: views, buffers: [{ byteLength: long }],
  };
  const words = Buffer.from(JSON.stringify(gltf)), json = Buffer.concat([words, Buffer.alloc((4 - (words.length % 4)) % 4, " ")]), head = Buffer.alloc(20), next = Buffer.alloc(8);
  head.write("glTF", 0, "latin1"); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + long, 8); head.writeUInt32LE(json.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  next.writeUInt32LE(long, 0); next.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, json, next, ...parts]);
}
/** What a stage reads out of it. (The loader has a copy of three of its own here, so its shape is written over into one of ours.) */
async function read(glb: Buffer): Promise<{ readonly scene: THREE.Group; readonly mesh: THREE.SkinnedMesh }> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const { scene: theirs } = await loader.parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.length) as ArrayBuffer, "");
  const { geometry } = theirs.getObjectByProperty("type", "SkinnedMesh") as THREE.SkinnedMesh, shape = new THREE.BufferGeometry(), scene = new THREE.Group(), bone = new THREE.Bone();
  for (const [name, a] of Object.entries(geometry.attributes)) shape.setAttribute(name, new THREE.BufferAttribute(Float32Array.from({ length: a.count * a.itemSize }, (_, i) => a.getComponent(Math.floor(i / a.itemSize), i % a.itemSize)), a.itemSize));
  shape.setIndex([...geometry.index!.array]);
  scene.userData = theirs.userData;
  bone.name = "body";
  const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
  scene.add(mesh, bone);
  scene.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton([bone]));
  return { scene, mesh };
}

const folder = mkdtempSync(join(tmpdir(), "fur-"));
afterAll(() => rmSync(folder, { recursive: true }));

describe("a body whose file says nothing of its fur", () => {
  it("is drawn as it is, without", async () => {
    const { scene, mesh } = await read(file(false)), { material } = mesh, compiles = (material as THREE.Material).onBeforeCompile;
    expect(furred(scene, { scene })).toBeNull();
    expect((mesh.material as THREE.Material).onBeforeCompile).toBe(compiles);
    expect(mesh.geometry.getAttribute("furOut")).toBeUndefined();
  });

  it("is told of as the game is built, and one with it is not", () => {
    writeFileSync(join(folder, "needs.json"), JSON.stringify({ for: ["beast.glb"], joints: ["body"], fur: true }));
    const at = join(folder, "beast.glb");
    expect(lacking(at, file(false)).join()).toContain("no _FUR");
    expect(lacking(at, file(true))).toEqual([]);
    expect(lacking(join(folder, "guard.glb"), file(false))).toEqual([]);
  });
});

describe("a body with fur", () => {
  it("keeps what its file says of it as the file is made light, point for point", async () => {
    const saysOf = async (glb: Buffer): Promise<readonly string[]> => {
      const { geometry: g } = (await read(glb)).mesh, p = g.getAttribute("position"), f = g.getAttribute("_fur"), at = (v: number): string => (Math.round(v * 100) / 100 + 0).toFixed(2);
      return Array.from({ length: p.count }, (_, i) => `${at(p.getX(i))} ${at(p.getY(i))}: ${[0, 1, 2, 3].map((c) => Math.round(f.getComponent(i, c) * 127)).join(" ")}`).sort();
    };
    expect(await saysOf(await lighten(file(true), RECIPES.stage))).toEqual(await saysOf(file(true)));
  });

  it("grows only where the file has it, every strand on the skin and held by its bones", async () => {
    const { geometry } = (await read(file(true))).mesh, pelt = peltOf(geometry, 0.16, welded(geometry))!, roots = rootsOf(pelt, 2000, 0.05);
    for (let i = 0; i < roots.many; i++) {
      expect(roots.root[i * 3 + 1]!).toBeLessThanOrEqual(0.4001);
      expect(roots.root[i * 3 + 2]!).toBeCloseTo(0, 5);
      expect(roots.weights[i * 4]! + roots.weights[i * 4 + 1]! + roots.weights[i * 4 + 2]! + roots.weights[i * 4 + 3]!).toBe(255);
    }
  });

  it("hangs where he is with calm pictures on, on a page that is held and once he is set down elsewhere, and comes late where he moves", async () => {
    const { mesh, scene } = await read(file(true)), bone = mesh.skeleton.bones[0]!, late = lateBones(mesh.skeleton), texture = late.texture.image.data as Float32Array;
    const stands = (x: number, time: number): number => {
      bone.position.x = x;
      scene.updateMatrixWorld(true);
      mesh.skeleton.update();
      late.goesTo(time);
      return texture[12]! - x;
    };
    expect(stands(0, 1)).toBe(0);
    expect(stands(0.1, 1 + 1 / 60)).toBeLessThan(-0.05);
    expect(stands(0.2, 0)).toBeCloseTo(0, 5);
    stands(0.2, 2);
    expect(stands(9, 2 + 1 / 60)).toBeCloseTo(0, 5);
    for (let t = 0; t < 120; t++) stands(9, 2 + t / 60);
    expect(stands(9, 4)).toBeCloseTo(0, 4);
  });
});

describe("how much fur a page draws", () => {
  const frames = (pace: ReturnType<typeof paceOf>, ms: number, many: number): readonly number[] => Array.from({ length: many }, () => { pace.saw(ms); return pace.many; });
  it("goes down step by step to none where it is slow, and never up", () => {
    const seen = frames(paceOf(), 60, 600);
    expect(seen.at(-1)).toBe(0);
    expect(seen).toEqual([...seen].sort((a, b) => b - a));
    expect(new Set(seen).size).toBe(STEPS.length);
  });
  it("is settled once the page was quick, whatever comes later, and one slow spell is not enough", () => {
    const pace = paceOf();
    frames(pace, 40, 30);
    frames(pace, 16, 200);
    expect(pace.saw(16)).toBe(false);
    expect(frames(pace, 80, 200).at(-1)).toBe(STEPS[0]);
  });
  // Regression (2026-12-24): a frame of 0.4 s or more was not looked at, so the slowest pages alone kept all of it.
  it("is none at once where three frames running take 0.4 s or more, and all of it after one or two such", () => {
    const pace = paceOf();
    expect([...frames(pace, 4000, 2), ...frames(pace, 16, 5), ...frames(pace, 700, 2)]).toEqual(Array(9).fill(STEPS[0]));
    expect(frames(pace, 700, 1)).toEqual([0]);
    expect(pace.saw(700)).toBe(false);
  });
  // Regression (2026-12-24): where the browser draws without a graphics card each card's picture had all of it and took 3.5 s.
  it("is less in the pictures to come, and none in the fight, once two pictures running took a second or more", async () => {
    vi.resetModules();
    const { finest, manyNow, pictureTook } = await import("../skin/body/fur-much.ts"), all = finest();
    for (const ms of [3500, 40, 1200, 900]) pictureTook(ms);
    expect(finest()).toBe(all);
    for (const ms of [3500, 3500, 40]) pictureTook(ms);
    expect(finest()).toBeLessThan(all / 5);
    expect(manyNow()).toBe(0);
  });
  // A picture of a held page is the same whenever it is taken, and whoever films him says how much he has.
  it.each([["?hooks=1&frozen=1", STEPS[0]], ["?fur=all", STEPS[0]], ["?fur=none", 0]])("stays as it is on %s, however long a picture takes", async (search, many) => {
    vi.stubGlobal("location", { search });
    vi.resetModules();
    const { manyNow, pictureTook } = await import("../skin/body/fur-much.ts");
    for (const ms of [3500, 3500, 3500]) pictureTook(ms);
    expect(manyNow()).toBe(many);
    vi.unstubAllGlobals();
  });
});
