// The maintainer's rulings of 2026-12-02 on what the encounter screen promises:
// rule 47 (a shown intent is the hit as it will land), rule 153 (Stalling) and
// rule 154 (Incoming). Each check reads the screen, ends the turn, and compares
// the promise with what the enemy turn did.

import { describe, expect, it } from "vitest";
import type { EncounterView, EnemyDef, Game, GameState, Op } from "@yard/core";
import { actionId, enemyId, observe } from "@yard/core";
import { BITER, DUMMY, act, caseOf, edit, enc, flatEvents, gameWith, start, symbolsGoal } from "./verify/helpers.ts";

const GRABBER = enemyId("forecast_grabber");
const ARRIVER = enemyId("forecast_arriver");

function enemy(id: EnemyDef["id"], name: string, effect: Op[]): EnemyDef {
  const a = { id: actionId("act"), name, effect };
  return { id, name, acts: [1], role: "test", hp: 50, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers: [] };
}

const grabber = enemy(GRABBER, "Grab", [{ op: "attack", amount: 2, times: 1 }, { op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } }]);
const COUNTER = enemyId("forecast_counter");
/** Hits 4 once for each Dummy on the board, as the Ragman's Foreclose counts Debtors. */
const counter = enemy(COUNTER, "Count", [{ op: "attack", amount: 4, times: { base: 0, per: 1, of: { count: "enemiesNamed", enemy: DUMMY } } }]);
const big = [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] }] as never;
const DUCKS = Array<string>(10).fill("duck");

function game(): Game {
  const summonDummy = { id: actionId("call"), name: "Call", effect: [{ op: "summon", enemy: DUMMY, count: 1, upTo: null }] as Op[] };
  return gameWith({
    enemies: [grabber, counter],
    cases: [
      caseOf("f_biter", { enemies: [BITER], steps: big }),
      caseOf("f_heat", { enemies: [BITER], steps: big, heatTurn: 1 }),
      caseOf("f_grab_then_bite", { enemies: [GRABBER, BITER], steps: big }),
      caseOf("f_bite_then_grab", { enemies: [BITER, GRABBER], steps: big }),
      caseOf("f_empty", { steps: big, heatTurn: 2 }),
      caseOf("f_bleed_then_count", { enemies: [DUMMY, COUNTER], steps: big }),
      caseOf("f_dummy", { enemies: [DUMMY], steps: big, heatTurn: 1 }),
      caseOf("f_arrivals", {
        steps: big,
        heatTurn: 1,
        scene: { name: "Door", pattern: { actions: [summonDummy], opener: [], then: { kind: "cycle", order: [summonDummy.id] }, swaps: [] } },
      }),
    ],
  });
}
const g = game();

const screen = (s: GameState) => observe(g, s).screen as EncounterView;
const intents = (s: GameState) => screen(s).enemies.map((e) => e.intent?.text);

/** Ends the turn with no spend and returns what the enemy turn did to you: hits before Block, and Stalling. */
function endTurn(s: GameState): { state: GameState; hits: number[]; stalling: number } {
  const r = act(g, s, { t: "endTurn", spend: [], optionalFirst: false });
  const events = flatEvents(r.events);
  const hits = events.filter((e) => e.e === "hit" && (e["target"] as { unit: string }).unit === "player").map((e) => e["amount"] as number);
  const stalling = events.filter((e) => e.e === "hp" && e["cause"] === "stalling").reduce((n, e) => n - (e["delta"] as number), 0);
  return { state: r.state, hits, stalling };
}

describe("rule 47: a shown intent is the hit as it will land", () => {
  it("counts your Exposed after it drops at the end of your turn: 1 stack is gone before the enemy acts", () => {
    const s = edit(start(g, { case: "f_biter", deck: DUCKS }), (x) => { enc(x).player.statuses.exposed = 1; });
    expect(intents(s)).toEqual(["Bite 3"]);
    expect(screen(s).incoming).toEqual({ total: 3, afterBlock: 3 });
    expect(endTurn(s).hits).toEqual([3]);
  });

  it("counts your Exposed when a stack is left after the drop: 2 stacks make Bite 3 land as 4", () => {
    const s = edit(start(g, { case: "f_biter", deck: DUCKS }), (x) => { enc(x).player.statuses.exposed = 2; });
    expect(intents(s)).toEqual(["Bite 4"]);
    expect(endTurn(s).hits).toEqual([4]);
  });

  it("does not count an enemy that Bleeding defeats as it comes to act, in a later intent's count (the census's Foreclose)", () => {
    const s = edit(start(g, { case: "f_bleed_then_count", deck: DUCKS }), (x) => { enc(x).enemies[0]!.statuses.bleeding = enc(x).enemies[0]!.hp; });
    expect(screen(s).incoming.total).toBe(0);
    expect(endTurn(s).hits).toEqual([]);
    const alive = start(g, { case: "f_bleed_then_count", deck: DUCKS });
    expect(screen(alive).incoming.total).toBe(4);
    expect(endTurn(alive).hits).toEqual([4]);
  });

  it("counts the Grit Heat adds at the start of the enemy turn", () => {
    let s = start(g, { case: "f_heat", deck: DUCKS });
    expect(intents(s)).toEqual(["Bite 4"]);
    const t1 = endTurn(s);
    expect(t1.hits).toEqual([4]);
    s = t1.state;
    expect(intents(s)).toEqual(["Bite 5"]);
    expect(endTurn(s).hits).toEqual([5]);
  });

  it("counts what the intents before it apply in the same enemy turn: a Grab's Exposed lands on the Bite after it", () => {
    const s = start(g, { case: "f_grab_then_bite", deck: DUCKS });
    expect(intents(s)).toEqual(["Grab: 2 damage and 2 Exposed on you", "Bite 4"]);
    expect(screen(s).incoming.total).toBe(6);
    expect(endTurn(s).hits).toEqual([2, 4]);
  });

  it("does not count what an intent after it applies", () => {
    const s = start(g, { case: "f_bite_then_grab", deck: DUCKS });
    expect(intents(s)).toEqual(["Bite 3", "Grab: 2 damage and 2 Exposed on you"]);
    expect(endTurn(s).hits).toEqual([3, 2]);
  });

  it("rule 154: Incoming leaves out an enemy that Bleeding will kill before it acts, and rule 155 shows it no intent", () => {
    const s = edit(start(g, { case: "f_biter", deck: DUCKS }), (x) => {
      const e = enc(x).enemies[0]!;
      e.hp = 3;
      e.statuses.bleeding = 3;
    });
    // It will not live to act, so its Bite would do nothing if you end your turn now (rules 47, 155): no intent, the action named.
    expect(intents(s)).toEqual([undefined]);
    expect(screen(s).enemies[0]!.idle).toBe("Bite 3");
    expect(screen(s).incoming.total).toBe(0);
    expect(endTurn(s).hits).toEqual([]);
  });
});

