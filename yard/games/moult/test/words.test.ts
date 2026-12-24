// "The snail's note is 5 paragraphs long, I read it twice" (a stranger, 2026-12-23). What a foe's rule says on the fight's
// page is read between two cards: two plain sentences at most. What else is true of it stands in the wiki (`more`).

import { expect, it } from "vitest";
import { game } from "../content/index.ts";
import { moreOf } from "../mechanics/beasts.ts";

const LETTERS = 130, SENTENCES = 2;
const foes = Object.values(game.content.enemies);
const sentences = (says: string): number => says.split(/[.!?](?:\s|$)/).filter((s) => s !== "").length;

it("no rule of a foe takes more than two short sentences on the fight's page", () => {
  const rules = foes.flatMap((e) => (e.traits ?? []).map((t) => ({ foe: e.name, says: t.says })));
  expect(rules.length).toBeGreaterThan(100);
  expect(rules.filter(({ says }) => says.length > LETTERS || sentences(says) > SENTENCES)).toEqual([]);
});

it("what was taken off the page is in the wiki", () => {
  const snail = foes.find((e) => (e.id as string) === "wallfish")!;
  expect(moreOf(snail).map((m) => m.name)).toEqual(["Shuts its door", "Smells a moult"]);
});
