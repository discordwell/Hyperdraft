// Words and names that were taken out of the game for good.

import { expect, test } from "vitest";
import { PARTS } from "../content/cards.ts";
import { tongue } from "../content/index.ts";
import { NAMES, SIGNAL_NAMES } from "../content/names.ts";
import { textOf } from "../fight/words.ts";
import { PEOPLE } from "../story/people.ts";
import { LOOKS } from "../story/people-looks.ts";
import { BOSSES, HARD, SHIPS } from "../story/ships.ts";
import { BOSSES_TOLD, HARD_TOLD, SHIPS_TOLD } from "../story/ships-told.ts";
import { SIGNALS } from "../story/signals.ts";
import { entries, PART_IDS } from "../wiki/pages.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import * as WORDS from "../client/words.ts";

/** What somebody may type into the search stands in a page's text and is never shown. */
const SEARCHED = Object.values(QUESTIONS).flat().flatMap((q) => q.also ?? []).sort((a, b) => b.length - a.length);
const shown = (text: string): string => SEARCHED.reduce((left, words) => left.replace(words, ""), text);
const sentences = (x: unknown): string[] => (typeof x === "string" ? [x] : typeof x === "object" && x !== null ? Object.values(x).flatMap(sentences) : []);
/** All that a player reads: ids are left out, and so is `pic`, which is for whoever paints. */
const said = [
  WORDS, NAMES, SIGNAL_NAMES, PEOPLE, Object.values(LOOKS).map(({ look }) => look), SHIPS, HARD, BOSSES, SHIPS_TOLD, HARD_TOLD, BOSSES_TOLD, SIGNALS,
  Object.values(PARTS).map((p) => [p.name, "own" in p ? [p.own?.name, p.metal?.name] : [], ([null, "own", "metal"] as const).filter((way) => way === null || "own" in p).map((way) => textOf(p, way))]),
  entries().map((e) => [e.title, shown(e.text)]),
].flatMap(sentences).filter((x) => /^[^a-z]| /.test(x));

test.each([
  ["the four peoples before Melk, Bitaxi and Court (2026-12-22)", /[a-z,] (Drawn|Poured|Still|Hollow)\b|\bOrders\b|Holtzmann/],
  ["a kettle or a teapot, in every game (2026-12-24)", /\b(kettles?|tea ?pots?|tea ?urns?|coffee ?pots?|samovars?)\b/i],
  ["shooting, for shields stop what is fast, and a hand of an enemy's, for hands are ours (2026-12-23)", /\b(shots?|shoot(s|ing)?|fires?|fired|firing|slugs?|guns?|cannons?|lobs?|staves?|talons?|claws?|pincers?|grapnels?)\b/i],
])("nowhere stands %s", (_, out) => {
  expect(said.length).toBeGreaterThan(1000);
  expect(said.filter((x) => out.test(x))).toEqual([]);
});

// A way that begins with "Instead, while ..." had stood under the words it was to replace, and the card said two rules for one.
test("a way that says something instead stands in the place of the part's own words, not under them", () => {
  for (const id of PART_IDS) for (const way of ["own", "metal"] as const) expect(tongue.card(id, way).text, `${id} ${way}`).not.toMatch(/[.] Instead\b(?! of)/);
});
