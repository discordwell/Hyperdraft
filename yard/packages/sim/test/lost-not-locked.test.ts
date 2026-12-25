// A lost fight is not a soft lock (asks beast T5-loss-read-as-lock, T5-lock-healthy; row LN154). The third game's T5
// gate failed on two of the first-time player's lost fights: one where the cage's push and bars stood back where they
// began each turn, which the module's rules do at every turn's end (the door shuts or the cage bursts), read as "every
// turn undoes his work"; and one begun at 13 of 70 health and lost in two turns, read as a soft lock because the hero
// still had half the health he began that fight with.

import { describe, expect, it } from "vitest";
import type { CountDef, EncSim, Game, GameState, Json, Mechanic } from "@yard/core";
import { caseId } from "@yard/core";
import { encounterState, healthyAt, makeBot, playFightLog, stallWhy } from "../src/index.ts";
import { stokers, watchCount, withWatch } from "./plants/counts-base.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

/** The heap: stokers raise it, and the module empties it at every turn's end. */
function heapGame(empties: boolean): Game {
  const heap: CountDef = { ...watchCount("heap", "Cards pile it up; it is gone as the turn ends.", { raisedBy: ["card"], loweredBy: ["turn"], does: [] }), ...(empties ? { empties: "turn-end" as const } : {}) };
  const g = withWatch(scaffold as unknown as Game, [heap], [], stokers("heap"));
  const watch = g.rules.mechanics.risk!;
  const risk: Mechanic = { ...watch, hooks: { ...watch.hooks, turnEnd: (_es: EncSim, s: Json) => void ((s as Record<string, number>)["heap"] = 0) }, value: (_es: EncSim, s: Json) => ((s as Record<string, number>)["heap"] ?? 0) * 0.5 };
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
}

function fight(game: Game): GameState {
  const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
  return encounterState(game, { caseId: caseId("scaffold_last"), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 60 }, 3);
}

describe("a count the module empties at each turn's end", () => {
  it("raised every turn and gone by the next is the player's work undone where its CountDef does not say so", () => {
    const game = heapGame(false);
    const why = stallWhy(playFightLog(game, fight(game), makeBot(game, { bot: "first" }), 12).log, 0);
    expect(why.map((w) => w.why)).toContain("work-undone");
  });

  // Stays: the Beast: a lost fight told as a lock, 13 December 2026.
  it("and is not, where its CountDef says the module empties it", () => {
    const game = heapGame(true);
    const why = stallWhy(playFightLog(game, fight(game), makeBot(game, { bot: "first" }), 12).log, 0);
    expect(why.map((w) => w.why)).not.toContain("work-undone");
  });
});

describe("the hero's health where a fight is played on from", () => {
  it("reads against his most health: a fight begun at 13 of 70 is not one he was healthy in", () => {
    const at = (hp: number, maxHp: number) => ({ run: { hp, maxHp } }) as unknown as GameState;
    expect(healthyAt(at(13, 70))).toBe(false);
    expect(healthyAt(at(35, 70))).toBe(true);
    // Read against the 13 he began it with, as before, 13 of 13 read healthy.
    expect(healthyAt(at(13, 13))).toBe(true);
  });
});
