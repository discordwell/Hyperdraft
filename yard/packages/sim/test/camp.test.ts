// The camp by a rule (`--camp SHARE`; src/camp.ts): what it leaves the player under it to choose among.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { BoldRoad, Camp, campOf, publicModel } from "../src/index.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import type { Drawn } from "./small-map.ts";
import { onMap } from "./small-map.ts";

const map = stubMap.content.map!;
const field: Game = { ...stubMap, content: { ...stubMap.content, map: { ...map, kinds: { ...map.kinds, rest: { ...map.kinds["rest"]!, does: { does: "either", of: ["rest", "study"] } } } } } };

/** What the player under the rule may choose among here; `road` lays the bold road between the two. */
function open(state: GameState, share: number, road = false): string[] {
  let seen: string[] = [];
  const under: Bot = { name: "looks", reset: () => {}, decide: (obs) => { seen = obs.legal.map((l) => l.key); return { key: obs.legal[0]!.key, steps: 0, search: null }; } };
  new Camp(road ? new BoldRoad(field, under) : under, share).decide(observe(field, state), publicModel(field, state));
  return seen.sort();
}
/** At a camp with this much of 80 health. */
function camp(hp: number): GameState {
  const board = onMap(field, { "1a": ["rest", "2a"], "2a": ["fight", "end"] } satisfies Drawn, hp);
  const on = step(field, board, legalAction(field, board, "travel:1a" as never)!.action, { events: false });
  if (!on.ok) throw new Error("the stop could not be entered");
  return on.state;
}

describe("a camp by a rule", () => {
  it("rests under the share and practises from it on, and never rests under 0", () => {
    expect([open(camp(39), 0.5), open(camp(40), 0.5), open(camp(1), 0)]).toEqual([["offDuty:rest"], ["offDuty:study"], ["offDuty:study"]]);
  });

  it("practises at full health, whatever the share", () => {
    expect([open(camp(79), 1), open(camp(80), 1)]).toEqual([["offDuty:rest"], ["offDuty:study"]]);
  });

  it("has its way over a road that would do otherwise", () => {
    expect([open(camp(10), 0, true), open(camp(70), 1, true)]).toEqual([["offDuty:study"], ["offDuty:rest"]]);
  });

  it("leaves every other choice alone", () => {
    const board = onMap(field, { "1a": ["fight", "2a"], "1b": ["rest", "2a"], "2a": ["shop", "end"] }, 10);
    expect(open(board, 0)).toEqual(["travel:1a", "travel:1b"]);
  });

  it("knows a share from anything else", () => {
    expect(["0", "0.5", ".3", "1", "1.5", "half", "-0.2"].map(campOf)).toEqual([0, 0.5, 0.3, 1, null, null, null]);
  });
});
