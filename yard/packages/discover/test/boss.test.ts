// The boss reading (src/boss.ts; ledger LN74): what each foe turn cost the player who was there. Played on the
// scaffold: its foes, given four times their health so a fight lasts, hit on every turn and pass; the same foes made to
// mend and wait (the fight checks' plant) do nothing after their set-up and fail. And read on the owner's own fights with
// the second game's last boss, as booked from his recorded run on the build he played.

import { describe, expect, it } from "vitest";
import type { EnemyDef, Game } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { idleBosses, overridesOf } from "./idle-boss.ts";
import { encounterState } from "@yard/sim";
import type { BossFight, BossMeasured, BossTurn, SetKind } from "../src/index.ts";
import { BOSS_READING, BossBook, Pool, bareTurn, gameRefOf, judgeBoss, measureBoss, turnReads } from "../src/index.ts";

const longer: Game = { ...scaffold, content: { ...scaffold.content, enemies: Object.fromEntries(Object.entries(scaffold.content.enemies).map(([id, e]) => [id, { ...(e as EnemyDef), hp: (e as EnemyDef).hp * 4 }])) as Game["content"]["enemies"] } };
const LINE = { setup: 2, idle: 0.25, firstTurn: 0.1, dueWithin: 2 };

const measured = (cases: BossMeasured["cases"], fights = 0): BossMeasured => ({ tool: "discover:boss", reading: BOSS_READING, game: "stub", contentHash: "t", engineHash: "t", playerHash: "t", difficulty: "hard", players: [{ name: "strongest", what: "t" }], seeds: { pool: "confirm", from: 0, runs: 4 }, shuffles: 2, cases, unread: [], spent: { fights, threadHours: 0 } });

async function read(game: Game, runs = 4) {
  const r = await measureBoss({ game, ref: gameRefOf("stub"), spec: { bot: "t2" }, difficulty: "hard", overrides: { tuning: [], content: overridesOf(scaffold, game) }, runs, shuffles: 2, pool: new Pool(0) });
  return judgeBoss(measured(r.cases, r.fights), LINE);
}

