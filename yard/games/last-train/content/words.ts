// The pack's words (A1 unit words; content/index.ts re-exports the Ear Tag): the chassis's sentences in the game's words,
// and Hard's junk card, the Ear Tag.

import type { JunkCardDef, Words } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { CardRow } from "../mechanics/train/cards.ts";
import { COLOUR } from "../mechanics/types.ts";
import { BUILDS } from "./cards/index.ts";
import { STRENGTH } from "./foes.ts";

/**
 * The hard setting's junk (core `hardJunk`), added to the starter on Hard: Daisy's ear tag from the yards, her lot
 * number in the Devil's tally book (the story's "Lot Nine Hundred and Four"). It does nothing and never leaves. Its face
 * is the train's (words.ts `hardJunkWords`): `words.hardJunk`, then its lay (ask T7-ear-tag-words; early
 * slice, verifier r1 finding 9: the face's five lines stood at its least size).
 */
export const EAR_TAG: JunkCardDef = {
  type: "junk",
  id: cardId("ear_tag"),
  name: "Ear Tag",
  rarity: "special",
  leaves: "never",
};

/**
 * The chassis's sentences in the game's words: Daisy, health, a lone foe with no number, the money she pays and the
 * fittings she bolts on, and a fight as trouble on the line, won by clearing it. The lead board's days off are the
 * line's stops (section 11): a station heals or its engine shed takes a card a tier, the Cash Cow's shop sells. Strength says
 * what it adds.
 */
export const words: Partial<Words> = {
  hero: "Daisy",
  fightBegins: "Trouble on the line",
  fightWon: "The line is clear",
  fightPassed: "The line is clear",
  // Clearing the room is the one way a fight is won: the train has no second way (`secondWay` false).
  goal: "one",
  ruleNumbers: false,
  dayOff: "stop",
  daysOff: "stops",
  dayOffName: { rest: "Water tower", study: "Engine shed", fence: "Shop" },
  dayOffAction: { rest: "heal", study: "upgrade a card", fence: "shop" },
  finishUpgrades: "leave the engine shed",
  leaveShop: "leave the shop",
  passDay: "roll on",
  eliteLead: "hard fight",
  health: "health",
  foe: "foe",
  foeNumbers: "twins",
  notesOnIntent: true,
  statusEnds: "ends",
  hits: "reached",
  // One word for it on the bar, in the shop and at The Offer (a player's run, 2026-12-22: it was "scrip" in two of the three).
  money: "money",
  relic: "fitting",
  junkRefused: "it can't be played",
  // Ask T7-ear-tag-words (early slice, verifier r1 finding 9): "Hard puts it in your deck, and nothing takes it out" read
  // as the workshop's words. The face goes on to say it can't be played and what its lay costs (words.ts `hardJunkWords`).
  // A1 fixer (verifier finding 10, L102): "Hard's price:" said how the card came to be in the deck; the face says what it
  // is now.
  hardJunk: "It never leaves your deck.",
  // A card's colour, which its face shows by its paint. Regression (four of seven readers, 2026-12-26): they bought a fitting that
  // counts colours, and the text told a card's only once it was on the train, by another name than the word list has.
  kinds: Object.fromEntries(Object.values<Readonly<Record<string, CardRow>>>(BUILDS).flatMap((b) => Object.entries(b).map(([id, c]) => [id, COLOUR[c.paint]]))),
  toldBy: "hero",
  // Regression (a player's run, 2026-12-22): a screen reader read out the makers' names of the pictures, "[scene/a1-close]".
  pictureKeys: "unsaid",
  statusCounts: { [STRENGTH]: "adds" },
  // T5 r1 finding 9 (ask T5-car-took-words, this lane's): a car hit's share is the car's, after Block, and "taken before
  // Block" read as damage to Daisy.
  takenAfterBlock: "taken by your carriage",
  // T5 r1 finding 13: "Incoming: 30, 22 after Block" stood at Block 0, where the 8 was a car's.
  incomingAfter: "after your Block and carriages",
  // A1 fixer (verifier finding 3, LN446): Incoming is read for the plain end, and a lay's car or a highball fires at the
  // whistle before the foes act, so on a turn that can end more than one way the line says which end its numbers are.
  plainEnd: "if you end the turn and neither couple a card nor Highball",
};

