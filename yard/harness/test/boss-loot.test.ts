// A boss whose turns take the run's money threatens (ask only-skating T1-threat-loot): the boss reading counted a foe
// turn a threat when it took health, Block the player laid or a card of his out of play, so a party whose want is the
// skater's loot, its every turn taking gold through a module's enemy operation, read as a boss that does nothing.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Verdict } from "../checks/types.ts";
import type { EnemyDef, Mechanic, Op } from "../../packages/core/src/index.ts";
import { actionId, caseId, gainGold, legalAction, observe, step } from "../../packages/core/src/index.ts";
import bossCheck from "../checks/content/boss-threatens.check.ts";
import { BossBook } from "../../packages/discover/src/boss.ts";
import { encounterState, makeBot, publicModel } from "../../packages/sim/src/index.ts";
import { bossReading, fightOf } from "../plants/content/boss-base.ts";
import { plantLab } from "../plants/content/census-base.ts";
import { withWatch } from "../plants/content/counts-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-boss-loot-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();

describe("a boss whose turns take the run's money", () => {
  it("threatens: one whose every turn takes money and nothing else passes, one whose turns take nothing fails", async () => {
    const loots = bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("--GGGGGG")));
    expect(codes(await bossCheck.run(game, plantLab(ctx, "loots", "boss", loots)))).toEqual([]);
    const idle = bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("--------")));
    expect(codes(await bossCheck.run(game, plantLab(ctx, "idle", "boss", idle)))).toEqual(["content.boss-idle"]);
  });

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
