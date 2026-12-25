// The maintainer's rulings of 2026-12-02 on what the encounter screen promises:
// rule 47 (a shown intent is the hit as it will land) and rule 154
// (Incoming); and encounter v2's (2026-12-04) no timer. Each check reads the screen, ends the turn, and compares
// the promise with what the enemy turn did.

import { describe, expect, it } from "vitest";
import type { EncounterView, EnemyDef, EventBlock, Game, GameState, LogEntry, Op } from "@yard/core";
import { actionId, enemyId, observe, spendAction } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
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
const GLARER = enemyId("forecast_glarer");
/** Puts 2 Exposed on you, gains 2 Grit, then hits you for 3, all in one move. */
const glarer = enemy(GLARER, "Glare", [
  { op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } },
  { op: "applyStatus", status: "grit", stacks: 2, target: { sel: "self" } },
  { op: "attack", amount: 3, times: 1 },
]);
const big = [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] }] as never;
const DUCKS = Array<string>(10).fill("duck");

function game(): Game {
  return gameWith({
    enemies: [grabber, counter, glarer],
    cases: [
      caseOf("f_biter", { enemies: [BITER], steps: big }),
      caseOf("f_grab_then_bite", { enemies: [GRABBER, BITER], steps: big }),
      caseOf("f_bite_then_grab", { enemies: [BITER, GRABBER], steps: big }),
      caseOf("f_glarer", { enemies: [GLARER], steps: big }),
      caseOf("f_empty", { steps: big }),
      caseOf("f_bleed_then_count", { enemies: [DUMMY, COUNTER], steps: big }),
    ],
  });
}
const g = game();

const screen = (s: GameState) => observe(g, s).screen as EncounterView;
const intents = (s: GameState) => screen(s).enemies.map((e) => e.intent?.text);

/** Ends the turn with no spend and returns what the enemy turn did to you: hits before Block, and HP lost to anything. */
function endTurn(s: GameState): { state: GameState; hits: number[]; lost: number } {
  const r = act(g, s, spendAction([]));
  const events = flatEvents(r.events);
  const hits = events.filter((e) => e.e === "hit" && (e["target"] as { unit: string }).unit === "player").map((e) => e["amount"] as number);
  return { state: r.state, hits, lost: s.run.hp - r.state.run.hp };
}

describe("rule 47: a shown intent is the hit as it will land", () => {
  it("counts your Exposed after it drops at the end of your turn: 1 stack is gone before the enemy acts", () => {
    const s = edit(start(g, { case: "f_biter", deck: DUCKS }), (x) => { enc(x).player.statuses.exposed = 1; });
    expect(intents(s)).toEqual(["Bite 3"]);
    expect(screen(s).incoming).toMatchObject({ total: 3, afterBlock: 3 });
    expect(endTurn(s).hits).toEqual([3]);
  });

  it("counts your Exposed when a stack is left after the drop: 2 stacks make Bite 3 land as 4", () => {
    const s = edit(start(g, { case: "f_biter", deck: DUCKS }), (x) => { enc(x).player.statuses.exposed = 2; });
    expect(intents(s)).toEqual(["Bite 4"]);
    expect(endTurn(s).hits).toEqual([4]);
  });

  it("does not count an enemy that Bleeding defeats as it comes to act, in a later intent's count (the census's Collect)", () => {
    const s = edit(start(g, { case: "f_bleed_then_count", deck: DUCKS }), (x) => { enc(x).enemies[0]!.statuses.bleeding = enc(x).enemies[0]!.hp; });
    expect(screen(s).incoming.total).toBe(0);
    expect(endTurn(s).hits).toEqual([]);
    const alive = start(g, { case: "f_bleed_then_count", deck: DUCKS });
    expect(screen(alive).incoming.total).toBe(4);
    expect(endTurn(alive).hits).toEqual([4]);
  });

  it("counts what the intents before it apply in the same enemy turn: a Grab's Exposed lands on the Bite after it", () => {
    const s = start(g, { case: "f_grab_then_bite", deck: DUCKS });
    expect(intents(s)).toEqual(["Grab: 2 damage and 2 Exposed on you", "Bite 4"]);
    expect(screen(s).incoming.total).toBe(6);
    expect(endTurn(s).hits).toEqual([2, 4]);
  });

  // Mothlight's Choir Gull showed 6 and hit for 9 (2026-12-21): the Exposed its own move puts on first was not counted.
  it("counts what its own move applies before the hit: Exposed on you and its own Grit, in the chip and in the words", () => {
    const s = start(g, { case: "f_glarer", deck: DUCKS });
    const { hits } = endTurn(s);
    expect(hits).toEqual([7]);
    expect(screen(s).enemies[0]!.intent!.parts).toContainEqual(expect.objectContaining({ part: "hit", hits: 1, perHit: 7 }));
    expect(intents(s)).toEqual(["Glare: 2 Exposed on you, gains 2 Grit and 7 damage"]);
  });

  it("does not count what an intent after it applies", () => {
    const s = start(g, { case: "f_bite_then_grab", deck: DUCKS });
    expect(intents(s)).toEqual(["Bite 3", "Grab: 2 damage and 2 Exposed on you"]);
    expect(endTurn(s).hits).toEqual([3, 2]);
  });

  it("rule 154: Incoming leaves out an enemy that Bleeding will kill before it acts, and rule 155 shows its Bite with 0 and why", () => {
    const s = edit(start(g, { case: "f_biter", deck: DUCKS }), (x) => {
      const e = enc(x).enemies[0]!;
      e.hp = 3;
      e.statuses.bleeding = 3;
    });
    // It will not live to act, so its Bite would do nothing if you end your turn now (rules 47, 155): shown with 0, and why.
    expect(screen(s).enemies[0]!.intent).toMatchObject({ text: "Bite 3", nothing: "falls", parts: [{ part: "hit", hits: 0, perHit: 0 }] });
    expect(screen(s).incoming.total).toBe(0);
    expect(endTurn(s).hits).toEqual([]);
  });
});

