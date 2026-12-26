// The train's plan as data (DESIGN 6.1; T4's first step): what the mechanic stage decided, from section 12 of
// `docs/yard/last-train/mechanic/synthesis.md` and its promises in 12.2, with what the late notes placed at T4 added
// (LN284 to LN286). It is the one place the checks read the game's plan;
// `mechanic.contract` reads it beside the two modules, `mechanic.scales-said` reads `scalesSaid` against every card's
// words, and `engine.promise-examples` reads `promises`.
//
// Counts are what the plan itself promises and the pack's sizes, read off the rows (content/keys.ts), so that a new card,
// foe, fight or fitting is a row and no number here. The harness's content plan is the target `content.counts` in
// `yard/harness/targets.ts`, and no number of a target is copied here.

import type { Plan } from "../../../packages/lint/src/types.ts";
import { CARDS, BOTTLE_KEYS, CARD_KEYS, FIGHT_KEYS, FITTING_KEYS, FOE_KEYS } from "../content/keys.ts";
import { dataScales } from "../mechanics/train/scales.ts";
import { SCALE_COUNTS } from "../mechanics/types.ts";
import { story } from "./story.ts";

/**
 * Section 12.2's promises in order, then the four the late notes placed here: promise N is `PROMISES[N - 1]`. A test
 * names each by its number ("promise 7"). Promise 2 is worded past 12.2: a lay is an act of the turn, paid for as it is
 * made (mechanics/train/lays.ts), since a card played in the same turn may count it. Promises 20 and 21 are LN284's (a
 * boss's fall, the Berth's form); 22 to 24 are LN286's (a Pick-up at the cap, the back car, The Offer's price), rules A1
 * wires into the run's stops. Promises 1, 4 and 5 name the owner's rules they keep (LN214, LN218, LN215:
 * `engine.promise-examples` holds each such row to a promise that names it; the A1 architect, 2026-12-20).
 */
export const PROMISES = [
  "Every card in hand can be played, or laid on any empty carriage, for the same cost and never less than 1 (LN214).",
  "A card laid is paid for and stands on its carriage, and does nothing until the whistle; until then it can be taken back, with what it cost, unless a card played has counted it. The whistle couples the cards laid and no others.",
  "At the whistle the laid cards couple and each activates once, in carriage order.",
  "A coupled card is out of the draw for the fight and back in the deck after it (LN218).",
  "At each turn's start, after the draw, every coupled carriage activates once, from carriage 1 to the last, and a card a carriage draws lands in this turn's hand (LN215).",
  "A carriage a boarder stands on does not activate. The coupled carriages at the back, as many as the Drag, do not activate.",
  // T5 r1 closed fork chain on `loop`: an activated fire may activate others, and every chain still ends.
  "An activation activates a carriage at that moment; in one chain a card sets a given carriage activating at most once, and a carriage a Coupling Rod activated activates no Coupling Rod.",
  "Heat stays between turns and costs nothing by itself; a spender with too little Heat spends none.",
  "A highball costs 1 energy, runs the whole train again at the whistle, ignores Drag and clears it.",
  "A highball's Cinders, one for every carriage that ran in it, go into the discard pile, and the next hand is real cards. A Cinder costs 1 energy to play, does nothing else by itself and is gone for the fight. The Cinders she has are the hand's and the discard pile's, and what burns them takes the hand's first. A Cinder in the hand as the turn ends burns away and costs 2 health before the foes act. Cinders are gone when the fight ends.",
  "The ash changes nothing of the train: it bills only through the draw pile, an exhaust and a loss of health.",
  // T5 r1 finding 3: a car takes at most what it holds, so a cheap car no longer cancels a hit of any size.
  "A hit on a carriage meets Block; if any of it passes, the carriage takes up to its Hold of it and is destroyed, its card goes to the discard pile, and Daisy takes the rest.",
  "Dead Man's Switch activates every other carriage when it is destroyed, whichever way it leaves the train.",
  "Each of the owner's eight does what his words say when coupled, and its Coupled face reads his words.",
  "No rule or foe's move waits for a numbered turn. What runs down on the screen is only what someone set going: a carriage alight, a Flagged foe.",
  "What the whistle will activate is shown before it is blown, and the whistle activates that.",
  "Lingering earns nothing: Heat, Cinders, Drag and the carriages are gone when the fight ends, and nothing pays for its length.",
  "Every state a foe can drive the train into has an answer the player always holds: Drag, a highball; a boarder, the train's hits; a carriage lost or burned up, its card comes round again; the hook, its carriage's fall; the Company Town's models, an attack played at the Town.",
  "A hidden intent shows once its foe is hit this turn.",
  "Felling a boss ends the fight, and what it brought leaves with it: the Hangman's Hook Car, the Company Town's models. Only the house the Town throws has to be beaten or run into.",
  "The First-Class Berth's card starts each fight coupled on its carriage, beside a whole first hand, so its carriage runs on turn 1.",
  "A Pick-up brings one of two riders and one carriage, to the cap of eight; at the cap money comes with her instead.",
  "From the scene The Back Carriage until the Hangman Express is beaten, the train is a carriage short.",
  "The Devil's offer says which card his bill of sale goes on, and what it takes as Act 3 starts, before it is answered.",
] as const;

/**
 * What each count the train's `scales` names is called on a card (`mechanic.scales-said`): the words a scaler's text
 * says it grows with, and that no other card's text says. The keys are `scales`'s own words (types.ts `SCALE_COUNTS`).
 * A card that spends a fixed 2 Heat says none of them ("Spend 2 Heat to deal 16 damage."), and a scaler says its own at
 * every tier.
 */
