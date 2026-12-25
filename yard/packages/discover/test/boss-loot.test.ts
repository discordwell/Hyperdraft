// A boss whose turns take the run's money threatens: the boss reading counted a foe
// turn a threat when it took health, Block the player laid or a card of his out of play, so a party whose want is the
// skater's loot, its every turn taking gold through a module's enemy operation, read as a boss that does nothing.

import { describe, expect, it } from "vitest";
import type { EnemyDef, Game, Mechanic, Op } from "../../core/src/index.ts";
import { actionId, caseId, gainGold, legalAction, observe, step } from "../../core/src/index.ts";
import { BossBook } from "../src/boss.ts";
import { encounterState, makeBot, publicModel } from "../../sim/src/index.ts";
import { withWatch } from "../../sim/test/plants/counts-base.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const game = scaffold as unknown as Game;

describe("a boss whose turns take the run's money", () => {
  // Bug 2026-12-13: a boss that takes the run's money read as one that does nothing.
  it("is booked so from play: a foe turn whose move takes gold through a module's enemy operation took money", () => {
    // The thief: its one move is the watch's enemy operation, which takes 10 of the run's money and hits for nothing.
    const thief: EnemyDef = {
      id: "scaffold_thief" as EnemyDef["id"],
      name: "Thief",
      acts: [1],
      role: "boss",
      hp: 40,
      pattern: { actions: [{ id: actionId("pinch"), name: "Pinch", effect: [{ op: "mech", id: "watch", ev: "loot", n: 10 } as unknown as Op], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("pinch")] }, swaps: [] },
      triggers: [],
    };
    const base = withWatch(game, [], [], []);
    const watch: Mechanic = { ...base.rules.mechanics.risk!, enemyOp: { apply: (es, _s, _ev, n) => gainGold(es, -n), text: (_ev, n) => `takes ${n} gold` } };
    const last = base.content.cases[caseId("scaffold_last")]!;
    const g: Game = {
      ...base,
      content: { ...base.content, enemies: { ...base.content.enemies, [thief.id]: thief }, cases: { ...base.content.cases, [last.id]: { ...last, enemies: [{ enemy: thief.id, cast: null, ownStep: null }] } } },
      rules: { ...base.rules, mechanics: { ...base.rules.mechanics, risk: watch } },
    } as Game;
    let s = encounterState(g, { caseId: last.id, difficulty: "hard", soured: false, deck: g.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 5);
    s.run.gold = 100;
    const book = new BossBook(g, { seed: 5, day: 0, shuffle: 0 });
    book.openOn(s);
    const bot = makeBot(g, { bot: "greedy" });
    for (let i = 0; i < 40 && s.screen.screen === "encounter" && s.screen.enc.turn <= 3; i++) {
      book.at(s);
      const legal = legalAction(g, s, bot.decide(observe(g, s), publicModel(g, s)).key)!;
      const r = step(g, s, legal.action, { events: true });
      if (!r.ok) break;
      book.onStep(s, r.state, r.events);
      s = r.state;
    }
    book.finish(s);
    const turns = book.fights("player")[0]!.fight.foe;
    expect(turns.length).toBeGreaterThan(0);
    expect(turns[0]!.took.gold).toBe(10);
    expect(turns[0]!.took.health).toBe(0);
  });
});
