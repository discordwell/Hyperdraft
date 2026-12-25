// One source of the rules: a fight played in place, as every count plays it, stands after each act and each end of a turn
// exactly as the game's own `step` leaves it. And its player knows no more than a person at the page.

import type { Action, EncounterState, GameState } from "@yard/core";
import { publicSample, seed, step } from "@yard/core";
import { describe, expect, it } from "vitest";
import { encounterState, gameRefOf, loadGame, manifestOf, rand, randomEncounterSetup } from "@yard/sim";
import { coreBout, open } from "../src/bout.ts";
import { Fighter } from "../src/fighter.ts";
import { NEWCOMER } from "../src/worth.ts";

/** The fight but for the line somebody says, which `step` takes off the screen at the next act and no rule reads. */
const heard = ({ stage: _, ...enc }: EncounterState): object => enc;
const fighter = () => new Fighter(coreBout, NEWCOMER, { lines: 2, looks: 12, ends: 1 });

describe.each(["moult", "only-skating", "last-train", "mothlight", "beast"])("%s", (id) => {
  const fight = async (k: number) => {
    const game = await loadGame(gameRefOf(manifestOf(id)));
    return { game, state: encounterState(game, randomEncounterSetup(game, rand(k)), k) };
  };

  // Promise: the count plays by the game's own rules, and by no second copy of them (2026-12-23).
  it("is the same fight, played in place and by step", async () => {
    let same = 0;
    for (let k = 4000; k < 4004; k++) {
      const { game, state } = await fight(k);
      let s: GameState = state;
      const f = open(game, s);
      const player = fighter();
      player.meets(f, 1);
      play: for (let n = 0; n < 60 && coreBout.over(f) === null; n++) {
        const line = player.think(f, k + n);
        for (const a of [...line.acts, ...(line.end === null ? [] : [{ t: "endTurn", payload: line.end } as Action])]) {
          if (a.t !== "endTurn" && !coreBout.can(f, a)) break;
          const shown = coreBout.shown(f);
          if (a.t !== "endTurn") coreBout.act(f, a);
          else if (coreBout.foes(f, a.payload) && coreBout.over(f) === null) coreBout.turn(f);
          const r = step(game, s, a, { events: false });
          if (!r.ok) throw new Error(`step refuses what was played in place: ${JSON.stringify(a)}`);
          same++;
          // With the last act the run goes on to its next page, and the fight is no more.
          if (coreBout.over(f) !== null) break play;
          s = r.state;
          expect(heard(f.enc)).toEqual(s.screen.screen === "encounter" ? heard(s.screen.enc) : null);
          expect(f.run).toEqual(s.run);
          if (coreBout.shown(f) !== shown || coreBout.asked(f)) break;
        }
      }
    }
    expect(same).toBeGreaterThan(20);
  }, 60_000);

  // Promise: a test player decides only from what a person at the page can see.
  it("is thought out alike with all that is hidden dealt again", async () => {
    let dealt = 0;
    for (let k = 4000; k < 4004; k++) {
      const { game, state } = await fight(k);
      const [seen, again] = [open(game, state), open(game, publicSample(game, state, seed(k)))];
      if (JSON.stringify(seen.enc.piles.unseen) !== JSON.stringify(again.enc.piles.unseen)) dealt++;
      const [a, b] = [seen, again].map((f) => ((p) => (p.meets(f, 1), p.think(f, k)))(fighter()));
      expect(b).toEqual(a);
    }
    expect(dealt).toBeGreaterThan(0);
  }, 60_000);
});