describe("rule 153: Stalling", () => {
  it("from the Heat turn on, an enemy turn with no enemy on the board costs HP equal to the Heat turns so far, and the screen shows it", () => {
    let s = start(g, { case: "f_empty", deck: DUCKS });
    expect(screen(s).stalling).toBeNull();
    let r = endTurn(s);
    expect(r.stalling).toBe(0);
    s = r.state;
    expect(screen(s).stalling).toEqual({ loss: 1, text: "Stalling: you lose 1 HP", why: "noEnemy" });
    expect(screen(s).incoming).toEqual({ total: 1, afterBlock: 1 });
    r = endTurn(s);
    expect(r.stalling).toBe(1);
    expect(r.state.run.hp).toBe(69);
    s = r.state;
    expect(screen(s).stalling?.loss).toBe(2);
  });

  it("is HP lost, so Block does not stop it", () => {
    let s = start(g, { case: "f_empty", deck: DUCKS });
    s = endTurn(s).state;
    s = edit(s, (x) => { enc(x).player.block = 10; });
    expect(screen(s).incoming).toEqual({ total: 1, afterBlock: 1 });
    const r = endTurn(s);
    expect(r.state.run.hp).toBe(69);
  });

  it("does not happen when the Scene brings an enemy in that enemy turn", () => {
    const s = start(g, { case: "f_arrivals", deck: DUCKS });
    expect(screen(s).stalling).toBeNull();
    const r = endTurn(s);
    expect(r.stalling).toBe(0);
    expect(enc(r.state).enemies).toHaveLength(1);
  });

  it("does not happen when an enemy was on the board as the enemy turn began, even if Bleeding kills it", () => {
    const s = edit(start(g, { case: "f_dummy", deck: DUCKS }), (x) => {
      const e = enc(x).enemies[0]!;
      e.hp = 2;
      e.statuses.bleeding = 5;
    });
    expect(screen(s).stalling).toBeNull();
    const r = endTurn(s);
    expect(r.stalling).toBe(0);
  });
});

describe("rule 159: from the 12th Heat turn on, Stalling is paid every enemy turn", () => {
  const FROM = g.content.economy.stallingEveryTurnFrom;
  /** Ends turns with a Dummy on the board (it does nothing) until the coming enemy turn is the nth Heat turn. */
  function toHeatTurn(n: number): GameState {
    let s = start(g, { case: "f_dummy", deck: DUCKS });
    for (let t = 1; t < n; t++) s = endTurn(s).state;
    return s;
  }

  it("is the 12th Heat turn in the noir game", () => {
    expect(FROM).toBe(12);
  });

  it("costs nothing with an enemy on the board before that Heat turn", () => {
    let s = start(g, { case: "f_dummy", deck: DUCKS });
    for (let t = 1; t < FROM; t++) {
      expect(screen(s).stalling).toBeNull();
      const r = endTurn(s);
      expect(r.stalling).toBe(0);
      s = r.state;
    }
    expect(s.run.hp).toBe(70);
  });

  it("from it on, costs the Heat turns so far with an enemy on the board, past Block, and the screen shows it", () => {
    let s = toHeatTurn(FROM);
    expect(enc(s).enemies).toHaveLength(1);
    s = edit(s, (x) => { enc(x).player.block = 30; });
    expect(screen(s).stalling).toEqual({ loss: FROM, text: `Stalling: you lose ${FROM} HP`, why: "longFight" });
    expect(screen(s).incoming).toEqual({ total: FROM, afterBlock: FROM });
    let r = endTurn(s);
    expect(r.stalling).toBe(FROM);
    expect(r.state.run.hp).toBe(70 - FROM);
    expect(screen(r.state).stalling?.loss).toBe(FROM + 1);
    r = endTurn(r.state);
    expect(r.stalling).toBe(FROM + 1);
  });

  it("is paid even when the Scene brings an enemy in", () => {
    let s = start(g, { case: "f_arrivals", deck: DUCKS });
    for (let t = 1; t < FROM; t++) s = endTurn(s).state;
    expect(screen(s).stalling?.loss).toBe(FROM);
    expect(endTurn(s).stalling).toBe(FROM);
  });
});
