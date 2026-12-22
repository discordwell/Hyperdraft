// The plan as data (DESIGN 6.1; T4's first step), from section 11 of `docs/yard/only-skating/mechanic/synthesis.md`
// (T3 round 5), with what the late notes placed at T4 settle (LN649 to LN652) and the owner's rules bound to
// `engine.promise-examples` named in the promises that keep them (LN262, LN263). The T4 architect, round 4, 2026-12-20.
//
// It is the one place the checks read the game's plan (`harness/cmd/check.ts` `planPath`): `mechanic.contract` reads it
// beside the two modules, `mechanic.scales-said` reads `scalesSaid` against every card's words, and
// `engine.promise-examples` reads `promises` (promise N is `PROMISES[N - 1]`; a test names each by its number).
//
// Counts are what the plan promises and the probe pack's sizes (11.7; content/keys.ts), which test/plan.test.ts holds
// equal to the pack. The plan's fourth act is counted; the content holds three until ask T2-fourth-act gives core a
// fourth, and the Last Park is built and fought in tests meanwhile. No number of a target in `yard/harness/targets.ts`
// is copied here.

import type { Plan } from "../../../harness/checks/types.ts";
import { CARD_KEYS, FIGHT_KEYS, FOE_KEYS, PART_KEYS } from "../content/keys.ts";
import { SCALE_COUNTS, type ReaderCount } from "../mechanics/types.ts";
import { story } from "./story.ts";

/**
 * Section 11.2's promises in order: the shared core (1 to 42), the session arm (43 to 48), the codex arm (49 to 53).
 * Changed from the page, each on a late note: 7 counts an empty turn (LN652); 19 and 24 name the owner's rules they keep
 * (LN263, LN262); 32 is worded by arm (LN649).
 */
