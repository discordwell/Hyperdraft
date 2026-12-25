// The cage's plan as data (DESIGN 6.1; T4's first step): what the mechanic stage decided, from section 21 of
// `docs/yard/beast/mechanic/synthesis.md` (round 5) and its promises in 20.2. It is the one place the checks read the
// game's plan; `mechanic.contract` reads it beside the two modules,
// `mechanic.scales-said` reads `scalesSaid` against every card's words, and `engine.promise-examples` reads `promises`.
//
// No identifier here carries the title or the hook (LN12): the modules are `cage` and `dare`. Round 1's pen plan is
// under the tag beast-v0.5 (LN186).
//
// T5 r5 settled the cage's seven forks (bible/forks.json `settled`; the run's results/T5/r5/p1/triage.md). All seven
// closed on the arm the pack already plays, so no promise changes and no variant stays open: door-price two-a-bar
// (promise 6's price), cell-bars every (promise 5: the cell takes every bar), hype-rule named (promise 16), push third,
// left nothing (promise 8: only a burst corners a thing), draw-back put-back (promise 12) and gate as decided. Two closed
// against a line of their own direction, each written in its `why`: cell-bars, whose every raises the reference player's
// health lost a won fight by 2.0, and gate, where no arm lets a route clear three acts of Act 2 in ten.
//
// T5 r7's fixer read gate again on the reference the gate trusts (players/forks.ts `REFERENCE`) and closed it on
// boss-as-rooms: an act's boss grows as his rooms (players/sizes.ts), the one arm at which a route clears three acts of
// Act 2 in ten (the Show 13 of 40) and two routes clear acts (the Volume 5), the best plain deck 2. No promise changes:
// the boss still counts, twice his own from Act 2.
//
// Counts are what the plan itself promises. A3 r1's synthesis (2026-12-17; the run's results/A3/r1/p0/synthesis.md)
// wrote the pool's: its cards, trophies, marks, routes, scalers and growth systems, every one a draft number, while
// things and encounters are the acts' A4 wrote (21, "What a check counts"). test/plan.test.ts holds the
// pack within the pool while A3's authors write it, and equal to it once the pool is in (LN246, LN247: the probe's 53
// kinds and 15 trophies are the floor, not the game's pool). The harness's content plan is the target `content.counts`
// in `yard/harness/targets.ts`, and no number of a target is copied here.
//
// A3 r1's fixer (2026-12-17; the run's results/A3/r1/p0/fixer.md, the referee's F6): three cards and four trophies of
// the decided pool wait on asks to the harness and have no operation yet. The plan counts them out (`WAITING`), so no
// card's words promise what the engine does not do (L52) and the pack can equal the plan without them. When an ask
// lands, its things leave `WAITING` and the counts take them back.

import type { Plan } from "../../../packages/lint/src/types.ts";
import { story } from "./story.ts";

/**
 * Section 20.2's promises, in order: promise N is `PROMISES[N - 1]`. A test names each by its number ("promise 7").
 * Three are worded past 20.2 by this stage, each on a row placed here: promise 18 says A Hundred Days leaves the bars
 * standing, and promise 19 says which door judges a dare when two shut in one turn and that a door in the middle of a
 * turn that clears the room judges it as the fight closes, before the case pays (LN248, LN249; the T3 r5 referee's G3 and T7). Promise 6
 * names the door's price as the tuning's (`doorPrice`), which fork door-price reads, in place of 20.2's draft 2.
 * 2026-12-24, as asked: promise 18 no longer says that no card may take one loose thing and not another (Switcheroo).
 *
 * T5 r5's fixer worded two more on its findings (results/T5/r5/p1/fixer.md): promise 19's forfeit lost in the run's last
 * fight lands as that fight closes (F2: it was owed at a fight that never came), and promise 14 keeps the last copy of
 * each kept card (F11, LN255: the remover could thin only the four Surprise!). T5 r7's fixer worded promise 17 with the
 * four readers synthesis 8.0 names as having no floor (results/T5/r7/p0/fixer.md; the looker-rules' finding 7).
 */