const SCALES_SAID: Readonly<Record<(typeof SCALE_COUNTS)[keyof typeof SCALE_COUNTS], string | RegExp>> = {
  [SCALE_COUNTS.heat]: /\bspend (?:all|half) your Heat\b|\bHeat or more, spend it all\b|\bspend your Heat, up to \d+\b|\b(?:double|triple) your Heat\b/i,
  [SCALE_COUNTS.heatAhead]: "if the carriage ahead just generated Heat",
  [SCALE_COUNTS.repeats]: /\bfor each (?:new )?repeat\b|\beach time (?:it|your front carriage) (?:repeats|has (?:repeated|activated)) this turn\b/i,
  [SCALE_COUNTS.drawnPast]: /\bfor each extra card drawn this turn\b|\bwhenever you draw an extra card\b/i,
  [SCALE_COUNTS.named]: "for each carriage a foe is going for",
  [SCALE_COUNTS.cinders]: /\bburn every Cinder you have\b|\bfor each Cinder (?:you have|burned this fight)\b|\bwhenever a Cinder burns\b|\bCinders you play\b/i,
  [SCALE_COUNTS.block]: /\blose (?:all|half) your Block\b|\b(?:double|triple) your Block\b|\bdamage equal to (?:[a-z ]+ )?your Block\b/i,
  [SCALE_COUNTS.cardsPlayed]: /\bfor each card you've played this turn\b|\bwhenever you play a card\b|\bcards? you play each turn\b|\bevery \w+ card you play in a turn\b/i,
  [SCALE_COUNTS.heatMade]: /\bplus (?:twice )?what your train just generated\b|\bfor (?:each|every other) carriage that just generated Heat\b|\bfor each Heat (?:your train just generated|generated this turn)\b/i,
  [SCALE_COUNTS.hits]: /\bfor each carriage that just did damage\b|\bwhenever a carriage deals damage\b|\beach time (?:a|the) carriage (?:ahead )?hits a foe\b/i,
  [SCALE_COUNTS.walls]: /\bfor each carriage that just gained you Block\b/i,
  [SCALE_COUNTS.cows]: /\b(?:a|each|every) cow (?:climbs?|aboard)\b|\b(?:\d+|two) cows (?:climbs?|aboard)\b|\bgains (?:a cow|\d+ cows)\b/i,
  [SCALE_COUNTS.lost]: /\bfor each (?:carriage destroyed this fight|carriage destroyed since your last turn|time it has been destroyed this fight)\b|\beach carriage destroyed since last turn generates\b|\beach time it's destroyed\b|\bwhen(?:ever)? (?:a|another) carriage (?:is destroyed|burns up)\b/i,
  [SCALE_COUNTS.cars]: /\bfor each loaded carriage\b|\bfor each colour\b/i,
  [SCALE_COUNTS.laid]: /\bfor each (?:other )?card coupled this turn\b|\bwhenever you couple (?:a|another) card\b/i,
  [SCALE_COUNTS.hand]: /\bfor each (?:other )?card in your hand\b|\bdiscard your hand\b.*\bthat many cards\b/i,
  [SCALE_COUNTS.drawn]: /\bfor (?:each card|every (?:\d+|three) cards) you've drawn this turn\b|\bwhenever you draw a card\b(?! past)/i,
  [SCALE_COUNTS.energy]: /\bspend all your energy\b|\beach energy you have left\b/i,
  [SCALE_COUNTS.health]: /\bfor every \d+ health you have\b/i,
  [SCALE_COUNTS.money]: /\bfor every \d+ money you have\b/i,
  [SCALE_COUNTS.spent]: /\bHeat you've spent this turn\b|\bwhenever you spend Heat\b/i,
  [SCALE_COUNTS.hurt]: /\bfor each time a foe has hit this fight\b|\bwhenever a foe hits\b|\ba foe takes \d+ damage each time it hits\b/i,
};

export const plan: Plan = {
  source: "yard/games/last-train/bible/plan.ts",
  counts: {
    acts: 3,
    // The recurring cast and the bosses, as the story (bible/story.ts) names them.
    people: story.cast.length,
    bosses: story.cast.filter((p) => p.role === "boss" || p.role === "villain").length,
    archetypes: 4,
    routes: 4,
    // Every card the train's `scales` gives a count.
    scalers: CARD_KEYS.filter((k) => dataScales({ key: k, ...CARDS[k] }).length > 0).length,
    growth: 4,
    promises: PROMISES.length,
    forks: 12,
    // The pack (content/keys.ts), whatever its size: the kinds, the Cinder and the boxcar, the bottles, the foes, the fights, and the fittings.
    cards: CARD_KEYS.length + 2 + BOTTLE_KEYS.length,
    enemies: FOE_KEYS.length,
    encounters: FIGHT_KEYS.length,
    relics: FITTING_KEYS.length,
  },
  mechanics: { defining: "train", risk: "ash" },
  // Section 7: four systems that multiply.
  growth: [
    "the deck: cards taken, bought and removed, each a better carriage than a starter",
    "tiers: a station raises a card a tier, both faces",
    "the train's length: one carriage a Pick-up, three to eight",
    "fittings: bolted on the locomotive, the caboose or a carriage",
  ],
  scalesSaid: SCALES_SAID,
  // Section 8.1: four routes.
  archetypes: ["firebox", "works", "dining", "ash"],
  // 12.1: every service is a stop. Between fights the player stands in the cab (the story's safe place), where the Berth's
  // card is chosen (the train's act between fights).
  hub: ["the cab"],
  promises: [...PROMISES],
};
