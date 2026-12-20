// wiki.maker-excused (the YARD kit's design 2.6; LN4001): each maker a game excuses from the engine's probe is listed
// with the test that proves it, and one no test names is a finding; its plant fails it; a game with no registry and a
// game that excuses none pass.

import { describe, expect, it } from "vitest";
import { reading, terms } from "../scaffold/wiki/terms.ts";
import type { Ctx, Game } from "../checks/types.ts";
import type { TermsCtx } from "../checks/wiki/terms-read.ts";
import makerExcused, { gameTests, proofsOf } from "../checks/wiki/maker-excused.check.ts";
import type { ExcusedCtx } from "../checks/wiki/maker-excused.check.ts";
import unproved from "../plants/wiki/maker-unproved.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nonexistent", stamp: STAMP, workers: 0, plant: null };
const NO_GAME = {} as Game;
const guard = { ref: { kind: "card" as const, id: "scaffold_guard" }, term: "block", why: "on a turn the probe does not play" };

describe("wiki.maker-excused", () => {
  it("fails its plant: an excused maker no test names", async () => {
    const made = await unproved.make(NO_GAME, ctx);
    const v = await makerExcused.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).map((f) => f.code)).toEqual(["wiki.maker-unproved"]);
    expect(v.faults![0]!.message).toMatch(/card scaffold_guard makes block is excused .* no test of the game's names both scaffold_guard and Block/);
  });

  it("lists an excused maker with the test that names it and its term", async () => {
    const c: TermsCtx & ExcusedCtx = { ...ctx, terms, reading: { ...reading, unseen: [guard] }, title: "Stub", testFiles: [{ path: "games/stub/test/guard.test.ts", text: 'it("gives Block", () => expect(play("scaffold_guard").block).toBe(5));' }] };
    const v = await makerExcused.run(NO_GAME, c);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/card scaffold_guard makes block: proved by games\/stub\/test\/guard\.test\.ts/);
  });

  it("passes a game that excuses no maker, and one with no registry with its one finding", async () => {
    const none = await makerExcused.run(NO_GAME, { ...ctx, terms, reading, title: "Stub", testFiles: [] } as TermsCtx);
    expect(none.state).toBe("pass");
    expect(none.evidence).toMatch(/excuse no maker/);
    const bare = await makerExcused.run(NO_GAME, { ...ctx, terms: null } as TermsCtx);
    expect(bare.state).toBe("pass");
    expect((bare.faults ?? []).map((f) => f.code)).toEqual(["wiki.no-registry"]);
    expect(makerExcused.cls).toBe("advisory");
    expect(makerExcused.holds.stage).toBe(false);
  });

  it("names a test by the maker's id and the term's id or name, and reads a game's own test files", async () => {
    expect(proofsOf(guard, "Block", [{ path: "a", text: "scaffold_guard ... BLOCK" }, { path: "b", text: "scaffold_guard alone" }, { path: "c", text: "block alone" }])).toEqual(["a"]);
    const files = await gameTests("bench-wiki");
    expect(files.every((f) => /\.test\.tsx?$/.test(f.path))).toBe(true);
  });
});
