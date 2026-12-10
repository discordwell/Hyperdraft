// The content censuses of harness unit HN-B. content.iterations-carried-census (BRIEF 5.27) lists its plant (a lesson
// kept to one game) and nothing on a ledger whose rows are every game's and held; on the real ledger it counts what a
// new game is not told. content.summons-census (BRIEF 5.13: summons counted, never sized) lists its
// plant (a caller of two at once) and lists nothing on the fixture, whose enemies call no one; a call of one is counted
// as one, and a crowd with no cap is printed, never listed.

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { parseRows } from "../ledger/schema.ts";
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

  // The HN check (2026-12-10): a game's row now says why it is that game's alone (ledger/schema.ts `alone`), so the census
  // lists only what is undecided; before, it listed every game's row a check held or a brief carried, reason or none.
  it("counts a game's row that says why it is that game's alone, and does not list it", async () => {
    const alone = { ...KEPT_TO_ONE, alone: "the first game's own turn of its story" };
    const v = await carried.run(stub, { ...ctxOf(), root: ledgerRoot(root, "decided", [alone], { [alone.id]: ["T2", "A4"] }) });
    expect([v.state, v.entries]).toEqual(["pass", []]);
    expect(v.evidence).toMatch(/; 1 of one game's say why they are that game's alone$/);
  });

  it("lists on the real ledger every every-game row still waiting on a holder, and no game's row", async () => {
    const v = await carried.run(stub, { ...ctxOf(), root: YARD });
    expect(v.evidence).toMatch(/^\d+ rows: \d+ for every game wait on a holder; 0 of one game's are held by a check that runs on every game; 0 of one game's are told in that game's briefs alone; \d+ of one game's say why they are that game's alone$/);
    const { rows } = parseRows(JSON.parse(readFileSync(join(YARD, "harness", "ledger", "rows.json"), "utf8")));
    const waiting = rows.filter((r) => r.scope === "every-game" && r.holder.kind === "pending").map((r) => r.id);
    expect(v.entries!.map((e) => e.path.split(" ")[0])).toEqual(waiting);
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
