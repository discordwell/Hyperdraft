// Bible part 4 section 8.1: the archetype relics, six for each of the five
// archetypes (four, and two the doubled pool added), in the section's table
// order. Brass Knuckles, Pocket Loupe, Rap Sheet, Matchbook and Little Black
// Book are part 1 section 6.3's samples. Text is rendered from this data
// (core text/render.ts).
//
// Extra loose's numbers (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"), the game's one tuning
// since 2026-12-08 (BRIEF 5.19; notes/tune-extra-loose.notes.md has each number's step from loose): the relics that
// feed a system feed it more, and the Flashlight's window is 2 (legwork.ts).

import type { Amount, Condition, Count, Effect, RelicDef, RelicRarity, StaticMod, Sym, Trigger } from "@yard/core";
import { THROUGH_BLOCK, relicId } from "@yard/core";
import { allEnemies, apply, block, damage, draw, gainEnergy } from "../dsl.ts";

function relic(id: string, name: string, rarity: RelicRarity, triggers: readonly Trigger[], statics: readonly StaticMod[] = []): RelicDef {
  return { id: relicId(id), name, rarity, passives: { triggers, statics } };
}

const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const turnOne: Condition = { cond: "turnIs", turn: 1 };
const nextTurn = (...effect: Effect): Effect => [{ op: "delay", effect }];
const spendOneMore: Effect = [{ op: "spendLimit", delta: 1, lasts: "turn" }];
/** Form F2 of the doubled pool: "Whenever you spend a boot card" (a wild counts, rule 2). */
const spends = (has: Sym, effect: Effect): Trigger => ({ on: "cardSpent", when: { cond: "subjectHas", has }, effect });
/** `base`, and n for each card in your window. */
const perWindow = (n: number, base = 0): Amount => ({ base, per: n, of: { count: "windowSize" } });
const differentSpent: Count = { count: "differentSymbols", in: "spent" };

// Bruiser (boot)

export const BRASS_KNUCKLES = relic("brass_knuckles", "Brass Knuckles", "common", [
  { on: "encounterStart", when: null, effect: [{ op: "gainGrit", n: 2 }] },
]);

export const MOUTHGUARD = relic("mouthguard", "Mouthguard", "common", [
  { on: "enemyAttacked", when: THROUGH_BLOCK, effect: [{ op: "gainGrit", n: 1 }] },
  { on: "statusApplied", to: "player", by: "enemy", when: null, effect: [block(3)] },
]);

// 2026-12-06, BRIEF 5.10 (no cap kept only for safety): Lead Pipe's stop at 4 Grit (ruling 13) is gone. Grit dies with
// the fight (rule 97), so kills farmed in a room that keeps sending people pay only inside it, by ending it sooner; the
// spikes design measured no fight longer with it uncapped. Prize Belt keeps its cap, which guards a real loop: with
// kills that refill, the spend limit would climb without end.
export const LEAD_PIPE = relic("lead_pipe", "Lead Pipe", "uncommon", [
  { on: "enemyDefeated", when: null, effect: [{ op: "gainGrit", n: 2 }] },
]);

/** In its own words, the engine's sentence for the stop at 3 being as long again as the rest. */
export const PRIZE_BELT: RelicDef = {
  ...relic("prize_belt", "Prize Belt", "rare", [
    { on: "enemyDefeated", when: null, effect: [draw(1), { op: "if", cond: { cond: "compare", of: { count: "spendLimit" }, atMost: 2 }, then: spendOneMore, else: [] }] },
  ]),
  says: "When an enemy falls or flees on your turn, draw 1 card, and you may spend 1 more, up to 3.",
};

export const FIGHT_CARD = relic("fight_card", "Fight Card", "common", [
  { on: "enemyDefeated", when: null, effect: [apply("exposed", 2, allEnemies)] },
]);

export const STEEL_TOES = relic("steel_toes", "Steel Toes", "uncommon", [spends("boot", [damage(3, { target: allEnemies })])]);

// Legwork (lens)

export const POCKET_LOUPE = relic("pocket_loupe", "Pocket Loupe", "common", [
  { on: "turnStart", when: turnOne, effect: [{ op: "giveBoth" }] },
], [{ mod: "scryBonus", n: 1 }]);

export const FIELD_GLASSES = relic("field_glasses", "Field Glasses", "common", [
  { on: "scried", when: null, effect: [{ op: "damage", amount: 3, times: 1, target: allEnemies }] },
]);

export const FLASHLIGHT = relic("flashlight", "Flashlight", "uncommon", [
  { on: "turnStart", when: turnOne, effect: [{ op: "turnUp", n: 3 }] },
  { on: "turnEnd", when: atLeast({ count: "windowSize" }, 2), effect: nextTurn(gainEnergy(1)) },
]);

// tune-fights (2026-12-06): an elite's relic must be worth its fight (the maintainer's ruling 23). Putting the rightmost
// card back on the draw pile every turn was worth -1.7 a STAND-IN bench fight and -1.2 HP over Act 1 (the expert's 24
// leaving builds; 150 dev runs): it stopped the deck cycling. The bellboy tips you off: a fuller first hand.
export const BELLBOYS_TIP = relic("bellboys_tip", "Bellboy's Tip", "rare", [
  { on: "turnStart", when: turnOne, effect: [draw(2)] },
]);

export const MONOCLE = relic("monocle", "Monocle", "common", [spends("lens", nextTurn(draw(1)))]);

/** Form F4 of the doubled pool: a trigger on your own Grit prints "Whenever you gain Grit". */
export const RANGE_FINDER = relic("range_finder", "Range Finder", "uncommon", [
  { on: "encounterStart", when: null, effect: [{ op: "gainGrit", n: 1 }] },
  { on: "statusApplied", to: "player", status: "grit", when: null, effect: [damage(perWindow(2, 3), { target: allEnemies })] },
]);

