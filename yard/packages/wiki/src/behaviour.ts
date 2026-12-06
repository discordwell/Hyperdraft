// Enemy behaviour in plain sentences, generated from the pattern data (bible
// part 3 section 3; BRIEF 1.7). Exact where the pattern is fixed ("Always
// opens with", "repeats in order", when a swap takes over), approximate where
// it is random ("about 65%"), with "never twice in a row" stated where it
// applies and a first pick's odds given apart when they differ from the later
// ones. No state graphs and no next-move tables.
//
// Each sentence comes with the claims it makes, as data. The simulator checks
// every claim across 400 seeds of real fights, so a sentence that says
// "always" or "never" or "about N%" or "once the step fills" is held to it.

import type { ActionDef, ActionId, EnemyDef, Game, PatternDef, PatternSwap, PickOption, TextCtx } from "@yard/core";
import { actionText, andList, capitalize, caseSteps, conditionText, triggerText, withVoice } from "@yard/core";

/** A sentence as parts: plain words, and intents the page styles as the game shows them. */
export type Part = string | { readonly intent: string; readonly name: string };
export type Sentence = readonly Part[];

export type Claim =
  /** Always: the pattern's first actions are these, in order. */
  | { readonly kind: "opens"; readonly actions: readonly ActionId[] }
  /** Always: from action number `after` on, the actions repeat in this order. */
  | { readonly kind: "cycle"; readonly order: readonly ActionId[]; readonly after: number }
  /** About: the share of actions numbered `from` to `through` (null: every one after `from`) that are this one. */
  | { readonly kind: "odds"; readonly action: ActionId; readonly percent: number; readonly exact: number; readonly from: number; readonly through: number | null }
  /** Never: this action twice in a row, from action number `after` on. */
  | { readonly kind: "neverTwice"; readonly action: ActionId; readonly after: number }
  /**
   * Rule 139: wherever the pattern gives `swap.from`, `swap.to` shows instead, exactly while `swap.when` holds and no
   * swap before it in `order` (the pattern's swaps as the engine tries them: a filled step's first, then a flag's, each
   * in the pattern's order) takes the same action first.
   */
  | { readonly kind: "swap"; readonly swap: PatternSwap; readonly order: readonly PatternSwap[] };

export type Behaviour = {
  readonly sentences: readonly Sentence[];
  readonly claims: readonly Claim[];
  /** Pattern swaps (rule 139): the claims hold for the action before the swap. */
  /** Each swap's action shown and the action it replaced, [to, from]; one action can replace several (tune-fights, 2026-12-06: the warned Ragman's Hooked Pole). */
  readonly swapsBack: readonly (readonly [ActionId, ActionId])[];
};

function tcOf(game: Game): TextCtx {
  return withVoice({ game, combat: null }, "it");
}

function intentPart(game: Game, def: ActionDef, actor: "enemy" | "scene"): Part {
  return { intent: actionText(tcOf(game), def, actor), name: def.name };
}

function actionOf(pattern: PatternDef, id: ActionId): ActionDef {
  const def = pattern.actions.find((a) => a.id === id);
  if (def === undefined) throw new Error(`pattern names ${id}, which it does not define`);
  return def;
}

/** "A, B and C" over parts. */
function listParts(parts: readonly Part[], last: string): Part[] {
  const out: Part[] = [];
  parts.forEach((p, i) => {
    if (i > 0) out.push(i === parts.length - 1 ? ` ${last} ` : ", ");
    out.push(p);
  });
  return out;
}

/** The chance of each option given the last pick (rng.ts rollPick): an option marked "never twice in a row" is left out after itself. */
function pickChances(options: readonly PickOption[], last: number | null): number[] {
  const allowed = options.map((o, i) => !(o.notTwice && i === last));
  const total = options.reduce((s, o, i) => s + (allowed[i] ? o.weight : 0), 0);
  return options.map((o, i) => (allowed[i] ? o.weight / total : 0));
}

/**
 * The long-run share of each option in a weighted pick with "never twice in a
 * row": the stationary distribution of the chain whose state is the last pick
 * (rng.ts rollPick). Floats are fine here; the wiki is not the engine.
 */
