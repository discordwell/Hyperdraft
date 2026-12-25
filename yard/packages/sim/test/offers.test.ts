// A player that takes every offer it may leave, or leaves every one (offers.ts; ledger LN323, LN324; harness unit HY-b):
// the arms the census reads beside the judging player. The plant is hub-leave.test.ts's gift, which leaves the hero on
// 1 health: the judging run policy leaves it, the taking rule takes it, the leaving rule leaves it.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json, Mechanic, RunState, Sim } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import { makeBot, publicModel } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const gift = (leave: boolean): Game => {
  const m: Mechanic = {
    id: "gift",
    role: "risk",
    secondWay: false,
    writes: ["gift"],
    tuning: {},
    rules: [{ id: "gift.offer", text: "Between fights a god offers a gift that leaves the hero on 1 health." }],
    check: () => [],
    init: () => null,
    hooks: {},
    hub: {
      menu: (_g: Game, run: RunState) => (run.hp > 1 ? [{ payload: "curse", name: "A Curse", price: "all but 1 health" }] : []),
      apply: (sim: Sim) => {
        sim.state.run.hp = 1;
        return null as unknown as Json;
      },
      ...(leave ? { leave: { worth: () => 5 } } : {}),
    },
  } as unknown as Mechanic;
  return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, risk: m } } } as Game;
};

function atOffer(game: Game): GameState {
  const bot = makeBot(game, { bot: "greedy", offers: "leave" });
  let s = newRun(game, { seed: seed(1_000_003), difficulty: "hard" });
  for (let i = 0; i < 5000; i++) {
    const obs = observe(game, s);
    if (obs.legal.some((l) => l.action.t === "mech")) return s;
    const r = step(game, s, legalAction(game, s, bot.decide(obs, publicModel(game, s)).key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    s = r.state;
  }
  throw new Error("the gift was never offered");
}

const chosen = (game: Game, s: GameState, offers?: "take" | "leave"): string => {
  const bot = makeBot(game, { bot: "greedy", ...(offers === undefined ? {} : { offers }) });
  const key = bot.decide(observe(game, s), publicModel(game, s)).key;
  return legalAction(game, s, key)!.action.t;
};

describe("a player's rule for an offer it may leave", () => {
  // Stays: the owner on judgment, 13 December 2026: the arms that take all and leave all.
  it("judging takes the gift its module prices above 0; the leaving rule leaves it; the taking rule takes it", () => {
    const g = gift(true);
    const s = atOffer(g);
    expect(chosen(g, s)).toBe("mech");
    expect(chosen(g, s, "leave")).not.toBe("mech");
    expect(chosen(g, s, "take")).toBe("mech");
  });

  it("an offer the module does not let the player leave is played as the player plays it, whatever the rule", () => {
    const g = gift(false);
    const s = atOffer(g);
    expect(chosen(g, s, "leave")).toBe(chosen(g, s));
    expect(chosen(g, s, "take")).toBe(chosen(g, s));
  });
});
