// The bold road (`--route bold`; src/road.ts) on small maps: which ways it leaves the player under it.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { BoldRoad, boldOf, publicModel } from "../src/index.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import type { Drawn } from "./small-map.ts";
import { onMap } from "./small-map.ts";

const map = stubMap.content.map!;
/** Its Rest stop a choice of a heal or better cards, and a stop that gives a relic. */
const field: Game = { ...stubMap, content: { ...stubMap.content, map: { ...map, kinds: {
  ...map.kinds,
  rest: { ...map.kinds["rest"]!, does: { does: "either", of: ["rest", "study"] } },
  chest: { ...map.kinds["shop"]!, does: { does: "prize", relics: 1 } },
} } } };

/** The ways a player on the road `name` may choose among here. */
function open(state: GameState, name = "bold"): string[] {
  let seen: string[] = [];
  const under: Bot = { name: "looks", reset: () => {}, decide: (obs) => { seen = obs.legal.map((l) => l.key); return { key: obs.legal[0]!.key, steps: 0, search: null }; } };
  new BoldRoad(field, under, boldOf(name)!).decide(observe(field, state), publicModel(field, state));
  return seen.sort();
}

describe("the bold road", () => {
  const two: Drawn = { "1a": ["elite", "2a"], "1b": ["fight", "2a"], "2a": ["shop", "end"] };

  it("goes into a hard fight while it is well enough, and round it when it is not", () => {
    expect([open(onMap(field, two, 48)), open(onMap(field, two, 47))]).toEqual([["travel:1a"], ["travel:1b"]]);
    expect([open(onMap(field, two, 32), "bold:0.4,0.5"), open(onMap(field, two, 31), "bold:0.4,0.5")]).toEqual([["travel:1a"], ["travel:1b"]]);
  });

  it("goes the way with more hard fights and treasures ahead, not the nearest", () => {
    const ahead: Drawn = { "1a": ["fight", "2a"], "1b": ["fight", "2b"], "2a": ["elite", "3a"], "2b": ["chest", "3b"], "3a": ["fight", "end"], "3b": ["elite", "end"] };
    expect(open(onMap(field, ahead, 80))).toEqual(["travel:1b"]);
  });

  it("worn, goes by a rest to a hard fight it could not enter otherwise", () => {
    const byRest: Drawn = { "1a": ["shop", "2a"], "1b": ["rest", "2a"], "2a": ["elite", "end"] };
    expect(open(onMap(field, byRest, 36))).toEqual(["travel:1b"]);
  });

  it("at a rest makes its cards better, and rests only when it is badly hurt", () => {
    const stop: Drawn = { "1a": ["rest", "2a"], "2a": ["fight", "end"] };
    const at = (hp: number): string[] => {
      const board = onMap(field, stop, hp);
      const on = step(field, board, legalAction(field, board, "travel:1a" as never)!.action, { events: false });
      if (!on.ok) throw new Error("the stop could not be entered");
      return open(on.state);
    };
    expect([at(40), at(39)]).toEqual([["offDuty:study"], ["offDuty:rest"]]);
  });

  it("leaves the player's own choice where two ways are worth the same, and everything that is not a way", () => {
    const same: Drawn = { "1a": ["fight", "2a"], "1b": ["fight", "2a"], "2a": ["shop", "end"] };
    expect(open(onMap(field, same, 80))).toEqual(["travel:1a", "travel:1b"]);
  });

  it("is named with its two shares, and by nothing else", () => {
    expect([boldOf("bold"), boldOf("bold:0.45,0.5"), boldOf("bold:2,0.5"), boldOf("bolder"), boldOf("priced")]).toEqual([{ enter: 0.6, rest: 0.5 }, { enter: 0.45, rest: 0.5 }, null, null, null]);
  });
});