export function longRunShares(options: readonly PickOption[]): number[] {
  const n = options.length;
  let dist = pickChances(options, null);
  for (let iter = 0; iter < 2000; iter++) {
    const nd = new Array<number>(n).fill(0);
    dist.forEach((p, i) => pickChances(options, i).forEach((q, j) => (nd[j]! += p * q)));
    dist = nd;
  }
  return dist;
}

/**
 * A random pick's odds as the wiki states them: the long-run shares, and the
 * first pick's apart (`first`, else null) when they read differently. The
 * first pick has no last pick to rule out, so the Goon's first is Punch or
 * Grab at even odds while over a fight Punch comes about 65% of the time (R37).
 */
export function pickOdds(options: readonly PickOption[]): { readonly first: readonly number[] | null; readonly later: readonly number[] } {
  const first = pickChances(options, null);
  const later = longRunShares(options);
  return { first: first.some((s, i) => aboutPercent(s) !== aboutPercent(later[i]!)) ? first : null, later };
}

/** "About N%": the nearest 5, or the nearest 1 when that would read 0 or 100. */
export function aboutPercent(share: number): number {
  const five = Math.round(share * 20) * 5;
  if ((five === 0 && share > 0) || (five === 100 && share < 1)) return Math.round(share * 100);
  return five;
}

function stepName(game: Game, key: string): string {
  for (const c of Object.values(game.content.cases)) {
    const s = caseSteps(c).find((x) => x.key === key);
    if (s !== undefined) return s.name;
    if (c.optional?.key === key) return c.optional.name;
  }
  return key;
}

