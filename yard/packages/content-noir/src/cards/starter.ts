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

export const starterCards: readonly CardDef[] = [
  {
    id: JAB, name: "Jab", rarity: "starter", archetype: "starter", type: "attack", symbols: ["boot"],
    base: face(1, [damage(6)]),
    upgraded: face(1, [damage(12)]),
  },
  {
    id: DUCK, name: "Duck", rarity: "starter", archetype: "starter", type: "skill", symbols: ["key"],
    base: face(1, [block(5)]),
    upgraded: face(1, [block(10)]),
  },
  {
    id: ROUGH_UP, name: "Rough Up", rarity: "starter", archetype: "starter", type: "attack", symbols: ["boot"],
    base: face(2, [damage(9), apply("exposed", 1)]),
    upgraded: face(2, [damage(14), apply("exposed", 3)]),
  },
  {
    id: SNOOP, name: "Snoop", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lens"],
    base: face(1, [scry(3), draw(1)]),
    upgraded: face(1, [scry(5), draw(2)]),
  },
  {
    id: SWEET_TALK, name: "Sweet Talk", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lips"],
    base: face(1, [apply("shaken", 2)]),
    upgraded: face(1, [apply("shaken", 5)]),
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
    upgraded: face(1, [damage(8), block(7)]),
  },
];

export const starterDeck: readonly CardId[] = [JAB, JAB, DUCK, DUCK, ROUGH_UP, SNOOP, SWEET_TALK, SHOT_OF_RYE, CASE_FILE, GUMSHOE];
