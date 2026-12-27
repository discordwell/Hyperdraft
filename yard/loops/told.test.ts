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
const report = (p: PageRead, plant: readonly string[] = [], text = TEXT): Report =>
  reportOf({
    id: "no-such-game", title: "No Such Game", root: join(import.meta.dirname, "../.."), build: "0", runs: 1, won: 0, missing: [], same: [], wiki: new Map(), silent: [], plant,
    names: { cards: new Set(["rope", "lamp"]), relics: new Set(), foes: new Set(["gull"]), fights: new Set(), hero: "" },
    reads: [{ name: "the quay", how: "", text, page: p, tried: [], ends: [{ act: "end turn", lines: ["Gull hits for 7 and you take 7.", "you lose 7 health, and 13 are left"] }], foes: { e1: "Gull" }, view: {} }],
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

// 2026-12-26: what a foe does in the turns to come stood in its box as pictures with numbers, in 28 of 32 fights, and was dropped as saying nothing.
it("numbers beside pictures are named where the text has them not", () => {
  const r = report(page([box("Gull", "Pecks: 7 damage.\n8\n39\n3", "e1")]));
  expect([lacks(r, "8, 39, 3"), lacks(r, "7 damage")]).toEqual([true, false]);
});

// 2026-12-26: "Take up to 3 cards out of your deck" at a stop passed as told by the line of the shop, and a bet under its foe was named as lacking though it stood there.
it("a line tells of what it is of: another thing's does not, and one under a foe that names nobody does", () => {
  const text = `${TEXT.replace("Hand:", "    The bet: 5 of 18 damage dealt. Met, the next is 36; not met, 11.\nHand:")}\n  shop: Sells five cards and 3 fittings, and takes 1 card out of your deck.`;
  const r = report(page([box("The bend", "Take up to 3 cards out of your deck."), box("Gull", "The bet is 18 damage: 5 dealt so far. Met, the next is 36, and not met 11.", "e1")]), [], text);
  expect([lacks(r, "Take up to 3 cards"), lacks(r, "The bet is 18")]).toEqual([true, false]);
});

// 2026-12-26: "Repeats this turn: 4." was looked for as a 4, which every page has somewhere, and then found on the box of a card that costs 4 and counts repeats.
it("what the text counts is lacking on a page that has only its number, or its words on a card", () => {
  const r = report(page([box("Block", "4"), box("Rope", "4\nDeal 6 damage for each time a card has repeated this turn.")]), [], TEXT.replace("Hand:", "Repeats this turn: 4.\nHand:"));
  expect(r.text.split("## The page lacks")[1]).toContain('"Repeats this turn: 4."');
});

// 2026-12-26: the report gave what one act would do as the words of another, since both lack the same sentence with other numbers.
it("each sentence is quoted with what it is said of", () => {
  const r = report(page([box("Steam up", "52 damage and 13 Block in all."), box("Wide open", "52 damage and 26 Block in all.")]), [], TEXT.replace("Hand:", "The levers: Steam up, Wide open.\nHand:"));
  expect(r.text).toContain('Steam up: "52 damage and 13 Block in all.", Wide open: "52 damage and 26 Block in all."');
});
