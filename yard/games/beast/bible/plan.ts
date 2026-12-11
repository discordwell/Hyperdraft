// The pen's plan as data (DESIGN 6.1; T4's first step): what the mechanic stage decided, from section 20 of
// `docs/yard/beast/mechanic/synthesis.md` and its promises in 19.2. It is the one place the checks read the game's plan
// (`harness/cmd/check.ts` `planPath`); `mechanic.contract` reads it beside the two modules, and `mechanic.scales-said`
// reads `scalesSaid` against every card's words.
//
// No identifier here carries the title or the hook (LN12): the modules are `pen` and `dare`.
//
// Counts are what the plan itself promises. The probe pack's sizes are T4's (section 20, "What a check counts"); the
// game's pool, relics and encounters are A3's and A4's to write here when they write them. The harness's content plan
// is the target `content.counts` in `yard/harness/targets.ts`, and no number of a target is copied here.

import type { Plan } from "../../../harness/checks/types.ts";
import { story } from "./story.ts";

/**
 * Section 19.2's promises, in order: promise N is `PROMISES[N - 1]`. A test names each by its number ("promise 7").
 * Promise 24's path is the pen's own (LN36): every scare and every Loud number is the pen's event, the pen lowers a
 * thing's nerve itself and keeps what runs past it as panic. Promise 22's example also shows L26 (two cards that draw
 * bring more of the deck round than one); no promise is added for it.
 *
 * T5 r1 settled the seven forks (bible/forks.json `settled`; the run's results/T5/r1/p1/triage.md and fixer.md). Five
 * closed on the arm the pack already played (strain, rattle, dare, megaphone, hidden). Burst closed on "stays" once the
 * reference player was mended (the fixer's re-read), so promise 4 now lets a burst's things out with their Fright and
 * panic kept, and promise 24's panic outlasts a burst; 19.3's break "a burst that leaves things at their nerve" is now
 * "a burst that calms what it lets out". One fork stays open as a named variant (variants/): hundred-days as count-up,
 * the owner's at stop 1, which promise 8 already names.
 *
 * T5 r2 (the fixer; the run's results/T5/r2/p0/fixer.md) kept every fork as T5 r1 closed it. Burst stays on "stays",
 * read again with the reference player mended to price a burst it can never win back (forks.json). LN37 (1), what a
 * deck of quiet bars and Block pays, is settled in the pen's rules with "stand" (bars stand while the pen is open)
 * against two other answers tried (`PenTuning.openBars`): it pays in turns and the room's hits, not in bars. Promise 9
 * names the Tally Stick's days as the exception it already was.
 */
