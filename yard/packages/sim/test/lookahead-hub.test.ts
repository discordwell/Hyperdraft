// P4's lookahead takes a module's act between fights by the game's own value of the state after each (HT-a item 1): the
// second game's forge raised in the module's own order won 35 of 200 bare Hard runs, and chosen by rollouts 88, where
// the lane's own player, forging in an order it names by hand, won 91.

import { describe, expect, it } from "vitest";
import { cloneState, newRun, observe, seed } from "@yard/core";
import type { CardUid, Game, GameState, Mechanic } from "@yard/core";
import { LOOKAHEAD_DEFAULTS, LookaheadBot, BOT_DEFAULTS, publicModel, runKind } from "../src/index.ts";
import { MASON, cairn, echo, fixture } from "./contract/fixture.ts";

/** The fixture's mason listing guards first: the module's own order is the worse one. */
const guardsFirst: Mechanic = { ...cairn, hub: { ...cairn.hub!, menu: (game, run, r) => [...cairn.hub!.menu(game, run, r)].reverse() } };
const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: guardsFirst, risk: echo } } };

/** A board day of a fresh run with a raise's stones carried. */
function board(): GameState {
  const s: GameState = { ...cloneState(newRun(game, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
  s.run.mech = { ...s.run.mech, cairn: { act: s.run.act, stones: MASON } };
  return s;
}

describe("P4 and a module's act between fights", () => {
  it("is its own kind of run decision wherever the module lists one", () => {
    expect(runKind(observe(game, board()))).toBe("hub");
  });

  it("raises the card the rollouts value most, not the module's first", () => {
    const s = board();
    const obs = observe(game, s);
    const hub = obs.legal.filter((l) => l.action.t === "mech");
    const typeOf = (key: string) => game.content.cards[s.run.deck[Number(key.split(":").at(-1)) as CardUid]!.card]!.type;
    expect(typeOf(hub[0]!.key)).not.toBe("attack");
    const p4 = new LookaheadBot(game, BOT_DEFAULTS, { ...LOOKAHEAD_DEFAULTS, kinds: ["hub"], rollout: { beam: 4, maxNodes: 12, chanceSamples: 0 } });
    p4.reset();
    const key = p4.decide(obs, publicModel(game, s)).key;
    expect(hub.map((l) => l.key)).toContain(key);
    expect(typeOf(key)).toBe("attack");
  });
});