export const PROMISES = [
  "Nothing is killed. No card lowers a thing's health but as Fright against its nerve, and a thing leaves a fight only through a shut door.",
  "There is no energy. A card costs nothing to play; its price is its Loud number, Fright on everything not shut in, in the cage or out, its own target too.",
  "A thing runs into the cage the moment its Fright reaches its nerve, after the card that did it. In the cage almost no card can aim at it.",
  "Fright past the nerve is panic: in the cage a thing pushes with its push and with every point past its nerve. Duck calms the cage halfway: each thing's panic is halved, rounded down. A calm he finds takes all of it from what it calms.",
  "When the bars cover the push, the end of the turn shuts the door on everything in the cage as one cell. The cell takes every bar. An empty cage keeps its bars.",
  "A short cage offers two ends. Held, he loses the door's price in health for each bar short, Block does not stop it, and the door shuts. Holding is not offered when it would end the run.",
  // A4 r3 (the integrator, 2026-12-21; LN704, LN717, LN719): a burst no longer takes the bars; what gets out breaks them.
  "A burst lets everything out at half its nerve, or at the Fright it had if that is less, with no panic, Cornered once more. On the things' turn each hit of what got out breaks the bars still up first, a bar a point, and only the rest reaches him; bars it does not break stay up. Nothing it lets out can run back in without being frightened again.",
  "A Cornered thing hits half again as hard for each time it got out, until it is caged.",
  "On the things' turn everything not shut in acts, but what waits in the cage behind a door he kept open. Only a prize or Cliffhanger takes a thing's move; a card that takes one is used up, and a boss that counts still counts the move he loses.",
  "What the screen shows before the end of the turn is what the end of the turn does.",
  "The fight is won only when the last thing is shut in.",
  "He draws five cards a turn. A plain card that draws two puts a card of his hand back on top of the draw pile. No card is played twice in a turn, unless something gives it back to him.",
  "The first hand of a fight holds a quiet Block card when the deck has one.",
  "Put Up Bars, Duck and Hello, Everybody! are kept: the Shop never takes the last of each out, and its page says why.",
  "A hider's intent shows from the moment a card is aimed at it. A card's Loud number alone does not find it.",
  "Hype never falls but by a card that spends it. Star Power lasts the turn it is played, works only through a card he aims at a thing, and is not used up.",
  // T5 r7 (looker-rules finding 7) named four readers with no floor; A3 r1 (2026-12-17; synthesis 9, the fixer's F2) gives
  // each a floor (Cool Down's Block, Star Power's and Make Some Noise!'s draw), so the exception
  // goes, as the promise foresaw ("which A3 floors or prices"). The Big Reveal has none since 2026-12-24, as asked: it pays
  // Hype for each card he picks, and stays dark in the hand where he has too little.
  "A converter spends what it reads, and a route's reader has a floor.",
  "A Hundred Days shuts the thing in the cage that pushes hardest in a cell of its own, whatever the bars, with a hundred days on its door, and leaves the bars standing. With the cage empty it cannot be played. A card whose thing the cage picks is aimed at none.",
  "A dare names its bet. It is judged at the next door that shuts after it is taken, held or not, in the middle of a turn or at its end: of two doors after it in one turn the first judges it, a door shut before it never does, and a door in the middle of a turn that clears the room judges it as the fight closes, before the case pays. A burst before its door loses it. Won, it pays prize money. Lost, its forfeit lands at the start of the next turn, or at the first turn of the next fight; once the run is won nothing is owed.",
  "Each dare open when another is taken raises the new one's forfeit. Nothing refuses a dare. A dare card is used up.",
  "`dare` writes none of `cage`'s state.",
  "A cell pays prize money by the square of its head count as the fight closes, and nothing else: no pay reads the turns a fight took or the days on a door.",
  "`progress` never falls.",
  "No fight is left that he can neither win nor lose.",
  "Nothing counts turns: no status lasts a number of turns, and no rule fires on a turn's number or on a count reaching a number.",
] as const;

/**
 * What each count the cage's `scales` names is called on a card (`mechanic.scales-said`): the words a scaler's text
 * says it grows with, and that no other card's text says (21, `scalesSaid`; 8.7). The keys are `scales`'s own words
 * (types.ts `SCALES_COUNTS`). The words unit words every card to these: an adder never says them ("Put up 6 bars" says
 * none; Slam the Door's "if the bars hold" says none), and a scaler says its own at every tier.
 */