export const PROMISES = [
  "Nothing is killed. No card lowers a thing's health but as Fright against its nerve, and a thing leaves a fight only through a shut door.",
  "There is no energy. A card costs nothing to play; its price is its Loud number, Fright on every loose thing, its own target too.",
  "At the press every loose thing whose Fright has reached its nerve runs into the pen, and the pot is offered to the rest nearest first: a thing it covers runs in and takes what it was short by. None is chosen and none is left.",
  "The pen holds while its bars are at least what everything in it pushes with. Short, it bursts: the bars are gone, and everything in it is out, acts that turn half again as hard, and keeps its Fright and its panic, so it runs straight back in at the next press.",
  "A shut door catches everything in a pen that holds, as one cell. Its bars go with it and a new pen stands with none. A held door costs each thing in it its next move.",
  "Every held thing rattles the bars by its class as the things' turn ends, and a day is chalked on the door for each bar it takes.",
  "At each turn's start each loose thing takes one Fright for each thing in the pen.",
  "A door with a hundred days on it locks on whatever is in the pen, whatever the bars (as given). In the variant there is no lock, and every ten days are a bar rattling cannot take.",
  "Days last the fight, and the pot lasts until something takes it. Days rise only by bars rattled away, by day cards played while someone is behind the door, and by the Tally Stick as a door shuts, never by a turn passing and never otherwise on an empty pen.",
  "A thing at half its nerve or more hits a quarter softer, read as it acts.",
  "What the screen shows before the press is what the press does.",
  "The fight is won only when the last thing is shut in. A held thing is not caught.",
  "The first hand of a fight holds a quiet Block card when the deck has one.",
  "A hider's intent shows from the moment a card is aimed at it. A card's Loud number alone does not find it.",
  "Megaphone works only through a card he aims at a thing.",
  "A dare names its bet. It is judged at the end of the turn after it is taken, or as the room clears. Won, it pays prize money. Lost, its forfeit lands at the start of the turn after, or at the first turn of the next fight.",
  "Each dare open when another is taken raises the new one's forfeit. Nothing refuses a dare.",
  "`dare` writes none of `pen`'s state.",
  "A cell pays prize money by the square of its head count as the fight closes, and nothing else: no pay reads the days on a door or the turns a fight took.",
  "`progress` never falls.",
  "The Porter's *After you* opens the pen. He walks into an empty pen the Beast holds open when nothing else is loose.",
  "Each turn he draws half his deck by count, rounded up on the fight's odd turns and down on its even ones, and never fewer than five. So a card found never makes another card come round less often, and a card that draws adds to this hand and takes nothing from the next.",
  "No card is played twice in a turn: a card played joins the discard pile as the turn ends.",
  "Fright past a thing's nerve is panic: in the pen it pushes with its strain and with every point past its nerve, for as long as it keeps that Fright.",
  "What a thing takes of the prize, it does not push with.",
] as const;

/**
 * What each count the pen's `scales` names is called on a card (`mechanic.scales-said`): the words a scaler's text says
 * it grows with, and that no adder's text says. "Put 5 in the pot" and "chalk 7 days on the door" are adders' words and
 * match none of these; the pen's words (mechanics/pen/words.ts) keep them apart. The keys are `scales`'s own words
 * (types.ts `SCALES_COUNTS`).
 */
const SCALES_SAID = {
  "the pot": /\b(?:by|double) the pot\b/i,
  "days on the door": /\b(?:by|double) the days on the door\b/i,
  "your Hype": /\bby your Hype\b|\bfor each Hype\b|\btwice your Hype\b/i,
  "things in the pen": "for each thing in the pen",
  "kinds in the pen": "for each different kind in the pen",
} as const;

export const plan: Plan = {
  source: "yard/games/beast/bible/plan.ts",
  counts: {
    acts: 3,
    // The recurring cast and the bosses, as the story (bible/story.ts) names them.
    people: story.cast.length,
    bosses: story.cast.filter((p) => p.role === "boss" || p.role === "villain").length,
    archetypes: 3,
    // Every card the pen's `scales` gives a count: the three routes' seven, the held door's three, Mixed Company.
    scalers: 11,
    growth: 4,
    promises: PROMISES.length,
    forks: 7,
    // The probe pack (section 19.1, 4): the starter's five kinds and section 3's 27 pool cards; the simulation's eight
    // kinds of thing; Act 1's pieces on the Site's plan (content/fights.ts: 21 plain, 3 hard, 1 boss), the
    // simulation's eight fights among them; the ten trophies of 7.3 and 5 as relics.
    cards: 32,
    enemies: 8,
    encounters: 25,
    relics: 10,
  },
  mechanics: { defining: "pen", risk: "dare" },
  // Section 6: four systems that multiply.
  growth: [
    "the deck: cards of each route, found and bought, all of it coming round every two turns",
    "Ruth's pages: a card's better face, so a doubler doubles more",
    "trophies: what feeds a count, lifts a limit of the pen, or leans into dares",
    "the block: cells that pay prize money by the square of their head count",
  ],
  scalesSaid: SCALES_SAID,
  // Section 7.1; round 3 struck the full house (7.4).
  archetypes: ["pot", "days", "hype"],
  // Section 10.3: the pen sells nothing between fights. The story's rooms (story 6.4).
  hub: ["the bunk room", "the tray lift's hatch", "the block and Cell One"],
  promises: [...PROMISES],
};
