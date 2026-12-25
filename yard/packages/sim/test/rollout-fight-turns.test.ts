// A rollout's fight that cannot end is cut at a count of turns, not at the action cap. Regression (2026-12-13): the
// second game's pool gate stood for more than five hours inside one decision between fights. A rollout of its
// measuring player had met a fight its cheap player could neither win nor lose (dev seed 1001200 by the random
// drafter: one foe at 99 health behind a wall grown to 113,127, at turn 183 and going on), and the only cut was 20,000
// actions, each a search.

import { describe, expect, it } from "vitest";
import { cloneState, newRun, observe, seed, step } from "@yard/core";
import type { Game, GameState, Observation } from "@yard/core";
import { LOOKAHEAD_DEFAULTS, ROLLOUT_FIGHT_TURNS, optionValues, publicModel } from "../src/index.ts";
import type { Bot, Decision } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";

/** The fixture with every foe far past any deck's reach: no fight of it can be won. */
const game: Game = { ...fixture, content: { ...fixture.content, enemies: Object.fromEntries(Object.entries(fixture.content.enemies).map(([k, e]) => [k, { ...e, hp: 1_000_000_000 }])) as Game["content"]["enemies"] } };

/** A board day of a fresh run whose hero no foe can fell either. */
function board(): GameState {
  const s: GameState = { ...cloneState(newRun(game, { seed: seed(5), difficulty: "regular" })), screen: { screen: "board" } };
  s.run.hp = 1_000_000_000;
  s.run.maxHp = 1_000_000_000;
  return s;
}

/** Ends every turn at once and takes the first choice elsewhere, counting what it is asked. */
class Waiter implements Bot {
  readonly name = "waiter";
  asked = 0;
  turns = 0;
  reset(): void {}
  decide(obs: Observation): Decision {
    this.asked++;
    const end = obs.screen.view === "encounter" ? obs.legal.find((l) => l.action.t === "endTurn") : undefined;
    if (end !== undefined) this.turns = Math.max(this.turns, (obs.screen as { readonly turn: number }).turn);
    return { key: (end ?? obs.legal[0]!).key, steps: 0, search: null };
  }
}

describe("a rollout's fight that cannot end", () => {
  // Stays: Delve!: five hours in one decision, 13 December 2026.
  it("is cut once it is past the turn count, and counts as a death", () => {
    const s = board();
    const obs = observe(game, s);
    const fight = obs.legal.find((l) => {
      const r = step(game, cloneState(s), l.action, { events: false });
      return r.ok && r.state.screen.screen === "encounter";
    });
    if (fight === undefined) throw new Error("the fixture's board day offers no fight");
    const bot = new Waiter();
    const [v] = optionValues(game, publicModel(game, s), [fight.action], bot, { ...LOOKAHEAD_DEFAULTS, samples: 1, boss: false });
    expect(bot.turns).toBeGreaterThan(ROLLOUT_FIGHT_TURNS - 1);
    expect(bot.turns).toBeLessThanOrEqual(ROLLOUT_FIGHT_TURNS + 1);
    expect(bot.asked).toBeLessThan(2000);
    expect(v!.mean).toBeLessThan(0);
  });
});