describe("the boss reading, played", () => {
  // BRIEF 5.24 (2026-12-10): "the final boss just kind of sits around and does nothing" is told from one that hits.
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

describe("what a foe turn would take bare", () => {
  const boss = Object.entries(longer.content.cases).find(([, c]) => c.tier === "boss")![0];
  const start = () => encounterState(longer, { caseId: boss as never, difficulty: "hard", soured: false, deck: longer.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 1);

  it("is the health the next foe turn takes from a player who ends his turn at once", () => {
    const bare = bareTurn(longer, start());
    expect(bare).not.toBeNull();
    expect(bare!.health).toBeGreaterThan(0);
  });

  it("is nothing from foes that only mend and wait", () => {
    const idle = idleBosses(longer);
    const s = encounterState(idle, { caseId: boss as never, difficulty: "hard", soured: false, deck: idle.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 1);
    expect(bareTurn(idle, s)).toEqual({ health: 0, block: 0, cards: 0, gold: 0 });
  });

  it("is booked on each foe turn of a fight a person or a player played", () => {
    const s = start();
    const book = new BossBook(longer, { seed: 1, day: 0, shuffle: 0 });
    book.openOn(s);
    book.at(s);
    book.onStep(s, s, [{ block: "enemyTurn", label: "the foes' turn", children: [{ e: "status", unit: { unit: "enemy", uid: 1 }, status: "grit", delta: 2, after: 2 }] }] as never);
    book.finish(s);
    const t = book.fights("person")[0]!.fight.foe[0]!;
    expect(t.set).toEqual(["raised"]);
    expect(t.took).toEqual({ health: 0, block: 0, cards: 0, gold: 0 });
    expect(t.bare!.health).toBeGreaterThan(0);
  });
});

describe("health a status the foes gave takes on the player's turn", () => {
  it("is booked to the foe turn before it, and a card's own cost is not", () => {
    const boss = Object.entries(longer.content.cases).find(([, c]) => c.tier === "boss")![0];
    const s = encounterState(longer, { caseId: boss as never, difficulty: "hard", soured: false, deck: longer.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 1);
    const book = new BossBook(longer, { seed: 1, day: 0, shuffle: 0 });
    book.openOn(s);
    const player = { unit: "player" } as const;
    book.onStep(s, s, [{ block: "enemyTurn", label: "the foes' turn", children: [{ e: "status", unit: player, status: "poison", delta: 3, after: 3 }] }, { e: "turnStarted", turn: 2 }, { e: "hp", unit: player, delta: -3, after: 57, cause: "bleeding" }, { e: "hp", unit: player, delta: -2, after: 55, cause: "bleeding", by: { src: "card", card: 1, attack: false } }] as never);
    book.finish(s);
    const t = book.fights("player")[0]!.fight.foe[0]!;
    expect(t.took.health).toBe(3);
    expect(t.set).toEqual(["status"]);
  });
});

describe("a set-up comes due", () => {
  const turn = (n: number, set: readonly SetKind[], health = 0): BossTurn => ({ turn: n, took: { health, block: 0, cards: 0 }, bare: { health, block: 0, cards: 0 }, set, standing: true });
  // Regression (HS check, 2026-12-11): a raise of a foe's own strength read as doing nothing. Since HT-B it counts when
  // it lands: a raise with a hit within two turns after it is the boss's; one the fight ends before is not.
  // Bug 2026-12-11: a foe that raises its strength read as idle, though the blow came; or as a threat, though none came.
  it("when a turn within boss.due-within after it threatens, and never otherwise", () => {
    expect(turnReads([turn(1, ["raised"]), turn(2, []), turn(3, [], 9)], 2)).toEqual(["due", "idle", "threat"]);
    expect(turnReads([turn(1, ["raised"]), turn(2, []), turn(3, []), turn(4, [], 9)], 2)).toEqual(["idle", "idle", "idle", "threat"]);
    expect(turnReads([turn(1, []), turn(2, ["worn"])], 2)).toEqual(["idle", "idle"]);
  });
});

// The owner's own fights with Aldous Stowe on the build he played (2e351b611, content bcb6d3d98d2a7de2), booked from his
// recorded runs (r-23b58354 and r-dec59f9b) with that build's own engine, and his boards played again three times by
// that build's one-turn search: [turn, health, Block, cards taken, health and cards bare, set-up].
type Row = readonly [number, number, number, number, number, number, string];
const OWNER: readonly { readonly by: BossFight["by"]; readonly result: BossFight["result"]; readonly turns: number; readonly foe: readonly Row[] }[] = [
  { by: "player", result: "lost", turns: 4, foe: [[1, 0, 0, 0, 0, 0, ""], [2, 0, 0, 0, 0, 0, ""], [3, 0, 0, 0, 0, 0, "raised+board+worn"], [4, 40, 0, 0, 40, 0, ""]] },
  { by: "player", result: "won", turns: 4, foe: [[1, 0, 0, 0, 0, 0, ""], [2, 0, 0, 0, 0, 0, ""], [3, 0, 0, 0, 0, 0, "raised"]] },
  { by: "player", result: "lost", turns: 4, foe: [[1, 0, 0, 0, 0, 0, ""], [2, 0, 0, 0, 0, 0, ""], [3, 0, 0, 0, 0, 0, "raised+board+worn"], [4, 40, 0, 0, 40, 0, ""]] },
  { by: "player", result: "won", turns: 5, foe: [[1, 0, 0, 0, 0, 0, ""], [2, 0, 0, 0, 0, 0, ""], [3, 0, 0, 0, 0, 0, "raised"], [4, 0, 0, 0, 38, 0, "board+worn"]] },
  { by: "player", result: "won", turns: 5, foe: [[1, 0, 0, 0, 0, 0, ""], [2, 0, 0, 0, 0, 0, ""], [3, 0, 0, 0, 0, 0, "raised+board+worn"], [4, 0, 0, 0, 38, 0, "board+worn"]] },
  { by: "player", result: "won", turns: 4, foe: [[1, 0, 0, 0, 0, 0, ""], [2, 0, 0, 0, 0, 0, ""], [3, 0, 0, 0, 0, 0, "raised+board+worn"]] },
  { by: "person", result: "won", turns: 4, foe: [[1, 0, 0, 0, 0, 0, ""], [2, 0, 0, 0, 0, 0, ""], [3, 0, 0, 0, 0, 0, "board+worn"]] },
  { by: "person", result: "won", turns: 3, foe: [[1, 0, 0, 0, 0, 0, ""], [2, 0, 0, 0, 0, 0, ""]] },
];
const fightOfRow = (f: (typeof OWNER)[number]): BossFight => ({
  turns: f.turns,
  result: f.result,
  by: f.by,
  route: "his boards",
  foe: f.foe.map(([turn, health, block, cards, bh, bc, set]) => ({ turn, took: { health, block, cards }, bare: { health: bh, block: 0, cards: bc }, set: set === "" ? [] : (set.split("+") as SetKind[]), standing: true })),
});

describe("the boss the owner called idle, on his own fights", () => {
  // Regression (HT-B, 2026-12-11): HS's reading counted his raises and the walls struck as threats and read Aldous
  // Stowe 0% idle on these boards; the owner: "he basically pauses for two turns and then he doesn't do stuff".
  // Bug 2026-12-11: the boss the owner called idle (BRIEF 5.24) read as never idle on his own fights.
  it("fails Aldous Stowe as the owner played him, though the one-turn search, which he kills twice, meets his blow", () => {
    const [r] = judgeBoss(measured([{ case: "delve_fight_20", name: "Aldous Stowe", tier: "boss", act: 3, fights: OWNER.map(fightOfRow) }]), LINE);
    expect(r!.people).toEqual({ fights: 2, turns: 1, idle: 1, share: 1 });
    expect([r!.turns, r!.idle, r!.share]).toEqual([10, 2, 0.2]);
    expect(r!.fails).toBe(true);
  });
});
