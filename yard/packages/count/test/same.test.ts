// One source of the rules: a fight played in place, as every count plays it, stands after each act and each end of a turn
// exactly as the game's own `step` leaves it.

import type { Action, EncSim, EncounterState, Game, GameState } from "@yard/core";
import { step } from "@yard/core";
import { describe, expect, it } from "vitest";
import { encounterState, gameRefOf, loadGame, manifestOf, rand, randomEncounterSetup } from "@yard/sim";
import { coreBout, open } from "../src/bout.ts";
import { Fighter } from "../src/fighter.ts";
import { NEWCOMER } from "../src/worth.ts";

/** The fight but for the line somebody says, which `step` takes off the screen at the next act and no rule reads. */
const heard = ({ stage: _, ...enc }: EncounterState): object => enc;
const fightOf = (s: GameState): object | null => (s.screen.screen === "encounter" ? heard(s.screen.enc) : null);

/** Plays one fight in place and by `step`, side by side; how many acts were the same. Throws at the first that is not. */
function both(game: Game, seed: number): number {
  let s = encounterState(game, randomEncounterSetup(game, rand(seed)), seed);
  if (s.screen.screen !== "encounter") return 0;
  const f: EncSim = open(game, s);
  const player = new Fighter(coreBout, NEWCOMER, { lines: 2, looks: 12, ends: 1 });
  player.meets(f, 1);
  let acts = 0;
  for (let n = 0; n < 60 && coreBout.over(f) === null; n++) {
    const line = player.think(f, seed + n);
    const all: Action[] = [...line.acts, ...(line.end === null ? [] : [{ t: "endTurn", payload: line.end } as Action])];
    for (const a of all) {
      if (a.t !== "endTurn" && !coreBout.can(f, a)) break;
      const shown = coreBout.shown(f);
      if (a.t !== "endTurn") coreBout.act(f, a);
      else if (coreBout.foes(f, a.payload) && coreBout.over(f) === null) coreBout.turn(f);
      const r = step(game, s, a, { events: false });
      if (!r.ok) throw new Error(`step refuses what was played in place: ${JSON.stringify(a)}`);
      acts++;
      // With the last act the run goes on to its next page, and the fight is no more.
      if (coreBout.over(f) !== null) return acts;
      s = r.state;
      expect(heard(f.enc)).toEqual(fightOf(s));
      expect(f.run).toEqual(s.run);
      if (coreBout.shown(f) !== shown || coreBout.asked(f)) break;
    }
  }
  return acts;
}

describe.each(["moult", "only-skating", "last-train", "mothlight", "beast"])("%s", (id) => {
  // Promise: the count plays by the game's own rules, and by no second copy of them (2026-12-23).
  it("is the same fight, played in place and by step", async () => {
    const game = await loadGame(gameRefOf(manifestOf(id)));
    const acts = Array.from({ length: 12 }, (_, k) => both(game, 4000 + k)).reduce((a, n) => a + n, 0);
    expect(acts).toBeGreaterThan(60);
  }, 120_000);
});
