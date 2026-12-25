// A choice turned round (`--turned HOW`; src/turned.ts): what it leaves the player to choose among, between fights and in one.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalActions, observe } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { publicModel } from "../src/index.ts";
import { Turned, closing, turnsOf } from "../src/turned.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import { onMap } from "./small-map.ts";
import { smithyGame, smithyTurn } from "./ways-game.ts";

const turns = (how: string) => {
  const t = turnsOf(how);
  if (typeof t === "string") throw new Error(t);
  return t;
};

/** What a player that takes the first thing it is shown does at a fork of a fight and two shops, turned so. */
function goes(how: string): string {
  const board = onMap(stubMap, { "1a": ["fight", "2a"], "1b": ["shop", "2a"], "1c": ["shop", "2a"], "2a": ["fight", "end"] }, 40);
  const first: Bot = { name: "first", reset: () => {}, decide: (obs) => ({ key: obs.legal[0]!.key, steps: 0, search: null }) };
  return new Turned(stubMap, first, turns(how)).decide(observe(stubMap, board), publicModel(stubMap, board)).key;
}

const buttons = (game: Game, state: GameState): string[] => legalActions(game, state).flatMap((l) => (l.action.t === "mech" ? [l.action.payload] : []));

describe("a choice turned round", () => {
  // Stays: a choice asked to be turned round is, 23 December 2026.
  it("is never made, always made, or made another way, and else the player's own", () => {
    expect([goes("never go to rest"), goes("never go to fight"), goes("always go to shop"), goes("last go to shop"), goes("never go to fight; last go to shop")]).toEqual(["travel:1a", "travel:1b", "travel:1b", "travel:1c", "travel:1c"]);
    expect(["travel:1b", "travel:1c"]).toContain(goes("any go to shop"));
  });

  it("is made all the same where nothing else is open", () => {
    expect(goes("never go")).toBe("travel:1a");
  });

  it("closes a button in a fight, for whoever thinks a turn through as well, on the turn and from the act it names", () => {
    const game = smithyGame();
    const state = smithyTurn(game, []);
    const open = (how: string): boolean => buttons(closing(game, turns(how)), state).includes("stoke");
    expect([buttons(game, state).includes("stoke"), open("never act:smithy stoke"), open("never act:smithy stoke on turn 1"), open("never act:smithy stoke on turn 2"), open("never act:smithy stoke from act 2"), open("never act:smithy blow")]).toEqual([true, false, false, true, true, true]);
  });

  it("is refused in words that name none", () => {
    expect(turnsOf("rather go")).toContain("takes never, always, last, any");
    expect(turnsOf("always act:x on turn 1")).toContain("goes with \"never act:...\" alone");
  });
});
