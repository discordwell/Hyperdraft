// A game with rules of its own, on packages/run: the template a new one is made of (harness/ground), played through the shell.

import { expect, it } from "vitest";
import type { Shape } from "../../../harness/ground/client/engine.ts";
import type { Store } from "../src/app/store.ts";
import { givesUpQuestion } from "../src/app/starts.ts";
import type { ActionKey, Difficulty } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import { rand, render, testStore } from "./helpers.ts";

type Page = Shape["obs"]["page"];
// By its address: the template's pages find React's types only in the folder of a game.
const { default: ground } = await import(new URL("../../../harness/ground/client/index.tsx", import.meta.url).href);

/** A run that stands where `there` says, by whatever comes to hand on the way, in a browser that keeps what `storage` does. */
function runTo(there: (page: Page) => boolean, difficulty: Difficulty = "regular", storage = memoryStore()): Store<Shape> {
  for (let seed = 1; seed < 40; seed++) {
    const store = testStore({ game: ground, storage }).store as unknown as Store<Shape>, r = rand(seed);
    store.newRun(difficulty, { seed });
    store.closeIntro();
    for (let n = 0; n < 200; n++) {
      const { page, legal } = store.obs()!;
      if (there(page)) return store;
      const on = legal[Math.floor(r() * legal.length)];
      if (on === undefined) break;
      expect(store.press(on.key as ActionKey)).toBeNull();
      store.settleNow();
    }
  }
  throw new Error("no run comes there");
}
const lines = (store: Store<Shape>): readonly string[] => (store.openWay(null), store.wayList()!.list.lines.map((l) => l.says));

// Regression (three players in a game with rules of its own, 2026-12-27): UNDO's list was one line, "Where you were", and in a shop UNDO led back into the fight before it.
it("says in the way back which turn of which fight one stands in, and goes back at a stop to where one came to it", () => {
  const fight = lines(runTo((page) => "at" in page && page.at === "fight" && (page.fight as { readonly turn: number }).turn === 3));
  expect(fight.slice(0, 2)).toEqual(["Turn 3", "Turn 2"]);
  expect(fight).toHaveLength(3);
  expect(fight[2]).toMatch(/^[A-Z].+: from its start$/);
  const shop = runTo((page) => "at" in page && page.at === "shop");
  while (shop.undo());
  expect(shop.obs()!.page).toMatchObject({ at: "shop" });
});

// Regression (players by hand in the same game, 2026-12-27): its CONTINUE said nothing of the run it goes on with, and a run that
// was lost left no word of how far it came.
it("says on the title where the run that waits stands and that it is on Hard, and how far a lost one came", () => {
  const storage = memoryStore(), title = () => testStore({ game: ground, storage }).store;
  runTo((page) => "at" in page && page.at === "fight", "hard", storage);
  expect(render(title())).toMatch(/data-region="goes-on"[^>]*>Act 1, stop \d+, Hard</);
  expect(givesUpQuestion(title().givesUp()!)).toBe("You have a run in act 1 on Hard. Press again to give it up");
  runTo((page) => "at" in page && page.at === "end" && (page as { readonly won: boolean }).won === false, "hard", storage);
  expect(render(title())).toMatch(/Lost on Hard\. It ended in act \d, stop \d+\./);
});
