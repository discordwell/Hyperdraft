// What a game's module lets a player do between fights, as the players take it.

import { describe, expect, it } from "vitest";
import type { Game, GameState, HubOffer, Mechanic, RunState, Sim } from "@yard/core";
import { choosingAt, cloneState, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { BotSpec } from "../src/index.ts";
import { makeBot, publicModel } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { MASON, fixture } from "./contract/fixture.ts";
import { eitherRest, onMap, pick, withModule } from "./habits-cases.ts";

/** The scaffold with a god who offers a curse that leaves the hero on 1 health, worth so much by the module's own word, and a raise beside it. */
const offering = (worth: number): Game => {
  const gift = {
    id: "gift", role: "risk", secondWay: false, writes: ["gift"], tuning: {}, rules: [], check: () => [], hooks: {}, init: () => null,
    hub: {
      menu: (_g: Game, run: RunState, raised: unknown): HubOffer[] => [
        ...(run.hp > 1 ? [{ payload: "curse", name: "A Curse", price: "all but 1 health", leave: { worth } }] : []),
        ...(raised === null ? [{ payload: "raise", name: "A Raise", price: "nothing" }] : []),
      ],
      apply: (sim: Sim, raised: unknown, payload: string) => (payload === "raise" ? true : ((sim.state.run.hp = 1), raised)),
    },
  } as unknown as Mechanic;
  return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, risk: gift } } } as Game;
};

/** The first state of a run of `game` that `is` true of, by the plain player. */
function first(game: Game, is: (s: GameState) => boolean): GameState {
  const bot = makeBot(game, { bot: "greedy" });
  bot.reset();
  let s = newRun(game, { seed: seed(11), difficulty: "regular" });
  while (!is(s)) {
    const r = step(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action, { events: false });
    if (!r.ok || r.state.screen.screen === "over") throw new Error("the run ended first");
    s = r.state;
  }
  return s;
}
const takes = (game: Game, s: GameState, spec: BotSpec): string => {
  const bot = makeBot(game, spec);
  bot.reset();
  return bot.decide(observe(game, s), publicModel(game, s)).key;
};

describe("an offer a player may leave", () => {
  // 13 December 2026, Only Skating: every test player took whatever a module listed, the dark gods' gifts all, and 180 of
  // 200 runs were lost in the first act.
  it("is left where it loses the run, by whoever weighs it and by who looks ahead; what is no such offer is taken first", () => {
    for (const [worth, spec] of [[-2, { bot: "greedy" }], [50, { bot: "p4", lookahead: { samples: 2, horizon: 0, kinds: ["hub"] } }]] as const) {
      const game = offering(worth);
      const s = first(game, (x) => observe(game, x).legal.some((l) => l.key === "mech:gift:curse"));
      expect(takes(game, s, spec)).toBe("mech:gift:raise");
      const r = step(game, s, legalAction(game, s, "mech:gift:raise")!.action, { events: false });
      if (!r.ok) throw new Error("refused");
      expect(takes(game, r.state, spec)).not.toBe("mech:gift:curse");
    }
  });

  // The owner, 13 December 2026: "taking everything as being the worst way to play is like a player should use judgment."
  // Beside the player that judges stand one that takes every offer and one that leaves every one.
  it("is taken or left by a player told to, whatever it is worth", () => {
    const game = offering(5);
    const s = first(game, (x) => observe(game, x).legal.some((l) => l.key === "mech:gift:curse"));
    expect([takes(game, s, { bot: "greedy", offers: "leave" }), takes(offering(-5), s, { bot: "greedy", offers: "take" })]).toEqual(["mech:gift:raise", "mech:gift:curse"]);
  });
});

// 11 December 2026, Delve!: at a card reward the player never saw the forge, and skipped with ore in its pack.
it("a module's act is taken at a card reward too", () => {
  const s = cloneState(first(fixture, (x) => x.screen.screen === "reward" && x.screen.queue[0]?.choice === "card"));
  s.run.mech = { ...s.run.mech, cairn: { act: s.run.act, stones: 2 * MASON } };
  const { legal } = observe(fixture, s);
  expect(takes(fixture, s, { bot: "greedy" })).toBe(legal.find((l) => l.action.t === "mech")!.key);
});

// 22 December 2026, Mothlight's warm bed: weighed as a rest that betters cards, it lost to every heal, and no run slept in one.
it("a better bed beside a rest is paid for by a player who is hurt, and by no other", () => {
  const inn = withModule(eitherRest, {
    id: "inn",
    hub: {
      menu: (g: Game, run: RunState): HubOffer[] => (choosingAt(g, run) === null ? [] : [{ payload: "bed", name: "A warm bed", price: "70 gold", gives: "all your health", instead: true, heals: { hp: run.maxHp - run.hp, gold: 70 } }]),
      apply: () => null,
    },
  } as unknown as Partial<Mechanic> & { readonly id: string });
  const at = (share: number) => pick(inn, onMap(inn, "rest", ["fight"], share), "--bot greedy") === "mech:inn:bed";
  expect([at(0.2), at(1)]).toEqual([true, false]);
});
