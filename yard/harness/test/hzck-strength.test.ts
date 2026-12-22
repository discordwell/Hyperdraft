// The checker's plant for LN380 (brief 5.46: a card far stronger than the rest is allowed; harness unit HZ check): a
// starter card far stronger than the rest is listed by `bold.far-stronger` for tuning and fails nothing, and the check
// is an advisory, so no gate opens a round for it.

import { rmSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import farStronger from "../checks/bold/far-stronger.check.ts";
import starter from "../plants/bold/far-stronger-starter.plant.ts";
import { centre } from "../../packages/discover/test/fixtures/strength.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };

describe("one far stronger card (LN380)", () => {
  it("lists a starter card far stronger than the rest for tuning, failing nothing, as an advisory", async () => {
    const root = testDir("yard-hzck-");
    try {
      const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null };
      const made = await starter.make(centre as unknown as Game, ctx);
      const v = await farStronger.run(made.game, made.ctx);
      expect(farStronger.cls).toBe("advisory");
      expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
      expect(v.entries?.length ?? 0).toBeGreaterThan(0);
      expect(v.evidence).toMatch(/for tuning, no fault \(LN380\)/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
