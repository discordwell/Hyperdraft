// What the pool of 2026-12-13 asks of this client: a foe whose move Ship's Bell took shows a skip chip, in the plate and
// in the facts the graphics checks hold the screen to, and the new card words are marked with their meaning.

import { expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { textParts } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { game } from "../../content/index.ts";
import { arrange, fight, play } from "../../test/helpers/fight.ts";
import { facts } from "../facts.tsx";
import { glyphs } from "../glyphs.tsx";
import client from "../index.tsx";
import { SKIPS, enemyPlate } from "../table.tsx";

it("shows a skip chip on a foe whose move Ship's Bell took", () => {
  const rung = play(arrange(fight({ deck: ["shipbell", "fold", "fold", "fold", "fold", "fold"], fight: "1_deep" }), { hand: ["shipbell"] }), "shipbell");
  const obs = observe(game, rung);
  if (obs.screen.view !== "encounter") throw new Error(obs.screen.view);
  const chip = { glyph: "lost", n: null, times: 1 };
  expect(enemyPlate(obs.screen.enemies[0]!, null, false).intent).toEqual({ unread: false, chips: [{ ...chip, tip: SKIPS }] });
  expect(facts.figures!(obs as never).find(f => f.figure === "e1")?.intent).toEqual({ unread: false, chips: [chip] });
  expect(glyphs[chip.glyph]).toBeDefined();
});

it("marks Pocket, Exhaust, Temporary and Hesitate with their meaning on a card", () => {
  const marked = (text: string) => textParts(text, client.words.keywords).flatMap(p => (p.t === "keyword" ? [p.keyword.name] : []));
  expect(marked("Pocket. Change an enemy's intent to Hesitate. Exhaust.")).toEqual(["Pocket", "Hesitate", "Exhaust"]);
  expect(marked("Add 2 temporary Flashbulbs to your hand.")).toEqual(["Temporary"]);
  expect(marked("Deal 3 damage once for each card Exhausted this encounter.")).toEqual(["Exhausted"]);
});
