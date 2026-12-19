// The line's plan as data (DESIGN 6.1; T4's first step): what the mechanic stage decided, from section 13 of
// `docs/yard/only-skating/mechanic/synthesis.md` (round 2), with what the late notes placed at T4 added (LN344, LN345).
// It is the one place the checks read the game's plan (`harness/cmd/check.ts` `planPath`): `mechanic.contract` reads
// it beside the two modules, `mechanic.scales-said` reads `scalesSaid` against every card's words, and
// `engine.promise-examples` reads `promises`.
//
// Counts are what the plan itself promises and the probe pack's sizes (13.5; content/keys.ts), which test/plan.test.ts
// holds equal to the pack. The probe holds all three acts, from the story's page and the T3 simulation's foes, so
// T5's forks read whole runs. The game's pool, parts and encounters are A3's and A4's to write here when they write
// them. The harness's content plan is the target `content.counts` in `yard/harness/targets.ts`, and no number of a
// target is copied here.

import type { Plan } from "../../../harness/checks/types.ts";
import { CARD_KEYS, FIGHT_KEYS, FOE_KEYS, PART_KEYS } from "../content/keys.ts";
import { SCALE_COUNTS } from "../mechanics/types.ts";
import { story } from "./story.ts";

/**
 * Section 13.2's promises in order: promise N is `PROMISES[N - 1]`. A test names each by its number ("promise 7").
 * Promise 29's example plays the run policy and the lookahead (LN345).
 */
export const PROMISES = [
  "A trick deals nothing when it is played: it joins the line. Only a landing deals the line's damage.",
  "The end of the turn is one choice: land the line on a foe, or ride on. With nothing in the line the turn just ends.",
  "What the screen shows the landing would deal, before the end of the turn, is what it deals.",
  "A landing counts the line as it lands: a card that reads the line reads all of it, whatever the order of play.",
  "A reader is never of the kind it counts, and no card counts a card the starter holds.",
  "A landing that fells its foe carries on to the next foe standing on its right, then round from the left, through its Block.",
  "A riding line keeps its tricks, and its spin unwinds one half turn each time it comes through their turn.",
  "While the line rides, every hit on her is 2 more for each turn it has ridden, and the intent shows that number.",
  "While the line rides, a hit bigger than the Block she has left is a bail: the whole line is lost and the hit lands as any hit. A line she lands is never at risk.",
  "A grab gives the line Hold. A hit that would bail the line spends one Hold instead, and the line holds through the rest of their turn. Hold ends with the line.",
  "Spin pays at every half turn, a quarter more each. Four half turns, a 720, land at four times, and nothing caps spin.",
  'A 720 landed while she owes lets her oldest debt go, and the gods say "yeah, consequences are for other people." once. If its Bailiff stands, or falls to that landing, he leaves and his gift is hers for good.',
  "A gift works from the moment it is taken and is a debt. Nothing is taken at the gift, and it can always be refused.",
  "A debt lands as a Bailiff: at her next turn after a bail, and at the act's boss, where every one she owes comes in, one a turn, and all still to come when the room would clear. A debt opened in a boss fight brings its Bailiff in as it is opened.",
  "While a Bailiff stands his gift does not work and she is Winded. Beaten, he takes the gift with him and the debt is paid.",
  "A Bailiff is half again bigger, in health and in his hit, for each other debt she owes as he comes in.",
  "No debt outlives the run: the last boss is not beaten while a Bailiff is owed.",
  "`debt` writes none of `line`'s state.",
  "The starter holds no kind, no spin and no Hold.",
  "Lingering earns nothing: a line open when the fight is won is gone, and a fight pays the same however long it ran.",
  "Nothing counts down: no status lasts an announced number of turns, and no rule fires on a turn's number.",
  "No fight is left that she can neither win nor lose: on every turn the line holds a trick she may land it.",
  "`progress` never falls.",
  "No rule forbids a first-turn kill, a boss's included.",
  "The gods' offer stands only at Act 1's stash and at a Rest, and says what it gives and that it is a debt.",
  "A trick of the spot's own kind adds 2 more while the spot is open, and a foe can close it.",
  "Scouting a second time in a turn takes all three cards.",
  "While she owes, a turn of theirs that takes her health leaves her Winded on her next turn: one card fewer. Winded is one status and never takes a second card.",
  "The offer always lists Walk on. Any number of the gifts shown may be taken. The menu lists first what the module's weighing answers, and nothing once the offer is ended.",
  "No foe's hit grows unless its own intent's words say so; the only other thing that raises a hit is Ridden.",
] as const;

/**
 * What each count the line's `scales` names is called on a card (13.7; `mechanic.scales-said`): the words a reader's
 * text says it grows with, at every tier, and that no other card's text says. The keys are `scales`'s own words
 * (types.ts `SCALE_COUNTS`); the words unit words every reader to these.
 */
const SCALES_SAID: Readonly<Record<(typeof SCALE_COUNTS)[keyof typeof SCALE_COUNTS], string | RegExp>> = {
  [SCALE_COUNTS.grinds]: "for each grind in the line",
  [SCALE_COUNTS.flips]: "for each flip in the line",
  [SCALE_COUNTS.ridden]: "for each turn the line has ridden",
  [SCALE_COUNTS.spinning]: "if the line is spinning",
  [SCALE_COUNTS.kinds]: "for each kind of trick in the line",
  [SCALE_COUNTS.bails]: "if your line has bailed this fight",
  [SCALE_COUNTS.gifts]: "for each gift of the gods you have",
};

