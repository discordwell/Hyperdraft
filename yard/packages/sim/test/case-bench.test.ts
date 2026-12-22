// The case bench (src/case-bench.ts, tune-attrition 2026-12-05): ordinary cases played again from the boards a run met
// them on, on other shuffles, under whatever content the game carries, each replay booked by the fight log.

import { describe, expect, it } from "vitest";
import { caseDef } from "@yard/core";
import { noir } from "./fixtures/first-game.ts";
import type { FightRow } from "../src/index.ts";
import { applyOverrides, drawSpread, fightBuild, harvestBoards, makeBot, replayBoards, seedsOf } from "../src/index.ts";

const spec = { bot: "greedy" } as const;
const boards = harvestBoards(noir, makeBot(noir, spec), seedsOf("dev", 3, 4500), "regular");

describe("sim:cases", () => {
  it("keeps every ordinary case a run met: the cold open as its seed, each followed case with its board and follow", () => {
    expect(boards.filter((b) => b.board === null)).toHaveLength(3);
    for (const b of boards) {
      expect(caseDef(noir.content, b.caseId as never).tier).toBe("normal");
      if (b.board === null) expect(b.day).toBe(1);
      else {
        expect(b.follow?.t).toBe("follow");
        expect(b.board.screen.screen).toBe("board");
        expect(b.day).toBe(b.board.run.day);
      }
    }
    expect(boards.length).toBeGreaterThan(9);
  }, 120_000);

  it("plays each board again on its shuffles, into its own case with its own deck, and plays a shuffle the same way twice", () => {
    const some = boards.slice(0, 5);
    const once = replayBoards(noir, spec, some, 3, "regular");
    expect(once.map((r) => r.caseId)).toEqual(some.map((b) => b.caseId));
    for (const [i, r] of once.entries()) {
      expect(r.fights).toHaveLength(3);
      const b = some[i]!;
      for (const f of r.fights) {
        expect(f.case).toBe(b.caseId);
        expect(f.day).toBe(b.day);
        expect(f.hpStart).toBe(b.board?.run.hp ?? 70);
        if (b.board !== null) expect(f.build).toEqual(fightBuild(noir, b.board.run));
      }
    }
    expect(replayBoards(noir, spec, some, 3, "regular")).toEqual(once);
    expect(once.some((r) => new Set(r.fights.map((f) => `${f.hpEnd}/${f.turns}`)).size > 1), "the shuffle moves the fight").toBe(true);
  }, 120_000);

  it("plays a board under changed content: the case changes, the board does not", () => {
    const b = boards.find((x) => x.board !== null)!;
    const id = b.caseId;
    const c = caseDef(noir.content, id as never);
    const harder = applyOverrides(noir, { tuning: [], content: [{ path: ["cases", id, "beats", "0", "steps", "0", "goals", "0", "count"], value: 20 }] });
    const [plain] = replayBoards(noir, spec, [b], 2, "regular");
    const [long] = replayBoards(harder, spec, [b], 2, "regular");
    expect(c.beats[0]!.steps[0]!.goals[0]!.goal).toBe("symbols");
    const turns = (fs: readonly FightRow[]) => fs.reduce((a, f) => a + f.turns, 0);
    expect(turns(long!.fights)).toBeGreaterThan(turns(plain!.fights));
    expect(long!.fights.map((f) => f.hpStart)).toEqual(plain!.fights.map((f) => f.hpStart));
  }, 120_000);

  // tune-fights (2026-12-06): elites and the boss read on their boards too, at the HP they were met with or at a set HP,
  // and under content that chooses another form of the boss (rule 107).
  it("keeps the boss's board when asked, plays it again at a set HP, and plays the form the content chooses", () => {
    const boss = harvestBoards(noir, makeBot(noir, spec), seedsOf("dev", 3, 4500), "regular", ["boss"]);
    expect(boss.length).toBeGreaterThan(0);
    for (const b of boss) expect(caseDef(noir.content, b.caseId as never).tier).toBe("boss");
    const b = boss[0]!;
    const [at40] = replayBoards(noir, spec, [b], 2, "regular", 40);
    expect(at40!.fights.map((f) => f.hpStart)).toEqual([40, 40]);
    const roofs = applyOverrides(noir, { tuning: [], content: [{ path: ["acts", "0", "boss", "variants"], value: [] }, { path: ["acts", "0", "boss", "fallback"], value: "the_roofs" }] });
    const [r] = replayBoards(roofs, spec, [b], 1, "regular");
    expect(r!.fights.map((f) => f.case)).toEqual(["the_roofs"]);
  }, 300_000);

  it("reads the draw's spread over each board's shuffles", () => {
    const row = (lost: number): FightRow => ({ hpStart: 70, hpEnd: 70 - lost } as FightRow);
    const s = drawSpread([
      { seed: 1, day: 2, caseId: "a", fights: [row(0), row(6)] },
      { seed: 2, day: 2, caseId: "a", fights: [row(2), row(2)] },
    ]);
    expect(s.boards).toBe(2);
    expect(s.range).toBe(3);
    expect(s.within).toBeCloseTo(Math.sqrt(18) / 2, 9);
    expect(s.between).toBeCloseTo(Math.SQRT1_2, 9);
    expect(s.both).toBe(0.5);
  });
});