// Encounter v2 (2026-12-04). The owner: "I don't want a timer." Heat and Stalling are gone: a turn's number costs
// nothing, so an empty board is free and an enemy that does nothing never grows, however long the fight runs.
describe("no timer: nothing in an encounter counts turns toward a penalty", () => {
  it("an empty board costs no HP and shows no Incoming, turn after turn", () => {
    let s = start(g, { case: "f_empty", deck: DUCKS });
    for (let t = 1; t <= 20; t++) {
      expect(screen(s).incoming).toMatchObject({ total: 0, afterBlock: 0 });
      const r = endTurn(s);
      expect(r.lost).toBe(0);
      s = r.state;
    }
    expect(enc(s).turn).toBe(21);
    expect(s.run.hp).toBe(70);
  });

  it("an enemy gains no Grit from the turn's number: a Biter bites 3 on turn 1 and on turn 12", () => {
    let s = start(g, { case: "f_biter", deck: DUCKS });
    expect(intents(s)).toEqual(["Bite 3"]);
    for (let t = 1; t < 12; t++) s = endTurn(s).state;
    expect(enc(s).turn).toBe(12);
    expect(intents(s)).toEqual(["Bite 3"]);
    expect(enc(s).enemies[0]!.statuses.grit).toBe(0);
    expect(endTurn(s).hits).toEqual([3]);
  });
});

// Regression (played on Hard, 2026-12-25): Section Four's roof fell for 18 as turn 2 ended, and on turn 1, the turn to shore
// it up in, nothing on the page said that it would come down at all.
describe("a room that hurts you sits turn 1 out, and says on it what it does in the next", () => {
  const real: Game = { ...g, content: { ...g.content, tuning: shipped.content.tuning } };
  const rooms = Object.values(shipped.content.cases).filter((c) => c.scene.pattern?.actions.some((a) => a.how !== undefined) === true && c.scene.pattern.then.kind === "cycle");
  const roomActs = (blocks: readonly LogEntry[]): readonly EventBlock[] => blocks.flatMap((b) => (!("block" in b) ? [] : b.block === "sceneAct" ? [b] : roomActs(b.children)));
  const roomHits = (s: GameState): number[] => flatEvents(roomActs(act(real, s, spendAction([])).events)).filter((e) => e.e === "hit" && (e["target"] as { unit: string }).unit === "player").map((e) => e["amount"] as number);

  it.each(rooms.flatMap((c) => (["regular", "hard"] as const).map((difficulty) => [c.id, difficulty] as const)))("%s on %s", (id, difficulty) => {
    const s = start(real, { case: id, deck: DUCKS, hp: 500, difficulty });
    const { intent, next } = (observe(real, s).screen as EncounterView).scene;
    expect([intent, roomHits(s)]).toEqual([null, []]);
    const told = next!.parts.flatMap((p) => (p.part === "hit" ? Array<number>(p.hits).fill(p.perHit) : []));
    const two = act(real, s, spendAction([])).state;
    expect(told.length).toBeGreaterThan(0);
    expect(roomHits(two)).toEqual(told);
    expect((observe(real, two).screen as EncounterView).scene.next).toBeUndefined();
  });
});
