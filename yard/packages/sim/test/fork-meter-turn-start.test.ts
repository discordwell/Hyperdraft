// The fork meter types each turn by the step open in it (fork-meter.suite.ts: "splits turns by the current step without
// losing any"). The g4 build's reading (2026-12-20): a turn the encounter ends in as it starts, before any decision (dev
// 1000024, The Ledger Cage, turn 7), had no type, so the split lost it.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "@yard/core";
import { legalActions, parseSpendPayload, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { RunRow } from "../src/index.ts";
import { ForkMeter } from "../src/index.ts";
import { DUMMY, caseOf, gameWith, skill, start } from "../../content-noir/test/verify/helpers.ts";

// Played on turn 1, 99 damage to every enemy as turn 2 starts.
const fuse = skill("g4_fuse", ["boot"], [{ op: "delay", effect: [{ op: "damage", amount: 99, times: 1, target: { sel: "allEnemies" } }] }]);
const game = gameWith({
  cards: [fuse],
  cases: [caseOf("g4_defeat", { enemies: [DUMMY], steps: [{ key: "d", goals: [{ goal: "defeat", enemy: DUMMY }] as never }] })],
});

describe("the fork meter's split by step", () => {
  // Stays: a turn was in no part of the split, 20 December 2026.
  it("counts a turn the encounter ends in as it starts under the step open before it, losing none", () => {
    const meter = new ForkMeter(game);
    meter.begin();
    const take = (before: GameState, pick: (a: Action) => boolean): GameState => {
      const l = legalActions(game, before).find((x) => pick(x.action))!;
      const r = step(game, before, l.action, { events: true });
      if (!r.ok) throw new Error("rejected");
      meter.onStep({ before, action: l.action, after: r.state, events: r.events, decision: { key: l.key, steps: 0, search: null } });
      return r.state;
    };
    let s = start(game, { case: "g4_defeat", deck: ["g4_fuse", ...noir.content.starterDeck] });
    s = take(s, (a) => a.t === "play" && a.card === 1);
    s = take(s, (a) => a.t === "endTurn" && parseSpendPayload(a.payload)!.spend.length === 0);
    // Won as turn 2 starts: no decision is taken in it.
    expect([s.screen.screen === "encounter", s.run.lastEncounter?.result, s.run.lastEncounter?.turns]).toEqual([false, "victory", 2]);
    const { c } = meter.finish({ seed: 0, result: "won", bossHp: 0 } as unknown as RunRow);
    expect([c["turns"], c["turns.defeat"], c["ended.victory"]]).toEqual([2, 2, 1]);
  });
});
