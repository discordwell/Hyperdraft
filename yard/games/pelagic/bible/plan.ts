// The fall's plan as data (DESIGN 6.1; T4's first step; the T4 architect, round 1, 2026-12-19): what the mechanic stage
// decided, from section 14 of docs/yard/pelagic/mechanic/synthesis.md and its promises in 14.2, with what the late notes
// placed at T4 added. It is the one place the checks read the game's plan (`harness/cmd/check.ts` `planPath`):
// `mechanic.contract` reads it beside the two modules, `mechanic.scales-said` reads `scalesSaid` against every card's
// words, and `engine.promise-examples` reads `promises`.
//
// Counts are what the plan itself promises and the probe pack's sizes (14.5, content/keys.ts), which test/plan.test.ts
// holds equal to the pack. The harness's content plan is the target `content.counts` in `yard/harness/targets.ts`, and
// no number of a target is copied here.

import type { Plan } from "../../../harness/checks/types.ts";
import { BOSS_KEEPSAKES, FIGHTS, FOES, KEEPSAKE_POOL, SLICE, STARTER_KINDS, STATUSES_SHOWN } from "../content/keys.ts";
import { COLOURS, SCALE_COUNTS } from "../mechanics/types.ts";
import type { ScaleCount } from "../mechanics/types.ts";

/**
 * Section 14.2's promises in order, then one the late notes placed here: promise N is `PROMISES[N - 1]`. A test names
 * each by its number ("promise 7"). Promise 31 is LN2017's (every game: an effect that says it marks everything also
 * marks what arrives after it), as it bears on the fall's lasting rules.
 */
export const PROMISES = [
  "One source a turn is laid from the hand; each source gives one mana of its colour every turn; unspent mana is gone at the turn's end.",
  "A cost's coloured part is paid only by that colour, and a card that cannot be played says which colour is short.",
  "The hand is kept between turns; above eight cards (seven from Act 3) the extra are spent at the turn's end, in a spend step after End turn, the ones Maren picks and then the newest; a draw draws nothing while ten cards are in the hand.",
  "A follower stays on the floor, six at most a side. The turn it joins it may guard or wait and cannot strike, eat or tend.",
  "Each ready follower takes one order a turn; a follower not named waits.",
  "Whatever dies in a fight, on either side, puts its printed toughness, at most 3, into the fall, and Rich N more; a body swallowed by Gape leaves nothing.",
  "Eating taps a follower and takes up to 2; eaters eat in the order they joined; each food is +1/+1 until the fight ends; Gulp N eats as it strikes, before any kin blocks, without tapping; Survive is what a follower does as her next turn starts, having lived through the hunt's.",
  "The hunt eats after you: a kin grows +1/+1 a food, the hunter's strikes grow 1 a food, a Grow adds to the hunter's Grown, and nothing heals in a fight.",
  "A kin that struck or ate is tapped and cannot block; an untapped one blocks by the rule on the screen, whatever it shows; and the blocks drawn before the turn ends are the blocks that happen.",
  "A guard takes the strike it was set against; several may meet one strike, smallest first by size; Through carries the rest to Maren; a guard deals its power back to a kin and never to the hunter.",
  "Damage on followers and kin wears off before your next turn; the hunter's wounds stay.",
  "The hunter at 0 wins the fight and its kin flee, whatever wounded it; an empty deck takes the spent pile, never a source on the floor, and never loses.",
  // Bold's place (the owner, 2026-12-21: Bold removed; "Maybe after N turns fish start scaling?").
  "A fight that runs long: from turn 20 the hunter Grows 1 as each of Maren's turns starts, shown in its Grown and in every strike it shows; a fight played to win ends before then, and a wall that held it breaks.",
  // The Bite's place (removed with Bold, 2026-12-21). The owner, 2026-12-21: "All followers gain Gulp 2."
  "A keyword a keepsake or a card gives is that keyword, read wherever the keyword is read: Hollow Stone gives every follower Gulp 2, and one with a larger Gulp keeps the larger; Picked Bones gives each +1 Rich and Glass Bottle the first to die +3, added to the Rich it has; a card that eats now without tapping says it gulps, and Jawbone feeds that gulp as it feeds a strike's.",
  // The owner, 2026-12-21: the game never uses a player's ability for her, and ink is stronger (the ink's designer's
  // form, its bill as the ink's check measured it; T4's ink stays a switch, `INK_AS_BUILT`).
  "Ink: once a turn, as she ends it, by her choice alone (the game never inks for her); after the first ink of a fight the hunt's strikes in its next turn do nothing to Maren or her followers, after each later one they are halved, rounded down, on all of them; the screen shows what reaches her and who dies before End turn.",
  "The nth ink of a fight costs 2 x (n - 1) health by `loseHp` as her next turn starts, and no draw, so the first is free; never below 1 health, shown on its button; an ink is refused when her health less the halved shown strikes would not stay above its bill.",
  "Ink changes nothing of the fall and runs no member of it: it bills only through the draw, `loseHp` and a status on Maren.",
  "The fall, every grown body and the inks are gone when the fight ends, and nothing pays for a fight's length.",
  // F15 (2026-12-21, the owner asked the game to fix the draw: "Mana screw (and mana flood) aren't fun").
  "The fight opens on six cards, two or three of them sources, then draws two a turn; the draw never leaves her without a source, or without a follower or a trick, while her deck holds one; cards a look left on top come first.",
  "The button sets the count and colours of basic sources from the deck's spells by the research's rule and says its answer in one line, naming a colour it leaves short; a change by hand stands, and the line then reads what is held against the answer. It is offered wherever the deck changes.",
  // The T4 fixer (2026-12-19), from 14.2's "every offer ... the shop always shows one card of a colour the deck lacks":
  // core's shop draws its cards unweighted until the trunk's shop shelves land (LN2068a), so the promise says the offers
  // that lean now. The shop's half (its 2, 2, 1 and the card of a missing colour, F12) is the content to set then.
  "A fight's card offer, a hard fight's take, a prize's card and an Unknown's pick lean to the deck's colours by their stated weight and never to nothing; an Unknown gives a card only for a card given up or at the cleaners' price.",
  "Vent takes food from the fall and the hunter takes 4 for each; the Vent Keeper vents only what your side put down this turn.",
  "Shoal: +1 power for each other Shoal striker.",
  "A dark hunter's strike shows its number once the floor glows this round; nothing else is hidden.",
  "Every state the hunt can drive the floor into has an answer the player holds: a wall of kin, strikers that kill the kin and cards that wound past them; a full fall under an Eat, eating first; an empty floor, ink.",
  "No card of the first pool aims at one of Maren's followers: a card that helps one says on its face which it picks, by size.",
  "A practised card does something its plain form does not.",
  "Every Pelagic card carries `pocket`, and the hand is kept by it alone, with no keepsake.",
  "A laid source's card stands in the exhausted pile while the source is on the floor, and `standing` names it.",
  "The floor holds six followers a side, in two rows; the kit fills it to six and the rest join as places open.",
  // LN2017 (2026-12-19, the late notes placed at T4): kept as worded there.
  "A rule that says it marks every follower or every foe marks one that joins after it: a lasting rule is read where it is used, never stamped as a body joins.",
] as const;

