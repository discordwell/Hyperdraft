// Grammar helpers for rendered text (wiki-and-executable-rules R1), and the
// phrases every operation's text shares: amounts, counts and units.
// Unit: operations and text (U2).

import type { EnemyDef } from "../content.ts";
import { EVERYTHING } from "../content.ts";
import type { Amount, Count, Sel } from "../ops.ts";
import type { EncSim, Game, TextCtx } from "../rules.ts";
import type { EffectCtx } from "../state.ts";
import type { StatusKey } from "../statuses.ts";
import { CLASSIC_STATUSES, statusNameIn, statusTableOf } from "../statuses.ts";
import type { EnemyId } from "../ids.ts";
import { idiv } from "../math.ts";
import { cardDef, enemyDef } from "../engine/lookup.ts";
import { intentHidden } from "../engine/intents.ts";
import { evalAmount, selectUnits } from "../engine/interpreter.ts";
import { blockWord, encounterWord, pluralOf, wordsOf } from "./words.ts";

/** "1 card", "2 cards". */
export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** What is laid on a step going again, everywhere in the same words, and never as what the step asks: "empties 2 circles on X", "empties every circle on X". */
export const empties = (n: number, which: string): string => `empties ${n >= EVERYTHING ? "every circle" : plural(n, "circle", "circles")} on ${which}`;

