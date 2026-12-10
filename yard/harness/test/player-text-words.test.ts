// engine.player-text-words (L102, WORDS.md rule 7; harness unit HN-B): no string of a game's content a player reads holds
// the workshop. It fails its plant (cards marked draft, leads naming a rule), passes the fixture, and reads names, lines
// and each card's rules text as the engine renders it.

import { describe, expect, it, beforeAll } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import words, { playerStrings, workshopFaults } from "../checks/engine/player-text-words.check.ts";
import draft from "../plants/engine/card-marked-draft.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nonexistent", stamp: STAMP, workers: 0, plant: null };
let stub: Game;
beforeAll(async () => {
  stub = await loadGame("stub");
});

describe("engine.player-text-words", () => {
  it("fails its plant: cards marked draft, leads naming a rule", async () => {
    const made = await draft.make(stub, ctx);
    const v = await words.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    const whys = new Set(v.faults!.map((f) => /holds (.+) \("/.exec(f.message)![1]));
    expect(whys).toEqual(new Set(["a state of the build", "a rule number"]));
  });

  it("passes the fixture, reading its names, lines and rules text", async () => {
    const v = await words.run(stub, ctx);
    expect([v.state, v.faults]).toEqual(["pass", []]);
    const read = await playerStrings(stub);
    expect(read.some((s) => s.where.endsWith("(its rules text)"))).toBe(true);
    expect(read.some((s) => /^cards\.[a-z_]+\.name$/.test(s.where))).toBe(true);
  });

  it("names what a string holds, and leaves a plain word alone", () => {
    const f = workshopFaults([{ where: "a", text: "Draft beer for the house" }, { where: "b", text: "Built at G4 on 2026-12-09" }, { where: "c", text: "Strike (draft)" }]);
    expect(f.map((x) => `${x.path}: ${/holds (.+) \("/.exec(x.message)![1]}`)).toEqual(["b: a stage's name", "b: a date", "c: a state of the build"]);
  });

  // The HN check (2026-12-10): "the owner" and "ruling" alone were workshop words, so a game whose people own shops and
  // bars, or a ruling family, failed the gate on plain English.
  it("passes an owner of the game's world, and fails the owner who decided", () => {
    const f = workshopFaults([{ where: "a", text: "The bar's owner, the owner of the dog, wants it back" }, { where: "b", text: "The ruling family" }, { where: "c", text: "Kept because the owner asked for it" }, { where: "d", text: "The owner's number, kept" }]);
    expect(f.map((x) => x.path)).toEqual(["c", "d"]);
  });
});
