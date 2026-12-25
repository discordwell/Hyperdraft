import { expect, test } from "vitest";
import { cardsAfter } from "../../../packages/run/src/parts/offers.ts";
import { engine } from "../client/engine.ts";
import { MEETS, book } from "../content/index.ts";

// Asked for on 12-24: whoever plays for the first time meets the keys one would know this game by.
test("in somebody's first run they are among the first three keys offered", () => {
  for (let seed = 0; seed < 12; seed++) expect(cardsAfter(book, engine.newRun({ seed, difficulty: "regular", variant: null }, { runs: 0, stays: [] }), "fight", 3).map((c) => c.id)).toEqual(expect.arrayContaining([...MEETS]));
});
