// What `told.ts` takes as said by both a page and its text, and what it names. Language models judge a game by the text:
// a gap that is not named is a rule they never hear of.

import { join } from "node:path";
import { expect, it } from "vitest";
import type { Box, PageRead } from "./told-page.ts";
import { type Report, reportOf } from "./told-report.ts";
import { changesOf } from "./told-silent.ts";

const TEXT = `== Screen ==
The Quay, turn 3
You: Energy 2, Block 0
Enemies:
  Gull: health 30/40, Block 0, Hungry (It eats a card each turn); intends Pecks: 7 damage
Hand:
  Rope #1 (1): Deal 6 damage.
Draw pile: 4 (4 unseen). Discard: 2.
Actions:
  1. play Rope #1 -> Gull
  2. end turn
Deck (7):
  Lamp #2 (2): At the start of your next turn, gain 9 Block.
Words:
  tide: The water is back every 3 turns.`;

const box = (title: string, text: string, figure: string | null = null): Box => ({ title, text: `${title}\n${text}`, on: "", stands: { region: "fight", figure, tip: title }, opens: false, how: "right click", thing: null });
const page = (boxes: readonly Box[], shut: PageRead["shut"] = []): PageRead => ({ kind: "fight", said: [], boxes, shut, openers: [], parts: [], foretold: [], wiki: [] });
const report = (p: PageRead, plant: readonly string[] = []): Report =>
  reportOf({
    id: "no-such-game", title: "No Such Game", root: join(import.meta.dirname, "../.."), build: "0", runs: 1, won: 0, missing: [], same: [], wiki: new Map(), silent: [], plant,
    names: { cards: new Set(["rope", "lamp"]), relics: new Set(), foes: new Set(["gull"]), hero: "" },
    reads: [{ name: "the quay", how: "", text: TEXT, page: p, tried: [], ends: [{ act: "end turn", lines: ["Gull hits for 7 and you take 7.", "you lose 7 health, and 13 are left"] }], foes: { e1: "Gull" }, view: {} }],
  });
const lacks = (r: Report, words: string): boolean => r.text.split("## The page lacks")[0]!.split("\n").some((l) => l.startsWith("- page:") && l.split(" | text:")[0]!.includes(words));

// 2026-12-25: a report that cries over the same fact in other words is not read, and one that takes another number for it is believed.
it("the same fact in other words is no gap, and another number is one", () => {
  const r = report(page([box("Gull", "Next, Pecks: 7 damage.", "e1"), box("You", "End the turn now and 13 are left."), box("Then", "Pecks: 12 damage, and it eats a card each turn.", "e1")]));
  expect([lacks(r, "7 damage"), lacks(r, "13 are left"), lacks(r, "12 damage")]).toEqual([false, false, true]);
});

// 2026-12-25: a sign under the hero passed as told, since a card in the deck says the same sentence of what it would do.
it("what is so now is not told by a card in the deck, nor by a rule with the same number in it", () => {
  const r = report(page([box("The lamp is lit", "At the start of your next turn, gain 9 Block.", "player"), box("The tide", "Back in 3 turns.")]));
  expect([lacks(r, "The lamp is lit"), lacks(r, "gain 9 Block"), lacks(r, "Back in 3 turns")]).toEqual([true, true, true]);
});

// 2026-12-25: a page whose boxes stay shut has nothing that the text could lack.
it("a page of which something could not be opened is not called whole", () => {
  const stands = { region: "fight", figure: null, tip: "Tide" };
  expect([report(page([box("Gull", "It eats a card each turn.", "e1")])).whole, report(page([box("Gull", "It eats a card each turn.", "e1")], [{ title: "Tide", line: "", stands }])).whole, report(page([])).whole]).toEqual([true, false, false]);
});

// 2026-12-25: what was planted in the page's side has to come out, or a clean report says nothing.
it("a sentence planted in the page's side is named", () => {
  expect(lacks(report(page([]), ["The Gull is afraid of 5 lamps."]), "afraid of 5 lamps")).toBe(true);
});

// 2026-12-25: `try` said "Nothing would change" of a card that sets an alarm, and careful players left it in the hand.
it("what an act changes is named, and what every act does is not", () => {
  const after = TEXT.replace("intends Pecks: 7 damage", "intends Pecks: 4 damage").replace("You: Energy 2", "You: Energy 1").replace("  Rope #1 (1): Deal 6 damage.\n", "").replace("Discard: 2", "Discard: 3").replace("Hand:", "The lamp is lit: You gain 9 Block next turn.\nHand:");
  expect([changesOf(TEXT, after, [2, 1]), changesOf(TEXT, TEXT.replace("Energy 2", "Energy 1"), [2, 1])]).toEqual([[`Gull: "intends Pecks: 7 damage" is then "intends Pecks: 4 damage"`, `"The lamp is lit: You gain 9 Block next turn."`], []]);
});
