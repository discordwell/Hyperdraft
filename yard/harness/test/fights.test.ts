// The fight checks of BRIEF 5.24 (harness unit HJ-B): each fails or lists its plant, and reads the fixture (the
// scaffold's pack, `stub`) as it stands. The two games' readings are in yard/notes/harness-HJ-b.md: they cost minutes
// of play, so they are not run here. The sim's measures run on this thread (no workers).

import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import bossActs from "../checks/fights/boss-acts.check.ts";
import { fightPays, flatness, payGap } from "../../packages/sim/src/index.ts";
import firstTurn from "../checks/fights/first-turn.check.ts";
import harderPays from "../checks/fights/harder-pays.check.ts";
import { overridesOf } from "../checks/fights/run.ts";
import idleBoss from "../plants/fights/idle-boss.plant.ts";
import firstTurnBare from "../plants/fights/first-turn-bare.plant.ts";
import elitePaysPlain from "../plants/fights/elite-pays-plain.plant.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };

let root: string;
let stub: Game;
const ctxOf = (gameId: string): Ctx => ({ gameId, plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null });

beforeAll(async () => {
  root = testDir("yard-hjb-");
  stub = await loadGame("stub");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("fights.harder-pays", () => {
  it("passes the fixture, whose elite pays spendable gold a plain fight does not", async () => {
    const v = await harderPays.run(stub, ctxOf("stub"));
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/Scaffold Pair \(act 1\): spendable gold 30, card choices 1; rares expected 0; out-pays 3 of 3 plain fights/);
  });

  it("fails its plant: every elite paid as a plain fight", async () => {
    const made = await elitePaysPlain.make(stub, ctxOf("stub"));
    const v = await harderPays.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["fights.harder-pays-no-more"]);
  });

  it("reads the first game's elites as paying more than every plain fight of their act", async () => {
    const game = await loadGame("four-dollars");
    const first = await harderPays.run(game, ctxOf("four-dollars"));
    expect(first.state).toBe("pass");
    expect(first.examined).toBe(game.content.acts.flatMap((a) => a.elites).length);
  });

  // Regression (the first game's last story wave, 2026-12-11): its nine exhibits got names, and four elites then
  // read as paying "less named things" than the plain fights that hand an exhibit out. A named thing is one of a
  // kind: it counts as more for the fight that gives it and never as less for one that does not.
  it("counts a named thing as more where a fight gives it, and never as less where another fight does", async () => {
    const pays = fightPays(await loadGame("four-dollars"));
    const giver = pays.find((p) => p.tier === "normal" && p.pay.things.length > 0)!;
    const elite = pays.find((p) => p.tier === "elite" && p.act === giver.act && p.pay.things.length === 0)!;
    expect(giver.pay.things.length).toBeGreaterThan(0);
    const gap = payGap(elite.pay, giver);
    expect(gap.less).toEqual([]);
    expect(gap.more.length).toBeGreaterThan(0);
    // The other way round it is more: the fight that gives the thing pays one the elite does not.
    expect(payGap(giver.pay, elite).more).toContain("named things");
    // A part that is not one of a kind still counts as less.
    expect(payGap(giver.pay, elite).less).toContain("relic choices");
  });
});

describe("the fight checks that play", () => {
  it("send a plant's change to the sim as overrides of whole table entries, and none for the game itself", async () => {
    expect(overridesOf(stub, stub)).toEqual([]);
    const made = await idleBoss.make(stub, ctxOf("stub"));
    expect(overridesOf(stub, made.game).map((o) => o.path.join("."))).toEqual(["enemies.scaffold_dummy"]);
  });

  it("fights.boss-acts passes the fixture's boss, whose dummies swing", async () => {
    const v = await bossActs.run(stub, ctxOf("stub"));
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/Scaffold Last \(act 1, boss\): quiet \d+%/);
  }, 120_000);

  it("fights.boss-acts fails its plant: a boss that mends and waits", async () => {
    const made = await idleBoss.make(stub, ctxOf("stub"));
    const v = await bossActs.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => `${f.code} ${f.path}`)).toContain("fights.boss-idle scaffold_last");
    expect(v.faults![0]!.message).toMatch(/100% of its foe turns ask nothing/);
  }, 120_000);

  it("fights.first-turn lists its plant's cold open and not the fixture's", async () => {
    const v = await firstTurn.run(stub, ctxOf("stub"));
    expect(v.entries).toEqual([]);
    expect(v.evidence).toMatch(/act 1: \d+ hands; foes hit on the first turn in \d+%/);
    const made = await firstTurnBare.make(stub, ctxOf("stub"));
    const p = await firstTurn.run(made.game, made.ctx);
    expect(p.entries).toEqual([{ path: "scaffold_first" }]);
    expect(p.evidence).toMatch(/Scaffold First \(act 1, normal\): \d+ hands; hit on turn 1 100%; no answer 100%/);
  }, 120_000);
});

describe("flatness", () => {
  const fight = (plays: string[][]) => ({ plays: plays.map((played, i) => ({ turn: i + 1, played })) }) as never;
  it("reads a fight played the same every turn as flat, and one whose last third asks for other cards as not", () => {
    const same = Array.from({ length: 8 }, () => fight([["a", "b"], ["a", "b"], ["a", "b"], ["a", "b"], ["a", "b"], ["a", "b"]]));
    expect(flatness(same)?.flat).toBe(true);
    const turns = Array.from({ length: 8 }, () => fight([["a", "a"], ["a", "a"], ["a", "b"], ["b", "c"], ["c", "c"], ["c", "c"]]));
    expect(flatness(turns)?.flat).toBe(false);
  });
});
