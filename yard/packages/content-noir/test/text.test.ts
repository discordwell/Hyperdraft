// Rendered text equals the text bible part 1 section 6 prints, base and
// upgraded. Units: operations and text (U2) renders; noir content (U6) encodes.

import { describe, expect, it } from "vitest";
import { cardDef, cardId, cardText, conditionText, enemyCount, enemyId, flagId, relicDef, relicId, relicText, upgradeText } from "@yard/core";
import { noir } from "../src/index.ts";

const tc = { game: noir, combat: null };

const CARDS: readonly [string, string, string][] = [
  ["jab", "Deal 6 damage.", "Deal 11 damage."],
  ["duck", "Gain 5 Block.", "Gain 9 Block."],
  ["rough_up", "Deal 9 damage. Apply 1 Exposed.", "Deal 14 damage. Apply 2 Exposed."],
  ["snoop", "Scry 3. Draw 1 card.", "Scry 5. Draw 1 card."],
  ["sweet_talk", "Apply 2 Shaken.", "Apply 3 Shaken."],
  ["shot_of_rye", "Gain 1 energy. Drink.", "Gain 1 energy. Draw 1 card. Drink."],
  ["case_file", "Draw 2 cards.", "Costs 0. Draw 3 cards."],
  ["gumshoe", "Deal 4 damage. Gain 4 Block.", "Deal 7 damage. Gain 7 Block."],
  ["flurry", "Deal 3 damage 4 times.", "Deal 4 damage 4 times."],
  ["haymaker", "Deal 15 damage, plus 3 for each Grit you have. Spent: gain 1 Grit.", "Deal 20 damage, plus 5 for each Grit you have. Spent: gain 1 Grit."],
  ["bar_brawl", "Deal 4 damage to all enemies 3 times.", "Deal 5 damage to all enemies 3 times."],
  ["dutch_courage", "Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust.", "Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Gain 1 energy. Exhaust."],
  ["paper_trail", "Deal 3 damage, plus 2 for each card you have scried this case.", "Deal 3 damage, plus 3 for each card you have scried this case."],
  ["smoking_gun", "Deal 8 damage. Has Both.", "Deal 12 damage. Has Both."],
  ["bluff", "Make an enemy Hesitate. Exhaust.", "Costs 0. Make an enemy Hesitate. Exhaust."],
  ["con_artist", "Each time you apply a status to an enemy, deal 5 damage to it.", "Costs 0. Each time you apply a status to an enemy, deal 5 damage to it."],
  ["every_angle", "Deal 5 damage, plus 5 for each different status on the target.", "Deal 6 damage, plus 6 for each different status on the target."],
  ["pick_the_lock", "Draw 1 card. Paired: draw 2 cards instead.", "Draw 2 cards. Paired: draw 3 cards instead."],
  ["inside_man", "Gain 7 Block. Paired: gain 1 energy.", "Gain 10 Block. Paired: gain 1 energy."],
  // Part 4 section 0 changes the upgrade (cost 0 made a free spend that draws).
  ["master_plan", "Each card you draw is Paired.", "Costs 1. Each card you draw is Paired."],
  ["theory", "Deal 4 damage, and again for each different symbol among the other cards in your hand.", "Deal 5 damage, and again for each different symbol among the other cards in your hand."],
  ["eureka", "Each Hunch gives you 1 more wild.", "Costs 0. Each Hunch gives you 1 more wild."],
  ["bourbon", "Gain 2 energy. Drink.", "Gain 2 energy. Draw 1 card. Drink."],
];

const RELICS: readonly [string, string][] = [
  ["brass_knuckles", "Start each case with 2 Grit."],
  ["pocket_loupe", "Whenever you scry, scry 1 more."],
  ["rap_sheet", "At the start of your turn, if Exposed and Bleeding are each on at least one enemy, gain 1 energy."],
  ["matchbook", "Whenever a card you draw becomes Paired, gain 2 Block."],
  ["little_black_book", "Your book symbols are wild."],
  ["press_card", "At the start of each case, Fill 1."],
  ["hip_flask", "The first Drink card you play in each case adds no Drunk."],
  // Changed for the bill (2026-12-03, part 1 §6.3).
  ["iron_liver", "Attack cards that will miss cost 1 more energy and hit."],
  // Part 4 section 0 changes Drunk 3 to 4 (its drawback cost a non-drinking deck nothing).
  ["gin_mill", "Gain 1 more energy each turn. At the start of each case, your Drunk becomes 5."],
  ["desk_sergeants_ledger", "Your spend limit is 1 higher. Draw 1 fewer card each turn."],
];

describe("card text matches bible part 1 section 6", () => {
  it.each(CARDS)("%s", (id, base, upgraded) => {
    const def = cardDef(noir.content, cardId(id));
    expect(cardText(tc, def, false)).toBe(base);
    expect(upgradeText(tc, def)).toBe(upgraded);
  });
});

describe("relic text matches bible part 1 section 6.3", () => {
  it.each(RELICS)("%s", (id, text) => {
    expect(relicText(tc, relicDef(noir.content, relicId(id)))).toBe(text);
  });
});

describe("a flag's meaning reads as a clause inside a condition", () => {
  it("no final period, and a leading article in lower case (the wiki engineer's finding)", () => {
    // Regression (the words build, 2026-12-09): the table words a meaning to you, and the clause read "if You took".
    expect(conditionText(tc, { cond: "flag", flag: flagId("cufflink"), set: true })).toBe("if you took a cufflink off Mr. Ashworth's desk");
    expect(conditionText(tc, { cond: "flag", flag: flagId("letter_burned"), set: false })).toBe("unless the butler burned the letter");
  });
});

// More than one of a kind reads as a person says it: the line of who comes in read "2 Window Dummys".
it.each([["window_dummy", "2 Window Dummies"], ["hollow_man", "2 Dead Men"], ["goon", "2 Goons"]])("two of %s read %s", (id, says) => {
  expect(enemyCount(tc, enemyId(id), 2)).toBe(says);
});
