// step, legalActions and actionKey (bible part 3 section 2). Unit: engine (U1).

import { beforeAll, describe, expect, it, vi } from "vitest";
import { A, C, E, K, game, gameState, uid } from "./harness.ts";
import { setFinishCardPlay } from "./fakes/interpreter.ts";
import { actionKey, legalActions, step } from "../../src/engine/step.ts";
import { finishCardPlay } from "../../src/engine/encounter.ts";
import { spendAction } from "../../src/engine/turn.ts";
import { cloneState } from "../../src/engine/clone.ts";
import { enemyUid } from "../../src/ids.ts";
import type { GameState } from "../../src/state.ts";
import type { EventBlock } from "../../src/events.ts";

vi.mock("../../src/engine/interpreter.ts", () => import("./fakes/interpreter.ts"));
vi.mock("../../src/engine/zones.ts", () => import("./fakes/zones.ts"));
vi.mock("../../src/run/difficulty.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes/run.ts")).difficulty }));
vi.mock("../../src/run/rewards.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes/run.ts")).rewards }));
vi.mock("../../src/engine/scry.ts", async (orig) => ({
  ...(await orig<object>()),
  scryOptions: (enc: { piles: { window: unknown[] } }) => [...enc.piles.window.map((_, i) => i), enc.piles.window.length, "discard"],
}));

beforeAll(() => setFinishCardPlay(finishCardPlay));

const e = enemyUid;

function fight(): GameState {
  return gameState({
    caseId: K.fight,
    deck: [C.jab, C.duck, C.bruise, C.jab, C.duck, C.jab],
    hand: [1, 2, 3],
    unseen: [4, 5, 6],
    enemies: [{ enemy: E.dummy, intent: A.jab }, { enemy: E.dummy, intent: A.jab }],
    sceneIntent: A.smoke,
  });
}

const json = (s: GameState): unknown => JSON.parse(JSON.stringify(s));

describe("legalActions", () => {
  it("lists plays in hand order and target order, then spends by size and uid; Junk is neither", () => {
    expect(legalActions(game, fight()).map((l) => l.key)).toEqual([
      "play:1:e1",
      "play:1:e2",
      "play:2",
      "endTurn:",
      "endTurn:1",
      "endTurn:2",
      "endTurn:1,2",
    ]);
  });

  it("offers only scry answers while a scry is pending: the cards as shown, each discarded alone, each moved to the front", () => {
    const s = fight();
    if (s.screen.screen !== "encounter") throw new Error();
    s.screen.enc.piles.window = [uid(4)];
    s.screen.enc.pending = { choice: { choice: "scryPlace", revealed: [uid(5)], shuffledAt: null }, stack: [] };
    expect(legalActions(game, s).map((l) => l.key)).toEqual(["scryPlace:4,5", "scryPlace:5", "scryPlace:4", "scryPlace:5,4"]);
  });

  it("is empty only when the run is over", () => {
    const s = fight();
    s.screen = { screen: "over", result: "lost" };
    expect(legalActions(game, s)).toEqual([]);
  });
});

describe("actionKey", () => {
  it("is canonical: a spend set in any order has one key", () => {
    expect(actionKey(spendAction([uid(9), uid(4)], true))).toBe("endTurn:4,9:opt");
    expect(actionKey(spendAction([uid(4), uid(9)], true))).toBe("endTurn:4,9:opt");
    expect(actionKey({ t: "play", card: uid(12), target: e(3) })).toBe("play:12:e3");
  });
});