function joinList(items: readonly string[], conj: string): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} ${conj} ${items[items.length - 1]}`;
}

/** "a", "a and b", "a, b and c". */
export function andList(items: readonly string[]): string {
  return joinList(items, "and");
}

/** An amount counted off the enemies, right after "to all enemies": the second time they are "them". */
export const EACH_ENEMY = new RegExp("for each enemy(?! )");

/** "a", "a or b", "a, b or c". */
export function orList(items: readonly string[]): string {
  return joinList(items, "or");
}

/** "once", "twice", "3 times". */
export function times(n: number): string {
  if (n === 1) return "once";
  if (n === 2) return "twice";
  return `${n} times`;
}

/** Upper-case first letter. */
export function capitalize(s: string): string {
  return s.length === 0 ? s : s.charAt(0).toUpperCase() + s.slice(1);
}

/** Upper-cases the first letter and ends with a period: "deal 6 damage" -> "Deal 6 damage." */
export function sentence(clause: string): string {
  return `${capitalize(clause)}.`;
}

/** "a Goon", "an Ace". */
export function article(noun: string): string {
  const first = noun.charAt(0).toLowerCase();
  return `${"aeiou".includes(first) && first !== "" ? "an" : "a"} ${noun}`;
}

// ---------------------------------------------------------------------------
// Voice. Card, relic and Habit text speaks to the player ("deal 6 damage",
// "gain 5 Block"); intent text describes the actor ("gains 10 Block",
// "2 damage to you"). During combat the effect's source decides when no voice
// was set.

export type Voice = NonNullable<TextCtx["voice"]>;

export function withVoice(tc: TextCtx, voice: Voice): TextCtx {
  return { ...tc, voice };
}

export function voiceOf(tc: TextCtx): Voice {
  const set = tc.voice;
  if (set !== undefined) return set;
  const src = tc.combat?.ctx.source.src;
  return src === "enemy" || src === "scene" ? "it" : "you";
}

// ---------------------------------------------------------------------------
// Names

/** A status's name in the game's table (statuses.ts). */
export function gameStatusName(game: Pick<Game, "statuses">, s: StatusKey): string {
  return statusNameIn(statusTableOf(game), s);
}

/** A status's name in the classic four's table, for a reader with no game (the wiki's terms). */
export function statusName(s: StatusKey): string {
  return statusNameIn(CLASSIC_STATUSES, s);
}

// Content names some enemies with an article ("The Peacoat"); the text keeps
// the name and writes it as a sentence needs it.

/** A name as it reads after other words: "The Peacoat" -> "the Peacoat"; a name without the article is unchanged. */
export function midSentence(name: string): string {
  return name.startsWith("The ") ? `the ${name.slice("The ".length)}` : name;
}

/**
 * A foe's move in core's words, with what a page draws apart kept apart. Regression (test players of Harrow and Mothlight,
 * 2026-12-25): "no Miners arrive" stood as a whole move and said no reason, where as many stood as may, and the Bellows'
 * "gains 5 Block and 5 damage" was read as something it gains.
 */
export const moveSaid = (text: string): string => text.replace(/\bno ([A-Z][^,:;]*?) arrives?\b/g, "no more $1 can come now").replace(/(, | and )(\d+ damage)\b/g, "$1deals $2");

/** The enemy as a kind of enemy, for "each Goon", "every Peacoat flees", "Peacoat on the board": a leading "The" goes. */
export function enemyName(tc: TextCtx, id: EnemyId): string {
  const name = enemyDef(tc.game.content, id).name;
  return name.startsWith("The ") ? name.slice("The ".length) : name;
}

/** "Goon" -> "Goons", "Dead Man" -> "Dead Men", "Committee Lady" -> "Committee Ladies"; a name with a comma stays as it is ("2 Zombie Process, lying"). */
export function enemyNames(tc: TextCtx, id: EnemyId): string {
  const name = enemyName(tc, id);
  return name.includes(",") ? name : name.endsWith("Man") || name.endsWith("man") ? `${name.slice(0, -2)}en` : pluralOf(name);
}

/** Whether an enemy reads by name alone: an elite, a boss, or anyone whose name is his own. */
export const goesByName = (def: EnemyDef): boolean => def.named === true || def.role === "elite" || def.role === "boss";

/** "1 Sewer Rat", "2 Sewer Rats"; one enemy named with an article reads "the Peacoat", and one of a kind (an elite or a boss) by name alone: "Big Sal". */
export function enemyCount(tc: TextCtx, id: EnemyId, n: number): string {
  const def = enemyDef(tc.game.content, id);
  const name = def.name;
  if (n === 1) return name.startsWith("The ") ? midSentence(name) : goesByName(def) ? name : `1 ${name}`;
  return `${n} ${enemyNames(tc, id)}`;
}

/**
 * A named selector as a noun: one of a kind reads by name ("the Ragman", "Big Sal"), any
 * other enemy as `each` of its kind ("each Debtor"), a cast name as itself.
 */
export function namedPhrase(tc: TextCtx, sel: { readonly enemy: EnemyId; readonly cast?: string }, each: "each" | "every"): string {
  if (sel.cast !== undefined) return sel.cast;
  return goesByName(enemyDef(tc.game.content, sel.enemy)) ? enemyCount(tc, sel.enemy, 1) : `${each} ${enemyName(tc, sel.enemy)}`;
}

/** How a unit selector reads as an object: "the target", "it", "you", "itself", "all enemies", "each Goon". */
export function unitPhrase(tc: TextCtx, sel: Sel): string {
  const voice = voiceOf(tc);
  switch (sel.sel) {
    case "chosen":
      return "the target";
    case "subject":
      return "it";
    case "player":
      return voice === "you" ? "yourself" : "you";
    case "self":
      return voice === "you" ? "yourself" : "itself";
    case "leftOfSelf":
      return "the enemy on its left";
    case "allEnemies":
      return "all enemies";
    case "cameIn":
      return "each of them";
    case "named":
      return namedPhrase(tc, sel, "each");
  }
}

// ---------------------------------------------------------------------------
// Amounts (section 8, "Amounts")

/** Where V6 reads its symbols: "among the other cards in your hand", "in your hand", "in your window". */
function symbolsWhere(within: "otherCards" | "hand" | "window" | "spent"): string {
  return within === "spent" ? "you spend" : within === "otherCards" ? "among the other cards in your hand" : within === "hand" ? "in your hand" : "in your window";
}

/** "for each <this>". */
export function eachPhrase(tc: TextCtx, c: Count): string {
  switch (c.count) {
    case "windowSize":
      return "card in your window";
    case "drunk":
      return "Drunk you have";
    case "differentSymbols":
      return `different symbol ${symbolsWhere(c.in)}`;
    case "differentStatusesOn":
      return `different status on ${c.target.sel === "player" ? "you" : unitPhrase(tc, c.target)}`;
    case "statusStacks": {
      const name = `${c.every === undefined ? "" : `${c.every} `}${gameStatusName(tc.game, c.status)}`;
      return c.target.sel === "player" ? `${name} you have` : c.target.sel === "self" ? `${name} it has` : c.target.sel === "subject" ? `${name} on it` : `${name} on the target`;
    }
    case "filledSteps":
      return "filled step";
    case "timesPlayed":
      return `${cardDef(tc.game.content, c.card).name} you've played this ${encounterWord(wordsOf(tc.game))}`;
    case "stepsLeft":
      return "step still to fill";
    case "symbolsOnCase":
      return "symbol on the case";
    case "drinksThisEncounter":
      return `Drink card you've played this ${encounterWord(wordsOf(tc.game))}`;
    case "dealt":
      return c.over === true ? "damage left over" : "damage dealt";
    case "onEnemies":
      return `${gameStatusName(tc.game, c.status)} on any enemy`;
    case "quiet":
      return "enemy not about to attack";
    case "blows":
      return "hit coming at you";
    case "blow":
      return "damage it is about to do";
    case "tookFromYou":
      return "health it took";
    case "met":
      return `enemy you've met this ${encounterWord(wordsOf(tc.game))}`;
    case "inHand":
      return "other card in your hand";
    case "deed":
      return "point of it";
    case "meterFilled":
      return "box of the meter filled";
    case "enemiesNamed":
      return enemyName(tc, c.enemy);
    case "enemies":
      return "enemy";
    case "beaten":
      return c.only !== undefined ? "man you've put down here" : "man you've beaten here";
    case "litWindows":
      return "lit window";
    case "topCost":
      return "energy your next card costs";
    case "tagged":
      return "tag";
    case "taken":
      return "card of yours he holds";
    case "torn":
    case "cameIn":
      return "of them";
    case "goaded":
      return "that does";
    case "aboutToAttack":
      return "enemy about to attack";
    case "comingIn":
      return "enemy coming in next turn";
    case "turn":
      return `turn of this ${encounterWord(wordsOf(tc.game))}`;
    case "energy":
      return "energy you have";
    case "playedThisTurn":
      return c.only === "drink" ? "Drink card you played this turn" : "card you played this turn";
    case "pairedInHand":
      return "Paired card in your hand";
    case "held":
      return "card you're still holding";
    case "exhausted":
      return `card Exhausted this ${c.in === "turn" ? "turn" : encounterWord(wordsOf(tc.game))}`;
    case "scriedThisEncounter":
      return `card you have scried this ${encounterWord(wordsOf(tc.game))}`;
    case "spentThisEncounter":
      return `card you have spent this ${encounterWord(wordsOf(tc.game))}`;
    case "spendLimit":
      return "point of your spend limit";
    case "block":
      return `${blockWord(wordsOf(tc.game))} you have`;
    // A module that keeps a count words the cards that read it (Mechanic.cardText); this is the count's bare name.
    case "mech":
      return c.of;
  }
}