export const PROMISES = [
  // The shared core.
  "A card deals nothing when it is played: it joins the line. Only a landing deals the line's damage.",
  "The end of a turn is one choice: land the line on a foe, or ride on. A landing needs a card in the line; with none she can only stay on.",
  "What the Land button shows a landing would deal, item by item, is what it deals.",
  "What the Ride on button shows their turn would take (the closing-in hit, their hits, the Grip spent or the wipe-out, the symbols decay takes, a god trick held or ended) is what happens.",
  "A landing that fells its foe carries on to the next foe on its right, then round from the left, through its Block.",
  "Riding never loses the line: every card's points stay, and only decay takes symbols.",
  "Every turn she ends without landing, an empty turn included, they close in: one more hit of 2, then 4, 8, 16, doubling for each turn since her last landing. Only a landing sets it back.",
  "While a line rides, a turn of theirs that takes her health spends 1 Grip, and one Grip covers the whole turn. With no Grip she wipes out: 4 more health and one energy less next turn, and the line is kept.",
  "Each Hands symbol played gives 1 Grip. Decay never takes Grip and no feat reads it.",
  "After a turn she rides, the bar loses one symbol of each kind it holds, less what her flips save. Points never decay.",
  "The line's multiplier works on the points of tricks only; a plain card's points add after. It is spin's figure, with 0.25 more for each symbol on the bar and 0.5, 1 or 2 more for two, three or four kinds (LN665, LN666).",
  "Four spins on the bar when she lands is a 720: the landing takes the arm's jump.",
  "Ride with four grinds leading and her Block does not fall at her next turn's start: Last Rail.",
  "Ride with four Hands leading and the closing-in hit is held, its count still doubling: Dead Hang. Everything held lands when she rides without Hands leading, or lands with a foe still standing. A landing that ends the fight pays none of it.",
  "Ride with four flips leading and nothing comes off the bar that turn, by decay or by a foe: Four Under.",
  "A ride gets one riding god trick at most, the lead kind's: four or more of a kind and more of it than of any other.",
  "A landing with four or more of one kind and no other kind above two is a fifth harder for each other kind on the bar: the signature line.",
  "A reader counts symbols other cards put on the bar, never its own, and no reader counts a plain card. The starter holds one weak trick of each kind and nothing else that prints a symbol (LN661).",
  "The feats by act: an Ultimate or a Hat Trick in Act 1, the 4x4 in Act 2, the Emperor's Own Groove in Acts 3 and 4. One feat lets one debt go, a double in one line two, a triple three, each feat's symbols counted apart: a big enough trick lets her skip what the gods' power would cost (LN263).",
  "A debt asks the feat of the act she is in when she pays.",
  "In Act 1 a feat that has let a debt go lets no other go this run. Feats of one landing are judged together.",
  "The line under the bar says what the settlement will do: one function makes both.",
  'When a debt goes by a feat the gods say "yeah, consequences are for other people."',
  "The gods' offer stands at Act 1's stash, at a Rest and at the pump room: two blessings she does not hold, of any god. She may take any of those shown, two an act and eight a run at most, and each one taken is a debt that costs her later (LN262). Walk on is always listed, and moving on refuses.",
  "A Bailiff never takes a blessing away.",
  "A Bailiff collects in his god's coin: the Carver's hits half again as hard; a hit of the Scab's first rots half her Block; a hit of the Kick's that gets through stops her flips saving that turn; a hit of the Catch's that gets through takes 1 Grip. No debt takes a symbol or a point off the line.",
  "`debt` writes none of `line`'s state.",
  "No debt outlives the run: what is owed at the last fight comes in there.",
  "A spot gives its kinds' bonuses: spin's step a third and two thirds past the 720; 3 Block for each grind symbol played; each flip saves one more; each Grip takes 1 off the closing-in hit. The Ultimate bonus: the second trick of a kind in a turn puts one more symbol of it.",
  "Velvet's health stops at 1. The hit that takes her down carries nothing through her.",
  "Hit at 1, the Receiver comes out at full health in the same fight.",
  "Skate with her is listed only while the line holds the 8x4 and Scuff would hold eight blessings free and clear after this landing's feats: in the session arm in place of the landing that would put Velvet to 1, in the codex arm while Velvet stands at 1. Choosing it wins the fight with the secret ending.",
  "The run's first selection is three parts drawn at random, of which she takes one, with the gods' first offer beside them.",
  "A fight's coin is drawn from a range, more for a hard fight and more again for a boss.",
  "The shop sells seven cards, two of them sold only there, three parts and one removal she can back out of.",
  "A fix changes a card's cost, its symbols or its clause, never a number alone.",
  "Lingering earns nothing: a fight pays the same however long it ran, and no reward reads a line's size.",
  "Nothing counts down: no status lasts an announced number of turns, and no rule fires on a turn's number.",
  "No fight is left that she can neither win nor lose: on every turn the line holds a card she may land it.",
  "`progress` never falls.",
  "No rule forbids a first-turn kill, a boss's included.",
  "Nothing is hidden but the Forewarned's intent while her line rides, and landing shows it.",
  // `bargain: "session"`.
  "A blessing is asleep until its debt is let go, and awake for good after.",
  "A debt's Bailiff is in her next fight and every fight after until the debt goes. Landing the feat led by his god's kind while he stands lets it go: he leaves and the blessing wakes.",
  "His first hit is larger for each blessing she held when she took his, and doubles each turn he stands. Knocked out, he is gone for that fight and the debt stands.",
  "Each fight she wins that he leaves unpaid takes 4 of her most health, never under 30.",
  "At a Rest she may hand back a blessing still asleep, with its debt.",
  "A flip is spent in place of the symbol it saves and goes no other way; Block stops the closing-in hit; Grip lasts the whole fight.",
  // `bargain: "codex"`.
  "A blessing works from the moment it is taken. Taking it costs 6 health and 6 of her most health, and at a Rest in Acts 1 to 3 that Rest's heal or fix.",
  "Each new debt brings a Bailiff's line before her next foe: her cards that print symbols, face up, hands of three, five hands at most, one landing, nothing to hit. Any kind pays any god, new debts first.",
  "A new debt missed costs its toll once and stays on the board. It costs nothing more and counts only against the secret ending.",
  "The longest kind adds damage for its length and for each turn ridden, and spin's figure is half the owner's.",
  "Every kind decays, flips too; each flip held saves one kind and stays; the closing-in hit passes Block; Grip lasts until she lands; played tricks stay out of the deck until she lands.",
] as const;

