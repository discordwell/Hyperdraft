// The screen group in the real registry (H1's harness/checks/registry.ts): every check registers, none is refused,
// each names plants that are registered, and each of its plants, made and run, is caught.

import { readdirSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import type { Registry } from "../../registry.ts";
import { openHarness } from "../../registry.ts";
import type { TestRoot } from "./ctx.ts";
import { onPlant, testRoot } from "./ctx.ts";

const HARNESS = fileURLToPath(new URL("../../../", import.meta.url));

let registry: Registry;
// Made before the slow part of the setup, and removed only if made: a setup that times out under load is read as a
// timeout, and run again alone, with no error of the teardown's over it (ask HX-registry-afterall-hides-timeout).
let t: TestRoot | undefined;
beforeAll(async () => {
  t = testRoot();
  registry = (await openHarness(HARNESS)).registry;
});
afterAll(() => t?.remove());

// Every check file of the group, by the id its name gives: a new check is held here as it lands, with no list to edit.
const SCREEN = readdirSync(fileURLToPath(new URL("..", import.meta.url)))
  .filter((f) => f.endsWith(".check.ts"))
  .map((f) => `screen.${f.slice(0, -".check.ts".length)}`)
  .sort();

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
        const v = await onPlant(check, plant!, t!.ctx);
        expect(v.state, `${id} on ${p}: ${v.evidence}`).not.toBe("pass");
        expect(["fail"], `${id} on ${p}`).toContain(v.state);
      }
    }
  });
});
