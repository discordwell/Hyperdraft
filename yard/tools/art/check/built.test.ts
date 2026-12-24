// The art check's built part (DESIGN 7.3, the built route): what a model route can get wrong. Its rule on made-up
// facts, and the example style's miner and prowler built clean and passing.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { plantedBatch } from "../built/plant.ts";
import { readBatch } from "./batch.ts";
import { artCheck, defaultParts } from "./check.ts";
import type { BuiltFacts } from "./rules.ts";
import { POSE_LINE, built } from "./rules.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

const scratch = testDir("yard-built-check-");
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const facts = (over: Partial<BuiltFacts> = {}): BuiltFacts => ({
  figures: 2,
  baseline: [{ file: "char.a.idle", below: 0 }, { file: "char.a.attack", below: 1.5 }],
  poses: [{ id: "a", pose: "attack", changed: 0.4 }],
  twins: [{ a: "a", b: "b", iou: 0.62, nmi: 0.04, aspect: 1.8 }],
  ...over,
});

describe("the built part's rule", () => {
  it("passes figures on their baselines, poses that move and figures built apart", () => {
    const r = built(facts());
    expect(r.state).toBe("pass");
    expect(r.examined).toBe(4);
  });
  it("fails a loose part under the feet beyond the alpha threshold's rows, and a picture whose model lacks the pose", () => {
    const r = built(facts({ baseline: [{ file: "char.a.idle", below: 9.4 }, { file: "char.a.hit", below: Number.NaN }] }));
    expect(r.state).toBe("fail");
    expect(r.faults.map((f) => f.path)).toEqual(["char.a.idle", "char.a.hit"]);
  });
  it("fails a pose that changes under the line of its idle, and one it could not hold against its idle", () => {
    const r = built(facts({ poses: [{ id: "a", pose: "attack", changed: POSE_LINE / 2 }, { id: "a", pose: "hit", changed: null, why: "another canvas" }] }));
    expect(r.faults.map((f) => f.path)).toEqual(["char.a.attack", "char.a.hit"]);
  });
  it("fails one model with its colours swapped, and not two figures of one shape built apart", () => {
    expect(built(facts({ twins: [{ a: "a", b: "b", iou: 0.97, nmi: 0.88, aspect: 1.01 }] })).faults.map((f) => f.path)).toEqual(["a+b"]);
    // One silhouette, colours laid out apart (a second figure on the same frame, dressed differently): no fault.
    expect(built(facts({ twins: [{ a: "a", b: "b", iou: 0.95, nmi: 0.12, aspect: 1.02 }] })).state).toBe("pass");
  });
  it("reads nothing with no figures, which fails a part that decides", () => {
    expect(built(facts({ figures: 0 })).state).toBe("not read");
  });
});

describe("a built batch", () => {
  it("the example's miner and prowler, built, pass the built part, which a painted batch is not asked for", async () => {
    const dir = await plantedBatch("clean", () => undefined);
    const batch = readBatch(dir);
    expect(batch.built?.hero).toBe("miner");
    expect(defaultParts(batch, false)).toContain("built");
    const r = artCheck({ batch, refs: null, margin: 0.05, wanted: null, parts: ["built"] });
    expect(r.parts.built?.state, r.parts.built?.faults.map((f) => `${f.path}: ${f.message}`).join("\n")).toBe("pass");
    // The miner in three poses and four walk frames, the prowler in three, every pose against its idle, one pair.
    expect(r.parts.built?.examined).toBe(10 + 8 + 1);
    const painted = join(scratch, "painted");
    mkdirSync(painted, { recursive: true });
    writeFileSync(join(painted, "manifest.json"), JSON.stringify({ characters: {}, people: {}, backgrounds: {} }));
    expect(defaultParts(readBatch(painted), false)).not.toContain("built");
  }, 300_000);
});
