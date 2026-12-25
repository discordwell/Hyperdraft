// A player that overlooks a thing or two in every turn of a fight (`--overlooks N`; src/overlooks.ts), on the smithy, whose
// turn is made of cards and of buttons. Whole runs of one: play-build.test.ts.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { makeBot, parseFlags, publicModel, splitFlags } from "../src/index.ts";
import type { Thing } from "../src/overlooks.ts";
import { Overlooked, Overlooks } from "../src/overlooks.ts";
import { BIG, CALL, FIND, GUARD, JAB, LOOK, SWING, TWO, smithyGame, smithyTurn } from "./ways-game.ts";

const { spec } = parseFlags(splitFlags("--game stub-map --bot t2 --beam 4 --max-nodes 30"));
const searching = (game: Game): Bot => makeBot(game, spec);
const HAND = [SWING, SWING, GUARD, JAB, CALL];
const REST = [SWING, SWING, GUARD, GUARD, CALL, JAB, LOOK, SWING];
const game = smithyGame();
const startsOf = (seeds: readonly number[], edit?: (s: GameState) => void): GameState[] => seeds.flatMap((seed) => [TWO, BIG].map((at) => smithyTurn(game, HAND, { at, rest: REST, seed, ...(edit && { edit }) })));
const STARTS = startsOf([1, 2]);

/** What is done in a fight, by its key, with what was still overlooked then and the turn. `share` null: the player with nothing laid on it. */
function fight(start: GameState, share: number | null, most = Infinity): { readonly turn: number; readonly key: string; readonly unseen: readonly Thing[]; readonly card: number | null; readonly dies: boolean }[] {
  const overlooked = new Overlooked(share ?? 1);
  const bot = share === null ? searching(game) : new Overlooks(game, searching, overlooked);
  const did = [];
  for (let s = start; s.screen.screen === "encounter" && s.screen.enc.turn < 9 && did.length < most; ) {
    const [obs, model] = [observe(game, s), publicModel(game, s)];
    const { key } = bot.decide(obs, model);
    const { action } = legalAction(game, s, key)!;
    const next = step(game, s, action, { events: false });
    if (!next.ok) throw new Error(`refused ${key}`);
    const dies = next.state.screen.screen === "over" && next.state.screen.result === "lost";
    did.push({ turn: s.screen.enc.turn, key, unseen: share === null ? [] : overlooked.at(obs, model), card: action.t === "play" ? action.card : null, dies });
    s = next.state;
  }
  return did;
}

describe("--overlooks", () => {
  // Promise of the flag, 2026-12-24: what it overlooks it does not play until it has seen it, and that is another thing from turn to turn.
  it("plays no card it overlooks, and overlooks other things on other turns", () => {
    const all = STARTS.map((s) => fight(s, 1));
    for (const { card, unseen } of all.flat()) expect(unseen).not.toContainEqual({ thing: "card", card });
    expect(all.some((did) => new Set(did.flatMap((d) => (d.unseen.length === 0 ? [] : [JSON.stringify(d.unseen)]))).size > 1)).toBe(true);
  });

  // Promise, 2026-12-25: it dies of what it overlooked on another turn, never with a way out in its hand it did not look at.
  it("does not end the turn it would die on while anything is overlooked", () => {
    const hurt = startsOf([1, 2, 3, 4], (s) => void (s.run.hp = 6));
    const deaths = hurt.flatMap((s) => fight(s, 2)).filter(({ dies }) => dies);
    expect(deaths.length).toBeGreaterThan(0);
    for (const { unseen } of deaths) expect(unseen).toEqual([]);
  });

  // Promise, 2026-12-24: with nothing overlooked every player plays as it did before there was the flag.
  it("is the player under it, key for key, where it overlooks nothing", () => {
    for (const s of STARTS) expect(fight(s, 1e-9)).toEqual(fight(s, null));
  });

  // 25 December 2026, Santa Claude: a card of the hand it overlooked lay in the discard pile it planned on, so it took that
  // one off a list of the pile, and the run ended with an error.
  it("takes off a list only what is on it", () => {
    const starts = [1, 2, 3, 4, 5, 6].map((seed) => smithyTurn(game, [FIND, FIND, SWING, GUARD, JAB], { at: BIG, rest: REST, seed, edit: ({ screen }) => void (screen.screen === "encounter" && screen.enc.piles.discard.push(...screen.enc.piles.unseen.splice(0, 3))) }));
    expect(starts.flatMap((s) => fight(s, 2, 12)).filter(({ key }) => key.startsWith("chooseCard")).length).toBeGreaterThan(3);
  });

  // Promise, 2026-12-24: it sees nothing a player cannot see.
  it("does the same in two fights that look the same, whatever the seed and the order of the draw pile", () => {
    const others = startsOf([5, 6], (s) => void (s.screen.screen === "encounter" && s.screen.enc.piles.unseen.reverse()));
    for (const [i, s] of STARTS.entries()) {
      expect(observe(game, others[i]!)).toEqual(observe(game, s));
      expect(fight(others[i]!, 1, 1)).toEqual(fight(s, 1, 1));
    }
  });
});
