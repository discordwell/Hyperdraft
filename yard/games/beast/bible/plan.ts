// The cage's plan as data (DESIGN 6.1; T4's first step): what the mechanic stage decided, from section 21 of
// `docs/yard/beast/mechanic/synthesis.md` (round 5) and its promises in 20.2. It is the one place the checks read the
// game's plan (`harness/cmd/check.ts` `planPath`); `mechanic.contract` reads it beside the two modules,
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
// Counts are what the plan itself promises, and the probe pack's sizes (21, "What a check counts"), which
// test/plan.test.ts holds equal to the pack. The game's pool, relics and encounters are A3's and A4's to write here when
// they write them (LN246: the pack's 53 kinds and 15 trophies are the floor, not the game's pool). The harness's
// content plan is the target `content.counts` in `yard/harness/targets.ts`, and no number of a target is copied here.

import type { Plan } from "../../../harness/checks/types.ts";
import { story } from "./story.ts";

/**
 * Section 20.2's promises, in order: promise N is `PROMISES[N - 1]`. A test names each by its number ("promise 7").
 * Three are worded past 20.2 by this stage, each on a row placed here: promise 18 says A Hundred Days leaves the bars
 * standing, and promise 19 says which door judges a dare when two shut in one turn and that a door in the middle of a
 * turn that clears the room judges it as the fight closes, before the case pays (LN248, LN249; the T3 r5 referee's G3 and T7). Promise 6
 * names the door's price as the tuning's (`doorPrice`), which fork door-price reads, in place of 20.2's draft 2.
 *
 * T5 r5's fixer worded two more on its findings (results/T5/r5/p1/fixer.md): promise 19's forfeit lost in the run's last
 * fight lands as that fight closes (F2: it was owed at a fight that never came), and promise 14 keeps the last copy of
 * each kept card (F11, LN255: the remover could thin only the four Surprise!). T5 r7's fixer worded promise 17 with the
 * four readers synthesis 8.0 names as having no floor (results/T5/r7/p0/fixer.md; the looker-rules' finding 7).
 */
export const PROMISES = [
  "Nothing is killed. No card lowers a thing's health but as Fright against its nerve, and a thing leaves a fight only through a shut door.",
  "There is no energy. A card costs nothing to play; its price is its Loud number, Fright on everything not shut in, in the cage or out, its own target too.",
  "A thing runs into the cage the moment its Fright reaches its nerve, after the card that did it. In the cage no card can aim at it.",
  "Fright past the nerve is panic: in the cage a thing pushes with its push and with every point past its nerve. Duck calms the cage: everything in it falls back to its nerve.",
  "When the bars cover the push, the end of the turn shuts the door on everything in the cage as one cell. The cell takes every bar. An empty cage keeps its bars.",
  "A short cage offers two ends. Held, he loses the door's price in health for each bar short, Block does not stop it, and the door shuts. Holding is not offered when it would end the run.",
  "A burst takes every bar and lets everything out at half its nerve with no panic, Cornered once more. Nothing it lets out can run back in without being frightened again.",
  "A Cornered thing hits half again as hard for each time it got out, until it is caged.",
  "Nothing is in the cage during the things' turn, and everything not shut in acts. Only a prize takes a thing's move; a card that gives one is used up, and a boss that counts still counts the move he loses.",
  "What the screen shows before the end of the turn is what the end of the turn does.",
  "The fight is won only when the last thing is shut in.",
  "He draws five cards a turn. A plain card that draws two puts a card of his hand back on top of the draw pile. No card is played twice in a turn.",
  "The first hand of a fight holds a quiet Block card when the deck has one.",
  "Put Up Bars, Duck and Hello, Everybody! are kept: Nan never takes the last of each out, and her page says why.",
  "A hider's intent shows from the moment a card is aimed at it. A card's Loud number alone does not find it.",
  "Hype never falls but by a card that spends it. Megaphone lasts the turn it is played, works only through a card he aims at a thing, and is not used up.",
  // T5 r7 (looker-rules finding 7): four readers have no floor, as synthesis 8.0 and 17 say, so the promise names them.
  "A converter spends what it reads, and a route's reader has a floor, but for a boss's four, which A3 floors or prices: The Big Reveal, Cool Down, Megaphone and Make Some Noise! do nothing at no count but their Loud.",
  "A Hundred Days shuts the thing in the cage that pushes hardest in a cell of its own, whatever the bars, with a hundred days on its door, and leaves the bars standing. With the cage empty it cannot be played. No card may be played on one loose thing and not on another.",
  "A dare names its bet. It is judged at the next door that shuts after it is taken, held or not, in the middle of a turn or at its end: of two doors after it in one turn the first judges it, a door shut before it never does, and a door in the middle of a turn that clears the room judges it as the fight closes, before the case pays. A burst before its door loses it. Won, it pays prize money. Lost, its forfeit lands at the start of the next turn, or at the first turn of the next fight, or, in the run's last fight, as it closes, never taking his last health.",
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
  "your Hype": /\bfor each Hype\b|\bby your Hype\b|\bdouble your Hype\b|\bfor every \d+ Hype\b/i,
  "the big noise this turn": /\bfor each point of big noise\b/i,
  "loud cards of 3 or more": /\bevery Loud number of 3 or more\b/i,
  "your bars": /\bdouble your bars\b|\btake (?:down )?(?:every bar|half your bars|(?:a quarter|three quarters|\d+%) of your bars)\b|\bfor every \d+ bars\b/i,
  "the push in the cage": "the push in the cage",
  "things in the cage": "for each thing in the cage",
  "classes in the cage": "for each different class in the cage",
  "panic in the cage": "the panic in the cage",
  // T5 r8, looker-first-timer F8: the card names the four, for no screen calls them statuses.
  "statuses on it": "for each of these on it: Cornered, Spooked, Starstruck, a prize",
  "its Fright": /\bdouble its Fright\b/i,
  "cards drawn this turn": /\bfor each card a card has drawn you this turn\b/i,
} as const;

export const plan: Plan = {
  source: "yard/games/beast/bible/plan.ts",
  counts: {
    acts: 3,
    // The recurring cast and the bosses, as the story (bible/story.ts) names them.
    people: story.cast.length,
    bosses: story.cast.filter((p) => p.role === "boss" || p.role === "villain").length,
    archetypes: 2,
    // Every card the cage's `scales` gives a count: 8.7's eighteen, Go Viral, Double Take, Previously On and Turn It Up
    // (T5 r8, LN250: its draw reads Hype).
    scalers: 22,
    growth: 4,
    promises: PROMISES.length,
    forks: 7,
    // The probe pack (20.1, item 4): the starter's 4 kinds and the pool's 49; the simulation's eight kinds of thing;
    // Act 1's pieces on the Site's plan (content/fights.ts), the simulation's eight fights among them; the fifteen
    // trophies as relics.
    cards: 53,
    enemies: 8,
    encounters: 25,
    relics: 15,
  },
  mechanics: { defining: "cage", risk: "dare" },
  // Section 7: four systems that multiply.
  growth: [
    "the deck: a route's makers and readers, found and bought",
    "Ruth's pages: a card's better face",
    "trophies: what changes the best maker, lifts a limit of the cage, or leans into dares",
    "the block: cells that pay by the square of their head count",
  ],
  scalesSaid: SCALES_SAID,
  // Section 8: two routes. The cage's readers and the bars' parts belong to no route (8.3).
  archetypes: ["show", "volume"],
  // 12.3: the cage sells nothing between fights. The story's rooms (story 6.4).
  hub: ["the bunk room", "the tray lift's hatch", "the block and Cell One"],
  promises: [...PROMISES],
};
