// The art check's built part (DESIGN 7.3, the built route): what a model route can get wrong. Its rule on made-up
// facts; the example style's miner and prowler built clean and passing; each built plant caught by the registered check;
// a painted style's finals passed with nothing read.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Plant, Verdict } from "../../../harness/checks/types.ts";
import { openHarness } from "../../../harness/checks/registry.ts";
import { loadGame, loadPlan } from "../../../harness/cmd/check.ts";
import type { ArtCtx } from "../../../harness/checks/art/run.ts";
import { plantedBatch } from "../built/plant.ts";
import { readBatch } from "./batch.ts";
import { artCheck, defaultParts } from "./check.ts";
import { REPO } from "./game.ts";
import type { BuiltFacts } from "./rules.ts";
import { POSE_LINE, built } from "./rules.ts";

const scratch = mkdtempSync(join(tmpdir(), "yard-built-check-"));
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

describe("each built plant is caught by art.built", () => {
  const run = async (plantId: string | null, art?: ArtCtx["art"]): Promise<Verdict> => {
    const h = await openHarness(join(REPO, "yard/harness"));
    expect(h.registry.refused.filter((r) => r.id.startsWith("art."))).toEqual([]);
    const check = h.registry.checks.get("art.built")!;
    expect(check.plants).toEqual(["art.built-off-baseline", "art.built-idle-again", "art.built-recolour", "art.built-stale"]);
    const game = await loadGame("four-dollars");
    const plan = await loadPlan("four-dollars", game);
    const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
    const ctx: ArtCtx = { gameId: "four-dollars", plan, root: join(REPO, "yard"), stamp, workers: 2, plant: plantId, ...(art === undefined ? {} : { art }) };
    if (plantId === null) return check.run(game, ctx as Ctx);
    const plant: Plant = h.registry.plants.get(plantId)!;
    const planted = await plant.make(game, ctx);
    return check.run(planted.game, planted.ctx);
  };
  const paths = (v: Verdict): string[] => (v.faults ?? []).map((f) => f.path);

  it("a clean built batch passes", async () => {
    const v = await run(null, { what: "the example, built", dir: await plantedBatch("clean", () => undefined) });
    expect(v.state, v.evidence).toBe("pass");
    expect(v.examined).toBeGreaterThan(0);
  }, 300_000);
  it("a painted style's finals pass with nothing read", async () => {
    const painted = join(scratch, "painted-finals");
    mkdirSync(painted, { recursive: true });
    const v = await run(null, { what: "a painted style's finals", dir: painted });
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(0);
    expect(v.evidence).toContain("painted");
  });
  // Regression: the winning prototype's miner idle held its pick under its feet, and the finals stood the blade on the
  // baseline (yard/notes/harness-HK-b.md). The plant puts that pose back.
  it("the miner floating on its pick", async () => {
    const v = await run("art.built-off-baseline");
    expect(v.state).toBe("fail");
    expect(paths(v)).toContain("char.miner.idle");
  }, 300_000);
  it("the prowler's attack written as its idle", async () => {
    const v = await run("art.built-idle-again");
    expect(v.state).toBe("fail");
    expect(paths(v)).toContain("char.prowler.attack");
  }, 300_000);
  it("a hound recoloured from the prowler's model", async () => {
    const v = await run("art.built-recolour");
    expect(v.state).toBe("fail");
    expect(paths(v)).toContain("hound+prowler");
  }, 300_000);
  // Regression (ask T6-built-skip, 2026-12-10): a record naming a model renamed since threw ENOENT out of the check.
  it("a batch whose prowler was renamed after it was built: a fault naming the model, never a throw", async () => {
    const v = await run("art.built-stale");
    expect(v.state).toBe("fail");
    expect(JSON.stringify(v)).toContain("figures/prowler.vox is no longer in");
  }, 300_000);
});
