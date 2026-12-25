// An offer between fights a player may leave (harness unit HX-b; ask only-skating T3-hub-refuse). The sim's run policy
// took the first act a module listed before anything else, and the lookahead took one while any was listed, so every
// harness player played the take-all arm of the sixth game's dark gods' gifts (180 of 200 runs lost in Act 1). A module
// whose offers may be left says so (core HubActs.leave); the plant is a gift whose every offer leaves the hero on 1
// health, and both players leave it. A module that does not say so is played as before: its first offer taken.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json, Mechanic, RunState, Sim } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import { BOT_DEFAULTS, LOOKAHEAD_DEFAULTS, LookaheadBot, makeBot, publicModel, runChoice } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

function withGift(leave: boolean): Game {
  const gift: Mechanic = {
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
      ...(leave ? { leave: {} } : {}),
    },
  } as unknown as Mechanic;
  return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, risk: gift } } } as Game;
}

/** The run at its first board on which the gift is listed. */
function atOffer(game: Game): GameState {
  const bot = makeBot(game, { bot: "greedy" });
  let s = newRun(game, { seed: seed(1_000_003), difficulty: "hard" });
  for (let i = 0; i < 5000; i++) {
    const obs = observe(game, s);
    if (obs.legal.some((l) => l.action.t === "mech")) return s;
    const d = bot.decide(obs, publicModel(game, s));
    const r = step(game, s, legalAction(game, s, d.key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    s = r.state;
  }
  throw new Error("the gift was never offered");
}

describe("an offer a player may leave", () => {
  // Stays: Only Skating: every gift was taken and 180 of 200 runs lost, 13 December 2026.
  it("is left by the run policy when the module gives it no worth, and taken first where the module does not say it may be left", () => {
    const leavable = withGift(true);
    const s = atOffer(leavable);
    expect(runChoice(leavable, observe(leavable, s))[0]!.legal.action.t).not.toBe("mech");
    const plain = withGift(false);
    const p = atOffer(plain);
    expect(runChoice(plain, observe(plain, p))[0]!.legal.action.t).toBe("mech");
  });

  // Stays: the same, for the player that looks ahead.
  it("is weighed against leaving it by the lookahead's rollouts, and a gift that loses the run is left", () => {
    const game = withGift(true);
    const s = atOffer(game);
    const bot = new LookaheadBot(game, BOT_DEFAULTS, { ...LOOKAHEAD_DEFAULTS, kinds: ["hub"], samples: 2, horizon: 0 });
    const d = bot.decide(observe(game, s), publicModel(game, s));
    expect(d.key.startsWith("mech:")).toBe(false);
  });
});

/**
 * A module whose raise is to be taken (the first listed, once) and whose curse alone may be left (`HubOffer.leave`;
 * delve's dig on beside its forge, 2026-12-22): `worth` its price.
 */
function withBoth(worth: number): Game {
  const both = {
    id: "gift",
    role: "risk",
    secondWay: false,
    writes: ["gift"],
    tuning: {},
    rules: [{ id: "gift.offer", text: "Between fights a smith raises the hero once, and a god offers a gift that leaves him on 1 health." }],
    check: () => [],
    init: () => null,
    hooks: {},
    hub: {
      menu: (_g: Game, run: RunState, r: Json | null) => [
        ...(run.hp > 1 ? [{ payload: "curse", name: "A Curse", price: "all but 1 health", leave: { worth } }] : []),
        ...(r === null ? [{ payload: "raise", name: "A Raise", price: "nothing" }] : []),
      ],
      apply: (sim: Sim, r: Json | null, payload: string) => {
        if (payload === "raise") return true;
        sim.state.run.hp = 1;
        return r as Json;
      },
    },
  } as unknown as Mechanic;
  return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, risk: both } } } as Game;
}

describe("one offer that may be left, in a module whose others are to be taken (HubOffer.leave)", () => {
  const RAISE = "mech:gift:raise";
  const CURSE = "mech:gift:curse";
  const after = (game: Game, s: GameState, key: string): GameState => {
    const r = step(game, s, legalAction(game, s, key as never)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    return r.state;
  };

  it("waits behind what is to be taken, then is taken at a worth above 0 and left at none", () => {
    for (const [worth, then] of [[3, true], [0, false], [-2, false]] as const) {
      const game = withBoth(worth);
      const s = atOffer(game);
      expect(runChoice(game, observe(game, s))[0]!.legal.key).toBe(RAISE);
      expect(runChoice(game, observe(game, after(game, s, RAISE)))[0]!.legal.key === CURSE, `worth ${worth}`).toBe(then);
    }
  });

  it("the lookahead takes what is to be taken without weighing it against leaving, and leaves the gift that loses the run whatever its worth says", () => {
    const game = withBoth(50);
    const s = atOffer(game);
    const bot = new LookaheadBot(game, BOT_DEFAULTS, { ...LOOKAHEAD_DEFAULTS, kinds: ["hub"], samples: 2, horizon: 0 });
    expect(bot.decide(observe(game, s), publicModel(game, s)).key).toBe(RAISE);
    const raised = after(game, s, RAISE);
    expect(bot.decide(observe(game, raised), publicModel(game, raised)).key).not.toBe(CURSE);
  });
});