// Grifter (lips)

export const CALLING_CARD = relic("calling_card", "Calling Card", "common", [
  { on: "encounterStart", when: null, effect: [{ op: "applyStatus", status: "exposed", stacks: 2, target: allEnemies }] },
]);

export const SWITCHBLADE = relic("switchblade", "Switchblade", "common", [
  { on: "encounterStart", when: null, effect: [apply("bleeding", 2, allEnemies)] },
  { on: "statusApplied", to: "enemy", status: "bleeding", when: null, effect: [{ op: "damage", amount: 3, times: 1, target: { sel: "subject" } }] },
]);

// 2026-12-06, BRIEF 5.10 (narrow conditions): the two statuses that pay in damage, not all three, the narrowest
// condition in the game (tune-damage-census).
export const RAP_SHEET = relic("rap_sheet", "Rap Sheet", "uncommon", [
  { on: "encounterStart", when: null, effect: [apply("exposed", 1, allEnemies), apply("bleeding", 1, allEnemies)] },
  { on: "turnStart", when: { cond: "statusesOnEnemies", statuses: ["exposed", "bleeding"] }, effect: [gainEnergy(1)] },
]);

export const FORGED_WARRANT = relic("forged_warrant", "Forged Warrant", "rare", [
  { on: "turnStart", when: turnOne, effect: [{ op: "changeIntent", target: allEnemies, to: "hesitate" }] },
]);

export const PARTY_LINE = relic("party_line", "Party Line", "common", [spends("lips", [apply("shaken", 1, allEnemies)])]);

export const DOSSIER = relic("dossier", "Dossier", "uncommon", [
  // On turn 2, when they first swing (Tuning.firstInWait): a Shaken put on them as they walk in is spent by then.
  { on: "turnStart", when: { cond: "turnIs", turn: 2 }, effect: [apply("shaken", 1, allEnemies)] },
  { on: "statusApplied", to: "enemy", status: "shaken", when: null, effect: [damage(perWindow(2, 3), { target: { sel: "subject" } })] },
]);

// Fixer (key)

// A find, not a thing every shop has (2026-12-23): it saves 8.3 ±5.3 health of a hard fight that costs 17.5, more than any
// other of the ten asked, and its 2 Block are what a player notices.
export const MATCHBOOK = relic("matchbook", "Matchbook", "uncommon", [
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

export const TWO_HEADED_COIN = relic("two_headed_coin", "Two-Headed Coin", "common", [
  { on: "cardDrawnPaired", when: null, effect: [apply("bleeding", 1, allEnemies)] },
]);

/** The black eye is the point: what a blow took off you goes back to the one who threw it, twice over. */
export const SHINER = relic("shiner", "Shiner", "uncommon", [
  { on: "enemyAttacked", when: null, effect: [{ op: "damage", amount: { base: 0, per: 2, of: { count: "tookFromYou" } }, times: 1, target: { sel: "subject" } }] },
]);

// Scholar (book)

export const READING_GLASSES = relic("reading_glasses", "Reading Glasses", "common", [
  { on: "turnEnd", when: null, effect: [block({ base: 0, per: 2, of: differentSpent })] },
]);

export const FOUNTAIN_PEN = relic("fountain_pen", "Fountain Pen", "common", [
  { on: "floor", when: null, effect: nextTurn(draw(1)) },
]);

// Kept at all 5 (tune-cards, 2026-12-06): its condition has a job other than safety. 4 shows on most hands of any deck, so
// at 4 it is a free play-and-spend every turn, a cracking engine; the case side keeps its multipliers and needs no more
// (BRIEF 5.8: cracking stays easier than fighting, not trivial).
export const INDEX_BOX = relic("index_box", "Index Box", "uncommon", [
  {
    on: "turnStart", when: null,
    effect: [
      { op: "if", cond: { cond: "compare", of: { count: "differentSymbols", in: "hand" }, atMost: 3 }, then: [draw(1)], else: [] },
      { op: "if", cond: atLeast({ count: "differentSymbols", in: "hand" }, 5), then: [{ op: "giveBoth" }], else: [] },
    ],
  },
]);

export const LITTLE_BLACK_BOOK = relic("little_black_book", "Address Book", "rare", [], [{ mod: "symbolIsWild", symbol: "book" }]);

export const INK_BLOTTER = relic("ink_blotter", "Ink Blotter", "common", [
  { on: "turnEnd", when: atLeast(differentSpent, 3), effect: [apply("bleeding", 2, allEnemies)] },
]);

export const POLICE_GAZETTE = relic("police_gazette", "Police Gazette", "rare", [
  { on: "turnStart", when: turnOne, effect: [{ op: "hunch" }] },
  { on: "hunch", when: null, effect: [damage(perWindow(4, 6), { target: allEnemies })] },
]);

export const archetypeRelics: readonly RelicDef[] = [
  BRASS_KNUCKLES, MOUTHGUARD, LEAD_PIPE, PRIZE_BELT, FIGHT_CARD, STEEL_TOES,
  POCKET_LOUPE, FIELD_GLASSES, FLASHLIGHT, BELLBOYS_TIP, MONOCLE, RANGE_FINDER,
  CALLING_CARD, SWITCHBLADE, RAP_SHEET, FORGED_WARRANT, PARTY_LINE, DOSSIER,
  MATCHBOOK, SKELETON_KEY, MARKED_DECK, SLEEVE_HOLDOUT, TWO_HEADED_COIN, SHINER,
  READING_GLASSES, FOUNTAIN_PEN, INDEX_BOX, LITTLE_BLACK_BOOK, INK_BLOTTER, POLICE_GAZETTE,
];