/**
 * What each count the line's `scales` names is called on a card (11.6; `mechanic.scales-said`): the words a reader's text
 * says it grows with, at every tier, and that no other card's text says. The keys are `scales`'s own words
 * (types.ts `SCALE_COUNTS`); unit `line-words` words every reader to these.
 */
const SCALES_SAID: Readonly<Record<(typeof SCALE_COUNTS)[ReaderCount], string | RegExp>> = {
  [SCALE_COUNTS.otherSpins]: "for each other spin on the bar",
  [SCALE_COUNTS.otherGrinds]: "for each other grind on the bar",
  [SCALE_COUNTS.otherFlips]: "for each other flip on the bar",
  [SCALE_COUNTS.handsWithGrip]: "for each other Hands on the bar you hold a Grip for",
  [SCALE_COUNTS.kinds]: "for each kind on the bar",
  [SCALE_COUNTS.paidRides]: "for each ride you already paid for on this line",
  [SCALE_COUNTS.grindBlock]: /\bthe Block of your grind tricks\b/i,
  // The session arm counts blessings awake (11.6).
  [SCALE_COUNTS.blessings]: /\bfor each blessing (?:you hold|awake)\b/i,
  [SCALE_COUNTS.debtsLetGo]: "for each debt let go this run",
};

export const plan: Plan = {
  source: "yard/games/only-skating/bible/plan.ts",
  counts: {
    // LN613: four acts; the content builds three until ask T2-fourth-act (11.7).
    acts: 4,
    // The recurring cast and the bosses, as the story (bible/story.ts) names them.
    people: story.cast.length,
    bosses: story.cast.filter((p) => p.role === "boss" || p.role === "villain").length,
    archetypes: 6,
    routes: 6,
    // 11.7: Carve, Dig In, Darkslide, Hold Tight, Late Grab, Showboat, Long Way Round, Lean On It, Owe It, Pay Them Back.
    scalers: 10,
    growth: 5,
    promises: PROMISES.length,
    // 11.3: bargain and signature (bible/forks.json); T5 r7 closed god-tricks on `lead` and spin-on on `tricks`.
    forks: 2,
    // The probe pack (content/keys.ts): 6.3's 58 cards and 14 parts; the foes of four acts and the Bailiffs; the story's
    // page of fights, its three bosses and the Last Park.
    cards: CARD_KEYS.length,
    relics: PART_KEYS.length,
    enemies: FOE_KEYS.length,
    encounters: FIGHT_KEYS.length,
  },
  mechanics: { defining: "line", risk: "debt" },
  // 5.1: five systems that multiply in one landing, each with how it is reached (LN325, LN327).
  growth: [
    "the deck: symbols a turn of each kind, points, Block and Grip; one of three after a fight, or seven at the shop",
    "fixes: a card's cost, symbols or clause, at a Rest in place of its heal",
    "board parts: a rule of a kind or of the run; one of three at the start, one of two at a stash or a hard fight, one of three at a boss, three at the shop",
    "blessings: a large standing power priced by its debt; two shown at the stash, each Rest and the pump room",
    "the road: spots of her kinds, a bonus a fight, planned on the page by the spots' signs",
  ],
  scalesSaid: SCALES_SAID,
  // 5.2: six routes, each with its scaler and what she arranges.
  archetypes: ["spin", "grind", "hands", "flip", "ride", "gods"],
  // 2.7: where the gods' offer stands.
  hub: ["Act 1's stash", "a Rest", "the pump room"],
  promises: [...PROMISES],
};
