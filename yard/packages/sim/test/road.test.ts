// The bold road (`--route bold`, src/road.ts): which ways it leaves the player under it, on a small map.

import { expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { observe } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { BoldRoad, boldOf, publicModel } from "../src/index.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import { onMap } from "./small-map.ts";

// 2026-12-23: the price it wanted in hand was one game's, so where cards cost a tenth of that it never went by a shop.
it("goes by a shop with the price of two common cards in hand, whatever a game's money is", () => {
  const { map: base, economy } = stubMap.content, map = base!;
  const ways = (common: number, gold: number): string[] => {
    const purse = { ...map.kinds["shop"]!, does: { does: "prize", gold: 1 } } as const;
    const game: Game = { ...stubMap, content: { ...stubMap.content, map: { ...map, kinds: { ...map.kinds, purse } }, economy: { ...economy, cardPrice: { common, uncommon: 2 * common, rare: 3 * common } } } };
    const s = onMap(game, { "1a": ["shop", "2a"], "1b": ["purse", "2a"], "2a": ["fight", "end"] }, 80);
    const at: GameState = { ...s, run: { ...s.run, gold } };
    let seen: string[] = [];
    const under: Bot = { name: "looks", reset: () => {}, decide: (obs) => { seen = obs.legal.map((l) => l.key); return { key: seen[0] as never, steps: 0, search: null }; } };
    new BoldRoad(game, under, boldOf("bold")!).decide(observe(game, at), publicModel(game, at));
    return seen;
  };
  expect([ways(50, 100), ways(50, 99), ways(5, 10), ways(5, 9)]).toEqual([["travel:1a"], ["travel:1b"], ["travel:1a"], ["travel:1b"]]);
});