/** "equal to <this>". */
export function equalPhrase(tc: TextCtx, c: Count): string {
  switch (c.count) {
    case "windowSize":
      return "the number of cards in your window";
    case "drunk":
      return "your Drunk";
    case "differentSymbols":
      return `the number of different symbols ${symbolsWhere(c.in)}`;
    case "differentStatusesOn":
      return `the number of different statuses on ${c.target.sel === "player" ? "you" : unitPhrase(tc, c.target)}`;
    case "statusStacks": {
      const name = gameStatusName(tc.game, c.status);
      const whose = c.target.sel === "player" ? `your ${name}` : c.target.sel === "subject" || c.target.sel === "self" ? `its ${name}` : `the target's ${name}`;
      return c.every === undefined ? whose : `1 for each ${c.every} of ${whose}`;
    }
    case "filledSteps":
      return "the number of filled steps";
    case "timesPlayed":
      return `how often you've played ${cardDef(tc.game.content, c.card).name} this ${encounterWord(wordsOf(tc.game))}`;
    case "stepsLeft":
      return "the number of steps still to fill";
    case "symbolsOnCase":
      return "the number of symbols on the case";
    case "drinksThisEncounter":
      return `the number of Drink cards you've played this ${encounterWord(wordsOf(tc.game))}`;
    case "dealt":
      return c.over === true ? "what was left over" : "the damage dealt";
    case "onEnemies":
      return `all the ${gameStatusName(tc.game, c.status)} on enemies`;
    case "quiet":
      return "the number of enemies not about to attack";
    case "blows":
      return "the number of hits coming at you";
    case "blow":
      return "what the target is about to do to you";
    case "tookFromYou":
      return "the health it took";
    case "met":
      return `the number of enemies you've met this ${encounterWord(wordsOf(tc.game))}`;
    case "inHand":
      return "the number of other cards in your hand";
    case "deed":
      return "what it came to";
    case "meterFilled":
      return "the number of the meter's boxes filled";
    case "enemiesNamed":
      return `the number of ${enemyNames(tc, c.enemy)}`;
    case "enemies":
      return "the number of enemies";
    case "beaten":
      return c.only !== undefined ? "the number of men you've put down here" : "the number of men you've beaten here";
    case "litWindows":
      return "the number of lit windows";
    case "topCost":
      return "what your next card costs";
    case "tagged":
      return "the number of relics he has tagged";
    case "taken":
      return "the number of your cards he holds";
    case "torn":
    case "cameIn":
      return "the number of them";
    case "goaded":
      return "the number that do";
    case "aboutToAttack":
      return "the number of enemies about to attack";
    case "comingIn":
      return "the number of enemies coming in next turn";
    case "turn":
      return `the number of turns this ${encounterWord(wordsOf(tc.game))} has taken`;
    case "energy":
      return "your energy";
    case "playedThisTurn":
      return c.only === "drink" ? "the number of Drink cards you played this turn" : "the number of cards you played this turn";
    case "pairedInHand":
      return "the number of Paired cards in your hand";
    case "held":
      return "the number of cards you're still holding";
    case "exhausted":
      return `the number of cards Exhausted this ${c.in === "turn" ? "turn" : encounterWord(wordsOf(tc.game))}`;
    case "scriedThisEncounter":
      return `the number of cards you have scried this ${encounterWord(wordsOf(tc.game))}`;
    case "spentThisEncounter":
      return `the number of cards you have spent this ${encounterWord(wordsOf(tc.game))}`;
    case "spendLimit":
      return "your spend limit";
    case "block":
      return `your ${blockWord(wordsOf(tc.game))}`;
    case "mech":
      return c.of;
  }
}

