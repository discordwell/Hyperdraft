import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { madeBodies } from "../../scripts/made-bodies.ts";
import { buildCatalog } from "../../src/shared/assets/catalog.ts";
import { paintingFile } from "../../src/stage/actors.ts";
import { JOINTS, unpack } from "../../src/stage/body.ts";

const FOLDER = join(import.meta.dirname, "../../public/bodies");
const CAST = join(import.meta.dirname, "../../src/stage/cast");
const files = madeBodies();
/** Every pose with cuts, by its painting's name. */
const cuts = readdirSync(CAST)
  .filter((f) => f.endsWith(".json"))
  .flatMap((f) => Object.keys(JSON.parse(readFileSync(join(CAST, f), "utf8")) as object).map((pose) => (pose === "stands" ? `person.${f.slice(0, -5)}` : `char.${f.slice(0, -5)}.${pose}`)));

describe("the bodies made from the paintings", () => {
  it("are the ones the cast has cuts for", () => {
    expect(files).toEqual(cuts.sort());
  });

  // Regression: Ashworth's first blow is painted under another name (`attack`), and the stage asked for `attack1`.
  it("are there in every pose of whoever has one at rest", () => {
    const poses = buildCatalog(noir.content).flatMap((r) => (r.kind === "char" && r.pose !== null ? [[r.contentId, r.pose] as const] : []));
    const missing = poses.filter(([id, pose]) => files.includes(paintingFile(id, "", "idle")) && !files.includes(paintingFile(id, "", pose)));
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
});
