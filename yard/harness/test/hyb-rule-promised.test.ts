// An owner's rule of a game's mechanic is kept by a promise of its plan that names the row (harness unit HY-b; rows
// LN214, LN215, LN218 of last-train and LN262, LN263 of only-skating, each waiting on a check of its own that no unit
// would write for one game). `engine.promise-examples` reads the game's rows bound to it, and fails a row no promise names.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import check from "../checks/engine/promise-examples.check.ts";
import { ownerRules } from "../checks/engine/promise-examples.check.ts";
import plant, { RULE, ruleRoot } from "../plants/engine/rule-unpromised.plant.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-rule-promised-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null };

describe("an owner's rule kept by a promise", () => {
  it("fails a rule bound to the check that no promise names, by the rule's own row", async () => {
    const made = await plant.make(game, ctx);
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => [f.code, f.row])).toEqual([["engine.rule-unpromised", RULE]]);
  });

  it("passes once a promise names it", async () => {
    const v = await check.run(game, { ...ctx, root: ruleRoot(root, "stub", RULE), plan: { ...ctx.plan, promises: [`A card in hand is played or installed (${RULE}).`] } });
    expect(v.state).toBe("pass");
    expect(v.evidence).toContain(`1 of the game's 1 owner's rules named by a promise (${RULE})`);
  });

  it("reads the live ledger's bound rows for the games that hold them", () => {
    const yard = join(import.meta.dirname, "..", "..");
    expect(ownerRules(yard, "last-train").map((r) => r.id)).toEqual(["LN214", "LN215", "LN218"]);
    expect(ownerRules(yard, "only-skating").map((r) => r.id)).toEqual(["LN262", "LN263"]);
  });
});