/**
 * V8: a count compared with a number, as a condition opens a clause: "if your
 * window holds 4 or more cards", "if you played 1 or fewer cards this turn",
 * "if your hand shows all 5 symbols".
 */
export function comparePhrase(tc: TextCtx, c: Count, n: number, atLeast: boolean): string {
  // "N or more" takes a plural whatever N is: "1 or more cards".
  const more = atLeast ? "or more" : "or fewer";
  const less = atLeast ? "or more" : "or less";
  switch (c.count) {
    case "windowSize":
      return `if your window holds ${n} ${more} cards`;
    case "drunk":
      return `if your Drunk is ${n} ${less}`;
    case "comingIn":
      return `if ${n} ${more} enemies are coming in next turn`;
    case "turn":
      return `if it is turn ${n} ${atLeast ? "or later" : "or sooner"}`;
    case "energy":
      return `if you have ${n} ${less} energy`;
    case "block":
      return `if you have ${n} ${less} ${blockWord(wordsOf(tc.game))}`;
    case "mech":
      return `if ${c.of} is ${n} ${less}`;
    case "playedThisTurn":
      // V2's drink filter (2026-12-03, Breath Mints): "if you played no Drink card this turn".
      if (c.only === "drink") return !atLeast && n === 0 ? "if you played no Drink card this turn" : `if you played ${n} ${more} Drink cards this turn`;
      return `if you played ${n} ${more} cards this turn`;
    case "statusStacks": {
      const name = gameStatusName(tc.game, c.status);
      if (c.target.sel === "player") return `if you have ${n} ${more} ${name}`;
      return `if ${c.target.sel === "subject" || c.target.sel === "self" ? "it" : "the target"} has ${n} ${more} ${name}`;
    }
    case "enemies":
      return !atLeast && n === 1 ? "if there is only one enemy" : `if there are ${n} ${more} enemies`;
    case "beaten":
      return c.only !== undefined && !atLeast && n === 0 ? "if you've put nobody down" : `if you've beaten ${n} ${more} men here`;
    case "litWindows":
      return `if ${n} ${more} windows are lit`;
    case "topCost":
      return `if your next card costs ${n} ${more}`;
    case "tagged":
      return `if ${n} ${more} of your relics are tagged`;
    case "taken":
      return `if he holds ${n} ${more} of your cards`;
    case "torn":
      return `if you took ${n} ${more} of them`;
    case "goaded":
      return `if ${n} ${more} of them do`;
    case "cameIn":
      return `if ${n} ${more} of them come in`;
    case "aboutToAttack":
      return atLeast && n === 1 ? "if an enemy is about to attack" : !atLeast && n === 0 ? "if no enemy is about to attack" : `if ${n} ${more} enemies are about to attack`;
    case "enemiesNamed":
      // A person with a name of his own is there or he is not: "if Mr. Osgood is standing".
      if (goesByName(enemyDef(tc.game.content, c.enemy)) && n === (atLeast ? 1 : 0)) return `if ${enemyCount(tc, c.enemy, 1)} is ${atLeast ? "" : "not "}standing`;
      if (n === (atLeast ? 1 : 0)) return `if there is ${atLeast ? "still a" : "no"} ${enemyName(tc, c.enemy)}`;
      return `if there are ${n} ${more} ${enemyNames(tc, c.enemy)}`;
    case "pairedInHand":
      return `if ${n} ${more} cards in your hand are Paired`;
    case "held":
      return `if you're still holding ${n} ${more} cards`;
    case "exhausted":
      return `if ${n} ${more} cards are Exhausted this ${c.in === "turn" ? "turn" : encounterWord(wordsOf(tc.game))}`;
    case "scriedThisEncounter":
      return `if you have scried ${n} ${more} cards this ${encounterWord(wordsOf(tc.game))}`;
    case "spentThisEncounter":
      return `if you have spent ${n} ${more} cards this ${encounterWord(wordsOf(tc.game))}`;
    case "spendLimit":
      return `if your spend limit is ${n} ${less}`;
    case "filledSteps":
      return `if ${n} ${more} steps are filled`;
    case "timesPlayed":
      return `if you've played ${cardDef(tc.game.content, c.card).name} ${n} ${more} times this ${encounterWord(wordsOf(tc.game))}`;
    case "stepsLeft":
      return !atLeast && n === 1 ? "if only 1 step is still to fill" : `if ${n} ${more} steps are still to fill`;
    case "symbolsOnCase":
      return `if ${n} ${more} symbols are on the case`;
    case "drinksThisEncounter":
      return `if you've played ${n} ${more} Drink cards this ${encounterWord(wordsOf(tc.game))}`;
    case "dealt":
      return `if ${n} ${less} damage was ${c.over === true ? "left over" : "dealt"}`;
    case "onEnemies":
      return `if enemies have ${n} ${more} ${gameStatusName(tc.game, c.status)} between them`;
    case "quiet":
      return `if ${n} ${more} enemies are not about to attack`;
    case "blows":
      return `if ${n} ${more} hits are coming at you`;
    case "blow":
      return `if it is about to do ${n} ${more} damage to you`;
    case "tookFromYou":
      return atLeast && n === 1 ? `if it gets through your ${blockWord(wordsOf(tc.game))}` : `if it took ${n} ${less} health`;
    case "met":
      return `if you've met ${n} ${more} enemies this ${encounterWord(wordsOf(tc.game))}`;
    case "inHand":
      return `if you hold ${n} ${more} other cards`;
    case "deed":
      return `if it came to ${n} ${more}`;
    case "meterFilled":
      return c.page === true ? `if you owe ${n} ${more}` : `if ${n} ${more} of the meter's boxes are filled`;
    case "differentStatusesOn":
      return `if ${c.target.sel === "player" ? "you have" : `${unitPhrase(tc, c.target)} has`} ${n} ${more} different statuses`;
    case "differentSymbols": {
      const who = c.in === "otherCards" ? "the other cards in your hand show" : c.in === "hand" ? "your hand shows" : "your window shows";
      if (c.in === "spent") return `if you spend ${n} ${more} different symbols`;
      if (atLeast && n === 5) return `if ${who} all 5 symbols`;
      return `if ${who} ${n} ${more} different symbols`;
    }
  }
}

