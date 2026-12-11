// engine.promise-examples (T4's gate words, "an example for every promise"; row L52-examples): every promise the plan makes is
// shown by a test of the game that names it by its number. It fails its plant (one more promise, no test), a promise no
// test names, a plan with no promise and a test naming a promise the plan does not make; passes when every promise is
// named; and is blind on a game with no plan.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import check, { promisesNamed } from "../checks/engine/promise-examples.check.ts";
import plant from "../plants/engine/promise-unshown.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const root = mkdtempSync(join(tmpdir(), "yard-promises-"));
const PROMISES = ["The course fires from left to right.", "A card's width is its only cost.", "Gains a tier stacks, and has no top."];
const ctx = (promises: readonly string[] | undefined, gameId = "lamp"): Ctx => ({ gameId, plan: { source: `yard/games/${gameId}/bible/plan.ts`, counts: {}, ...(promises ? { promises } : {}) }, root, stamp: STAMP, workers: 0, plant: null });
let stub: Game;
beforeAll(async () => {
  stub = await loadGame("stub");
  mkdirSync(join(root, "games", "lamp", "test", "deep"), { recursive: true });
  mkdirSync(join(root, "games", "lamp", "bible"), { recursive: true });
  writeFileSync(join(root, "games", "lamp", "bible", "plan.ts"), "export const plan = {};\n");
  writeFileSync(join(root, "games", "lamp", "test", "course.test.ts"), 'describe("promise 1: left to right", () => {});\nit("Promise 2 holds", () => {});\n');
  writeFileSync(join(root, "games", "lamp", "test", "deep", "tiers.test.ts"), 'it("promises 1 and 3: a tier gained twice stacks", () => {});\n');
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("engine.promise-examples", () => {
  it("passes when a test names every promise, wherever it stands under the game's tests", async () => {
    const v = await check.run(stub, ctx(PROMISES));
    expect([v.state, v.faults, v.examined]).toEqual(["pass", [], 3]);
  });

  it("fails its plant: one more promise, which no test names", async () => {
    const made = await plant.make(stub, ctx(PROMISES));
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["engine.promise-unshown"]);
    expect(v.faults![0]!.message).toMatch(/^promise 4 \("A promise no test of the game shows\."\) has no example/);
  });

  it("fails a plan with no promise, and a test naming a promise the plan does not make", async () => {
    expect((await check.run(stub, ctx([]))).faults!.map((f) => f.code)).toEqual(["engine.promises-unnamed"]);
    const v = await check.run(stub, ctx(PROMISES.slice(0, 2)));
    expect(v.faults!.map((f) => [f.code, f.message])).toEqual([["engine.promise-stale", "a test names promise 3, and the plan makes 2"]]);
  });

  it("is blind on a game with no plan, and fails one whose plan names none", async () => {
    expect((await check.run(stub, { ...ctx(undefined, "stub"), root: "/nonexistent" })).state).toBe("blind");
    expect((await check.run(stub, ctx(undefined))).state).toBe("fail");
  });

  it("reads a promise's number however a title says it", () => {
    expect(promisesNamed('it("promise 7: x"); describe("Promise 12"); it("promises 1 and 7"); it("promises 3, 4 and 5"); it("promise 23 and 4"); it("a promised land 9")')).toEqual([7, 12, 1, 7, 3, 4, 5, 23, 4]);
  });
});
