// Grammar helpers for rendered text (wiki-and-executable-rules R1), and the
// phrases every operation's text shares: amounts, counts and units.
// Unit: operations and text (U2).

import type { Amount, Count, Sel } from "../ops.ts";
import type { TextCtx } from "../rules.ts";
import type { StatusId } from "../statuses.ts";
import type { EnemyId } from "../ids.ts";
import { enemyDef } from "../engine/lookup.ts";
import { evalAmount, selectUnits } from "../engine/interpreter.ts";

/** "1 card", "2 cards". */
export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

function joinList(items: readonly string[], conj: string): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} ${conj} ${items[items.length - 1]}`;
}

/** "a", "a and b", "a, b and c". */
export function andList(items: readonly string[]): string {
  return joinList(items, "and");
}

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

const STATUS_NAMES: Readonly<Record<StatusId, string>> = { grit: "Grit", exposed: "Exposed", shaken: "Shaken", bleeding: "Bleeding" };

export function statusName(s: StatusId): string {
  return STATUS_NAMES[s];
}

export function enemyName(tc: TextCtx, id: EnemyId): string {
  return enemyDef(tc.game.content, id).name;
}

/** "Goon" -> "Goons". */
export function enemyNames(tc: TextCtx, id: EnemyId): string {
  return `${enemyName(tc, id)}s`;
}

/** "1 Sewer Rat", "2 Sewer Rats". */
export function enemyCount(tc: TextCtx, id: EnemyId, n: number): string {
  return n === 1 ? `1 ${enemyName(tc, id)}` : `${n} ${enemyNames(tc, id)}`;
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
    case "named":
      return `each ${enemyName(tc, sel.enemy)}`;
  }
}

// ---------------------------------------------------------------------------
// Amounts (section 8, "Amounts")

/** A count read the same way at any time; the turn number reads by turns instead (`quantity`). */
type SteadyCount = Exclude<Count, { readonly count: "turn" }>;

/** "for each <this>". */
function eachPhrase(tc: TextCtx, c: SteadyCount): string {
  switch (c.count) {
    case "windowSize":
      return "card in your window";
    case "drunk":
      return "Drunk you have";
    case "differentSymbolsInOtherCards":
      return "different symbol among the other cards in your hand";
    case "differentStatusesOn":
      return `different status on ${c.target.sel === "player" ? "you" : unitPhrase(tc, c.target)}`;
    case "filledSteps":
      return "filled step";
    case "enemiesNamed":
      return `${enemyName(tc, c.enemy)} on the board`;
  }
}

/** "equal to <this>". */
function equalPhrase(tc: TextCtx, c: SteadyCount): string {
  switch (c.count) {
    case "windowSize":
      return "the number of cards in your window";
    case "drunk":
      return "your Drunk";
    case "differentSymbolsInOtherCards":
      return "the number of different symbols among the other cards in your hand";
    case "differentStatusesOn":
      return `the number of different statuses on ${c.target.sel === "player" ? "you" : unitPhrase(tc, c.target)}`;
    case "filledSteps":
      return "the number of filled steps";
    case "enemiesNamed":
      return `the number of ${enemyNames(tc, c.enemy)} on the board`;
  }
}

/**
 * The number an amount comes to now, when the text is shown in combat and the
 * amount can be worked out (rule 47); null otherwise. A count read from a unit
 * that is not known yet (a card's target before it is chosen) is not known.
 */
export function shownAmount(tc: TextCtx, amount: Amount): number | null {
  if (typeof amount === "number") return amount;
  const combat = tc.combat;
  if (combat === null) return null;
  if (amount.of.count === "differentStatusesOn" && selectUnits(combat.es, amount.of.target, combat.ctx).length === 0) return null;
  return evalAmount(combat.es, amount, combat.ctx);
}

/**
 * An amount with its noun: "6 damage", "1 card", "3 damage for each card in
 * your window", "4 damage, plus 4 for each different status on the target",
 * "Grit equal to your Drunk". `noun` takes the count: (n) => "card"/"cards".
 * `fix` turns a known number into the shown number (computeHit for damage).
 * `after` goes right after the noun: "2 damage to you". An amount that grows
 * with the turn reads by turns, as section 6.5 prints the Tar Street fire:
 * "2 damage to you on turn 1, and 2 more each turn after".
 */
export function quantity(
  tc: TextCtx,
  amount: Amount,
  noun: (n: number) => string,
  opts: { readonly fix?: (n: number) => number; readonly after?: string } = {},
): string {
  const after = opts.after ?? "";
  const shown = shownAmount(tc, amount);
  if (shown !== null) {
    const n = opts.fix === undefined ? shown : opts.fix(shown);
    return words(`${n}`, noun(n), after);
  }
  if (typeof amount === "number") return words(`${amount}`, noun(amount), after);
  const { base, per, of } = amount;
  if (of.count === "turn") {
    const first = base + per;
    return `${words(`${first}`, noun(first), after)} on turn 1, and ${Math.abs(per)} ${per < 0 ? "less" : "more"} each turn after`;
  }
  if (base === 0 && per === 1) return words(noun(2), after, "equal to", equalPhrase(tc, of));
  if (base === 0) return words(`${per}`, noun(per), after, "for each", eachPhrase(tc, of));
  const more = per < 0 ? `minus ${-per}` : `plus ${per}`;
  return `${words(`${base}`, noun(base), after)}, ${more} for each ${eachPhrase(tc, of)}`;
}

/** Joins the non-empty parts with spaces. */
export function words(...parts: readonly string[]): string {
  return parts.filter((p) => p !== "").join(" ");
}
