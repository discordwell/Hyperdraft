// The content censuses of harness unit HN-B. content.iterations-carried-census (BRIEF 5.27) lists its plant (a lesson
// kept to one game) and nothing on a ledger whose rows are every game's and held; on the real ledger it counts what a
// new game is not told. content.summons-census (BRIEF 5.13: summons counted, never sized) lists its
// plant (a caller of two at once) and lists nothing on the fixture, whose enemies call no one; a call of one is counted
// as one, and a crowd with no cap is printed, never listed.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import summons, { callsOf } from "../checks/content/summons-census.check.ts";
import twoAtOnce from "../plants/content/two-called-at-once.plant.ts";
import carried from "../checks/content/iterations-carried-census.check.ts";
import keptToOne, { KEPT_TO_ONE, ledgerRoot } from "../plants/content/lesson-kept-to-one-game.plant.ts";
import { YARD } from "./toy.ts";
import rarePity from "../checks/content/rare-pity.check.ts";
import pityOff, { withPity } from "../plants/content/pity-off.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
let root: string;
let stub: Game;
const ctxOf = (): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null });

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "yard-hnb-"));
  stub = await loadGame("stub");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("content.summons-census", () => {
  it("lists its plant: a caller of two at once", async () => {
    const made = await twoAtOnce.make(stub, ctxOf());
    const v = await summons.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    const id = Object.keys(stub.content.enemies)[0]!;
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringContaining(`(${id}), Calls Two: calls 2 at once`)]);
    expect(v.evidence).toMatch(/Calls Two: calls 2, no cap on heads, again and again/);
  });

  it("lists nothing on the fixture, whose enemies call no one", async () => {
    const v = await summons.run(stub, ctxOf());
    expect([v.state, v.entries]).toEqual(["pass", []]);
    expect(v.evidence).toMatch(/^0 enemies call someone in/);
  });

  it("counts a call of one with its cap as one, and the larger branch of a condition", () => {
    expect(callsOf([{ op: "summon", count: 1, upTo: 1 }])).toEqual({ calls: 1, uncapped: false });
    expect(callsOf([{ op: "if", then: [{ op: "summon", count: 1, upTo: 2 }, { op: "summon", count: 1, upTo: 2 }], else: [{ op: "summon", count: 1, upTo: null }] }])).toEqual({ calls: 2, uncapped: true });
  });
});

describe("content.iterations-carried-census", () => {
  it("lists its plant: one game's row held by a check that runs on every game, and told to that game alone", async () => {
    const made = await keptToOne.make(stub, ctxOf());
    const v = await carried.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/^B5\.14-tease \(game:four-dollars\): held by story\.turn-teased, which runs on every game/), expect.stringMatching(/^B5\.14-tease \(game:four-dollars\): carried to T2 A4 for that game alone/)]);
  });

  it("lists nothing on a ledger whose rows are every game's and held", async () => {
    const held = { ...KEPT_TO_ONE, scope: "every-game" };
    const v = await carried.run(stub, { ...ctxOf(), root: ledgerRoot(root, "clean", [held], { [held.id]: ["T2"] }) });
    expect([v.state, v.entries]).toEqual(["pass", []]);
  });

  it("counts what the real ledger does not yet tell a new game", async () => {
    const v = await carried.run(stub, { ...ctxOf(), root: YARD });
    expect(v.evidence).toMatch(/^\d+ rows: \d+ for every game wait on a holder; \d+ of one game's are held by a check that runs on every game; \d+ of one game's are told in that game's briefs alone$/);
    expect(v.entries!.some((e) => e.path.startsWith("LN20 (every game): waits on"))).toBe(true);
  });
});

describe("content.rare-pity", () => {
  it("lists its plant: an economy whose chance of a rare never rises", async () => {
    const made = await pityOff.make(stub, ctxOf());
    const v = await rarePity.run(made.game, made.ctx);
    expect(v.entries!.map((e) => e.path)).toEqual(["economy.rarePity: the chance of a rare never rises (perCommon 0, start 0)"]);
  });

  it("lists nothing with the first game's pity, the boss's offer drawn from rares", async () => {
    const v = await rarePity.run(withPity(stub, -500, 100), ctxOf());
    expect([v.state, v.entries]).toEqual(["pass", []]);
    expect(v.evidence).toMatch(/^rare pity: start -500, \+100 a common offered; 1 boss encounters/);
  });
});