describe("step", () => {
  it("rejects an action that is not legal, with the legal list, and changes nothing", () => {
    const s = fight();
    const before = json(s);
    const result = step(game, s, { t: "play", card: uid(3), target: null });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.rejected).toEqual({ reason: "illegal", key: "play:3" });
    expect(result.legal).toEqual(legalActions(game, s));
    expect(json(s)).toEqual(before);
  });

  it("rejects everything once the run is over", () => {
    const s = fight();
    s.screen = { screen: "over", result: "won" };
    expect(step(game, s, { t: "walkBeat" })).toEqual({ ok: false, rejected: { reason: "over" }, legal: [] });
  });

  it("never mutates the state it is given, and wraps a play in one top-level block", () => {
    const s = fight();
    const before = json(s);
    const result = step(game, s, { t: "play", card: uid(1), target: e(1) });
    expect(json(s)).toEqual(before);
    if (!result.ok) throw new Error("rejected");
    expect(result.events.map((b) => b.block)).toEqual(["play"]);
    const enc = result.state.screen.screen === "encounter" ? result.state.screen.enc : null;
    expect(enc?.enemies[0]!.hp).toBe(14);
  });

  it("ends a turn with top-level endTurn, enemyTurn and turnStart blocks, so a view can stop at the next turn's start", () => {
    const result = step(game, fight(), spendAction([uid(2)]));
    if (!result.ok) throw new Error("rejected");
    expect(result.events.map((b: EventBlock) => b.block)).toEqual(["endTurn", "enemyTurn", "turnStart"]);
  });

  it("gives the same state with the event log off", () => {
    const s = fight();
    for (const action of legalActions(game, s)) {
      const loud = step(game, s, action.action);
      const quiet = step(game, s, action.action, { events: false });
      expect(quiet.ok && quiet.state).toEqual(loud.ok && loud.state);
      expect(quiet.ok && quiet.events).toEqual([]);
    }
  });

  it("finishes the encounter in the same step that ends it (rules 39, 97)", () => {
    const s = gameState({ caseId: K.fight, deck: [C.jab], hand: [1], enemies: [{ enemy: E.dummy, hp: 6, intent: A.jab }] });
    const result = step(game, s, { t: "play", card: uid(1), target: e(1) });
    if (!result.ok) throw new Error("rejected");
    expect(result.state.screen.screen).toBe("board");
    expect(result.state.run.lastEncounter).toEqual({ case: K.fight, result: "victory", way: "cracked", turns: 1 });
    expect(result.events.map((b) => b.block)).toEqual(["play", "encounterEnd"]);
  });

  it("a returned state is a deep copy: cloning shares nothing mutable", () => {
    const s = fight();
    const copy = cloneState(s);
    expect(copy).toEqual(s);
    if (copy.screen.screen !== "encounter" || s.screen.screen !== "encounter") throw new Error();
    copy.screen.enc.enemies[0]!.statuses.grit = 5;
    copy.screen.enc.piles.hand[0]!.paired = true;
    copy.run.deck[uid(1)] = { ...copy.run.deck[uid(1)]!, tier: 1 };
    copy.screen.enc.progress.beats[0]!.steps[0]!.placed = 2;
    expect(s.screen.enc.enemies[0]!.statuses.grit).toBe(0);
    expect(s.screen.enc.piles.hand[0]!.paired).toBe(false);
    expect(s.run.deck[uid(1)]!.tier).toBe(0);
    expect(s.screen.enc.progress.beats[0]!.steps[0]!.placed).toBe(0);
  });

  // Regression (wave 3b, found by X2's behaviour digest): the copy shared turnState.bothDead, so a play of a Both card
  // marked dead (rule 168) pushed into the state it was stepped from, and every search that tried one changed the
  // state it was shown. A copy may share only what state.ts marks readonly: the forced rolls, the cards, the defs.
  it("a copy shares no object with its state but the readonly ones", () => {
    const s = fight();
    const sharedPaths: string[] = [];
    const walk = (a: unknown, b: unknown, path: string): void => {
      if (a === null || typeof a !== "object") return;
      if (a === b) return void sharedPaths.push(path);
      for (const k of Object.keys(a)) walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`);
    };
    walk(s, cloneState(s), "state");
    expect(sharedPaths.filter((p) => !/^state\.run\.forced$|^state\.run\.deck\.\d+$|\.def$/.test(p))).toEqual([]);
  });

  // Regression (beast T5 r1, F1; ask T5-out-shared): the copy shared turnState.out (Tuning.playedStaysOut), so the
  // second card played in a turn pushed into the state the first play's step returned, and every replay and search
  // that stepped from it saw a card it had not played.
  it("a copy shares no turnState.out with its state", () => {
    const s = fight();
    if (s.screen.screen !== "encounter") throw new Error();
    s.screen.enc.turnState.out = [uid(1)];
    const copy = cloneState(s);
    if (copy.screen.screen !== "encounter") throw new Error();
    copy.screen.enc.turnState.out!.push(uid(2));
    expect(s.screen.enc.turnState.out).toEqual([uid(1)]);
  });
});
