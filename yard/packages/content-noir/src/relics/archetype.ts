// Bible part 4 section 8.1: the archetype relics, four for each of the five
// archetypes, in the section's table order. Brass Knuckles, Pocket Loupe, Rap
// Sheet, Matchbook and Little Black Book are part 1 section 6.3's samples.
// Text is rendered from this data (core text/render.ts).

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

export const BRASS_KNUCKLES = relic("brass_knuckles", "Brass Knuckles", "common", [
  { on: "encounterStart", when: null, effect: [{ op: "gainGrit", n: 1 }] },
]);

export const MOUTHGUARD = relic("mouthguard", "Mouthguard", "common", [
  { on: "statusApplied", to: "player", by: "enemy", when: null, effect: [block(3)] },
]);

// The maintainer's ruling 13, 2026-12-04: "Nothing grows the player without bound inside a fight. Per-kill relics (Lead
// Pipe, Prize Belt) fed by an elite's returning wave reach Grit 17 by turn 12. Each gets a cap or a once-a-turn limit in
// its words." Lead Pipe stops at 4 Grit; Prize Belt raises the spend limit to 3 at most, about once a turn.
export const LEAD_PIPE = relic("lead_pipe", "Lead Pipe", "uncommon", [
  { on: "enemyDefeated", when: { cond: "compare", of: { count: "statusStacks", status: "grit", target: { sel: "player" } }, atMost: 3 }, effect: [{ op: "gainGrit", n: 1 }] },
]);

export const PRIZE_BELT = relic("prize_belt", "Prize Belt", "rare", [
  { on: "enemyDefeated", when: { cond: "compare", of: { count: "spendLimit" }, atMost: 2 }, effect: spendOneMore },
]);

// Legwork (lens)

export const POCKET_LOUPE = relic("pocket_loupe", "Pocket Loupe", "common", [], [{ mod: "scryBonus", n: 1 }]);

export const FIELD_GLASSES = relic("field_glasses", "Field Glasses", "common", [
  { on: "scried", when: null, effect: [{ op: "damage", amount: 2, times: 1, target: allEnemies }] },
]);

export const FLASHLIGHT = relic("flashlight", "Flashlight", "uncommon", [
  { on: "turnEnd", when: atLeast({ count: "windowSize" }, 3), effect: nextTurn(gainEnergy(1)) },
]);

// tune-fights (2026-12-06): an elite's relic must be worth its fight (the maintainer's ruling 23). Putting the rightmost
// card back on the draw pile every turn was worth -1.7 a STAND-IN bench fight and -1.2 HP over Act 1 (the expert's 24
// leaving builds; 150 dev runs): it stopped the deck cycling. The bellboy tips you off: a fuller first hand.
export const BELLBOYS_TIP = relic("bellboys_tip", "Bellboy's Tip", "rare", [
  { on: "turnStart", when: turnOne, effect: [draw(2)] },
]);

// Grifter (lips)

export const CALLING_CARD = relic("calling_card", "Calling Card", "common", [
  { on: "encounterStart", when: null, effect: [{ op: "applyStatus", status: "exposed", stacks: 1, target: allEnemies }] },
]);

export const SWITCHBLADE = relic("switchblade", "Switchblade", "common", [
  { on: "statusApplied", to: "enemy", status: "bleeding", when: null, effect: [{ op: "damage", amount: 2, times: 1, target: { sel: "subject" } }] },
]);

export const RAP_SHEET = relic("rap_sheet", "Rap Sheet", "uncommon", [
  { on: "turnStart", when: { cond: "statusesOnEnemies", statuses: ["exposed", "shaken", "bleeding"] }, effect: [gainEnergy(1)] },
]);

export const FORGED_WARRANT = relic("forged_warrant", "Forged Warrant", "rare", [
  { on: "turnStart", when: turnOne, effect: [{ op: "changeIntent", target: allEnemies, to: "hesitate" }] },
]);

// Fixer (key)

export const MATCHBOOK = relic("matchbook", "Matchbook", "common", [
  { on: "cardDrawnPaired", when: null, effect: [block(2)] },
]);

// tune-fights (2026-12-06): 2 more on turn 1 (was 1): at 1 it was worth 0.5 a bench fight, inside the noise of a relic
// that does nothing; the key opens a case's first step at once.
export const SKELETON_KEY = relic("skeleton_key", "Skeleton Key", "common", [
  { on: "turnStart", when: turnOne, effect: [{ op: "spendLimit", delta: 2, lasts: "turn" }] },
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

export const LITTLE_BLACK_BOOK = relic("little_black_book", "Little Black Book", "rare", [], [{ mod: "symbolIsWild", symbol: "book" }]);

export const archetypeRelics: readonly RelicDef[] = [
  BRASS_KNUCKLES, MOUTHGUARD, LEAD_PIPE, PRIZE_BELT,
  POCKET_LOUPE, FIELD_GLASSES, FLASHLIGHT, BELLBOYS_TIP,
  CALLING_CARD, SWITCHBLADE, RAP_SHEET, FORGED_WARRANT,
  MATCHBOOK, SKELETON_KEY, MARKED_DECK, SLEEVE_HOLDOUT,
  READING_GLASSES, FOUNTAIN_PEN, INDEX_BOX, LITTLE_BLACK_BOOK,
];
