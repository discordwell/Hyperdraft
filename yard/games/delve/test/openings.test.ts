// What a run opens with wins no fight by itself (KEPT.md, bug 26; 2026-12-09 to 12-24): six runs, one for each road a run can
// open on, played by the searching player.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "./helpers/asked-fight.ts";

const press = (s: GameState, key: string): GameState => {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  return r.state;
};

/** A run on its first fight for each card a road starts with, as the first morning lays them out. */
function openings(difficulty: Difficulty): (readonly [card: string, s: GameState])[] {
  const by = new Map<string, GameState>();
  for (let n = 1; n <= 12; n++) {
    const s = newRun(game, { seed: seed(n), difficulty });
    for (const { key } of legalActions(game, s)) if (key.startsWith("takeCard:") && !by.has(key)) by.set(key, press(s, key));
  }
  return [...by].map(([key, s]) => [key.replace("takeCard:", ""), s]);
}

/** Whether the searching player's first turn wins the fight. */
function wonAtOnce(s0: GameState): boolean {
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  for (let s = s0; ; ) {
    const { key } = player.decide(observe(game, s), publicModel(game, s));
    s = press(s, key);
    if (key.startsWith("endTurn:")) return s.run.lastEncounter?.result === "victory";
  }
}

describe("what a run opens with wins no fight by itself", () => {
  it.each(["regular", "hard"] as const)("the first fight is not won on turn one on %s", (difficulty) => {
    const all = openings(difficulty);
    expect(all).toHaveLength(6);
    expect(all.filter(([, s]) => wonAtOnce(s)).map(([card]) => card)).toEqual([]);
  });

  it("walls hit nobody in a Work with nothing laid, beside a Ring Wall either", () => {
    const f = fight(["wall", "fold", "wall", "wall"], { place: "hall", alone: true }).work("wall@1 fold@2 wall2@3 wall3@4");
    expect(f.hits.length).toBeGreaterThan(0);
    expect(f.work().hits).toEqual([]);
  });
});
