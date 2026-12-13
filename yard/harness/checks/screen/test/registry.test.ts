// The screen group in the real registry (H1's harness/checks/registry.ts): every check registers, none is refused,
// each names plants that are registered, and each of its plants, made and run, is caught.

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import type { Registry } from "../../registry.ts";
import { openHarness } from "../../registry.ts";
import type { TestRoot } from "./ctx.ts";
import { onPlant, testRoot } from "./ctx.ts";

const HARNESS = fileURLToPath(new URL("../../../", import.meta.url));

let registry: Registry;
let t: TestRoot;
beforeAll(async () => {
  registry = (await openHarness(HARNESS)).registry;
  t = testRoot();
});
afterAll(() => t.remove());

const SCREEN = ["screen.clipping", "screen.covered", "screen.dress", "screen.figure-size", "screen.first-look", "screen.glyphs", "screen.hand-veiled", "screen.harder-way", "screen.intro-pictured", "screen.intro-read", "screen.map-shows-ahead", "screen.one-tuning", "screen.pending-choice", "screen.recording-replays", "screen.resize-sweep", "screen.scene-shown", "screen.staging", "screen.text-contrast", "screen.text-size", "screen.tip-every-control", "screen.truth", "screen.wired", "screen.words-at-rest", "screen.words-at-rest-fight"];

describe("the screen checks in the registry", () => {
  it("registers every screen check and refuses none of them", () => {
    expect([...registry.checks.keys()].filter((id) => id.startsWith("screen.")).sort()).toEqual(SCREEN);
    expect(registry.refused.filter((r) => r.id.startsWith("screen."))).toEqual([]);
  });

  it("catches every plant of every screen check: none passes", async () => {
    for (const id of SCREEN) {
      const check = registry.checks.get(id)!;
      expect(check.plants.length, id).toBeGreaterThan(0);
      for (const p of check.plants) {
        const plant = registry.plants.get(p);
        expect(plant, `${id} names ${p}`).toBeDefined();
        const v = await onPlant(check, plant!, t.ctx);
        expect(v.state, `${id} on ${p}: ${v.evidence}`).not.toBe("pass");
        expect(["fail"], `${id} on ${p}`).toContain(v.state);
      }
    }
  });
});
