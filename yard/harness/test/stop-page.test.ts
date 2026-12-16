// The stop page's own gate, `stop.page` (harness unit HU, 2026-12-11): the page's links resolve, its first screen is
// within a screen's words, and its play copy serves. Each plant is caught by its own fault alone; a stop as a stage's
// end and the page stage leave it passes.

import { holdsStage } from "../checks/registry.ts";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Registry } from "../checks/registry.ts";
import { openHarness } from "../checks/registry.ts";
import type { Ctx } from "../checks/types.ts";
import { STAMP } from "../checks/screen/test/ctx.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { pageOf, plantedStop } from "../plants/stop/base.ts";

const HARNESS = join(import.meta.dirname, "..");
const ROOT = join(HARNESS, "..");
let registry: Registry;
const ctx = (): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root: ROOT, stamp: STAMP, workers: 1, plant: null });

beforeAll(async () => {
  registry = (await openHarness(HARNESS)).registry;
});
afterAll(() => {
  for (const p of ["stop.wordy-first-screen", "stop.copy-gone", "stop.link-out", "stop.as-made"]) rmSync(join(ROOT, "loops", ".cache", "plants", p), { recursive: true, force: true });
});

describe("stop.page", () => {
  it("registers as the page stages' gate, refused by nothing", () => {
    const c = registry.checks.get("stop.page");
    expect([c?.cls, c?.stages, c?.rows]).toEqual(["gate", ["T8", "J2", "F8"], ["B5.4-stop-page"]]);
    expect(registry.refused.filter((r) => r.id.startsWith("stop."))).toEqual([]);
  });

  it("passes a stop as a stage's end and the page stage leave it: few words, its links inside it, a copy that serves", async () => {
    const v = await registry.checks.get("stop.page")!.run(scaffold, plantedStop(ctx(), "stop.as-made", pageOf(60)));
    expect(v.state, JSON.stringify(v.faults)).toBe("pass");
    expect(v.evidence).toMatch(/the first screen holds 60 words of 300; 0 links out; the play copy built at 0123456789ab serves/);
  });

  it("catches each plant by its own fault alone", async () => {
    const want: Readonly<Record<string, string>> = { "stop.wordy-first-screen": "stop.first-screen-words", "stop.copy-gone": "stop.copy", "stop.link-out": "stop.link" };
    expect(registry.checks.get("stop.page")!.plants).toEqual(Object.keys(want));
    for (const [plant, code] of Object.entries(want)) {
      const made = await registry.plants.get(plant)!.make(scaffold, ctx());
      const v = await registry.checks.get("stop.page")!.run(made.game, made.ctx);
      expect(v.state, plant).toBe("fail");
      expect(v.faults!.map((f) => f.code), plant).toEqual([code]);
      // A play copy that does not serve holds the stop (LN385); a wordy page or a link out gets one round and is carried.
      expect(holdsStage(registry.checks.get("stop.page")!, v), plant).toBe(plant === "stop.copy-gone");
    }
    const gone = await registry.plants.get("stop.copy-gone")!.make(scaffold, ctx());
    const v = await registry.checks.get("stop.page")!.run(gone.game, gone.ctx);
    expect(v.faults![0]!.fix).toBe("`pnpm yard stage copy T7 --game stub` builds it again in its lane");
  });
});
