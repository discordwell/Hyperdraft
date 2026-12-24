// What a card held over somebody says is what letting it go does, and UNDO leads back to the same promises (held.ts), in the
// fights of the hunt's (hunt.ts) where one was once broken: a card that stops a man before it hits him said no hit, and one
// that draws said how the turn would end by the two ways it had tried. A hunt that finds another adds its seed here.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { GameState } from "@yard/core";
import { SCHEMA, caseId, contentHash, createLog, favorId, gameForRun, initialRun, observe, seed, spendAction, startEncounter, step } from "@yard/core";
import { wideStates } from "../../../protocol/test/truth/wide.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { checkHeld, checkUndo, sessionAt } from "./held.ts";

/** Each fight's seed, and the turn on which the page was wrong. */
const FOUND: Readonly<Record<number, number>> = {
  90000044: 3, 93000183: 1, 93000922: 11,
  // A hidden move, a room that holds a blow back, a pair drawn, and a draw pile that is empty.
  93001246: 15, 93001590: 3, 93001911: 5, 94000822: 3, 95000259: 14, 96000450: 5,
};

describe("a card held over the room", () => {
  it("says what letting it go does, and taken back leaves every promise as it was", () => {
    const bad: string[] = [];
    let [held, undone] = [0, 0];
    for (const { state, seed } of wideStates(Object.keys(FOUND).map(Number))) {
      if (state.screen.screen !== "encounter" || state.screen.enc.turn !== FOUND[seed]) continue;
      const game = gameForRun(noir, state.run);
      const session = sessionAt(noir, state);
      const plays = observe(game, state).legal.filter((l) => l.action.t === "play");
      for (const l of plays) {
        bad.push(...checkHeld(session, game, state, l).bad.map((b) => `seed ${seed}: ${b}`));
        held++;
      }
      if (plays.length === 0) continue;
      // Not by the fight's own dice, or the rest of it is another fight.
      const back = checkUndo(noir, state, plays[held % plays.length]!);
      if (back.undone) undone++;
      bad.push(...back.bad.map((b) => `seed ${seed}: ${b}`));
    }
    expect(held).toBeGreaterThan(100);
    expect(undone).toBeGreaterThan(5);
    expect(bad.slice(0, 20)).toEqual([]);
  }, 60_000);

  // The same set by hand, for a seed deals another fight as soon as a card is added: a hand of one card on a case's second turn, when they swing.
  it.each([
    ["fulton_street_at_dawn", "caught_red_handed", []],
    ["night_court", "caught_red_handed", ["smoked_glasses"]],
    ["wine_cellar", "mutual_friend", ["smoked_glasses"]],
    ["cuffed_to_the_witness", "mutual_friend", ["smoked_glasses"]],
    ["night_court", "the_whole_story", []],
    ["ninth_street_shakedown", "come_on_in", []],
    ["ninth_street_shakedown", "sleep_on_it", []],
    ["ninth_street_shakedown", "every_man_has_his_price", []],
    ["nobody_touches_him", "come_on_in", ["duchess"]],
    ["glass_plates", "crack_wise", []],
    ["glass_plates", "crack_wise", ["smoked_glasses"]],
    ["night_court", "the_whole_story", ["matchbook"]],
  ] as const)("in %s, %s with %j", (kase, card, relics) => {
    for (const tier of [0, 1]) {
      const first = firstTurnState(noir, kase, { cards: Array.from({ length: 30 }, () => card), relics });
      for (const c of Object.values(first.run.deck)) if (c.card === card) (c as { tier: number }).tier = tier;
      const game = gameForRun(noir, first.run);
      const second = step(game, first, spendAction([]));
      if (!second.ok) throw new Error("the first turn does not end");
      const { state } = second;
      const session = sessionAt(noir, state);
      const plays = session.obs().legal.filter((l) => l.action.t === "play" && state.run.deck[l.action.card]!.card === card);
      expect(plays.length).toBeGreaterThan(0);
      expect(plays.flatMap((l) => checkHeld(session, game, state, l).bad)).toEqual([]);
    }
  });

  // The favor ends the case and pays nothing, so on the eve of a boss's day his fight begins with the same press.
  it("says the case is over where the next one begins at once", () => {
    const run = initialRun(noir, { seed: seed(5), difficulty: "regular", forced: {}, deck: Array.from({ length: 8 }, () => ({ card: "jab" as never, upgraded: false })), hp: 60, gold: 0, relics: [], flags: [] });
    run.favors = [favorId("captain_toomey")];
    run.day = 11;
    const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
    startEncounter({ game: noir, state, log: createLog(false) }, { caseId: caseId("stop_press"), soured: false, street: null });
    const session = sessionAt(noir, state);
    const favor = session.obs().legal.find((l) => l.action.t === "play" && l.action.card === (state.screen.screen === "encounter" ? state.screen.enc.rack![0]!.card : null))!;
    expect(session.planAfter(favor.key, [], false)).toBe("over");
    session.act(favor.key);
    const { screen } = session.obs();
    expect([screen.view, screen.view === "encounter" ? screen.case.id : null]).not.toEqual(["encounter", "stop_press"]);
    expect(screen.view).toBe("encounter");
  });
});
