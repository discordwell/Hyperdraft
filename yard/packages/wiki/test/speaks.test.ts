// What a piece's own words say it goes with (src/speaks.ts). The owner, 2026-12-28 (BRIEF 5.237): a thing on offer shows "how
// many cards in your deck interact with it", and "make sure that you're not relying on the feature": what the words do not
// name is for the player to find out.

import { expect, it } from "vitest";
import type { GameTerm } from "../src/registry.ts";
import { compileTerms } from "../src/registry.ts";
import type { Piece } from "../src/speaks.ts";
import { goTogether, namesCards } from "../src/speaks.ts";

const word = (id: string, name: string): GameTerm => ({ id, name, kind: "keyword", short: "It does a thing.", page: [], rules: [], makes: [], reads: [] });
const terms = compileTerms({ game: "g", terms: [word("moss", "Moss"), word("rust", "Rust"), { ...word("crack", "Crack"), forms: ["Cracks?", "Cracked"] }], names: ["Tin Cup"] }, "Stub");
const card = (text: string, type = "skill", cost = 1): Piece => ({ name: "A Card", card: "a-card", text, type, cost });
const thing = (text: string): Piece => ({ name: "A Thing", text });

it.each([
  ["names the kind of card it is", "Attacks deal 4 more damage.", card("Deal 6 damage.", "attack"), true],
  ["names another kind", "Attacks deal 4 more damage.", card("Draw 2 cards."), false],
  ["names what it costs", "Attacks that cost 2 or more hit twice.", card("Deal 9 damage.", "attack", 2), true],
  ["names another cost", "Attacks that cost 2 or more hit twice.", card("Deal 6 damage.", "attack", 1), false],
  ["waits for what it gives", "Whenever you gain Moss, draw a card.", card("Gain 5 Moss."), true],
  ["gives what it counts", "Start each fight with 4 Moss.", card("Deal damage equal to your Moss.", "attack"), true],
  ["names it", "Tin Cup costs 0.", { ...card("Draw 2 cards."), name: "Tin Cup" }, true],
  ["gives the same as it does", "Gain 3 Moss.", card("Gain 5 Moss."), false],
  ["counts the player's, and it gives the foe some", "Heal for your Rust.", card("Apply 2 Rust to a foe."), false],
  ["goes past it", "Your first hit each turn goes past Moss.", card("Gain 5 Moss."), false],
  ["names nothing it has", "At the start of each fight, draw 2 more cards.", card("Gain 5 Moss."), false],
  // Found by the lead of a game who had read all of its pieces through, 2026-12-28.
  ["is hit past his own", "A hit that gets past your Moss draws a card.", card("Gain 5 Moss."), false],
  ["sells one word for another", "Spend 3 Rust to Crack every foe.", card("Crack a foe for 2 turns."), false],
  ["waits for its own end", "When this thing is Cracked, draw a card.", card("Crack this card."), false],
  ["waits for its own end, and it can bring that", "When this thing is Cracked, draw a card.", card("Crack your last card."), true],
  ["speaks of one other card alone", "Tin Cup costs you 1 for every 10 Moss.", card("Gain 5 Moss."), false],
  ["waits for what it orders", "Draw a card after a Crack.", card("Crack twice."), true],
  ["counts what is so already", "Each jar Cracked this fight heals 1.", card("Crack your last card."), true],
  ["hits one harder that is so already", "Hits deal 6 to a Cracked foe.", card("Crack every foe."), true],
  ["waits for the first to do so", "The first card to Crack each turn draws a card.", card("Crack your last card."), true],
])("a thing that %s", (_, says, its, together) => {
  expect(goTogether(terms, thing(says), its)).toBe(together);
  expect(goTogether(terms, its, thing(says)), "seen from the other side").toBe(together);
});

it("a thing that names a kind of card says so where there is none of them yet, and one that names no kind says nothing", () => {
  expect([thing("Attacks deal 4 more damage."), thing("Whenever you gain Moss, draw a card."), thing("Heal 6 after each fight.")].map((p) => namesCards(terms, p))).toEqual([true, false, false]);
});
