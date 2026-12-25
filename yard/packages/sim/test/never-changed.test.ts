// The promise of the engine: a step never changes its input, a player that thinks changes nothing, and the same seed and
// player give the same run.

import { expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { cardId, legalAction, legalActions, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Bot } from "../src/index.ts";
import { encounterState, makeBot, publicModel } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";
import { herdGame } from "./contract/herd.ts";

/** Freezes all of a state: to write to it anywhere throws. */
function frozen<T>(x: T): T {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    Object.values(x).forEach(frozen);
  }
  return x;
}

/** Plays a run in which every state is frozen before the player sees it and before the step is taken from it. */
function played(game: Game, runSeed: number, player: Bot, most: number): GameState {
  let s = newRun(game, { seed: seed(runSeed), difficulty: "regular" });
  for (let n = 0; n < most && s.screen.screen !== "over"; n++) {
    frozen(s);
    const { key } = player.decide(observe(game, s), publicModel(game, s));
    const r = step(game, s, legalAction(game, s, key)!.action, { events: true });
    if (!r.ok) throw new Error(`refused ${key}`);
    s = r.state;
  }
  return s;
}

it("a step and a player's thought leave the state as it was, and the same seed and player give the same run", () => {
  for (const [game, spec, most] of [[noir, { bot: "greedy" }, 40], [noir, { bot: "t2" }, 10], [herdGame, { bot: "t2" }, 60], [fixture, { bot: "t2" }, 60]] as const) {
    const once = played(game, 1_000_003, makeBot(game, spec), most);
    expect(played(game, 1_000_003, makeBot(game, spec), most)).toEqual(once);
  }
});

// 2026-12-07: a copy of a fight shared one of its lists with the fight it was made from, so a search that tried a marked card
// changed the fight it was in, and recordings that were held to be right had been made with it.
it("a card tried with every mark on it leaves the fight as it was", () => {
  const { id } = Object.values(noir.content.cases).find((c) => c.act === 1 && c.tier === "normal")!;
  const s = encounterState(noir, { caseId: id, difficulty: "regular", soured: false, deck: [{ card: cardId("smoking_gun"), upgraded: false, tier: 0 }], relics: [], flags: [], hp: 60 }, 7);
  if (s.screen.screen !== "encounter") throw new Error("not a fight");
  for (const h of s.screen.enc.piles.hand) h.paired = h.dead = true;
  const before = JSON.stringify(s), plays = legalActions(noir, s).filter((l) => l.action.t === "play");
  expect(plays).not.toEqual([]);
  for (const { action } of plays) expect(step(noir, s, action).ok).toBe(true);
  expect(JSON.stringify(s)).toBe(before);
});
