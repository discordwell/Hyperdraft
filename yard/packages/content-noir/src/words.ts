// The first game's words and statuses (BUILD.md X3): what core's sentences and the text game name things by in Her
// Mark. Beside `content`, as the rules are, so no content hash moves. Each status is one of core's behaviours
// (core statuses.ts) under the bible's name, with the note the text game prints while it is on the board.

import type { StatusTable, Words } from "@yard/core";

/**
 * Rules 73 to 78: Grit, Exposed, Shaken and Bleeding, in rule 78's order. The notes are in the words of rules 73 to 77:
 * players read "Exposed 3" as three times the damage and could not see why a number moved (tier 2 pilot 1, missing
 * information 7 and 17).
 */
export const noirStatuses: StatusTable = [
  {
    id: "grit",
    behaviour: "hitBonus",
    ticks: "never",
    name: "Grit",
    note: "Grit adds 1 damage per stack to each hit of its owner's attacks, until the case ends (rule 73).",
  },
  {
    id: "exposed",
    behaviour: "takesMore",
    ticks: "sideEnd",
    sparesFresh: true,
    name: "Exposed",
    note: "Exposed makes its owner take 50% more attack damage, and loses 1 stack at the end of its owner's side's turn, though an enemy keeps its Exposed the first time after you put Exposed on it (rules 74, 76).",
  },
  {
    id: "shaken",
    behaviour: "dealsLess",
    ticks: "sideEnd",
    name: "Shaken",
    note: "Shaken makes its owner deal a third less attack damage, and loses 1 stack at the end of its owner's side's turn (rules 75, 76).",
  },
  {
    id: "bleeding",
    behaviour: "overTime",
    ticks: "afterHurt",
    name: "Bleeding",
    note: "Bleeding makes its owner lose HP equal to its stacks as its turn starts, and then loses 1 stack (rule 77).",
  },
];

/** Augie, cases, the days off duty (Rest, Study, the Fence), walking the beat, Habits. */
export const noirWords: Words = {
  hero: "Augie",
  fight: "case",
  encounter: "case",
  sorts: { elite: "hard", boss: "boss" },
  winFight: "close a case",
  // He may only have gone home, with a step that sends him (2026-12-25).
  outFirst: "it is gone before it can act",
  fightBegins: "A case begins",
  fightWon: "Case closed",
  fightPassed: "Case closed by beating everyone",
  fightUnpaid: "You go home with nothing",
  pass: "close",
  passed: "closed",
  ruleNumbers: true,
  // 2026-12-23: dollars on every page, and nobody in Harrow pays in gold.
  money: "money",
  sums: "dollars",
  bossBeaten: "the act's boss case closes",
  thrownTakenBy: "the hatchet",
  dayOff: "day off",
  daysOff: "days off",
  dayOffName: { rest: "Rest", study: "Study", fence: "Shop" },
  // The act card shows the act's number alone, and the words table cuts the acts' names (BUILD-WORDS W3), so the log's
  // act line does too.
  actNames: false,
  // A foe is numbered only beside another of its name, in the log and the text game's screen, as the plates and
  // tooltips number it.
  foeNumbers: "twins",
  dayOffAction: { rest: "rest", study: "study", fence: "shop" },
  finishUpgrades: "finish studying",
  leaveShop: "leave the shop",
  passDay: "go out",
  ahead: "Ahead",
  power: "Habit",
  powers: "Habits",
  // The narration's lines as the first game's players read them (HG): a foe's act led by its kind, a total as ", to 8" (the
  // words table, noirWords.totals: the cold read took a total in brackets for a template's part).
  actorLead: "kind",
  totals: "to",
  // When the story between cases first speaks, for the text game's `story` before it has (HH).
  storyStarts: "when the first case closes",
  // A Rewrite told by its step's name and what it turns into or asks now (4d item 3): "Rewrite step 2 to 4 of book" in
  // the Ball's tip read as a note from the workshop (BRIEF 5.21, WORDS rule 7).
  rewriteBy: "name",
  // Rule 58: a foe that flees is defeated too, and a trigger that watches for a defeat says so (the look, 2026-12-12:
  // Back Alley Rules fired as the Debtors fled, and its words did not say a flee counts).
  defeated: "is defeated or flees",
  // Said on the case's page where one points, and in the text to whoever has nothing to point at.
  fightWaits: {
    comes: "Somebody is still to come. Once they're all in, you can close the case by beating everybody.",
    untouchable: "Somebody here can't be hit, so beating the others doesn't close the case.",
    rises: "Somebody here gets up again, so beating everybody doesn't close the case.",
  },
  meterStops: "Beat {who} and it stops.",
  atMost: "Only {n} of them can be here at once, so one you beat makes room for another.",
  refusesAt: "At {n} you can't play a Drink card.",
  kinds: { attack: "Attack", skill: "Skill", habit: "Habit" },
};
