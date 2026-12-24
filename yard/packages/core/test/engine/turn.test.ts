// The player's turn: rules 13, 17, 21, 72, 76, 77, and the spend sets (rules 7, 9, 22-24).
// Unit: engine (U1). Collaborators from other units are faked (./fakes/).

import { freshTurnState } from "../../src/index.ts";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { C, R, A, E, calls, capture, labels, sim, uid } from "./harness.ts";
import { setFinishCardPlay } from "./fakes/interpreter.ts";
import { endTurn, parseSpendPayload, spendPayload, startPlayerTurn } from "../../src/engine/turn.ts";
import { finishCardPlay } from "../../src/engine/encounter.ts";

vi.mock("../../src/engine/interpreter.ts", () => import("./fakes/interpreter.ts"));
vi.mock("../../src/engine/zones.ts", () => import("./fakes/zones.ts"));

beforeAll(() => setFinishCardPlay(finishCardPlay));

const sixCards = [C.jab, C.duck, C.jab, C.duck, C.jab, C.duck];

describe("starting your turn", () => {
  it("rule 13 (order): Block removed, Bleeding, Drunk drops, energy set, 5 drawn, then relics in the order got and then Habits", () => {
    const es = sim({
      deck: [...sixCards, C.bulwark],
      unseen: [1, 2, 3, 4, 5, 6],
      habits: [7],
      relics: [R.one, R.two],
      block: 4,
      statuses: { bleeding: 2 },
      drunk: 2,
      energy: 0,
      turn: 1,
    });
    const events = labels(capture(es, () => startPlayerTurn(es)));
    expect(events).toEqual([
      "[play]",
      "[turnStart]",
      "turnStarted",
      "block:player:-4",
      "hp:player:-2",
      "status:player:bleeding:-1",
      "drunk:-1",
      "energy:3",
      "move:1:unseen>hand",
      "move:2:unseen>hand",
      "move:3:unseen>hand",
      "move:4:unseen>hand",
      "move:5:unseen>hand",
      // Relic One (got first), Relic Two, then the Habit: each one's condition is read and its effect runs before the next (D1).
      "triggered:relic_one",
      "block:player:1",
      "triggered:relic_two",
      "block:player:2",
      "triggered:habit7",
      "block:player:3",
    ]);
    expect(es.enc.turn).toBe(2);
    expect(es.enc.player.block).toBe(6);
    expect(es.run.hp).toBe(68);
  });

  it("rule 13: relics fire in the order they were got, not in content order", () => {
    const es = sim({ relics: [R.two, R.one] });
    const events = labels(capture(es, () => startPlayerTurn(es))).filter((l) => l.startsWith("block"));
    expect(events).toEqual(["block:player:2", "block:player:1"]);
  });

  it("rule 13: energy and draws include energyPerTurn and drawPerTurn statics", () => {
    const es = sim({ deck: sixCards, unseen: [1, 2, 3, 4, 5, 6], relics: [R.bonus], energy: 1 });
    startPlayerTurn(es);
    expect(es.enc.player.energy).toBe(4);
    expect(es.enc.piles.hand.map((h) => h.uid)).toEqual([1, 2, 3, 4].map(uid));
  });

  it("rule 77: Bleeding takes HP through Block, which rule 72 removed first anyway, then loses 1 stack", () => {
    const es = sim({ block: 10, statuses: { bleeding: 3 } });
    startPlayerTurn(es);
    expect(es.run.hp).toBe(67);
    expect(es.enc.player.statuses.bleeding).toBe(2);
  });

  it("rule 69: Bleeding to 0 HP loses the encounter at once, and nothing more of the turn start happens", () => {
    const es = sim({ deck: sixCards, unseen: [1, 2, 3, 4, 5, 6], hp: 2, statuses: { bleeding: 2 }, relics: [R.one] });
    startPlayerTurn(es);
    expect(es.enc.outcome).toBe("loss");
    expect(es.enc.piles.hand).toEqual([]);
    expect(es.enc.player.block).toBe(0);
  });

  it("rule 24: the turn's spend limit changes reset", () => {
    const es = sim({});
    es.enc.turnState.spendDelta = 1;
    es.enc.turnState.bothPlayed.push(uid(1));
    startPlayerTurn(es);
    expect(es.enc.turnState).toEqual(freshTurnState());
  });
});

