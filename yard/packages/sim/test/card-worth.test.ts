// The Beast and Last Train, 13 December 2026: a card or a trophy that acts through its game's own module was worth nothing
// to the player, so no run took one, and every told number of those games was of the starter alone.

import { expect, it } from "vitest";
import type { CardDef, CardId, Game, GameState, Mechanic, RelicDef, RelicId } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import { makeBot, publicModel } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

it("a card or a trophy its module prices is taken, and one it holds for nothing is passed", () => {
  const { defining } = scaffold.rules.mechanics;
  const face = { cost: 1, keywords: [], effect: [{ op: "mech", id: defining.id, ev: "play", n: 0 }] };
  const card = { id: "scaffold_played" as CardId, name: "Played", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face, upgraded: face, mech: { [defining.id]: { key: "played" } } } as unknown as CardDef;
  const [trophy, dud] = ["trophy", "dud"].map((k) => ({ id: `scaffold_${k}` as RelicId, name: k, rarity: "common", passives: { triggers: [], statics: [] } }) as unknown as RelicDef) as [RelicDef, RelicDef];
  const takes = (worth: number, options: object): string => {
    const m: Mechanic = { ...defining, cardWorth: () => worth, relicWorth: (_g, id) => (id === trophy.id ? worth : 0) };
    const { content } = scaffold;
    const game = { ...scaffold, content: { ...content, cards: { ...content.cards, [card.id]: card }, relics: { ...content.relics, [trophy.id]: trophy, [dud.id]: dud } }, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: m } } } as Game;
    const s = newRun(game, { seed: seed(1), difficulty: "regular" });
    const at = { ...s, screen: { screen: "reward", queue: [options], later: [], followUps: [], bossClosed: false } } as unknown as GameState;
    return makeBot(game, { bot: "greedy" }).decide(observe(game, at), publicModel(game, at)).key;
  };
  const cards = { choice: "card", options: [{ card: card.id, upgraded: false }] };
  expect([takes(8, cards), takes(0, cards)]).toEqual([`takeCard:${card.id}`, "skipCard"]);
  for (const options of [[trophy.id, dud.id], [dud.id, trophy.id]]) expect(takes(8, { choice: "eliteRelic", options })).toBe(`takeRelic:${trophy.id}`);
});
