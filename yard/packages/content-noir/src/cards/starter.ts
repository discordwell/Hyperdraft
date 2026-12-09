// Bible part 1 section 6.1: the starter deck (10 cards, 12 symbols).
// Unit: noir content (U6).

import type { CardDef, CardId } from "@yard/core";
import { cardId } from "@yard/core";
import { apply, block, damage, draw, drink, face, gainEnergy, scry } from "../dsl.ts";

export const JAB = cardId("jab");
export const DUCK = cardId("duck");
export const ROUGH_UP = cardId("rough_up");
export const SNOOP = cardId("snoop");
export const SWEET_TALK = cardId("sweet_talk");
export const SHOT_OF_RYE = cardId("shot_of_rye");
export const CASE_FILE = cardId("case_file");
export const GUMSHOE = cardId("gumshoe");

// The one tuning's dial (2026-12-08, BRIEF 5.19, the owner: "Two-card upgrades are already very powerful. Making the
// starting card upgrades double their effects is only adding fuel to that fire"): no upgraded face doubles its base.
// Extra loose's Study made Jab 6 to 12, Duck 5 to 10, Gumshoe's damage 4 to 8, Snoop's draw 1 to 2, Sweet Talk 2 to 5 and
// Rough Up's Exposed 1 to 3; each moves the least that stops the doubling (Jab+ 11, Duck+ 9, Gumshoe+ 7, Snoop+ draws 1,
// Sweet Talk+ 3, Rough Up+ 2 Exposed). Kept, since they do not double: Rough Up+'s 14, Gumshoe+'s 7 Block, Snoop+'s Scry
// 5 and Case File+ (costs 0, draws 3). Measured on the expert's Act 1 decks, -2.0 HP a fight against extra loose; loose's
// plain step cost them 8.1 (notes/one-tuning-design.md 3.3).
export const starterCards: readonly CardDef[] = [
  {
    id: JAB, name: "Jab", rarity: "starter", archetype: "starter", type: "attack", symbols: ["boot"],
    base: face(1, [damage(6)]),
    upgraded: face(1, [damage(11)]),
  },
  {
    id: DUCK, name: "Duck", rarity: "starter", archetype: "starter", type: "skill", symbols: ["key"],
    base: face(1, [block(5)]),
    upgraded: face(1, [block(9)]),
  },
  {
    id: ROUGH_UP, name: "Rough Up", rarity: "starter", archetype: "starter", type: "attack", symbols: ["boot"],
    base: face(2, [damage(9), apply("exposed", 1)]),
    upgraded: face(2, [damage(14), apply("exposed", 2)]),
  },
  {
    id: SNOOP, name: "Snoop", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lens"],
    base: face(1, [scry(3), draw(1)]),
    upgraded: face(1, [scry(5), draw(1)]),
  },
  {
    id: SWEET_TALK, name: "Sweet Talk", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lips"],
    base: face(1, [apply("shaken", 2)]),
    upgraded: face(1, [apply("shaken", 3)]),
  },
  {
    id: SHOT_OF_RYE, name: "Shot of Rye", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lips"],
    base: face(0, [gainEnergy(1), drink()]),
    upgraded: face(0, [gainEnergy(1), draw(1), drink()]),
  },
  {
    id: CASE_FILE, name: "Case File", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lens", "book"],
    base: face(1, [draw(2)]),
    upgraded: face(0, [draw(3)]),
  },
  {
    id: GUMSHOE, name: "Gumshoe", rarity: "starter", archetype: "starter", type: "attack", symbols: ["lens", "key"],
    base: face(1, [damage(4), block(4)]),
    upgraded: face(1, [damage(7), block(7)]),
  },
];

export const starterDeck: readonly CardId[] = [JAB, JAB, DUCK, DUCK, ROUGH_UP, SNOOP, SWEET_TALK, SHOT_OF_RYE, CASE_FILE, GUMSHOE];
