import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BODIES, JOINTS, STRIDE } from "../../src/stage/body.ts";
import made from "../../tools/relief/bodies.json" with { type: "json" };

const FOLDER = join(import.meta.dirname, "../../public/bodies");
const files = Object.entries(BODIES).flatMap(([id, poses]) => poses.map((p) => `char.${id}.${p}`));

describe("the bodies made from the paintings", () => {
  it("are the ones the tool has cuts for", () => {
    expect([...files].sort()).toEqual(Object.keys(made).sort());
  });

  it.each(files)("%s is whole: every corner on a joint, every triangle on a corner", (file) => {
    const bin = readFileSync(join(FOLDER, `${file}.bin`));
    const size = bin.readUInt32LE(0);
    const head = JSON.parse(bin.toString("utf8", 4, 4 + size)) as { n: number; t: number; joints: unknown[] };
    expect(head.joints).toHaveLength(JOINTS.length);
    expect(statSync(join(FOLDER, `${file}.bin`)).size).toBe(4 + size + head.n * STRIDE + head.t * 6);
    const joints = Array.from({ length: head.n * 3 }, (_, i) => bin[4 + size + Math.floor(i / 3) * STRIDE + 16 + (i % 3)]!);
    expect(Math.max(...new Set(joints))).toBeLessThan(JOINTS.length);
    const corners = Array.from({ length: head.t * 3 }, (_, i) => bin.readUInt16LE(4 + size + head.n * STRIDE + i * 2));
    expect(Math.max(...new Set(corners))).toBeLessThan(head.n);
    expect(existsSync(join(FOLDER, `${file}.webp`))).toBe(true);
  });
});
