// Bible part 4 section 2: the 13 Legwork (lens) reward cards, in the section's
// table order. Canvass and Paper Trail are part 1's samples.
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): a scry that pays in
// Grit and damage, and Block from the window. The window's 3 is 2 where it is legwork's identity, not a cap for safety:
// at 2, one Snoop opens it, so the window pays sooner. Dead to Rights is uncommon.

import type { CardDef, Condition, Count, Passives } from "@yard/core";
import { cardId } from "@yard/core";
import { allEnemies, block, damage, draw, face, gainEnergy, scry } from "../dsl.ts";

const window: Count = { count: "windowSize" };
const windowHolds = (n: number): Condition => ({ cond: "compare", of: window, atLeast: n });

const longWayRound: Passives = { triggers: [{ on: "scried", when: null, effect: [draw(1)] }], statics: [] };
// 2026-12-06, BRIEF 5.10 (a power that spikes in every deck, with no narrow condition): Legwork's Demon Form, fed by the
// deck's own action. In Ahead of the Story's rare slot (0 of 52 offers taken by the expert on Hard).
const deadToRights: Passives = { triggers: [{ on: "scried", when: null, effect: [{ op: "gainGrit", n: 2 }] }], statics: [] };
// 2026-12-06, BRIEF 5.10 (the owner on narrow conditions: "you have to have the right conditions for it to be good"):
// Case Board, Telegraphed and Cross-Check ask for 3, which Snoop's own Scry 3 opens, not 4.
const caseBoard: Passives = { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1, when: windowHolds(2) }] };

export const legworkCards: readonly CardDef[] = [
  {
    id: cardId("canvass"), name: "Canvass", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens", "lips"],
    base: face(1, [scry(4)]),
    upgraded: face(1, [scry(6)]),
  },
  {
    id: cardId("shoe_leather"), name: "Shoe Leather", rarity: "common", archetype: "legwork", type: "attack", symbols: ["lens"],
    base: face(1, [damage(7), scry(2)]),
    upgraded: face(1, [damage(9), scry(3)]),
  },
  {
    id: cardId("peephole"), name: "Peephole", rarity: "common", archetype: "legwork", type: "skill", symbols: ["wild"],
    base: face(0, [scry(2)]),
    upgraded: face(0, [scry(3)]),
  },
  {
    id: cardId("stakeout"), name: "Stakeout", rarity: "common", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(1, [block({ base: 4, per: 2, of: window })]),
    upgraded: face(1, [block({ base: 5, per: 3, of: window })]),
  },
  {
    id: cardId("paper_trail"), name: "Paper Trail", rarity: "uncommon", archetype: "legwork", type: "attack", symbols: ["lens", "book"],
    // 2026-12-06, BRIEF 5.10 (scaling): it grows with every card the deck has dug through this fight (the multiply
    // design). On the window (3 a card, 2 energy) it was a dead end: the window is drawn from every turn and stays small.
    base: face(1, [damage({ base: 3, per: 2, of: { count: "scriedThisEncounter" } })]),
    upgraded: face(1, [damage({ base: 3, per: 3, of: { count: "scriedThisEncounter" } })]),
  },
  {
    id: cardId("follow_the_trail"), name: "Follow the Trail", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lens"],
    base: face(2, [draw({ base: 0, per: 1, of: window })]),
    upgraded: face(1, [draw({ base: 0, per: 1, of: window })]),
  },
  {
    id: cardId("tip_off"), name: "Tip-Off", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lips", "key"],
    base: face(0, [draw(2), { op: "topdeck", n: 2 }]),
    upgraded: face(0, [draw(3), { op: "topdeck", n: 2 }]),
  },
  {
    id: cardId("dragnet"), name: "Dragnet", rarity: "uncommon", archetype: "legwork", type: "attack", symbols: ["lens"],
    base: face(2, [damage(5, { target: allEnemies }), scry(3)]),
    upgraded: face(2, [damage(7, { target: allEnemies }), scry(4)]),
  },
  {
    id: cardId("long_way_round"), name: "Long Way Round", rarity: "uncommon", archetype: "legwork", type: "habit", symbols: ["book", "wild"],
    base: { ...face(1, []), passives: longWayRound },
    upgraded: { ...face(0, []), passives: longWayRound },
  },
  {
    id: cardId("eyes_open"), name: "Eyes Open", rarity: "uncommon", archetype: "legwork", type: "skill", symbols: ["lips"],
    // The upgrade asked a window of 5 and so was worse than the base in a window of 4 (act1-rulings 15: the upgraded face
    // is never worse at any state); both ask the same (2026-12-06, BRIEF 5.10 on narrow conditions): 2, as Case Board's.
    base: face(1, [scry(3), { op: "if", cond: windowHolds(2), then: [gainEnergy(1)], else: [] }]),
    upgraded: face(1, [scry(4), { op: "if", cond: windowHolds(2), then: [gainEnergy(1)], else: [] }]),
  },
  {
    id: cardId("dead_to_rights"), name: "Dead to Rights", rarity: "uncommon", archetype: "legwork", type: "habit", symbols: ["lens"],
    base: { ...face(1, []), passives: deadToRights },
    upgraded: { ...face(0, []), passives: deadToRights },
  },
  {
    id: cardId("crime_scene"), name: "Crime Scene", rarity: "rare", archetype: "legwork", type: "skill", symbols: ["key", "book"],
    base: face(1, [{ op: "topdeck", n: 5 }, scry(5), draw(5)], ["exhaust"]),
    upgraded: face(0, [{ op: "topdeck", n: 5 }, scry(5), draw(5)], ["exhaust"]),
  },
  {
    id: cardId("case_board"), name: "Case Board", rarity: "rare", archetype: "legwork", type: "habit", symbols: ["lens", "book"],
    base: { ...face(2, []), passives: caseBoard },
    upgraded: { ...face(1, []), passives: caseBoard },
  },
];
