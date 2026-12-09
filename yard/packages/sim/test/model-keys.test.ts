// The search's state keys (model.ts nodeKey, outcomeKey) read every status of the game's own table. They read the
// classic four ids alone, so two states that differed only in a game's own status shared a key and the turn search
// pruned the second as seen (found by the players' unit's check, 2026-12-08). A second game's statuses are its own.

import { describe, expect, it } from "vitest";
import type { EnemyDef, Game } from "@yard/core";
import { statusTableOf } from "@yard/core";
import { caseOf, edit, enc, gameWith, start } from "../../content-noir/test/verify/helpers.ts";
import { nodeKey, outcomeKey, simIn } from "../src/index.ts";

const swing = { id: "swing", name: "Swing", effect: [{ op: "attack", amount: 6, times: 2 }] };
const brute = { id: "keys_brute", name: "Brute", acts: [1], role: "test", hp: 260, pattern: { actions: [swing], opener: [], then: { kind: "cycle", order: ["swing"] }, swaps: [] }, triggers: [] } as unknown as EnemyDef;
const kase = caseOf("keys_long_fight", { enemies: [brute.id], steps: [{ key: "put_him_down", goals: [{ goal: "defeat", enemy: brute.id }] }] });
const game = gameWith({ enemies: [brute], cases: [kase] });
const s = start(game, { case: "keys_long_fight", deck: ["jab", "jab", "duck", "duck", "flurry", "jab", "duck", "jab", "duck", "jab"] });

describe("the search's state keys", () => {
  it("key a state by every status of the table, so two states that differ only in a game's own status are two", () => {
    const withRush: Game = { ...game, statuses: [...statusTableOf(game), { id: "rush", behaviour: "hitBonus", ticks: "sideEnd", cap: 9, name: "Rush" }] };
    for (const who of ["player", "enemy"] as const) {
      const set = edit(s, (c) => {
        const e = enc(c);
        ((who === "player" ? e.player.statuses : e.enemies[0]!.statuses) as unknown as Record<string, number>)["rush"] = 3;
      });
      expect(nodeKey(simIn(withRush, set))).not.toBe(nodeKey(simIn(withRush, s)));
      expect(outcomeKey(simIn(withRush, set))).not.toBe(outcomeKey(simIn(withRush, s)));
    }
  });
});
