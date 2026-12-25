// Rule 110: what the board says Rest heals is what Rest heals (loops-verify gap 2: the client previewed it by
// stepping the engine on a copy; the board's view carries it now).

import { describe, expect, it } from "vitest";
import type { BoardView, Difficulty, GameState, LeadId, RelicId } from "@yard/core";
import { SCHEMA, contentHash, initialRun, observe, seed } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { act, flat, noir } from "./helpers.ts";

const LEAD = "a1_midpoint_the_jungle_under_the_viaduct" as LeadId;
const HEAD_START = "float" as RelicId;

function board(hp: number, maxHp = 70, difficulty: Difficulty = "regular", relics: readonly RelicId[] = []): GameState {
  const run = initialRun(noir, { seed: seed(3), difficulty, forced: {}, hp, gold: 99, relics: [...relics], flags: [] });
  run.maxHp = maxHp;
  run.day = 5;
  run.leads = [{ lead: LEAD, lastDay: 11, soured: false }];
  run.actLog = { followed: 1, lastOffDuty: 0 };
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
}

describe("rule 110: the board says what Rest heals", () => {
  it.each<[Difficulty, number, readonly RelicId[]]>([["regular", 20, []], ["regular", 45, []], ["regular", 55, []], ["regular", 69, []], ["regular", 70, []], ["hard", 20, []], ["hard", 55, []], ["hard", 20, [HEAD_START]]])("on %s at %i of 70 HP, holding %j, the board's restHeals is the HP Rest's step heals", (difficulty, hp, relics) => {
    const s = board(hp, 70, difficulty, relics);
    const obs = observe(noir, s);
    const view = obs.screen as BoardView;
    const rest = obs.legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest");
    expect(rest).toBeDefined();
    const r = act(noir, s, rest!.action);
    const healed = flat(r.events).filter((e) => e.e === "hp" && e.unit.unit === "player" && e.cause === "heal").reduce((a, e) => a + (e.e === "hp" ? e.delta : 0), 0);
    expect(view.restHeals).toBe(healed);
    expect(r.state.run.hp).toBe(hp + view.restHeals);
  });

  it("is 30% of max HP rounded down when that much is missing, and only what is missing near full", () => {
    expect((observe(noir, board(20)).screen as BoardView).restHeals).toBe(21);
    expect((observe(noir, board(60)).screen as BoardView).restHeals).toBe(10);
    expect((observe(noir, board(70)).screen as BoardView).restHeals).toBe(0);
    expect((observe(noir, board(10, 83)).screen as BoardView).restHeals).toBe(24);
  });

  // Head Start's price is the heal after a case, and on Hard nobody has that from Act 2 on (hard-round-2.md, 2026-12-25).
  it("heals more on Hard, but for whoever holds Head Start, and the relic says so there and says nothing of it on Regular", () => {
    const of = (difficulty: Difficulty, relics: readonly RelicId[]) => observe(noir, board(10, 70, difficulty, relics));
    const heals = (difficulty: Difficulty, relics: readonly RelicId[]) => (of(difficulty, relics).screen as BoardView).restHeals;
    const says = (difficulty: Difficulty) => of(difficulty, [HEAD_START]).run.relics[0]!.text;
    expect(heals("hard", [])).toBeGreaterThan(heals("regular", []));
    expect([heals("hard", [HEAD_START]), heals("regular", [HEAD_START])]).toEqual([heals("regular", []), heals("regular", [])]);
    expect([says("hard").includes("A Rest heals"), says("regular").includes("Rest")]).toEqual([true, false]);
  });

  it("is said on the text game's board while a day off is left", () => {
    expect(renderObservation(observe(noir, board(40)))).toContain("Rest would heal 21 HP (rule 110).");
  });
});
