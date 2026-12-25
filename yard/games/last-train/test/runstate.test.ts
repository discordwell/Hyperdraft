// The train in the run (unit module; mechanics/train/runstate.ts): the run's flatcars, the back car, the Berths chosen
// between fights, and the train's acts in the chart's row scenes (LN286): Buck's cards and The Back Car, each as the
// module's hub lists and takes it. test/chart.test.ts plays each on the pack's chart through `step`; the stops are test/road.test.ts's.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalActions } from "../../../packages/core/src/index.ts";
import { card, fitting } from "../content/keys.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { SECTION_9, edit, fightOf, fixture, play, read } from "./helpers/train-fixture.ts";

const t = TRAIN_TUNING;

/** A won fight: every foe at 1 health, then attacks played from the hand until the room is clear. */
function win(s: GameState, game: Game = fixture): GameState {
  let state = edit(s, (es) => {
    for (const e of es.enc.enemies) e.hp = 1;
  }, game);
  for (let i = 0; i < 20 && state.screen.screen === "encounter"; i++) {
    const es = read(state, game);
    const foe = es.enc.enemies[0];
    const headbutt = es.enc.piles.hand.find((h) => es.run.deck[h.uid]?.card === card("headbutt"));
    if (foe === undefined || headbutt === undefined) throw new Error("no Headbutt in hand to win with");
    state = play(state, headbutt.uid, foe.uid, game).state;
  }
  return state;
}

/** A won fight's run on the board between fights. */
const onBoard = (s: GameState): GameState => structuredClone({ ...s, screen: { screen: "board" } });

describe("the First-Class Berth, its card and carriage chosen between fights", () => {
  // Regression (a player's look, 2026-12-23): the page asked for the Berth's card under the fittings the Town paid, and with
  // two choices on it their carriage was drawn over the fight's name and what it paid.
  it("asks for its card beside a card reward and on the chart, never while fittings are to be chosen", () => {
    const s = win(fightOf("first", SECTION_9, { fittings: ["first_class_berth"] }));
    const asks = (state: GameState): boolean => legalActions(fixture, state).some((l) => l.action.t === "mech" && l.action.payload.startsWith("berth:"));
    if (s.screen.screen !== "reward") throw new Error(`the fight pays on ${s.screen.screen}`);
    const { screen } = s;
    expect(asks(s)).toBe(true);
    const options = [fitting("ash_pan"), fitting("spark_arrestor")];
    for (const choice of ["bossRelic", "eliteRelic", "prizeRelic"] as const) expect([choice, asks({ ...s, screen: { ...screen, queue: [{ choice, options }] } })]).toEqual([choice, false]);
    expect(asks(onBoard(s))).toBe(true);
  });
});
