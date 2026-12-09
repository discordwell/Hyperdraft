// A game's words (BUILD.md X3; design-generic A4): the names the text code puts into its sentences for the hero, a
// fight, the days off and the actions between fights, the kind of card that stays in play. The sentences are the
// chassis's (English text, A.6); the nouns and phrases in them are the game's. A game states the words it names
// differently (`Game.words`); the rest are the chassis's plain ones below.
//
// The case track's and the risk resource's own words (steps, symbols, the spend, Drunk) are their mechanic's, and move
// with it behind the mechanic contract (X4).

import type { Game } from "../rules.ts";

export type Words = {
  /** The player's figure, as a line's speaker is named. */
  readonly hero: string;
  /** A fight, as a noun in a sentence: "pass the fight", "a fight is played only once". */
  readonly fight: string;
  /** Winning one, after "When you" or "when you": "win a fight". */
  readonly winFight: string;
  /** The log's line as one starts, before its name: "A fight begins". */
  readonly fightBegins: string;
  /** The log's line as one is won, before "on turn N": "Fight won". */
  readonly fightWon: string;
  /** The log's line as one is won by fighting through, the second way's other end (rule 181). */
  readonly fightPassed: string;
  /** Winning one by clearing the room, as a verb and after "the fight is": "win", "won" (X4c; the first game: "pass", "passed"). */
  readonly pass: string;
  readonly passed: string;
  /**
   * Whether the text game names the rule a fight's room line follows, "(rule 181)" (X4c): the first game's players read
   * its numbered rules; another game's lines name none.
   */
  readonly ruleNumbers: boolean;
  /** When a junk card that lasts the act leaves: "the act's boss is beaten". */
  readonly bossBeaten: string;
  /** A day off, one and several: "day off", "days off". */
  readonly dayOff: string;
  readonly daysOff: string;
  /** Each day off as a screen names it, and as its action is typed. */
  readonly dayOffName: Readonly<Record<DayOff, string>>;
  readonly dayOffAction: Readonly<Record<DayOff, string>>;
  /** Leaving the upgrade day off early, and leaving the shop. */
  readonly finishUpgrades: string;
  readonly leaveShop: string;
  /** A day with no lead and no day off left. */
  readonly passDay: string;
  /** A card that stays in play once played, one and several. */
  readonly power: string;
  readonly powers: string;
};

/** The three days off of the chassis's run (design-generic A.6): heal, upgrade, shop. */
export type DayOff = "rest" | "study" | "fence";

/** The chassis's plain words, for a game that states none of its own. */
export const CHASSIS_WORDS: Words = {
  hero: "The hero",
  fight: "fight",
  winFight: "win a fight",
  fightBegins: "A fight begins",
  fightWon: "Fight won",
  fightPassed: "Fight won by fighting through",
  pass: "win",
  passed: "won",
  ruleNumbers: false,
  bossBeaten: "the act's boss is beaten",
  dayOff: "day off",
  daysOff: "days off",
  dayOffName: { rest: "Rest", study: "Training", fence: "The Shop" },
  dayOffAction: { rest: "rest", study: "train", fence: "shop" },
  finishUpgrades: "finish training",
  leaveShop: "leave the shop",
  passDay: "let the day pass",
  power: "Power",
  powers: "Powers",
};

const resolved = new WeakMap<Partial<Words>, Words>();

/**
 * " (rule 155)", " (rules 22, 23)": the rule a line follows, for a game whose words name its rules (`ruleNumbers`: the
 * first game's players read its numbered rules); nothing for another game (the X4c check: delve's screens cited the
 * first game's rules). `rules` is what goes inside the brackets.
 */
export function ruleCited(w: Pick<Words, "ruleNumbers">, rules: string): string {
  return w.ruleNumbers ? ` (${rules})` : "";
}

/** The words a game plays: its own over the chassis's. */
export function wordsOf(game: Pick<Game, "words">): Words {
  const own = game.words;
  if (own === undefined) return CHASSIS_WORDS;
  let w = resolved.get(own);
  if (w === undefined) resolved.set(own, (w = { ...CHASSIS_WORDS, ...own }));
  return w;
}
