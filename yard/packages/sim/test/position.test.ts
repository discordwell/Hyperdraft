// A line laid down by hand (src/position.ts) in a game that lays its cards as the turn ends.

import { expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { caseId, cloneState, createLog, newRun, observe, seed, startEncounter, step } from "@yard/core";
import type { Bot } from "../src/bots.ts";
import { cardName } from "../src/kit-record.ts";
import { ByLine, stateOf } from "../src/position.ts";
import { noir } from "@yard/content-noir";
import { fixture } from "./contract/fixture.ts";

function begun(): GameState {
  const state = cloneState(newRun(fixture, { seed: seed(5), difficulty: "regular" }));
  startEncounter({ game: fixture, state, log: createLog(false) }, { caseId: caseId("scaffold_first"), soured: false, street: null });
  return state;
}

it("three dots leave the rest of the turn to the player", () => {
  const state = begun();
  const rests: Bot = { name: "rests", reset: () => {}, decide: () => ({ key: "endTurn:" as never, steps: 0, search: null }) };
  const line = new ByLine(rests, [["no_such_card", "..."]]);
  expect([1, 2].map(() => line.decide(observe(fixture, state), null as never).key)).toEqual(["endTurn:", "endTurn:"]);
});

it("the line's cards are laid by their ids, each card of the hand once", () => {
  const state = begun();
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  const hand = state.screen.enc.piles.hand.map((h) => ({ uid: h.uid, card: state.run.deck[h.uid]!.card as string }));
  const twice = hand.find((c, i) => hand.findIndex((d) => d.card === c.card) !== i)!.card;
  const [first, second] = hand.filter((c) => c.card === twice).map((c) => c.uid);
  const nobody: Bot = { name: "nobody", reset: () => {}, decide: () => { throw new Error("the line has this turn"); } };
  const line = new ByLine(nobody, [[`end ${twice},${twice},no_such_card`]]);
  const { key } = line.decide(observe(fixture, state), null as never);
  expect(key).toBe(`endTurn:${first},${second}`);
  expect(step(fixture, state, { t: "endTurn", payload: key.slice(8) }, { events: false }).ok).toBe(true);
});

it("a fight set up by hand begins in a run that holds what its modules had gathered", () => {
  const deck = Object.values(begun().run.deck).map((c) => c.card as string);
  const at = { id: "here", case: "scaffold_first", deck, hp: 31 };
  const [bare, held] = [stateOf(fixture, at, 5, "regular"), stateOf(fixture, { ...at, mech: { gathered: { n: 3 } } as never }, 5, "regular")];
  expect(held.run.mech).toEqual({ ...bare.run.mech, gathered: { n: 3 } });
  expect(held.screen).toEqual(bare.screen);
  expect(held.run.hp).toBe(31);
});

it("a fight set up by hand on a later day has the health that day gives", () => {
  const { days, healthBps } = noir.content.cases["union_hall_the_last_rally" as never]!.grows!;
  const people = (day: number | undefined, mech?: object): number[] => {
    const s = stateOf(noir, { id: "rally", case: "union_hall_the_last_rally", act: 2, deck: noir.content.starterDeck, ...(day === undefined ? {} : { day }), ...(mech === undefined ? {} : { mech: mech as never }) }, 5, "hard");
    return s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => e.maxHp) : [];
  };
  const [first, last] = [people(undefined), people(days[1])];
  expect(healthBps[1]).toBeGreaterThan(healthBps[0]);
  expect(last.every((hp, i) => hp > first[i]!)).toBe(true);
  expect(people(days[1], {})).toEqual(last);
});

// Regression (2026-12-24): a deck of the game whose starter stands at tier 1, named as a run's row names it, was laid with
// every improved card at tier 1, so its fights were played with weaker cards than the runs had.
it("a deck set up by the names of a run's row holds the cards the run held, tier by tier", async () => {
  const { game } = (await import("../../../games/delve/content/index.ts")) as { game: Game };
  const start = game.content.tuning.starterTier!, card = game.content.starterDeck[0]!, ups = [0, 1, 2, 3];
  const names = ups.map((up) => cardName(game, { card, tier: start + up }));
  const boss = Object.values(game.content.cases).find((c) => c.tier === "boss")!.id;
  const state = stateOf(game, { id: "row", case: boss, deck: names }, 5, "hard");
  const laid = Object.values(state.run.deck).filter((c) => c.card === card);
  expect(laid.map((c) => c.tier)).toEqual(ups.map((up) => start + up));
  expect(laid.map((c) => cardName(game, c))).toEqual(names);
});