/**
 * What each count the fall's `scales` names is called on a card (14.6; `mechanic.scales-said`): the words a card's text
 * says it grows with, and that no other card's text says. The keys are `scales`'s own words (types.ts `SCALE_COUNTS`).
 * A card that puts a fixed 3 into the fall grows with nothing and says none of them ("Put 3 into the fall.").
 */
const SCALES_SAID: Readonly<Record<ScaleCount, string | RegExp>> = {
  [SCALE_COUNTS.fall]: /\bvent the whole fall\b|\bdouble the fall\b/i,
  [SCALE_COUNTS.food]: /\bvent \d+\b|\bgulp \d+\b|\bgulps? up to \d+\b/i,
  [SCALE_COUNTS.putDown]: "as much as you put down this turn",
  [SCALE_COUNTS.gulpBites]: /\byour followers with Gulp get \+\d+\/\+\d+ for each food they eat\b/i,
  [SCALE_COUNTS.shoalStriking]: /\bShoal\.|\bShoal strikers\b/i,
  [SCALE_COUNTS.shoal]: "for each Shoal follower you have",
  [SCALE_COUNTS.inks]: "for each ink this fight",
};

export const plan: Plan = {
  source: "yard/games/pelagic/bible/plan.ts",
  counts: {
    acts: 3,
    colours: COLOURS.length,
    // 14.5: the slice's 56, beside the starter's 5 kinds and the 3 basic sources (the fry has no card).
    cards: SLICE.cards + STARTER_KINDS.length + COLOURS.length,
    // 14.5: the slice's 20 keepsakes and the two bosses' own.
    relics: KEEPSAKE_POOL + BOSS_KEEPSAKES.length,
    // 14.5: 20 hunters (17 fights and the three bosses) and 6 kinds of kin.
    enemies: FOES.length,
    encounters: FIGHTS.length,
    bosses: FIGHTS.filter((f) => f.tier === "boss").length,
    statuses: STATUSES_SHOWN.length,
    growth: 6,
    archetypes: 4,
    // 8.1: four lines, of which three are claimed as routes (Ink is a package, 17 item 2).
    routes: 3,
    // 14.6: the eleven cards that state a count, beside every Shoal follower by its keyword.
    scalers: 11,
    promises: PROMISES.length,
    // 14.3's fourteen less F3 `bold` and F13 `bite-price`, dropped with Bold and Maren's Bite (the owner, 2026-12-21),
    // and F15 `draw`.
    forks: 13,
    // 14.4: the counts on a fight's screen, beside the chassis's health and Block (Bold's dropped, 2026-12-21).
    counts: 5,
  },
  mechanics: { defining: "fall", risk: "ink" },
  // Section 7: six systems, three inside a fight and three across the run.
  growth: [
    "sources: one laid a turn, each a mana of its colour every turn",
    "the floor: followers that stay, six a side",
    "grown: each food eaten from the fall is +1/+1 till the fight ends",
    "the deck: cards taken, bought and cleaned out; the basic sources set by the button",
    "practice: a practised card does something more",
    "keepsakes: each changes one rule of the fall, Shoal, Vent or ink",
  ],
  scalesSaid: SCALES_SAID,
  // 8.1 and 14.1: Ink is listed as the fourth line and is not yet a route.
  archetypes: ["shoal", "gorge", "vent", "ink"],
  // 14.1: the Gang page (basic sources and the button); the Rest, the cleaners, the Treasure and the Unknowns are stops.
  hub: ["the Gang page"],
  promises: [...PROMISES],
};
