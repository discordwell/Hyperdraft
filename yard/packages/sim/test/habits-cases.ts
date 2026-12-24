// Small cases for the players with habits (habits.test.ts, habits-full.test.ts), all on the map fixture.

import type { Game, GameState, Json, MapRules, MapState, MapStop, Mechanic, RunState, Sim } from "@yard/core";
import { LAST_STOP, newRun, observe, seed } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { makeBot, parseFlags, publicModel, splitFlags } from "../src/index.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";

export { stubMap };

export const player = (game: Game, flags: string): Bot => makeBot(game, parseFlags(splitFlags(flags)).spec);
export const pick = (game: Game, state: GameState, flags: string): string => player(game, flags).decide(observe(game, state), publicModel(game, state)).key;

/** The fixture, its Rest stop a choice of a heal or better cards. */
export const eitherRest: Game = (() => {
  const map = stubMap.content.map!;
  const rules: MapRules = { ...map, kinds: { ...map.kinds, rest: { ...map.kinds["rest"]!, does: { does: "either", of: ["rest", "study"] } } } };
  return { ...stubMap, content: { ...stubMap.content, map: rules } };
})();

/** A run standing at `at` of a small map whose first stop leads to `ways`, at a share of its full health. */
export function onMap(game: Game, at: string, ways: readonly string[], share: number): GameState {
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const caseOf = (kind: string) => Object.values(game.content.cases).find((c) => c.tier === (kind === "elite" ? "elite" : "normal"))!.id;
  const stop = (id: string, row: number, col: number, kind: string, to: string[]): MapStop => ({ id, row, col, kind, case: kind === "fight" || kind === "elite" ? caseOf(kind) : null, to });
  const ids = ways.map((_, i) => `2${"abcd"[i]}`);
  const stops = [stop("1a", 0, 0, at, ids), ...ways.map((k, i) => stop(ids[i]!, 1, i, k, ["3a"])), { id: "3a", row: 2, col: 0, kind: LAST_STOP, case: null, to: [] }];
  const map: MapState = { act: 1, stops, at: "1a", taken: ["1a"], passed: [] };
  // A stop of one thing or another waits on its choice on its own row's day; any other stop's day is over.
  const waits = game.content.map!.kinds[at]!.does.does === "either";
  return { ...base, screen: { screen: "board" }, run: { ...base.run, day: waits ? 1 : 2, hp: Math.floor(share * base.run.maxHp), map } };
}

/** `game` with a risk module of these members. */
export const withModule = (game: Game, module: Partial<Mechanic> & { readonly id: string }): Game =>
  ({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: { role: "risk", secondWay: false, writes: [module.id], tuning: {}, rules: [], check: () => [], hooks: {}, ...module } } } }) as Game;

/** The fixture with a module that offers a gift between fights, leavable: 30 gold for all but 1 health; `trap` says whether it names the catch. */
export function withGift(trap: boolean): Game {
  return withModule(stubMap, {
    id: "gift",
    hub: {
      menu: (_g: Game, run: RunState) => (run.hp > 1 ? [{ payload: "purse", name: "A Purse", price: "all but 1 health", gives: "30 gold" }] : []),
      apply: (sim: Sim) => {
        sim.state.run.hp = 1;
        sim.state.run.gold += 30;
        return null as unknown as Json;
      },
      leave: {},
      ...(trap ? { trap: (_g: Game, payload: string) => payload === "purse" } : {}),
    },
  });
}