/**
 * V10: how many times a hit lands, after its amount: "" once, "twice",
 * "3 times"; a count reads "once for each <this>", or ", and again for each
 * <this>" after a hit it always has, outside combat and, in it, the number it
 * comes to, or its words at 0 (countedShown).
 */
export function hitsPhrase(tc: TextCtx, hits: Amount): string {
  if (typeof hits === "number") return hits === 1 ? "" : times(hits);
  const shown = countedShown(tc, hits);
  return shown === null ? hitsRule(tc, hits) : shown === 1 ? "" : times(shown);
}

/** How a count of hits is worked out: "once for each turn of this encounter"; after a hit it always has, ", and again for each filled step", "twice, and again for each filled step". */
function hitsRule(tc: TextCtx, hits: Exclude<Amount, number>): string {
  const { base, per, of } = hits;
  if (base === 0) return `${times(per)} for each ${eachPhrase(tc, of)}`;
  return `${base === 1 ? "" : times(base)}, and ${per === 1 ? "again" : `${times(per)} more`} for each ${eachPhrase(tc, of)}`;
}

/** What is a height and not things you count off: Grit, Block, Drunk, energy. */
const HEIGHTS: ReadonlySet<Count["count"]> = new Set(["statusStacks", "block", "drunk", "energy", "spendLimit", "topCost", "deed", "meterFilled", "dealt", "blow", "tookFromYou", "onEnemies", "mech"]);

