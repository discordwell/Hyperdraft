// A line laid down by hand (src/position.ts) in a game that lays its cards as the turn ends.

import { expect, it } from "vitest";
import { caseId, cloneState, createLog, newRun, observe, seed, startEncounter, step } from "@yard/core";
import type { Bot } from "../src/bots.ts";
import { ByLine } from "../src/position.ts";
import { fixture } from "./contract/fixture.ts";

it("the line's cards are laid by their ids, each card of the hand once", () => {
  const state = cloneState(newRun(fixture, { seed: seed(5), difficulty: "regular" }));
  startEncounter({ game: fixture, state, log: createLog(false) }, { caseId: caseId("scaffold_first"), soured: false, street: null });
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
