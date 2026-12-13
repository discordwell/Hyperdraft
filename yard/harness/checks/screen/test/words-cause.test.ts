// screen.words-at-rest-fight names the content's check where the game's own cards say themselves in more words than a
// card holds (builder B's line for the checker, harness unit HU): the second game's slice failed the screen's words in
// look rounds on cards whose text only its content could shorten, and no fault said so.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../types.ts";
import wordsFight from "../words-at-rest-fight.check.ts";
import wordsWall from "../../../plants/screen/v2-words-wall.plant.ts";
import { cardWordsLong } from "../../../plants/content/card-words-long.plant.ts";
import { game as scaffold } from "../../../scaffold/content/index.ts";
import type { TestRoot } from "./ctx.ts";
import { testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const fixes = async (game: Game): Promise<(string | null)[]> => {
  const made = await wordsWall.make(game, t.ctx);
  const v = await wordsFight.run(game, made.ctx);
  expect(v.state).toBe("fail");
  return [...new Set((v.faults ?? []).filter((f) => f.code !== "screen.words-budget-drift").map((f) => f.fix))];
};

describe("screen.words-at-rest-fight and the cards' own words", () => {
  it("names content.card-words when a card of the game says itself in more than a card holds", async () => {
    const [fix] = await fixes(cardWordsLong(scaffold as unknown as Game));
    expect(fix).toMatch(/content\.card-words/);
    expect(fix).toMatch(/Scaffold Strike|Scaffold/);
  });

  it("asks only the page's mend when every card is short", async () => {
    const [fix] = await fixes(scaffold as unknown as Game);
    expect(fix).not.toMatch(/content\.card-words/);
  });
});