/** Whether an amount is said as "equal to" its count. Things are counted off one by one, as you would aloud: "draw 1 card for each enemy about to attack". */
const equals = ({ base, per, of }: Exclude<Amount, number>): boolean => base === 0 && per === 1 && HEIGHTS.has(of.count);

/** Whether an amount reads "Exposed equal to the target's Shaken" here, its words and not its number. */
export const saysEqual = (tc: TextCtx, amount: Amount): boolean => typeof amount !== "number" && equals(amount) && countedShown(tc, amount) === null;

/**
 * The number an amount comes to now, when the text is shown in combat and the
 * amount can be worked out (rule 47); null otherwise. A count read from a unit
 * that is not known yet (a card's target before it is chosen) is not known.
 */
export function shownAmount(tc: TextCtx, amount: Amount): number | null {
  if (typeof amount === "number") return amount;
  const combat = tc.combat;
  if (combat === null || combat.countsUnknown === true) return null;
  const of = amount.of;
  if ((of.count === "differentStatusesOn" || of.count === "statusStacks" || of.count === "blow") && selectUnits(combat.es, of.target, combat.ctx).length === 0) return null;
  if (movesHidden(combat.es, of, combat.ctx)) return null;
  return evalAmount(combat.es, amount, combat.ctx);
}

