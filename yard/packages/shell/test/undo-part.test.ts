// UNDO from one part of a page to the part before it (game.ts `Route.part`; a fight's trophy, then its card) goes back to
// another page: it stands finished as any page gone back to does (`ShellState.back`), by the plain turn.
// Regression (the joined shell looked at, 2026-12-24): the parts of a reward counted as one page, so a trophy's page come
// back to from the card's was dealt again, in one game out of the wall and in another up from under the window.

import { expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

/** The fixture, whose one page has a part for each size of the hand, or none. */
const jumps = (parts: boolean): readonly (number | undefined)[] => {
  const game: GameClient<TinyShape> = { ...tiny, views: { ...tiny.views, route: (m) => ({ view: "reward", ...(parts ? { part: `${m.obs?.hand.length}` } : {}) }) } };
  const { store } = testStore({ game });
  store.newRun("hard", { seed: 3 });
  const jump = () => store.getSnapshot().shell.jump, began = jump();
  store.press(store.getSnapshot().legal.find((l) => l.action.t === "play")!.key);
  store.settleNow();
  const played = jump();
  expect(store.undo()).toBe(true);
  expect(store.getSnapshot().shell.back).toBe(true);
  return [began, played, jump()];
};

it("goes back to another page where the part is another, and to the same one where it is not", () => {
  expect(jumps(true)).toEqual([0, 0, 1]);
  expect(jumps(false)).toEqual([0, 0, 0]);
});