/** `actor` words the intents as an enemy's or a Scene's (rule 155: a Scene's arrival shows only what arrives). */
export function describePattern(game: Game, pattern: PatternDef, actor: "enemy" | "scene" = "enemy"): Behaviour {
  const sentences: Sentence[] = [];
  const claims: Claim[] = [];
  // An action is written out the first time a page names it and by its name after (tune-fights, 2026-12-06, for the
  // owner's 12,000-word manual, 2026-12-03): "Punch 7 (about 50%) or Grab: 3 damage and 2 Exposed on you ... Punch
  // (about 65%) or Grab (about 35%)".
  const told = new Set<ActionId>();
  const part = (id: ActionId): Part => {
    if (told.has(id)) return actionOf(pattern, id).name;
    told.add(id);
    return intentPart(game, actionOf(pattern, id), actor);
  };
  const k = pattern.opener.length;
  const opener = pattern.opener.map(part);
  if (k > 0) claims.push({ kind: "opens", actions: pattern.opener });
  // ", then " between every opening action: an intent's own text may hold a comma ("1 Mack arrives, up to 1 Mack").
  const lead: Part[] = k > 0 ? ["Always opens with ", ...opener.flatMap((p, i) => (i === 0 ? [p] : [", then ", p])), ". "] : [];

  const then = pattern.then;
  if (then.kind === "cycle") {
    const order = then.order.map(part);
    claims.push({ kind: "cycle", order: then.order, after: k });
    // An action that sends the enemy away happens once: "then Leave: flees", not "every turn".
    const leaves = actionOf(pattern, then.order[0]).effect.some((op) => op.op === "flee" && op.target.sel === "self");
    if (order.length === 1) {
      sentences.push(k > 0 ? [...lead.slice(0, -1), ", then ", order[0]!, leaves ? "." : " every turn."] : ["Every turn: ", order[0]!, "."]);
    } else if (order.length === 2) {
      sentences.push(
        k > 0
          ? [...lead.slice(0, -1), ", then alternates ", order[0]!, " and ", order[1]!, "."]
          : ["Alternates ", order[0]!, " and ", order[1]!, ", starting with ", actionOf(pattern, then.order[0]!).name, "."],
      );
    } else {
      const seq = order.flatMap((p, i) => (i === 0 ? [p] : [", then ", p]));
      sentences.push(k > 0 ? [...lead.slice(0, -1), ", then repeats in order: ", ...seq, "."] : ["Repeats in order: ", ...seq, "."]);
    }
  } else {
    const odds = pickOdds(then.options);
    // Each option with its odds, claimed over the actions numbered `from` to `through`.
    const picks = (shares: readonly number[], from: number, through: number | null): Part[] =>
      then.options.flatMap((o, i) => {
        const percent = aboutPercent(shares[i]!);
        claims.push({ kind: "odds", action: o.action, percent, exact: shares[i]!, from, through });
        return [...(i === 0 ? [] : [i === then.options.length - 1 ? " or " : ", "]), part(o.action), ` (about ${percent}%)`];
      });
    if (odds.first === null) {
      const start = k > 0 ? [...lead, "After that, each turn it picks at random: "] : ["Each turn it picks at random: "];
      sentences.push([...start, ...picks(odds.later, k, null), "."]);
    } else {
      const start = k > 0 ? [...lead, "On its next turn it picks at random: "] : ["On its first turn it picks at random: "];
      sentences.push([...start, ...picks(odds.first, k, k), "."]);
      sentences.push(["After that, each turn it picks at random: ", ...picks(odds.later, k + 1, null), "."]);
    }
    const never = then.options.filter((o) => o.notTwice);
    for (const o of never) claims.push({ kind: "neverTwice", action: o.action, after: k });
    if (never.length > 0) {
      const names = never.map((o) => actionOf(pattern, o.action).name);
      sentences.push([`It never uses ${names.join(" or ")} twice in a row.`]);
    }
  }

  // Rule 139's swaps. The action swapped out is named only, since the sentences above give what it does, and the swaps
  // one step makes share one sentence, one clause for each action swapped in (encounter v2's B1, 2026-12-04, to keep
  // the manual under 12,000 words: the Ragman's Read the debts swaps two of his actions).
  // A flag's swaps share one sentence too (tune-fights, 2026-12-06: the warned Ragman swaps three). Where a swap tried
  // before it takes the same action (rule 139, core engine/intents.ts effectiveAction: a filled step's swaps first, then
  // a flag's, each in the pattern's order), the clause says which wins.
  const order = [...pattern.swaps.filter((s) => s.when.swap === "stepFilled"), ...pattern.swaps.filter((s) => s.when.swap === "flag")];
  const swapsBack: (readonly [ActionId, ActionId])[] = [];
  const byStep = new Map<string, Map<ActionId, string[]>>();
  const byFlag = new Map<string, Map<ActionId, string[]>>();
  for (const s of pattern.swaps) {
    swapsBack.push([s.to, s.from]);
    claims.push({ kind: "swap", swap: s, order });
    const from = actionOf(pattern, s.from).name;
    const flagBefore = order.slice(0, order.indexOf(s)).find((o) => o.from === s.from && o.to !== s.to && o.when.swap === "flag");
    const named = flagBefore === undefined ? from : `${from} (unless ${actionOf(pattern, flagBefore.to).name} does)`;
    const into = s.when.swap === "stepFilled" ? byStep : byFlag;
    const key = s.when.swap === "stepFilled" ? s.when.step : s.when.flag;
    const clauses = into.get(key) ?? new Map<ActionId, string[]>();
    clauses.set(s.to, [...(clauses.get(s.to) ?? []), named]);
    into.set(key, clauses);
  }
  const each = (clauses: Map<ActionId, string[]>) => [...clauses].flatMap(([to, froms], i): Part[] => [...(i === 0 ? [] : [", and "]), part(to), ` replaces ${andList(froms)}`]);
  for (const [step, clauses] of byStep) sentences.push([`Once the step “${stepName(game, step)}” fills, `, ...each(clauses), "."]);
  for (const [flag, clauses] of byFlag) {
    const cond = conditionText(tcOf(game), { cond: "flag", flag: flag as never, set: true }).replace(/[.\s]+$/, "");
    sentences.push([capitalize(cond), " when the fight starts, ", ...each(clauses), " for the whole fight."]);
  }
  return { sentences, claims, swapsBack };
}

export function describeEnemy(game: Game, enemy: EnemyDef): Behaviour {
  const b = describePattern(game, enemy.pattern);
  const reactions: Sentence[] = enemy.triggers.map((t) => [triggerText(tcOf(game), t)]);
  return { ...b, sentences: [...b.sentences, ...reactions] };
}

/** A sentence as plain text, for search and tests. */
export function plainSentence(s: Sentence): string {
  return s.map((p) => (typeof p === "string" ? p : p.intent)).join("");
}
