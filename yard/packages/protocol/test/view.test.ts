// The view and the event fold (core/src/view.ts) on hand-built states: folding
// an action's events over the old view gives the view of the state after it.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState, StatusTable } from "@yard/core";
import { caseId, enemyId, foldEvents, foldEventsUntilLast, noStatuses, projectView, stepKey } from "@yard/core";
import { copy, encounterState, euid, symbolStep, uid } from "./fixtures.ts";

const block = (kind: EventBlock["block"], children: EventBlock["children"]): EventBlock => ({ block: kind, label: kind, children });
const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("not an encounter");
  return s.screen.enc;
};
const RAT1 = { unit: "enemy", uid: euid(1) } as const;
const PLAYER = { unit: "player" } as const;

describe("projectView", () => {
  it("shows the run and every zone of the encounter", () => {
    const v = projectView(encounterState());
    expect(v.hp).toBe(68);
    expect(v.deck).toEqual([1, 2, 3, 4, 5, 6]);
    expect(v.encounter).toMatchObject({
      turn: 2,
      energy: 3,
      hand: [
        { uid: 1, paired: false },
        { uid: 2, paired: false },
        { uid: 3, paired: true },
      ],
      window: [4],
      unseen: [5],
      discard: [6],
      enemies: [
        { uid: 1, hp: 5, block: 0 },
        { uid: 2, hp: 5, block: 0 },
      ],
      beats: [{ steps: [{ key: "calm_her", placed: 1, size: 1, filled: true }] }, { steps: [{ key: "find_the_bottle", placed: 1, size: 2, filled: false }] }],
      meter: null,
    });
  });

  it("has no encounter off the encounter screen", () => {
    const s = encounterState();
    expect(projectView({ ...s, screen: { screen: "board" } }).encounter).toBeNull();
  });
});