const SCALES_SAID = {
  // A3 r1's integrator (2026-12-17; the parts' reports): Superfan's "for each Hype it gives" is the Hype a card gives,
  // not your Hype; Going Live and Ringing Ears read a share of the turn's Loud. 2026-12-23, fewer words on a face: shares as
  // the faces' chips write them, and each count in the short words its card has now.
  "your Hype": /\bfor each Hype\b|\bspend all your Hype\b|\bby your Hype\b|\bdouble your Hype\b|\b(?:for )?every \d+ Hype\b|\bcosts? 1 Hype\b/i,
  "this turn's Loud": /\bfor each Loud(?: this turn)?\b|(?:\bhalf|\btwice|\b1½ times|\bplus|¾ of|⅓ of|¼ of) this turn's Loud\b/i,
  "loud cards of 3 or more": /\bLoud of [23] or more lands\b|\beach Loud of 3 or more\b/i,
  "your bars": /\bdouble your bars\b|\btake (?:down )?(?:every bar|half your bars|(?:¼|¾|\d+%) of your bars)\b|\bfor every \d+ bars\b(?! short)|\bfor each bar up\b/i,
  // 2026-12-22: Double Dare counts by it, and Cage Match pays the smaller of two pushes. 2026-12-24: Stampede frightens by it.
  "the push in the cage": /\ba burst frightens everything by (?:twice )?its push\b|\bthe push in the cage\b|\bas the cage pushes\b|⅓ the push\b|\bfor every \d+ the cage pushes\b|\bthe smaller push\b/i,
  "things in the cage with no panic": "for each calm thing in the cage",
  "classes in the cage": "for each different class in the cage",
  // 2026-12-21 (LN743): what a found calm pays reads the panic it took off.
  "panic in the cage": /\bpush calmed\b/i,
  // 2026-12-22 (the cards round): "mark" is the game's word for all eight.
  "kinds of mark on it": "for each kind of mark on it",
  // A3 r1's integrator (P-crowd's report): Domino Effect's Fright lands on the next loose thing too.
  "its Fright": /\bdouble (?:its|a thing's) Fright\b|\bits Fright also lands\b/i,
  "cards drawn this turn": /\bfor each extra card drawn\b/i,
  // A3 r1's contract (2026-12-17; synthesis 12.2, "Reads"): the pool's new counts, in the words the synthesis gives each
  // reader. A part that words its reader otherwise says so in its report, and the integrator moves the words here.
  // A3 r1's integrator (P-dread's report): Contagious copies all of it; the better faces say "¾ of".
  "its Chills": /(?:\bby|\bcopies|\bdouble|\bhalf|\b1½ times|¾ of|⅓ of|¼ of) its Chills\b|\bfor each Chill on it\b/i,
  "Chills on what is loose": /\ball Chills double\b|\beach Chill becomes\b|\bthe Chills on loose things\b|\bChills (?:double (?:now and, this fight, )?after they frighten|frighten once more)\b/i,
  "Fright on what is loose": /(?:\bhalf|¾ of|⅓ of|¼ of) its Fright\b/i,
  // 2026-12-22: Slam the Door's better face reads the things its own door shut in. 2026-12-24: Foot in the Door's, those who wait.
  "things in the cage": /\beverything in the cage waits and puts up \d+ bars\b|\bfor each (?:thing in the cage|(?:thing )?shut in)\b/i,
  "the push of each runner": /(?:\bhalf|¾ of|⅓ of|¼ of|\bputs up) its push\b|\bwhat runs in pushes\b/i,
  "Starstruck on it": "for each Starstruck on it",
  "Hype a card gives": /\beach Hype a card gives\b|\bcards that give Hype give \d+ more and are \d+ louder for each\b/i,
  "your Block": /(?:\bhalf|¾ of|⅓ of|¼ of|\ball) your Block\b|\byour Block holds the door\b|\bGain \d+ Block, then half as much as you have\b/i,
  "cards that put up bars": /\bcards put up (?:half again|twice) as many bars\b/i,
  // A3 r2 (judge-true-text TT-2): Biggest Giveaway Ever pays each time a card is used up, as Patchwork Bear and The Prize Wheel say.
  "cards used up this fight": /\bfor each card used up\b|\beach card used up\b/i,
  // 2026-12-22, the cards round's 2a (ops/turn.ts).
  "turns before this one": "for each turn before this one",
  "cards played this turn": /(?<!a card you )played this turn/i,
  "cards left in your hand": "each card kept",
  "quiet cards this turn": /\b(?:for each quiet card|for every \d+ quiet cards) played before it this turn\b/i,
  // 2026-12-22, the cards round: Hype Man and Hello, Everybody!; Bodyguards; Encore's better face; Part 2e's.
  "loose things": /\bfor each loose thing\b|\beach loose thing gives\b|\bevery loose thing gives\b/i,
  "Hype you gain": "when you gain Hype",
  // 2026-12-24: Trending's.
  "each Trending before it": "twice as much as the last",
  "the loudest card this turn": "the highest Loud printed on a card you played this turn",
  "things that count as 2": "for each such thing",
  "cells shut this fight": /\bfor each cell this fight\b|\bfor each card this draws\b/i,
  "things shut in this run": "things shut in this run",
  // 2026-12-24: Tug of War's.
  "the push of what is loose": "the push of every loose thing",
  // 2026-12-24: Hold It In's.
  "the Loud of your other cards": "saves up their Loud",
  "the push of everything else": "as everything else here pushes",
  // 2026-12-22: the aims family's.
  "aims at it this turn": "for each card already aimed at it this turn",
  "points its hits lose": "for each point lost",
  "Starstruck on what is loose": "for each Starstruck on any loose thing",
  "what its move would have hit for": /\bits lost hits frighten it\b|\bas much as it is about to hit you for\b/i,
} as const;

/**
 * The decided pool's things that wait on an ask to the harness (A3 r1 synthesis 12.1; the fixer's F6), by key, each
 * with its ask: none is in the pack, and the plan's counts leave each out until its ask lands. `scales` names the
 * count each waiting card will read, so the scalers leave out those that read one.
 */
export const WAITING = {
  cards: {
    instant_replay: { ask: "A3-replay", scales: null },
    montage: { ask: "A3-tier-up", scales: null },
    gold_bars: { ask: "A3-spend-money", scales: "your prize money" },
  },
  trophies: {
    bookmark: { ask: "A3-run-trophies" },
    house_account: { ask: "A3-run-trophies" },
    knitting: { ask: "A3-run-trophies" },
    tea_cosy: { ask: "A3-run-trophies" },
  },
} as const;

/**
 * The decided pool (A3 r1 synthesis 5 and 6), its waiting things in: the starter's 4 kinds and 132 reward kinds (48
 * common, 51 uncommon, 33 rare; the probe's 49 kept and 83 new, the last eleven of 2026-12-24. 2026-12-22, a build starts on more than rares: Everybody
 * Back In, Speaker Stack and Biggest Giveaway Ever went from rare to uncommon, Stage Dive from uncommon to common, and so did
 * Wall of Sound, Brace Yourself, Ringing Ears, Boo!, Mixed Company, Behind the Bars, Bars on the House and Double Dare on
 * 2026-12-24, as easy to use with no partner in the deck); 62
 * trophies (17 common, 19 uncommon, 12 rare, 12 boss, 2 on the Shop's own shelf; the probe's 15 kept and 47 new: A3 r2 adds
 * The Loud Hawk, judge-bold B19, and Everything Must Go, its referee's G2); 81 scalers (2026-12-24: Stage Dive and Reaction Shot read no count now, and Free Samples and Lost Episodes pick a card, and You Won a House! and Group Photo count nothing any more; Tug of War, Brace Yourself, Foot in the Door's better face, Stampede, Hold It In, Just a Rehearsal and FREE PIZZA!'s better face, and, with shorter faces, Take
 * Cover, Quiet on Set!, Thumbnail Face, Double Dare and Seeing Double read no count now; 2026-12-23: Nightmare Fuel doubles
 * Creeped Out, and so does Look Behind You; 2026-12-22: Selfie's better face
 * reads Starstruck, and Take Cover's his Block; in the cards round Found You!, Lean on It, Wait For It and Cold Spot each read a count of this turn or
 * hand; Put Up Bars' better face reads the things in the cage with no panic, Duck's the panic it calms and Under the Bed's
 * the Creeped Out on its thing; Shout-Out reads marks, Lose Count what a thing's hits lose, and
 * the two prizes the hit they take away; Hype Man, Like and Subscribe, Encore, Gift Card and Double Dare read a count;
 * Hello, Everybody!'s, Plus One's, Seeing Double's and Slam the Door's better faces read the loose, the guests and the
 * cell; 2026-12-21, LN743: the found calms Hold Still, Quiet on Set! and Mic Drop pay by the panic they take off, as Shake It Off
 * and Reaction Shot did; A3 r2: Thumbnail Face reads Hype, as Block since the
 * referee's G3; the probe's 22, Lean In Hard now reading heads, and 33 new cards; the probe's: 8.7's eighteen, Go Viral,
 * Double Take, Extra! Extra! and Trending, T5 r8, LN250). A5 (2026-12-19, LN538, LN541): the Shop's own 4 cards, sold on its
 * second shelf and never by a fight (2 uncommon, 2 rare).
 */
const DECIDED = { cards: 140, relics: 62, scalers: 81 } as const;
const waitingCards = Object.values(WAITING.cards);

export const plan: Plan = {
  source: "yard/games/beast/bible/plan.ts",
  counts: {
    acts: 3,
    // The recurring cast and the bosses, as the story (bible/story.ts) names them.
    people: story.cast.length,
    bosses: story.cast.filter((p) => p.role === "boss" || p.role === "villain").length,
    // A3 r1 synthesis (2026-12-17): six routes, each a scaler on a count the player arranges (the Show: Hype; the
    // Volume: the turn's Loud; the Dread: Creeped Out; the Crowd: heads in the cage and the run-in chain; the Build: your
    // bars, which only its keepers bank past a door (the fixer's F5); the Giveaway: cards used up this fight). The
    // probe's two were the Show and the Volume.
    archetypes: 6,
    // Every card the cage's `scales` gives a count in the decided pool (synthesis 8), less the waiting cards that read one.
    scalers: DECIDED.scalers - waitingCards.filter((w) => w.scales !== null).length,
    growth: 6,
    promises: PROMISES.length,
    forks: 7,
    // The decided pool less what waits on an ask (`DECIDED`, `WAITING`); core's three statuses (Cornered, Starstruck,
    // Counted) and the cage's seven marks (Jumpy, a prize, Hiding, and the new Creeped Out, Special Guest, Jittery and
    // a thing that gives Hype). Things and encounters are A4's three acts (A4 r1, the integrator, 2026-12-19): the simulation's eight
    // kinds of thing, Act 1's six, Act 2's fifteen and Act 3's thirteen; Act 1's 25 rooms, Act 2's 19 and Act 3's 17
    // (content/act1, act2 and act3, joined in content/fights.ts). A4 r3, the act-one author: Act 1's ten kinds (the
    // three SCPs of its Hard rooms and SCP-1048's bear beside its six) and 28 rooms (the three Hard rooms beside the 25;
    // the probe's two Hard fights stay cases, never dealt). A4 r3, the act-three author: Act 3's nineteen kinds (the
    // van, the tall thing and the fog gone; SCP-079, SCP-035 and SCP-682, the Doorman's two forms, SCP-3125, one
    // limb of it, and the two figures that stand aside: the terminal and the portal) in its 17 rooms and its two last fights.
    cards: DECIDED.cards - waitingCards.length,
    relics: DECIDED.relics - Object.keys(WAITING.trophies).length,
    statuses: 3,
    marks: 7,
    // A4 r3, the act-three author: Act 2's sixteen as the act-two author left its content (SCP-049's patient beside
    // its fifteen), counted here so the plan and the pack agree.
    // 2026-12-24: and SCP-939 and SCP-2006, the other bosses of Act 1; SCP-1471 and SCP-3199, the others of Act 2; the Doorman with the chains and with the fire, and SCP-2317, in Act 3.
    // 2026-12-24: and the Fox Captain, in Act 1.
    // 2026-12-24, the small fry: ten numbers and SCP-6409's pins, and their twelve rooms.
    // 2026-12-24: and fourteen numbers more, one in Act 1, seven in Act 2 and six in Act 3.
    // 2026-12-24: and the Researcher, the Fox Breacher and SCP-4743 at Act 2's size, and three of Nine-Tailed Fox at Act 3's.
    enemies: 8 + 10 + 16 + 18 + 2 + 2 + 3 + 1 + 11 + 14 + 6,
    // 2026-12-22: Act 1's 30, a run's first fight being one small thing at a time (two rooms more).
    // 2026-12-22: and the rooms one hand long (content/one-hand.ts): two with a case an act, Room for One More in two acts, the lift in two and the
    // Copy Room in one.
    // 2026-12-24: and the bosses an act has besides its first: SCP-939 and SCP-2006 in Act 1, SCP-1471 and SCP-3199 in Act 2, the front gate's two other ways in Act 3.
    // 2026-12-25: and SCP-3125's two fights, which were one with the Doorman's.
    // 2026-12-24: and the three no map deals, where the wiki's examples are played.
    // 2026-12-25: and ten more of whom there are several, six in Act 2 and four in Act 3, and the rooms of the nine who got out, one in each act from their own on.
    encounters: 30 + 19 + 17 + 2 * 3 + 2 + 2 + 1 + 2 + 2 + 2 + 12 + 3 + 2 + 10 + 18,
  },
  mechanics: { defining: "cage", risk: "dare" },
  // Section 7, and the pool (A3 r1 synthesis, 2026-12-17): six systems that multiply.
  growth: [
    "the deck: a route's makers and readers, found and bought",
    "Ruth's pages: a card's better face",
    "trophies: what changes the best maker, lifts a limit of the cage, or leans into dares",
    // A3 r1 fixer (F1): the mark that gives Hype stacks. A Special Guest is one more head and never two (2026-12-22).
    "the block: cells that pay by the square of their heads, a guest counting as 2, and the trophies that read the block",
    "the marks that stack on a thing: Chills landing again every turn, Jumpy, more Fright when aimed at, Starstruck and one that gives Hype, each read by cards",
    "the run-in chain: Everybody Back In, Contagious and Domino Effect turn one run-in into the next, and Conga Line goes again on one",
  ],
  scalesSaid: SCALES_SAID,
  // Section 8 and the pool (A3 r1 synthesis): six routes. The probe's were the Show and the Volume; the pool gives the
  // bars' and the crowd's families decks of their own (LN256) and adds the Dread (L122) and the Giveaway.
  archetypes: ["show", "volume", "dread", "crowd", "build", "giveaway"],
  // 12.3: the cage sells nothing between fights. The story's rooms (story 6.4).
  hub: ["the bunk room", "the tray lift's hatch", "the block and Cell One"],
  promises: [...PROMISES],
  // A3 r1's integrator (2026-12-17; the fire census at run/lab/coverage.json): the boss trophies (nine, and A3 r2's
  // The Loud Hawk) never fired in a whole run of the one-act pack. A4 (2026-12-19, G2-boss-trophies): Act 1's and Act
  // 2's bosses each offer three of the ten, so a census run meets one only past a boss, and three at a time.
  unfired: {
    ...Object.fromEntries(
      (["bullhorn", "second_camera", "seekers_lamp", "clown_car", "commentary", "late_checkout", "prize_budget", "found_footage", "clearance", "feedback_loop"] as const).map((k) => [
        `beast_${k}`,
        "a boss trophy: offered three of the ten at a time after Act 1's and Act 2's bosses, so a census run meets it only past a boss",
      ]),
    ),
    // A3 r2 (the fire census on the game's drafter, run/lab/coverage.json): it fires in sampled encounters, and no whole
    // run's drafter takes it. Its worth is a dare deck's, and the drafter prices every trophy deck-blind at 0.3 dares a
    // fight (core relicWorth takes no deck; ask A3-deck-worth); doubling a win's pay has no number to raise that keeps
    // its name.
    beast_double: "a dare trophy the deck-blind drafter never takes: it fires in sampled encounters, and its worth waits on a run's deck (ask A3-deck-worth)",
  },
};
