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

  it("is the economy's share of max HP rounded down when that much is missing, and only what is missing near full", () => {
    const share = (maxHp: number) => Math.floor((maxHp * noir.content.economy.restHeal) / 10_000);
    const heals = (hp: number, maxHp?: number) => (observe(noir, board(hp, maxHp)).screen as BoardView).restHeals;
    expect([heals(20), heals(10, 83), heals(60), heals(70)]).toEqual([share(70), share(83), 10, 0]);
  });

  // Head Start's price is the heal after a case, and nobody has that from Act 2 on (level.md, Between the fights, 2026-12-25).
  it("heals less for whoever holds Head Start, on both settings, and the relic says so", () => {
    const of = (difficulty: Difficulty, relics: readonly RelicId[]) => observe(noir, board(10, 100, difficulty, relics));
    const heals = (difficulty: Difficulty, relics: readonly RelicId[]) => (of(difficulty, relics).screen as BoardView).restHeals;
    const says = (difficulty: Difficulty) => of(difficulty, [HEAD_START]).run.relics[0]!.text;
    for (const difficulty of ["regular", "hard"] as const) {
      expect(heals(difficulty, [HEAD_START]), difficulty).toBeLessThan(heals(difficulty, []));
      expect(says(difficulty), difficulty).toContain(`A Rest heals ${heals(difficulty, [HEAD_START])}% of your HP`);
    }
  });

  it("is said on the text game's board while a day off is left", () => {
    const obs = observe(noir, board(20));
    expect(renderObservation(obs)).toContain(`Rest would heal ${(obs.screen as BoardView).restHeals} HP (rule 110).`);
  });
});
