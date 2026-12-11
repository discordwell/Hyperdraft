// The boss reading on the scaffold, played (src/boss.ts; ledger LN74): the strongest player's boss and elite fights,
// every foe turn booked. The scaffold's foes, given four times their health so a fight lasts, hit on every turn and
// pass; the same foes made to mend and wait (the fight checks' plant) do nothing after their set-up and fail.

import { describe, expect, it } from "vitest";
import type { EnemyDef, Game } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { idleBosses } from "../../../harness/plants/fights/idle-boss.plant.ts";
import { overridesOf } from "../../../harness/checks/fights/run.ts";
import { AskBook, encounterState } from "@yard/sim";
import { Pool, didOf, gameRefOf, idleTurn, judgeBoss, measureBoss } from "../src/index.ts";

const longer: Game = { ...scaffold, content: { ...scaffold.content, enemies: Object.fromEntries(Object.entries(scaffold.content.enemies).map(([id, e]) => [id, { ...(e as EnemyDef), hp: (e as EnemyDef).hp * 4 }])) as Game["content"]["enemies"] } };
const LINE = { setup: 2, idle: 0.25, firstTurn: 0.1 };

async function read(game: Game, runs = 4) {
  const r = await measureBoss({ game, ref: gameRefOf("stub"), spec: { bot: "t2" }, difficulty: "hard", overrides: { tuning: [], content: overridesOf(scaffold, game) }, runs, shuffles: 2, pool: new Pool(0) });
  return judgeBoss({ tool: "discover:boss", game: "stub", contentHash: "t", engineHash: "t", playerHash: "t", difficulty: "hard", players: [], seeds: { pool: "confirm", from: 0, runs: 4 }, shuffles: 2, cases: r.cases, unread: r.unread, spent: { fights: r.fights, threadHours: 0 } }, LINE);
}

describe("the boss reading, played", () => {
  it("passes foes that hit on every turn, and fails the same foes made to mend and wait", async () => {
    const busy = await read(longer);
    const boss = busy.find((r) => r.tier === "boss")!;
    expect(boss.turns).toBeGreaterThan(0);
    expect(boss.share).toBe(0);
    expect(boss.fails).toBe(false);
    const idle = await read(idleBosses(longer));
    const waits = idle.find((r) => r.tier === "boss")!;
    expect(waits.share).toBeGreaterThan(0.25);
    expect(waits.fails).toBe(true);
  }, 120_000);

  it("reads a boss no run reached in the lab, from the starter, and still fails one that waits", async () => {
    const busy = (await read(longer, 0)).find((r) => r.tier === "boss")!;
    expect(busy.lab).toBe(true);
    expect(busy.fails).toBe(false);
    const waits = (await read(idleBosses(longer), 0)).find((r) => r.tier === "boss")!;
    expect(waits.lab).toBe(true);
    expect(waits.fails).toBe(true);
  }, 120_000);
});

describe("a foe turn that raises a foe's own strength", () => {
  // Regression (HS check, 2026-12-11): the sim booked no status a foe put on itself, so a boss whose hidden move only
  // grew its strength read as idle, where the owner's "he increases the danger" is a threat.
  it("is booked by the sim and read as a threat even when the move was hidden", () => {
    const boss = Object.entries(scaffold.content.cases).find(([, c]) => c.tier === "boss")![0];
    const s = encounterState(scaffold, { caseId: boss as never, difficulty: "hard", soured: false, deck: scaffold.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 1);
    const book = new AskBook(scaffold, { seed: 1, day: 0, shuffle: 0 });
    book.openOn(s);
    book.onStep(s, [{ block: "enemyTurn", label: "the foes' turn", children: [{ e: "status", unit: { unit: "enemy", uid: 1 }, status: "grit", delta: 2, after: 2 }] }] as never);
    book.finish(s);
    const turn = book.done[0]!.foe[0]!;
    expect([turn.raised, turn.statuses]).toEqual([2, 0]);
    const read = didOf(turn, { standing: true, shown: false });
    expect(read.did).toEqual(["raised"]);
    expect(idleTurn(read)).toBe(false);
  });
});
