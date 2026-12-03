// Bible part 4 section 8.1: the archetype relics, four for each of the five
// archetypes. The five samples of part 1 section 6.3 (Brass Knuckles, Pocket
// Loupe, Rap Sheet, Matchbook, Little Black Book) live in ../relics.ts and are
// not repeated here. Text is rendered from this data (core text/render.ts).

import type { Condition, Count, Effect, RelicDef, RelicRarity, StaticMod, Trigger } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, block, draw, gainEnergy } from "../dsl.ts";

function relic(id: string, name: string, rarity: RelicRarity, triggers: readonly Trigger[], statics: readonly StaticMod[] = []): RelicDef {
  return { id: relicId(id), name, rarity, passives: { triggers, statics } };
}

const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const turnOne: Condition = { cond: "turnIs", turn: 1 };
const nextTurn = (...effect: Effect): Effect => [{ op: "delay", effect }];
const spendOneMore: Effect = [{ op: "spendLimit", delta: 1, lasts: "turn" }];

// Bruiser (boot)

export const MOUTHGUARD = relic("mouthguard", "Mouthguard", "common", [
  { on: "statusApplied", to: "player", by: "enemy", when: null, effect: [block(3)] },
]);

export const LEAD_PIPE = relic("lead_pipe", "Lead Pipe", "uncommon", [
  { on: "enemyDefeated", when: null, effect: [{ op: "gainGrit", n: 1 }] },
]);

export const PRIZE_BELT = relic("prize_belt", "Prize Belt", "rare", [
  { on: "enemyDefeated", when: null, effect: spendOneMore },
]);

// Legwork (lens)

export const FIELD_GLASSES = relic("field_glasses", "Field Glasses", "common", [
  { on: "scried", when: null, effect: [{ op: "damage", amount: 2, times: 1, target: allEnemies }] },
]);

export const FLASHLIGHT = relic("flashlight", "Flashlight", "uncommon", [
  { on: "turnEnd", when: atLeast({ count: "windowSize" }, 3), effect: nextTurn(gainEnergy(1)) },
]);

export const BELLBOYS_TIP = relic("bellboys_tip", "Bellboy's Tip", "rare", [], [
  { mod: "endOfTurnKeep", which: "rightmost", to: "drawTop" },
]);

// Grifter (lips)

export const CALLING_CARD = relic("calling_card", "Calling Card", "common", [
  { on: "encounterStart", when: null, effect: [{ op: "applyStatus", status: "exposed", stacks: 1, target: allEnemies }] },
]);

export const SWITCHBLADE = relic("switchblade", "Switchblade", "common", [
  { on: "statusApplied", to: "enemy", status: "bleeding", when: null, effect: [{ op: "damage", amount: 2, times: 1, target: { sel: "subject" } }] },
]);

export const FORGED_WARRANT = relic("forged_warrant", "Forged Warrant", "rare", [
  { on: "turnStart", when: turnOne, effect: [{ op: "changeIntent", target: allEnemies, to: "hesitate" }] },
]);

// Fixer (key)

export const SKELETON_KEY = relic("skeleton_key", "Skeleton Key", "common", [
  { on: "turnStart", when: turnOne, effect: spendOneMore },
]);

export const MARKED_DECK = relic("marked_deck", "Marked Deck", "uncommon", [
  { on: "cardSpent", when: { cond: "paired" }, effect: nextTurn(draw(1)) },
]);

export const SLEEVE_HOLDOUT = relic("sleeve_holdout", "Sleeve Holdout", "rare", [], [
  { mod: "endOfTurnKeep", which: "leftmost", to: "hand" },
]);

// Scholar (book)

export const READING_GLASSES = relic("reading_glasses", "Reading Glasses", "common", [
  { on: "hunch", when: null, effect: [block(4)] },
]);

export const FOUNTAIN_PEN = relic("fountain_pen", "Fountain Pen", "common", [
  { on: "floor", when: null, effect: nextTurn(draw(1)) },
]);

export const INDEX_BOX = relic("index_box", "Index Box", "uncommon", [
  { on: "turnStart", when: atLeast({ count: "differentSymbols", in: "hand" }, 5), effect: [{ op: "giveBoth" }] },
]);

export const archetypeRelics: readonly RelicDef[] = [
  MOUTHGUARD, LEAD_PIPE, PRIZE_BELT,
  FIELD_GLASSES, FLASHLIGHT, BELLBOYS_TIP,
  CALLING_CARD, SWITCHBLADE, FORGED_WARRANT,
  SKELETON_KEY, MARKED_DECK, SLEEVE_HOLDOUT,
  READING_GLASSES, FOUNTAIN_PEN, INDEX_BOX,
];
