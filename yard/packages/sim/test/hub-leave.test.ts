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
  it("is left by the run policy when the module gives it no worth, and taken first where the module does not say it may be left", () => {
    const leavable = withGift(true);
    const s = atOffer(leavable);
    expect(runChoice(leavable, observe(leavable, s))[0]!.legal.action.t).not.toBe("mech");
    const plain = withGift(false);
    const p = atOffer(plain);
    expect(runChoice(plain, observe(plain, p))[0]!.legal.action.t).toBe("mech");
  });

  it("is weighed against leaving it by the lookahead's rollouts, and a gift that loses the run is left", () => {
    const game = withGift(true);
    const s = atOffer(game);
    const bot = new LookaheadBot(game, BOT_DEFAULTS, { ...LOOKAHEAD_DEFAULTS, kinds: ["hub"], samples: 2, horizon: 0 });
    const d = bot.decide(observe(game, s), publicModel(game, s));
    expect(d.key.startsWith("mech:")).toBe(false);
  }, 300_000);
});
