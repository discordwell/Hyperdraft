// The strength measure's cache of fights is keyed by the engine as well as the content (2026-12-10).
// `bold.far-stronger` makes its result again when the engine it was read on is not the engine now; keyed by the content
// alone, that remake read every fight back from the fights the old module had played. Here a module's rule changes
// while the content stays (fixtures/strength-engine.ts), and the measure's own key, `strengthSalt`, keeps them apart.

import { rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { contentHash } from "@yard/core";
import { DiskCache, Lab, Pool, startOf } from "../src/index.ts";
import type { Gauntlet, Pilot } from "../src/index.ts";
import { strengthSalt } from "../src/strength.ts";
import { burning } from "./fixtures/strength-engine.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-strength-cache-");
afterAll(() => {
  delete process.env["STRENGTH_TEST_BURN"];
  rmSync(dir, { recursive: true, force: true });
});

const ref = { module: fileURLToPath(new URL("./fixtures/strength-engine.ts", import.meta.url)), export: "burning" };
const start = startOf(burning, "hard");
const build = { deck: start.build.deck, relics: [] };
const gauntlet: Gauntlet = { fights: Object.keys(burning.content.cases).map((c) => ({ case: c, difficulty: "hard" as const, hp: start.hp })), shuffles: 2, seedBase: 1, death: 24 };
const pilot: Pilot = { bot: { bot: "greedy" }, rules: [] };

/** The fights read for the starter on a fresh pool over the one cache folder, the engine named `engine`, the module striking `burn`. */
async function read(engine: string, burn: number): Promise<{ readonly turns: number; readonly cached: number }> {
  process.env["STRENGTH_TEST_BURN"] = String(burn);
  const pool = new Pool(0, new DiskCache(dir), strengthSalt(contentHash(burning.content), engine));
  const outs = await new Lab(pool, ref, gauntlet, pilot).outs(build);
  await pool.close();
  return { turns: outs.reduce((a, o) => a + o.turns, 0), cached: pool.cached };
}

describe("the strength measure's cache", () => {
  // Bug 2026-12-10: fights played on an older engine were read as the new one's.
  it("plays a fight again when the engine changed and the content did not, and reads it back when neither did", async () => {
    const first = await read("engine-a", 0);
    expect(first.cached).toBe(0);
    const changed = await read("engine-b", 40);
    expect(changed.cached).toBe(0);
    // The module now strikes each turn's end, so the same fights end sooner.
    expect(changed.turns).toBeLessThan(first.turns);
    const again = await read("engine-a", 0);
    expect(again.cached).toBe(gauntlet.fights.length * gauntlet.shuffles);
    expect(again.turns).toBe(first.turns);
  });
});