describe("ending your turn", () => {
  it("rule 21 (order): the spend is placed, then the rest of the hand is discarded, then your Exposed and Shaken drop", () => {
    const es = sim({
      deck: [C.jab, C.duck, C.jab],
      hand: [1, 2, 3],
      statuses: { exposed: 1, shaken: 2, grit: 1 },
      energy: 2,
      enemies: [{ enemy: E.dummy, intent: A.guard }],
    });
    const events = labels(capture(es, () => endTurn(es, spendPayload([uid(2)], false))));
    const endBlock = events.slice(0, events.indexOf("[enemyTurn]"));
    expect(endBlock).toEqual([
      "[play]",
      "[endTurn]",
      "spent",
      "move:2:hand>discard",
      "move:1:hand>discard",
      "move:3:hand>discard",
      "status:player:exposed:-1",
      "status:player:shaken:-1",
      // Rule 17: unused energy is lost.
      "energy:-2",
    ]);
    expect(calls[0]).toBe("endTurnSpend:2");
    expect(es.enc.player.statuses).toEqual({ grit: 1, exposed: 0, shaken: 1, bleeding: 0 });
  });

  it("rule 21: after the end of the turn comes the enemy turn, then the next turn's start", () => {
    const es = sim({ enemies: [{ enemy: E.dummy, intent: A.guard }], turn: 1 });
    const blocks = labels(capture(es, () => endTurn(es, ""))).filter((l) => l.startsWith("["));
    expect(blocks).toEqual(["[play]", "[endTurn]", "[enemyTurn]", "[enemyAct]", "[turnStart]"]);
    expect(es.enc.turn).toBe(2);
    expect(es.enc.phase).toBe("player");
  });

  it("rule 76: enemies' Exposed and Shaken do not drop at the end of your turn", () => {
    const es = sim({ enemies: [{ enemy: E.dummy, intent: A.guard, statuses: { exposed: 2 } }] });
    endTurn(es, "");
    // They drop once, after the Scene acts (rule 53), not twice.
    expect(es.enc.enemies[0]!.statuses.exposed).toBe(1);
  });

  it("rule 39: a spend that closes the case ends the turn there: no discard, no enemy turn", () => {
    const base = sim({ deck: [C.jab, C.duck], hand: [1, 2], enemies: [{ enemy: E.dummy, intent: A.jab }] });
    const defining = base.game.rules.mechanics.defining;
    const closes = { ...defining, hooks: { turnEnd: (s: typeof base) => void (s.enc.outcome = "victory") } };
    const es = { ...base, game: { ...base.game, rules: { ...base.game.rules, mechanics: { ...base.game.rules.mechanics, defining: closes } } } };
    endTurn(es, "");
    expect(es.enc.outcome).toBe("victory");
    expect(es.enc.piles.hand.length).toBe(2);
    expect(es.run.hp).toBe(70);
    expect(es.enc.turn).toBe(1);
  });

  // Regression (2026-12-24): the reader of the first game's spends threw on the numbers after the "@", so no turn with a
  // card laid could be ended in Delve! or The Last Train.
  it("ends on another game's payload, which is no list of cards spent", () => {
    const base = sim({ deck: [C.jab, C.duck], hand: [1, 2], enemies: [{ enemy: E.dummy, intent: A.jab }] });
    const laid: string[] = [];
    const { defining: first } = base.game.rules.mechanics;
    const defining: typeof first = { ...first, hooks: { turnEnd: (_, __, end) => void laid.push(end.payload) } };
    const es = { ...base, game: { ...base.game, rules: { ...base.game.rules, mechanics: { ...base.game.rules.mechanics, defining } } } };
    endTurn(es, "1@0,2@3:hb");
    expect(laid).toEqual(["1@0,2@3:hb"]);
    expect(es.enc.turn).toBe(2);
    expect(["1@0", "1@0,2@3:hb", "1@a@b"].map(parseSpendPayload)).toEqual([null, null, null]);
  });
});
