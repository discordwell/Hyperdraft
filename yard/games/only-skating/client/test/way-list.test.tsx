// UNDO in this game, on Regular and on Hard: where it stands. How far it goes is packages/shell's; what each page says
// there is way-back.test.tsx's.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import type { Difficulty } from "../../../../packages/shell/src/game.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { FORMS, boxAt, elements, goesOn, markup, stateOf, storeAt } from "./page.tsx";

/** A run begun as the title begins it, and its next steps by greedy hands in a fight and by the dice between two. */
function run(difficulty: Difficulty) {
  const store = storeAt(null), r = rand(7), state = () => stateOf(store), depth = () => store.getSnapshot().shell.undoDepth;
  store.newRun(difficulty, { seed: 7, intro: false });
  goesOn(store);
  const on = (until: (s: GameState) => boolean): void => {
    for (let n = 0; n < 900 && !until(state()) && state().screen.screen !== "over"; n++) {
      const s = state(), g = gameForRun(game, s.run), legal = legalActions(g, s);
      expect(store.press((s.screen.screen === "encounter" ? greedyPolicy(r, legal, s, g) : legal[r.below(legal.length)]!).key as string)).toBeNull();
      goesOn(store);
    }
  };
  /** Each UNDO on the page, on a desk and on a phone; `off`: one that nothing comes of. */
  const undo = () => FORMS.map((form) => elements(markup(store, boxAt(form))).filter((e) => e.attrs["data-control"] === "undo").map((e) => ("disabled" in e.attrs ? "off" : "on")));
  return { state, depth, on, undo };
}
const both = (...is: string[]) => [is, is];

it("stands on every page of a run of Regular, off where the way back begins, and on the page of one that is lost", () => {
  const { state, depth, on, undo } = run("regular"), seen = new Set<string>();
  expect(undo()).toEqual(both("off"));
  while (seen.size < 4 && state().screen.screen !== "over") {
    const was = depth();
    on((s) => depth() > was && !seen.has(s.screen.screen));
    seen.add(state().screen.screen);
    expect(undo(), state().screen.screen).toEqual(both("on"));
  }
  on(() => false);
  expect(state().screen).toMatchObject({ screen: "over", result: "lost" });
  expect(undo(), "lost").toEqual(both("on"));
}, 60_000);

it("is on a page of Hard only while there is something to take back there", () => {
  const { state, depth, on, undo } = run("hard");
  for (const page of ["board", "encounter", "reward", "over"]) {
    on((s) => s.screen.screen === page);
    if (page !== "encounter") expect(undo(), page).toEqual(depth() > 0 ? both("on") : both());
  }
  expect(state().screen).toMatchObject({ screen: "over", result: "lost" });
  expect(depth()).toBe(0);
}, 60_000);
