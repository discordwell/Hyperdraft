// Bible part 1 section 6.2: twenty-five reward cards, written to prove the
// schema covers them. Unit: noir content (U6) owns the rest of the 100.

import type { CardDef } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, apply, block, damage, draw, drink, face, fill, gainEnergy, ifPaired, scry } from "../dsl.ts";

const subject = { sel: "subject" } as const;

export const rewardCards: readonly CardDef[] = [
  {
    id: cardId("flurry"), name: "Flurry", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "key"],
    base: face(1, [damage(3, { times: 3 })]),
    upgraded: face(1, [damage(4, { times: 3 })]),
  },
  {
    id: cardId("haymaker"), name: "Haymaker", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot"],
    base: face(2, [damage(15)]),
    upgraded: face(2, [damage(20)]),
  },
  {
    id: cardId("knuckle_up"), name: "Knuckle Up", rarity: "uncommon", archetype: "bruiser", type: "skill", symbols: ["boot"],
    base: face(1, [{ op: "gainGrit", n: 2 }], ["exhaust"]),
    upgraded: face(1, [{ op: "gainGrit", n: 3 }], ["exhaust"]),
  },
  {
    id: cardId("bar_brawl"), name: "Bar Brawl", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "lips"],
    base: face(2, [damage(4, { times: 2, target: allEnemies })]),
    upgraded: face(2, [damage(6, { times: 2, target: allEnemies })]),
  },
  {
    id: cardId("dutch_courage"), name: "Dutch Courage", rarity: "rare", archetype: "bruiser", type: "skill", symbols: ["boot"],
    base: face(0, [{ op: "gainGrit", n: { base: 0, per: 1, of: { count: "drunk" } } }], ["exhaust"]),
    upgraded: face(0, [{ op: "gainGrit", n: { base: 0, per: 1, of: { count: "drunk" } } }, gainEnergy(1)], ["exhaust"]),
  },
  {
    id: cardId("canvass"), name: "Canvass", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens", "lips"],
    base: face(1, [scry(4)]),
    upgraded: face(1, [scry(6)]),
  },
  {
    id: cardId("paper_trail"), name: "Paper Trail", rarity: "uncommon", archetype: "legwork", type: "attack", symbols: ["lens", "book"],
    base: face(2, [damage({ base: 0, per: 3, of: { count: "windowSize" } })]),
    upgraded: face(2, [damage({ base: 0, per: 4, of: { count: "windowSize" } })]),
  },
  {
    id: cardId("smoking_gun"), name: "Smoking Gun", rarity: "rare", archetype: "neutral", type: "attack", symbols: ["boot", "lens"],
    base: face(1, [damage(8)], ["both"]),
    upgraded: face(1, [damage(12)], ["both"]),
  },
  {
    id: cardId("bluff"), name: "Bluff", rarity: "common", archetype: "grifter", type: "skill", symbols: ["lips", "lips"],
    base: face(1, [{ op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" }], ["exhaust"]),
    upgraded: face(0, [{ op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" }], ["exhaust"]),
  },
  {
    id: cardId("mark"), name: "Mark", rarity: "uncommon", archetype: "grifter", type: "skill", symbols: ["lips", "key"],
    base: face(1, [apply("bleeding", 4)]),
    upgraded: face(1, [apply("bleeding", 6)]),
  },
  {
    id: cardId("rumor_mill"), name: "Rumor Mill", rarity: "uncommon", archetype: "bridge", type: "skill", symbols: ["lips", "book"],
    base: face(2, [apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies)]),
    upgraded: face(1, [apply("shaken", 2, allEnemies), apply("exposed", 2, allEnemies)]),
  },
  {
    id: cardId("con_artist"), name: "Con Artist", rarity: "rare", archetype: "grifter", type: "habit", symbols: ["lips"],
    base: {
      ...face(2, []),
      passives: { triggers: [{ on: "statusApplied", to: "enemy", when: null, effect: [damage(3, { target: subject })] }], statics: [] },
    },
    upgraded: {
      ...face(1, []),
      passives: { triggers: [{ on: "statusApplied", to: "enemy", when: null, effect: [damage(3, { target: subject })] }], statics: [] },
    },
  },
  {
    id: cardId("every_angle"), name: "Every Angle", rarity: "uncommon", archetype: "grifter", type: "attack", symbols: ["lens", "lips"],
    base: face(1, [damage({ base: 4, per: 4, of: { count: "differentStatusesOn", target: { sel: "chosen" } } })]),
    upgraded: face(1, [damage({ base: 5, per: 5, of: { count: "differentStatusesOn", target: { sel: "chosen" } } })]),
  },
  {
    id: cardId("pick_the_lock"), name: "Pick the Lock", rarity: "common", archetype: "fixer", type: "skill", symbols: ["key"],
    base: face(0, [ifPaired([draw(2)], [draw(1)])]),
    upgraded: face(0, [ifPaired([draw(3)], [draw(2)])]),
  },
  {
    id: cardId("inside_man"), name: "Inside Man", rarity: "common", archetype: "fixer", type: "skill", symbols: ["lens", "key"],
    base: face(1, [block(6), ifPaired([gainEnergy(1)])]),
    upgraded: face(1, [block(9), ifPaired([gainEnergy(1)])]),
  },
  {
    id: cardId("grease_palm"), name: "Grease Palm", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips", "key"],
    base: face(1, [{ op: "spendLimit", delta: 1, lasts: "turn" }, draw(1)]),
    upgraded: face(0, [{ op: "spendLimit", delta: 1, lasts: "turn" }, draw(1)]),
  },
  {
    id: cardId("double_cross"), name: "Double Cross", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "key"],
    base: face(1, [damage(7), ifPaired([damage(7)])]),
    upgraded: face(1, [damage(9), ifPaired([damage(9)])]),
  },
  {
    id: cardId("ace_in_the_hole"), name: "Ace in the Hole", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips", "key"],
    base: face(0, [ifPaired([draw(2)])], ["pocket"]),
    upgraded: face(0, [ifPaired([draw(3)])], ["pocket"]),
  },
  {
    id: cardId("master_plan"), name: "Master Plan", rarity: "rare", archetype: "fixer", type: "habit", symbols: ["key", "key"],
    base: { ...face(2, []), passives: { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] } },
    upgraded: { ...face(1, []), passives: { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] } },
  },
  {
    id: cardId("cross_reference"), name: "Cross-Reference", rarity: "common", archetype: "scholar", type: "skill", symbols: ["lens", "key", "book"],
    base: face(1, [draw(2)]),
    upgraded: face(1, [draw(3)]),
  },
  {
    id: cardId("deduce"), name: "Deduce", rarity: "common", archetype: "scholar", type: "skill", symbols: ["book"],
    base: face(1, [fill(1)], ["exhaust"]),
    upgraded: face(1, [fill(2)], ["exhaust"]),
  },
  {
    id: cardId("theory"), name: "Theory", rarity: "uncommon", archetype: "bridge", type: "attack", symbols: ["boot", "book"],
    base: face(1, [damage({ base: 0, per: 3, of: { count: "differentSymbols", in: "otherCards" } })]),
    upgraded: face(1, [damage({ base: 0, per: 4, of: { count: "differentSymbols", in: "otherCards" } })]),
  },
  {
    id: cardId("eureka"), name: "Eureka", rarity: "rare", archetype: "scholar", type: "habit", symbols: ["book", "book"],
    base: { ...face(1, []), passives: { triggers: [], statics: [{ mod: "hunchBonus", n: 1 }] } },
    upgraded: { ...face(0, []), passives: { triggers: [], statics: [{ mod: "hunchBonus", n: 1 }] } },
  },
  {
    id: cardId("bourbon"), name: "Bourbon", rarity: "common", archetype: "drink", type: "skill", symbols: ["lips"],
    base: face(0, [gainEnergy(2), drink()]),
    upgraded: face(0, [gainEnergy(2), draw(1), drink()]),
  },
  {
    id: cardId("bathtub_gin"), name: "Bathtub Gin", rarity: "uncommon", archetype: "drink", type: "skill", symbols: ["wild"],
    base: face(0, [gainEnergy(3), drink(2)], ["exhaust"]),
    upgraded: face(0, [gainEnergy(3), drink(2)]),
  },
];