/**
 * The forks as T5 closed them (runs/only-skating/results/T5/r1/p1/triage.md and fixer.md): each fork's arm and the
 * numbers it closed on, read with the selective drafter on 200 paired dev seeds (about eight runs won either way is
 * noise). Every closed arm is the pack's tuning as it stands (content/index.ts `tuning.mech`), so the pack already plays
 * it; `open` names the forks left open, each with its variant and what settles it.
 */
export const FORKS = {
  // 2026-12-14, T5 r1: closed on `four` (built). Partners 2.66 against `curve`'s 2.37, against routes.line; `curve`
  // misses the line and gives fewer wins to routes other than the 720.
  "step-720": { arm: "four" },
  // 2026-12-14, T5 r1: closed on `half` (built). Spin decks land 2.74 720s a run under `half`, 2.56 under `turn`;
  // other decks 0.25 on both: `turn` lowers the spin decks and not the rest.
  unwind: { arm: "half" },
  // 2026-12-14, T5 r1: OPEN, variant `standing`. After the weighing read the fork (finding 5): owes weighed 163, never
  // 170, always 6; standing weighed 163, never 166, always 1. Neither arm puts weighed over never beyond noise, so the
  // fork's measure cannot tell them apart until the offer does (finding 4).
  // 2026-12-14, T5 r2: still OPEN. On the owes arm, 200 dev seeds: weighed 164 to 166, never 166 to 174, always 4 to 12
  // over three tunings of the offer (runs/only-skating/results/T5/r2/p0/fixer.md); weighed still does not beat never.
  "letoff-when": { arm: null, variant: "standing", settles: "the letoff-when chunks on both arms once weighed beats never beyond noise on either arm" },
  // 2026-12-14, T5 r1: closed on `small` (built). Weighed against never: small 37 and 38, round1-flat 36 and 37,
  // round1-rise 29 and 34; no arm beats never, and a freed gift dealt dead costs round1 3.6 health a fight to small's 1.75.
  "gift-size": { arm: "small" },
  // 2026-12-14, T5 r1: closed on `winded` (built). Winded on 17.8% of owed turns; hit on 18.8% of them, against 27%
  // with breath off: she covers to keep her breath. Weighed 37 and 38 against hard-fight's 39 and 37.
  breath: { arm: "winded" },
  // 2026-12-14, T5 r1: closed on `gifts` (built). She rides on 8.6% of turn ends on both arms; `energy` moves neither
  // the share nor the parties, and its extra wins all come through the 720.
  "ride-pays": { arm: "gifts" },
  // 2026-12-14, T5 r1: closed on its cut. The Held Line read 2.18 (spent) and 1.83 (grabs) against routes.line, and
  // random hands with Hang On 0 of 48 on both. The `held` count goes (LN353); Hang On reads the turns the line has
  // ridden, the count Crooked Grind, Trench Wheels and Air read beside it. The fork leaves bible/forks.json.
  "hold-reader": { arm: "cut" },
  // 2026-12-14, T5 r1: closed on `six` (built). Partners 2.55 and 2.55 (dev, confirm) under six, 2.68 and 2.69 under
  // seven; both clear, and six is nearer the line.
  "quick-line": { arm: "six" },
  // 2026-12-14, T5 r1: closed on `flat` (built). A grown deck loses to its smaller self in one cell of fifteen, by one
  // run of 40; growth pays already (+4.93 fights a run for the table drafter).
  "draw-grows": { arm: "flat" },
  // 2026-12-14, T5 r1: closed on `all` (built). From full health: none 0.95, one 0.91, two 0.98 (all), 0.96 (draw-one).
  "scout-twice": { arm: "all" },
  // 2026-12-14, T5 r1: closed on `weighed` (built). The lookahead refuses 91%, 89% and 69% of offers by act; no
  // searching player takes nearly every gift, so `unasked` is not the game's (LN319, LN322).
  offer: { arm: "weighed" },
} as const;

export const plan: Plan = {
  source: "yard/games/only-skating/bible/plan.ts",
  counts: {
    acts: 3,
    // The recurring cast and the bosses, as the story (bible/story.ts) names them.
    people: story.cast.length,
    bosses: story.cast.filter((p) => p.role === "boss" || p.role === "villain").length,
    archetypes: 4,
    routes: 4,
    // 13.5: Pop Out, Roll Away, Hang On, Late Flip, Mixtape, Everybody Falls, Owe It.
    scalers: 7,
    growth: 4,
    promises: PROMISES.length,
    // 13.3's ten and the offer's arms (LN318, LN323, LN348), less hold-reader, closed at T5 on its cut: bible/forks.json.
    forks: 10,
    // The probe pack (content/keys.ts): section 8's 31 cards and 12 parts; the simulation's foes of three acts and the
    // story's page of fights with its three bosses.
    cards: CARD_KEYS.length,
    relics: PART_KEYS.length,
    enemies: FOE_KEYS.length,
    encounters: FIGHT_KEYS.length,
  },
  mechanics: { defining: "line", risk: "debt" },
  // Section 6: four systems that multiply, each with how it is reached (LN325, LN327).
  growth: [
    "the deck: a route's tricks and readers, picked from three or bought",
    "fixes: a card a tier up at a Rest, in place of resting",
    "board parts: what covers a line, winds spin or lifts a limit, behind a hard fight or one of two",
    "the gods' gifts: standing powers, each a debt she may leave",
  ],
  scalesSaid: SCALES_SAID,
  // Section 7: four routes; the Held Line joins when fork hold-reader closes for it.
  archetypes: ["long-line", "seven-twenty", "quick-line", "bargain"],
  // 13.1: where the gods' offer stands.
  hub: ["Act 1's stash", "a Rest"],
  promises: [...PROMISES],
};