describe("foldEvents", () => {
  it("a play that kills: the card resolves (rule 16), the enemy is removed (rule 58)", () => {
    const before = encounterState();
    const after = copy(before);
    const e = enc(after);
    e.piles.hand.shift();
    e.piles.discard.push(uid(1));
    e.player.energy = 2;
    e.enemies.shift();
    const events: EventBlock[] = [
      block("play", [
        { e: "cardMoved", card: uid(1), from: "hand", to: "resolving", index: 0 },
        { e: "energy", delta: -1, after: 2 },
        { e: "hit", target: RAT1, amount: 6, attack: true, absorbed: 0 },
        { e: "hp", unit: RAT1, delta: -5, after: 0, cause: "damage" },
        { e: "defeated", enemy: euid(1), how: "killed" },
        { e: "cardMoved", card: uid(1), from: "resolving", to: "discard", index: 1 },
      ]),
    ];
    expect(foldEvents(projectView(before), events)).toEqual(projectView(after));
  });

  it("rule 19: a draw from an empty pile shuffles the discard pile into the draw pile, in the stated order", () => {
    const before = encounterState();
    const b = enc(before);
    b.piles.window = [];
    b.piles.unseen = [];
    b.piles.discard = [uid(6), uid(4), uid(5)];
    const after = copy(before);
    const a = enc(after);
    a.piles.discard = [];
    a.piles.unseen = [uid(6), uid(4)];
    a.piles.hand.push({ uid: uid(5), paired: false });
    const events: EventBlock[] = [
      block("play", [
        { e: "shuffled", from: "discard", order: [uid(5), uid(6), uid(4)] },
        { e: "cardMoved", card: uid(5), from: "unseen", to: "hand", index: 3 },
      ]),
    ];
    expect(foldEvents(projectView(before), events)).toEqual(projectView(after));
  });

  it("rules 85-89: scried cards go anywhere in the window, a card put on top joins its front, draws take its front", () => {
    const before = encounterState();
    const after = copy(before);
    const a = enc(after);
    // Window [4]; scry reveals 5 and puts it behind 4; a Junk card goes on top; the front card is drawn.
    a.piles.unseen = [];
    a.piles.window = [uid(4), uid(5)];
    after.run.deck[uid(7)] = { uid: uid(7), card: after.run.deck[uid(1)]!.card, tier: 0, lifetime: "encounter", origin: "wine_cellar/t1p/jab#0" as never };
    a.piles.window.unshift(uid(7));
    a.piles.window.shift();
    a.piles.hand.push({ uid: uid(7), paired: true });
    const events: EventBlock[] = [
      block("play", [
        { e: "cardMoved", card: uid(5), from: "unseen", to: "revealed", index: 0 },
        { e: "cardMoved", card: uid(5), from: "revealed", to: "window", index: 1 },
        { e: "cardGained", card: uid(7), def: after.run.deck[uid(1)]!.card, tier: 0, lifetime: "encounter" },
        { e: "cardMoved", card: uid(7), from: "deck", to: "window", index: 0 },
        { e: "cardMoved", card: uid(7), from: "window", to: "hand", index: 3 },
        { e: "paired", cards: [uid(3), uid(7)] },
      ]),
    ];
    expect(foldEvents(projectView(before), events)).toEqual(projectView(after));
  });

  it("rule 54: an arrival joins the right end of the row; statuses, Block and HP land on the right unit", () => {
    const before = encounterState();
    const after = copy(before);
    const a = enc(after);
    a.enemies.push({ ...copy(a.enemies[0]!), uid: euid(3), enemy: enemyId("sewer_rat") });
    a.enemies[0]!.statuses = { ...noStatuses(), shaken: 2 };
    a.player.block = 5;
    after.run.hp = 67;
    const events: EventBlock[] = [
      block("enemyTurn", [
        { e: "status", unit: RAT1, status: "shaken", delta: 2, after: 2 },
        { e: "block", unit: PLAYER, delta: 5, after: 5 },
        { e: "hp", unit: PLAYER, delta: -1, after: 67, cause: "damage" },
        block("sceneAct", [{ e: "arrived", enemy: euid(3), def: enemyId("sewer_rat"), hp: 5, cast: null, from: null }]),
      ]),
    ];
    expect(foldEvents(projectView(before), events)).toEqual(projectView(after));
  });

  // Regression (delve T4): the fold gave an arrival, and the player at a fight's start, the classic four statuses
  // whatever the game's table held, so a game with statuses of its own failed Tier 0's deep check.
  it("a game's own statuses: a fight's start and an arrival hold every status of the table it is given", () => {
    const table: StatusTable = [
      { id: "rise", behaviour: "hitBonus", ticks: "never", name: "Rise" },
      { id: "grit", behaviour: "hitBonus", ticks: "never", name: "Grit" },
    ];
    const zero = { rise: 0, grit: 0 };
    const events: EventBlock[] = [
      block("encounterStart", [{ e: "encounterStarted", case: caseId("c"), beats: [], meter: null, augie: stepKey("clear"), opening: null }]),
      block("sceneAct", [{ e: "arrived", enemy: euid(3), def: enemyId("sewer_rat"), hp: 5, cast: null, from: null }]),
    ];
    const v = foldEvents({ ...projectView(encounterState()), encounter: null }, events, table).encounter!;
    expect([v.statuses, v.enemies[0]!.statuses]).toEqual([zero, zero]);
    const late = foldEventsUntilLast(projectView(encounterState()), [events[1]!], "turnStart", table).encounter!;
    expect(late.enemies.at(-1)!.statuses).toEqual(zero);
  });

  it("case progress: placed, filled, a Rewrite's new size, and the optional step stays out of the track", () => {
    const before = encounterState();
    enc(before).progress.beats.push({ steps: [{ key: stepKey("the_locked_door"), def: symbolStep("The locked door", 2), placed: 1, filled: false }] });
    const after = copy(before);
    const [, bottle, door] = enc(after).progress.beats.flatMap((b) => b.steps);
    bottle!.placed = 2;
    bottle!.filled = true;
    door!.def = symbolStep("The locked door", 3);
    const events: EventBlock[] = [
      block("spend", [
        { e: "placed", step: stepKey("find_the_bottle"), optional: false, n: 1, after: 2 },
        { e: "stepFilled", step: stepKey("find_the_bottle"), optional: false },
        { e: "placed", step: stepKey("pocket"), optional: true, n: 1, after: 1 },
        { e: "rewritten", step: stepKey("the_locked_door"), to: symbolStep("The locked door", 3), placed: 1 },
      ]),
    ];
    expect(foldEvents(projectView(before), events)).toEqual(projectView(after));
  });

  it("the encounter's end leaves only the run: HP, gold and the deck", () => {
    const before = encounterState();
    const after: GameState = { ...copy(before), screen: { screen: "board" } };
    after.run.gold = 114;
    after.run.hp = 70;
    delete after.run.deck[uid(6)];
    const events: EventBlock[] = [
      block("encounterEnd", [{ e: "encounterEnded", result: "victory", way: "cracked", turn: 3 }, { e: "cardRemoved", card: uid(6) }]),
      block("reward", [
        { e: "hp", unit: PLAYER, delta: 2, after: 70, cause: "heal" },
        { e: "gold", delta: 15, after: 114 },
      ]),
    ];
    expect(foldEvents(projectView(before), events)).toEqual(projectView(after));
  });

  it("does not change the view it is given", () => {
    const view = projectView(encounterState());
    const snapshot = copy(view);
    foldEvents(view, [block("play", [{ e: "cardMoved", card: uid(1), from: "hand", to: "discard", index: 1 }, { e: "energy", delta: -1, after: 2 }])]);
    expect(view).toEqual(snapshot);
  });
});

describe("foldEventsUntilLast", () => {
  const enemyTurn: GameEvent[] = [{ e: "block", unit: PLAYER, delta: 4, after: 4 }, { e: "drunk", delta: 1, after: 1 }];
  const turnStart: GameEvent[] = [{ e: "block", unit: PLAYER, delta: -4, after: 0 }, { e: "drunk", delta: -1, after: 0 }, { e: "turnStarted", turn: 3 }];

  it("stops before the last turnStart block, wherever it is nested", () => {
    const view = projectView(encounterState());
    const flat = [block("enemyTurn", enemyTurn), block("turnStart", turnStart)];
    const nested = [block("endTurn", [block("enemyTurn", enemyTurn), block("turnStart", turnStart)])];
    for (const events of [flat, nested]) {
      const mid = foldEventsUntilLast(view, events, "turnStart").encounter!;
      expect([mid.block, mid.drunk, mid.turn]).toEqual([4, 1, 2]);
      const end = foldEvents(view, events).encounter!;
      expect([end.block, end.drunk, end.turn]).toEqual([0, 0, 3]);
    }
  });

  it("folds everything when there is no such block", () => {
    const view = projectView(encounterState());
    const events = [block("enemyTurn", enemyTurn)];
    expect(foldEventsUntilLast(view, events, "turnStart")).toEqual(foldEvents(view, events));
  });
});
