import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { madeBodies } from "../../scripts/made-bodies.ts";
import * as THREE from "three";
import { buildCatalog } from "../../src/shared/assets/catalog.ts";
import { paintingFile } from "../../src/stage/actors.ts";
import { bodyWith, canAct, JOINTS, planted, reachIn, unpack } from "../../src/stage/body.ts";

const FOLDER = join(import.meta.dirname, "../../public/bodies");
const CAST = join(import.meta.dirname, "../../src/stage/cast");
const files = madeBodies();
const paintings = (JSON.parse(readFileSync(join(import.meta.dirname, "../../art/paintings.json"), "utf8")) as { files: object }).files;
/** Every pose with cuts, by its painting's name. */
const cuts = readdirSync(CAST)
  .filter((f) => f.endsWith(".json"))
  .flatMap((f) => Object.keys(JSON.parse(readFileSync(join(CAST, f), "utf8")) as object).map((pose) => (pose === "stands" ? `person.${f.slice(0, -5)}` : `char.${f.slice(0, -5)}.${pose}`)));

describe("the bodies made from the paintings", () => {
  it("are the ones the cast has cuts for", () => {
    expect(files).toEqual(cuts.sort());
  });

  // Regression: Ashworth's first blow is painted under another name (`attack`), and the stage asked for `attack1`.
  // A pose with no painting is no fault where his standing body does it by its joints.
  it("are there in every painted pose of whoever has one at rest", () => {
    const poses = buildCatalog(noir.content).flatMap((r) => (r.kind === "char" && r.pose !== null ? [[r.contentId, r.pose] as const] : []));
    const missing = poses.filter(([id, pose]) => files.includes(paintingFile(id, "", "idle")) && !files.includes(paintingFile(id, "", pose)) && !(canAct(pose) && !(`${paintingFile(id, "", pose)}.webp` in paintings)));
    expect(missing.map((p) => p.join("."))).toEqual([]);
  });

  it.each(files)("%s is whole: every corner on a joint and a part, every triangle on a corner", async (file) => {
    const bin = readFileSync(join(FOLDER, `${file}.bin`));
    const { head, mesh } = await unpack(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);
    expect(head.joints).toHaveLength(JOINTS.length);
    expect(head.tips).toHaveLength(3);
    expect(Math.max(...new Set(mesh.bone))).toBeLessThan(JOINTS.length);
    expect(Math.max(...new Set(mesh.part))).toBeLessThan(head.tiles.length);
    // Regression: the Peacoat's hem was torn into teeth, its corners' weights coming to 0.98 beside 1.02.
    let off = 0;
    for (let i = 0; i < head.n; i++) off = Math.max(off, Math.abs(mesh.weight[i * 3]! + mesh.weight[i * 3 + 1]! + mesh.weight[i * 3 + 2]! - 1));
    expect(off).toBeLessThan(1e-5);
    // Every corner lies in its painting, a little way past its edge at most.
    for (const [k, most] of [[0, head.w], [1, head.h]] as const) for (let i = 0; i < head.n; i++) expect(Math.abs(mesh.at[i * 3 + k]! - most / 2)).toBeLessThan(most / 2 + 3);
    expect(Math.max(...new Set(mesh.index))).toBeLessThan(head.n);
    expect(existsSync(join(FOLDER, `${file}.webp`))).toBe(true);
  });

  // Who has only been painted standing (cast/<id>.json `acts`) strikes toward the man he fights and falls to the floor by his joints.
  const alone = cuts.filter((f) => f.endsWith(".idle") && (JSON.parse(readFileSync(join(CAST, `${f.split(".")[1]}.json`), "utf8")) as { idle: { acts?: object } }).idle.acts !== undefined);
  it.each(alone)("%s strikes to the left and falls to the floor by his joints", async (file) => {
    const bin = readFileSync(join(FOLDER, `${file}.bin`));
    const read = await unpack(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);
    const { soles, tall } = read.head;
    const body = bodyWith(read, new THREE.Texture(), { x: (Math.min(...soles.map((s) => s[0])) + Math.max(...soles.map((s) => s[1]))) / 2, y: Math.max(...soles.map((s) => s[2])) });
    // A broad man lies with his head higher than a thin one; a beast with a fall of its own may only lie down (Duchess).
    if (body.acts["defeat"] === undefined) expect(reachIn(body, "defeat", -1).head.up).toBeLessThan(0.6 * tall);
    for (const pose of Object.keys(body.acts).filter((p) => p.startsWith("attack"))) expect(-reachIn(body, pose, -1).left, pose).toBeGreaterThan(0.2 * tall);
  });

  // Regression (cast-1, 2026-12-22): a leg painted all but straight was bent the other way at rest, and his trousers
  // came apart at the coat's hem.
  it.each([-8, -1, 0, 1, 8])("stands on his painted legs at rest, his knee %i px to one side", (off) => {
    const at: Partial<Record<(typeof JOINTS)[number], readonly [number, number]>> = { hips: [0, 400], legA: [-40, 400], shinA: [-40 + off, 200], legB: [40, 400], shinB: [40 + off, 200] };
    const body = { tall: 800, joints: JOINTS.map((j) => new THREE.Vector3(...(at[j] ?? [0, 500]), 0)), ankles: [new THREE.Vector3(-40, 40, 0), new THREE.Vector3(40, 40, 0)] };
    for (const dir of [-1, 1] as const) {
      const legs = planted(body, {}, null, dir);
      for (const j of ["legA", "shinA", "legB", "shinB"] as const) expect(Math.abs(legs[j]?.z ?? 0)).toBeLessThan(0.02);
    }
  });
});
