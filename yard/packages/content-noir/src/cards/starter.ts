// Bible part 1 section 6.1: the starter deck (10 cards, 12 symbols).
// Unit: noir content (U6).

import type { CardDef, CardId } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, damage, draw, drink, face, gainEnergy, scry, shows } from "../dsl.ts";

export const JAB = cardId("jab");
export const DUCK = cardId("duck");
export const ROUGH_UP = cardId("rough_up");
export const SNOOP = cardId("snoop");
export const SWEET_TALK = cardId("sweet_talk");
export const SHOT_OF_RYE = cardId("shot_of_rye");
export const CASE_FILE = cardId("case_file");
export const GUMSHOE = cardId("gumshoe");

// The owner, 2026-12-08 (BRIEF 5.19): "Two-card upgrades are already very powerful. Making the starting card upgrades
// double their effects is only adding fuel to that fire": no upgraded face here doubles its base's numbers. Each does
// something else instead: Jab comes back to the hand, Duck pays its energy back, Sweet Talk shows a wild.
export const starterCards: readonly CardDef[] = [
  {
    id: JAB, name: "Jab", rarity: "starter", archetype: "starter", type: "attack", symbols: ["boot"],
    base: face(1, [damage(6)]),
    upgraded: face(1, [damage(8), { op: "comeBack", to: "hand" }]),
  },
  {
    id: DUCK, name: "Duck", rarity: "starter", archetype: "starter", type: "skill", symbols: ["key"],
    base: face(1, [block(5)]),
    upgraded: face(1, [block(7), { op: "delay", effect: [gainEnergy(1)] }]),
  },
  {
    id: ROUGH_UP, name: "Rough Up", rarity: "starter", archetype: "starter", type: "attack", symbols: ["boot"],
    base: face(2, [damage(9), apply("exposed", 1)]),
    upgraded: face(2, [damage(9, { target: allEnemies }), apply("exposed", 1, allEnemies)]),
  },
  {
    id: SNOOP, name: "Snoop", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lens"],
    base: face(1, [scry(3), draw(1)]),
    upgraded: face(1, [scry(3), { op: "draw", n: 1, free: true }], ["onceATurn"]),
  },
  {
    id: SWEET_TALK, name: "Sweet Talk", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lips"],
    base: face(1, [apply("shaken", 2)]),
    upgraded: shows(["lips", "wild"], face(1, [apply("shaken", 2)])),
  },
  {
    id: SHOT_OF_RYE, name: "Shot of Rye", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lips"],
    base: face(0, [gainEnergy(1), drink()]),
    upgraded: face(0, [gainEnergy(1), draw(1), drink()]),
  },
  {
    id: CASE_FILE, name: "Case File", rarity: "starter", archetype: "starter", type: "skill", symbols: ["lens", "book"],
    base: face(1, [draw(2)]),
    upgraded: face(0, [draw(3)], ["onceATurn"]),
  },
  {
    id: GUMSHOE, name: "Gumshoe", rarity: "starter", archetype: "starter", type: "attack", symbols: ["lens", "key"],
    base: face(1, [damage(4), block(4)]),
    upgraded: face(1, [damage(7), block({ base: 0, per: 1, of: { count: "dealt" } })]),
  },
];

export const starterDeck: readonly CardId[] = [JAB, JAB, DUCK, DUCK, ROUGH_UP, SNOOP, SWEET_TALK, SHOT_OF_RYE, CASE_FILE, GUMSHOE];
