// What the page counts up and down while it plays a step's events ends where the rules came to. Over whole runs, every case
// and every witness: `node packages/client/e2e/folds.ts`. Here what that found (2026-12-24).

import { describe, expect, it } from "vitest";
import type { CardUid, EventBlock, Game, GameState } from "@yard/core";
import { foldEvents, gameForRun, legalActions, newRun, observe, playerEvents, playerView, seed, statusTableOf, step } from "@yard/core";
import { WITNESSES, noir as shipped } from "@yard/content-noir";
import { greedyPolicy, rand } from "@yard/sim";
import { damage } from "../../../content-noir/src/dsl.ts";
import { act, attackCard, edit, enc, gameWith, setHand, start } from "../../../content-noir/test/verify/helpers.ts";
import { sameView } from "../../src/shared/timeline/display.ts";

/** Where what the page has counted up by the end of a step parts from the state after it, or null. */
const parts = (game: Game, before: GameState, events: readonly EventBlock[], after: GameState): string | null =>
  sameView(foldEvents(playerView(before), playerEvents(events, observe(game, before), observe(game, after)), statusTableOf(game)), playerView(after));

describe("a step's events come to the state after it", () => {
  it("under every witness, from the first fight on: who comes in drunk is drunk from the start, and what pays for cards is there", () => {
    for (const id of Object.keys(WITNESSES)) {
      let state = newRun(shipped, { seed: seed(8), difficulty: "hard", tuning: `deal-${id}` });
      const game = gameForRun(shipped, state.run), r = rand(8);
      let fights = 0;
      for (let n = 0; n < 200 && fights < 2 && state.screen.screen !== "over"; n++) {
        // Kept alive, so that each comes to a fight that begins as an action's own doing.
        state = { ...state, run: { ...state.run, hp: state.run.maxHp } };
        const { action, key } = greedyPolicy(r, legalActions(game, state), state, game);
        const done = step(game, state, action);
        if (!done.ok) throw new Error(`${key} was refused`);
        expect(parts(game, state, done.events, done.state), `${id}: ${key}`).toBeNull();
        if (state.screen.screen !== "encounter" && done.state.screen.screen === "encounter") fights++;
        state = done.state;
      }
      expect(fights, id).toBeGreaterThan(0);
    }
  });

  it("where somebody here has a beaten one up sooner than he would be by himself: Matron Pruce with nobody asleep, on Hard", () => {
    const game = gameWith({ cards: [attackCard("one_blow", ["lens"], [damage(5)])] });
    const room = edit(start(game, { case: "the_quiet_house", deck: Array<string>(20).fill("one_blow"), difficulty: "hard" }), (x) => {
      enc(x).enemies = enc(x).enemies.filter((e) => e.enemy === "matron_pruce");
      enc(x).enemies[0]!.hp = 1;
    });
    const card = enc(room).piles.hand[0]!.uid as CardUid;
    const ward = setHand(room, [card]);
    const blow = act(game, ward, { t: "play", card, target: enc(ward).enemies[0]!.uid });
    expect(playerView(blow.state).encounter?.down).toHaveLength(1);
    expect(parts(game, ward, blow.events, blow.state)).toBeNull();
  });
});