/**
 * Whether a count turns on what somebody means to do and the player cannot see it. Bug (the played runs, 2026-12-25): with
 * Smoked Glasses an upgraded Telegraphed said the coming blow in the hand ("Gain 14 Block"), and so did every card that
 * counts those about to attack, or how many it makes attack.
 */
function movesHidden(es: EncSim, of: Count, ctx: EffectCtx): boolean {
  switch (of.count) {
    case "blow":
      return selectUnits(es, of.target, ctx).some((u) => u.unit === "enemy" && intentHidden(es, u.uid));
    case "blows":
    case "quiet":
    case "aboutToAttack":
    case "goaded":
      return es.enc.enemies.some((e) => intentHidden(es, e.uid));
    default:
      return false;
  }
}

/**
 * The number a counted amount shows in text now, or null when it shows its
 * words: out of combat, while the count is not known, and when it comes to 0.
 * At 0 the number reads as a dead card ("Deal 5 damage 0 times.", "Deal 0
 * damage.", "Gain 0 energy.") where the words say what the card waits on
 * (tidy, 2026-12-06).
 */
function countedShown(tc: TextCtx, amount: Exclude<Amount, number>): number | null {
  const shown = shownAmount(tc, amount);
  return shown === 0 ? null : shown;
}

/**
 * An amount with its noun: "6 damage", "1 card", "3 damage for each card in
 * your window", "4 damage, plus 4 for each different status on the target",
 * "Grit equal to your Drunk". `noun` takes the count: (n) => "card"/"cards".
 * `fix` turns a known number into the shown number (computeHit for damage).
 * `after` goes right after the noun: "2 damage to you". Where the number is
 * known it stands alone: how it is worked out is the card's `rule` (text/hand.ts).
 */
export function quantity(
  tc: TextCtx,
  amount: Amount,
  noun: (n: number) => string,
  opts: { readonly fix?: (n: number) => number; readonly after?: string; /** What it counts out is things too: "1 card for each Drunk you have". */ readonly things?: true } = {},
): string {
  const after = opts.after ?? "";
  const known = (shown: number) => {
    const n = opts.fix === undefined ? shown : opts.fix(shown);
    return words(`${n}`, noun(n), after);
  };
  if (typeof amount === "number") return known(amount);
  // At 0 the words say what the card waits on (countedShown), unless the number shown is not 0: an attack's Grit on a
  // count of 0 (the doubled pool's review, 2026-12-20: Stiff-Arm at 0 Block and 5 Grit read its words and dealt 5).
  const shown = shownAmount(tc, amount);
  if (shown !== null && (shown !== 0 || (opts.fix !== undefined && opts.fix(0) !== 0))) return known(shown);
  const { base, per, of } = amount;
  if (equals(amount) && opts.things !== true) return words(noun(2), after, "equal to", equalPhrase(tc, of));
  if (base === 0) return words(`${per}`, noun(per), after, "for each", eachPhrase(tc, of));
  // One that starts late, the Ragman's interest: 2 on turn 4, 3 on turn 5.
  if (of.count === "turn" && base < 0 && per > 0 && base % per === 0) return words(`${per}`, noun(per), after, `for each turn after turn ${idiv(-base, per)}`);
  // Each number as it would land: Exposed and Grit are in the first, and Exposed in what each one adds.
  const fix = opts.fix ?? ((n: number) => n);
  const first = fix(base);
  const each = fix(base + per) - first;
  const more = each < 0 ? `minus ${-each}` : `plus ${each}`;
  return `${words(`${first}`, noun(first), after)}, ${more} for each ${eachPhrase(tc, of)}`;
}

/** Joins the non-empty parts with spaces; a part that opens with a comma sits against the one before it. */
export function words(...parts: readonly string[]): string {
  return parts.filter((p) => p !== "").join(" ").replaceAll(" ,", ",");
}
