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

import type { ActionDef, ActionId, CaseDef, Condition, Difficulty, Effect, EnemyDef, FoePut, Game, PatternDef, PatternSwap, PickOption, PieceKind, TextCtx } from "@yard/core";
import { actionText, andList, caseEffects, capitalize, caseSteps, conditionText, healthWord, mechFoePuts, opsIn, standsAsClause, triggerText, withVoice, wordsOf, enemiesOfCase, enemyMaxHp } from "@yard/core";

/** A sentence as parts: plain words, and intents the page styles as the game shows them. */
export type Part = string | { readonly intent: string; readonly name: string };
export type Sentence = readonly Part[];

export type Claim =
  /** Always: the pattern's first actions are these, in order. */
  | { readonly kind: "opens"; readonly actions: readonly ActionId[] }
  /** Always: from action number `after` on, the actions repeat in this order. */
  | { readonly kind: "cycle"; readonly order: readonly ActionId[]; readonly after: number }
  /**
   * Always: from action number `after` on, the actions repeat in this order, each place of it holding its move of the
   * round it is: the first of its list in the first round, and its last from then on (`roundsOf`).
   */
  | { readonly kind: "rounds"; readonly round: readonly (readonly ActionId[])[]; readonly after: number }
  /** About: the share of actions numbered `from` to `through` (null: every one after `from`) that are this one. */
  | { readonly kind: "odds"; readonly action: ActionId; readonly percent: number; readonly exact: number; readonly from: number; readonly through: number | null }
  /** Never: this action twice in a row, from action number `after` on. */
  | { readonly kind: "neverTwice"; readonly action: ActionId; readonly after: number }
  /**
   * Rule 139: wherever the pattern gives `swap.from`, `swap.to` shows instead, exactly while `swap.when` holds and no
   * swap before it in `order` (the pattern's swaps as the engine tries them: a filled step's first, then a flag's, each
   * in the pattern's order) takes the same action first. The swaps chain: one may start from an action another brings in.
   */
  | { readonly kind: "swap"; readonly swap: PatternSwap; readonly order: readonly PatternSwap[] }
  /**
   * As the foe acts: `action` where its own sentence `says` holds, and its order's move everywhere else. Whether the
   * sentence holds is read by the game's own reading of it (own.ts `WikiOwn.readings`), never by the rule that chose.
   */
  | { readonly kind: "put"; readonly action: ActionId; readonly says: string };

export type Behaviour = {
  readonly sentences: readonly Sentence[];
  readonly claims: readonly Claim[];
  /** Pattern swaps (rule 139): the claims hold for the action before the swap. */
  /** Each swap's action shown and the action it replaced, [to, from]; one action can replace several (tune-fights, 2026-12-06: the warned Ragman's Hooked Pole). */
  readonly swapsBack: readonly (readonly [ActionId, ActionId])[];
  /** A case's own swaps of this enemy's actions (swapAction on a step's fill), [to, from]; a subset of swapsBack. */
  readonly caseSwaps?: readonly (readonly [ActionId, ActionId])[];
  /** Moves the pattern never gives, which the fight itself sets in a turn's place: a turn that shows one says nothing of the pattern. */
  readonly setByFight: readonly ActionId[];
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

/**
 * An order that goes round with one move hitting harder each round, which a pack writes out round by round: the opener is
 * the first rounds and the order it settles in is the last (Only Skating's Huntsman: thirty moves, three of them his).
 */
export type Rounds = { readonly lead: readonly ActionId[]; readonly round: readonly ActionId[]; readonly climbs: ReadonlyMap<ActionId, Climb> };
/** A move that climbs, kept under its first round's id: every round's id, how much more it hits for each round, and where it stops, on Hard too. */
export type Climb = { readonly ids: readonly ActionId[]; readonly each: boolean; readonly regular: Steps; readonly hard: Steps };
type Steps = { readonly by: number; readonly last: number };

/** A move with its hit's number taken out, and that number: two rounds of one climbing move differ in nothing else. */
function hitOut(effect: Effect): { readonly shape: string; readonly n: number | null; readonly each: boolean } {
  const hits = effect.flatMap((op) => (op.op === "attack" ? [op] : []));
  const [hit] = hits;
  if (hits.length !== 1 || hit === undefined || typeof hit.amount !== "number") return { shape: JSON.stringify(effect), n: null, each: false };
  return { shape: JSON.stringify(effect.map((op) => (op === hit ? { ...op, amount: 0 } : op))), n: hit.amount, each: hit.times !== undefined && hit.times !== 1 };
}

/** What a number does over the rounds: the same each time (0), or so much more each time; null for anything else. */
function stepsOf(ns: readonly (number | null)[]): Steps | null {
  if (ns.every((n) => n === null)) return { by: 0, last: 0 };
  const nums = ns.flatMap((n) => (n === null ? [] : [n]));
  const by = nums[1]! - nums[0]!;
  return nums.length === ns.length && by >= 0 && nums.every((n, i) => i === 0 || n - nums[i - 1]! === by) ? { by, last: nums.at(-1)! } : null;
}

/** The rounds of a pattern written out round by round, or null where it is no such pattern. Three rounds at the least. */
export function roundsOf(pattern: PatternDef): Rounds | null {
  const then = pattern.then;
  if (then.kind !== "cycle" || pattern.ruled === true) return null;
  const all = [...pattern.opener, ...then.order];
  const p = then.order.length;
  const shape = (id: ActionId): string => {
    const a = actionOf(pattern, id);
    return JSON.stringify([a.name, a.how ?? null, a.answer ?? null, hitOut(a.effect).shape, a.hardEffect === undefined ? null : hitOut(a.hardEffect).shape]);
  };
  let start = all.length - p;
  while (start > 0 && shape(all[start - 1]!) === shape(all[start - 1 + p]!)) start--;
  start += (all.length - start) % p;
  const round = all.slice(start, start + p);
  if ((all.length - start) / p < 3) return null;
  const climbs = new Map<ActionId, Climb>();
  for (const [j, first] of round.entries()) {
    const ids = all.filter((_, i) => i >= start && (i - start) % p === j);
    const over = (of: (a: ActionDef) => Effect) => stepsOf(ids.map((id) => hitOut(of(actionOf(pattern, id))).n));
    const [regular, hard] = [over((a) => a.effect), over((a) => a.hardEffect ?? a.effect)];
    if (regular === null || hard === null) return null;
    if (regular.by > 0 || hard.by > 0) climbs.set(first, { ids, each: hitOut(actionOf(pattern, first).effect).each, regular, hard });
  }
  // A move that stands twice in a round climbs as one.
  for (const [i, c] of climbs) if (c.ids.some((id, k) => k > 0 && climbs.has(id) && id !== i)) return null;
  return climbs.size === 0 ? null : { lead: all.slice(0, start), round, climbs };
}

/** How a climbing move goes on after the number its page prints: " (5 more each round, up to 68)"; "" for one that does not climb. */
export function climbSays(pattern: PatternDef, id: ActionId, on: "regular" | "hard" = "regular"): string {
  const climb = roundsOf(pattern)?.climbs.get(id);
  if (climb === undefined || climb[on].by === 0) return "";
  return ` (${climb.each ? "each hit " : ""}${climb[on].by} more each round, up to ${climb[on].last})`;
}

/** `actor` words the intents as an enemy's or a Scene's (rule 155: a Scene's arrival shows only what arrives). `put`: the move a foe's own rule puts in. */
export function describePattern(game: Game, pattern: PatternDef, actor: "enemy" | "scene" = "enemy", called: (move: ActionId) => string = () => SET_BY_FIGHT, put: FoePut | null = null): Behaviour {
  const sentences: Sentence[] = [];
  const claims: Claim[] = [];
  // An action is written out the first time a page names it and by its name after (tune-fights, 2026-12-06, for the
  // owner's 12,000-word manual, 2026-12-03): "Punch 7 (about 50%) or Grab: 3 damage and 2 Exposed on you ... Punch
  // (about 65%) or Grab (about 35%)".
  const told = new Set<ActionId>();
  const rounds = roundsOf(pattern);
  const part = (id: ActionId): Part => {
    if (told.has(id)) return actionOf(pattern, id).name;
    told.add(id);
    for (const later of rounds?.climbs.get(id)?.ids ?? []) told.add(later);
    const said = intentPart(game, actionOf(pattern, id), actor);
    return typeof said === "string" ? said : { ...said, intent: `${said.intent}${climbSays(pattern, id)}` };
  };
  // An action a sequence names a second time is that action "again", never its bare name, which reads as another move
  // (W1 r1 p1, looker-rules F22: Fieldstone "Roll 8 (...), then Roll, then Settle").
  const inOrder = (ids: readonly ActionId[]): Part[] => ids.map((id, i) => (ids.indexOf(id) < i ? `${actionOf(pattern, id).name} again` : part(id)));
  if (pattern.ruled === true) {
    const all = pattern.actions.map((x) => x.id);
    return { sentences: [["The room's rule picks its move each turn: ", ...all.flatMap((id, i) => (i === 0 ? [part(id)] : [i === all.length - 1 ? " or " : ", ", part(id)])), "."]], claims, swapsBack: [], setByFight: [] };
  }
  const k = pattern.opener.length;
  const opens = rounds?.lead ?? pattern.opener;
  const opener = inOrder(opens);
  if (opens.length > 0) claims.push({ kind: "opens", actions: opens });
  // ", then " between every opening action: an intent's own text may hold a comma ("1 Mack arrives, up to 1 Mack").
  const lead: Part[] = opens.length > 0 ? ["Always opens with ", ...opener.flatMap((p, i) => (i === 0 ? [p] : [", then ", p])), ". "] : [];

  const then = pattern.then;
  if (then.kind === "cycle") {
    const order = inOrder(rounds?.round ?? then.order);
    claims.push(rounds === null ? { kind: "cycle", order: then.order, after: k } : { kind: "rounds", round: rounds.round.map((id) => rounds.climbs.get(id)?.ids ?? [id]), after: rounds.lead.length });
    // An action that sends the enemy away happens once: "then Leave: flees", not "every turn".
    const leaves = actionOf(pattern, then.order[0]).effect.some((op) => op.op === "flee" && op.target.sel === "self");
    if (order.length === 1) {
      sentences.push(lead.length > 0 ? [...lead.slice(0, -1), ", then ", order[0]!, leaves ? "." : " every turn."] : ["Every turn: ", order[0]!, "."]);
    } else if (order.length === 2) {
      sentences.push(
        lead.length > 0
          ? [...lead.slice(0, -1), ", then alternates ", order[0]!, " and ", order[1]!, "."]
          : ["Alternates ", order[0]!, " and ", order[1]!, ", starting with ", actionOf(pattern, (rounds?.round ?? then.order)[0]!).name, "."],
      );
    } else {
      const seq = order.flatMap((p, i) => (i === 0 ? [p] : [", then ", p]));
      sentences.push(lead.length > 0 ? [...lead.slice(0, -1), ", then repeats in order: ", ...seq, "."] : ["Repeats in order: ", ...seq, "."]);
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

  if (put !== null) {
    const skips = then.kind === "cycle" && k + then.order.length > 1;
    sentences.push(["Its own rule puts in ", part(put.move), skips ? ", and that turn of its order is skipped." : "."], [putSays(put)]);
    claims.push({ kind: "put", action: put.move, says: put.says });
  }
  const changed = changes(game, pattern, actor, part, told, called);
  sentences.push(...changed.sentences);
  claims.push(...changed.claims);
  // Hard's own sizes of a move (core `ActionDef.hardEffect`), said once after the pattern, whose order they share.
  // Regression (2026-12-22): a page gave Regular's hits alone, so a player on Hard read a number no foe hit for.
  const hard = movesOf(pattern).flatMap((a) => {
    const said = hardMove(game, a, actor);
    return said === null ? [] : { ...said, intent: `${said.intent}${climbSays(pattern, a.id, "hard")}` };
  });
  if (hard.length > 0) sentences.push(["On Hard: ", ...hard.flatMap((p, i): Part[] => (i === 0 ? [p] : ["; ", p])), "."]);
  return { sentences, claims, swapsBack: changed.swapsBack, setByFight: changed.setByFight };
}

/** When a foe's own rule puts a move in, in its own words, Hard's apart where they are others. */
const putSays = (put: FoePut): string => (put.hard === undefined ? put.says : `On Regular: ${put.says} On Hard: ${put.hard}`);

/** What opens the sentence naming the moves a fight itself sets, where the game's wiki says it in no words of its own (`Called`). */
export const SET_BY_FIGHT = "When the fight calls for it, instead: ";

/**
 * When the moves come that only the fight itself sets (own.ts `OwnLines.called`), as what opens the sentence that names
 * them, its colon and its space with it: one for every foe of the game ("On the last turn: "), or one for a foe's move by
 * their ids in core, undefined where the game says nothing of it (`SET_BY_FIGHT` then opens it).
 */
export type Called = string | ((enemy: string, move: string) => string | undefined);
const calledBy = (called: Called | undefined, enemy: string | undefined) => (move: ActionId): string =>
  (typeof called === "function" ? (enemy === undefined ? undefined : called(enemy, move)) : called) ?? SET_BY_FIGHT;

/**
 * What changes a pattern: rule 139's swaps, then the moves only the fight itself sets, each opened by what `called` says
 * of it, those of one opening in one sentence. `part` says a move, and `told` holds the ones said already. `here`: for a
 * reader in the fight, who is not told what others open with, but where the move he sees could be either: one of its order
 * made once more before it.
 */
function changes(game: Game, pattern: PatternDef, actor: "enemy" | "scene", part: (id: ActionId) => Part, told: ReadonlySet<ActionId>, called: (move: ActionId) => string, here = false): Behaviour {
  const sentences: Sentence[] = [];
  const claims: Claim[] = [];
  // Rule 139's swaps. The action swapped out is named only, since the sentences above give what it does, and the swaps
  // one step makes share one sentence, one clause for each action swapped in (encounter v2's B1, 2026-12-04, to keep
  // the manual under 12,000 words: the Ragman's Read out their debts swaps two of his actions).
  // A flag's swaps share one sentence too (tune-fights, 2026-12-06: the warned Ragman swaps three). Where a swap tried
  // before it takes the same action (rule 139, core engine/intents.ts effectiveAction: a filled step's swaps first, then
  // a flag's, each in the pattern's order), the clause says which wins.
  // A piece's swaps (rules 139, 193) stand with the flags', in force from the start in the pattern's order.
  const order = [...pattern.swaps.filter((s) => s.when.swap === "stepFilled"), ...pattern.swaps.filter((s) => s.when.swap !== "stepFilled")];
  const swapsBack: (readonly [ActionId, ActionId])[] = [];
  const byStep = new Map<string, Map<ActionId, string[]>>();
  const byFlag = new Map<string, Map<ActionId, string[]>>();
  const byPiece = new Map<string, Map<ActionId, string[]>>();
  // A swap from an action another swap brings in (Hale's lamp after october_struck: Recite, then Recites a Struck Name,
  // then Sash of Office) maps back to the pattern's own action, so a look counts as the position it stands in.
  const root = (a: ActionId): ActionId => {
    const seen = new Set<ActionId>();
    let at = a;
    for (let up = pattern.swaps.find((w) => w.to === at); up !== undefined && !seen.has(at); up = pattern.swaps.find((w) => w.to === at)) {
      seen.add(at);
      at = up.from;
    }
    return at;
  };
  for (const s of pattern.swaps) {
    swapsBack.push([s.to, root(s.from)]);
    claims.push({ kind: "swap", swap: s, order });
    const from = actionOf(pattern, s.from).name;
    const flagBefore = order.slice(0, order.indexOf(s)).find((o) => o.from === s.from && o.to !== s.to && o.when.swap !== "stepFilled");
    const named = flagBefore === undefined ? from : `${from} (unless ${actionOf(pattern, flagBefore.to).name} does)`;
    const into = s.when.swap === "stepFilled" ? byStep : s.when.swap === "flag" ? byFlag : byPiece;
    const key = s.when.swap === "stepFilled" ? s.when.step : s.when.swap === "flag" ? s.when.flag : s.when.kind;
    const clauses = into.get(key) ?? new Map<ActionId, string[]>();
    clauses.set(s.to, [...(clauses.get(s.to) ?? []), named]);
    into.set(key, clauses);
  }
  const each = (clauses: Map<ActionId, string[]>) => [...clauses].flatMap(([to, froms], i): Part[] => [...(i === 0 ? [] : [", and "]), part(to), ` replaces ${andList(froms)}`]);
  for (const [step, clauses] of byStep) sentences.push([`Once the step “${stepName(game, step)}” fills, `, ...each(clauses), "."]);
  for (const [flag, clauses] of byFlag) {
    // A meaning that cannot stand as a clause makes no sentence (checks.ts `checkFlagClauses` fails the build for it).
    const meaning = game.content.flags[flag as never]?.meaning;
    if (meaning !== undefined && !standsAsClause(meaning)) continue;
    const cond = conditionText(tcOf(game), { cond: "flag", flag: flag as never, set: true }).replace(/[.\s]+$/, "");
    sentences.push([capitalize(cond), " when the fight starts, ", ...each(clauses), " for the whole fight."]);
  }
  for (const [kind, clauses] of byPiece) {
    const cond = conditionText(tcOf(game), { cond: "piece", kind: kind as PieceKind, held: true });
    sentences.push([capitalize(cond), " when the fight starts, ", ...each(clauses), " for the whole fight."]);
  }

  // What a slot of some fight has it make before its order (core `EnemySlot.opensWith`; the Beast's wind-ups, 2026-12-22).
  const openings = actor === "enemy" ? opensWith(game, pattern) : [];
  const some = here ? openings.filter((ids) => ids.some((id) => told.has(id))) : openings;
  if (some.length > 0) sentences.push(["In some fights it opens with ", ...some.flatMap((ids, k): Part[] => [...(k === 0 ? [] : [", or with "]), ...ids.flatMap((id, i): Part[] => [...(i === 0 ? [] : [", then "]), part(id)])]), "."]);

  // A move the pattern holds and never picks is one the fight itself sets (a game module: the Beast's spiders on the
  // last turn of SCP-3125's script). No odds or place in an order can be claimed for it, so it is only named.
  // Regression (2026-12-21, ask A4-wiki-besides): the page left it out, and the game's shelf build failed on it.
  const swapped = new Set(pattern.swaps.map((w) => w.to));
  const setByFight = pattern.actions.filter((a) => !told.has(a.id) && !swapped.has(a.id) && !openings.flat().includes(a.id));
  // One that is the same as a move said already, or as one before it here, is no news. Regression (2026-12-22): "Every
  // turn: Swings Wide 8. When the fight calls for it, instead: Swings Wide 8.", and four foes of Delve! with a move kept
  // under its old id for the fights saved on it.
  const said = pattern.actions.filter((a) => told.has(a.id) || swapped.has(a.id) || some.flat().includes(a.id));
  const news = setByFight.filter((a, i) => ![...said, ...setByFight.slice(0, i)].some((b) => sameMove(a, b)));
  if (actor === "enemy") for (const when of new Set(news.map((a) => called(a.id)))) sentences.push([when, ...news.filter((a) => called(a.id) === when).flatMap((a, i): Part[] => [...(i === 0 ? [] : ["; or "]), part(a.id)]), "."]);
  return { sentences, claims, swapsBack, setByFight: setByFight.map((a) => a.id) };
}

/** The moves the game's fights have a kind open with, each list of them once. */
function opensWith(game: Game, pattern: PatternDef): readonly (readonly ActionId[])[] {
  const own = new Set<ActionId>(pattern.actions.map((a) => a.id));
  const slots = Object.values(game.content.cases).flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]);
  const lists = slots.flatMap((s) => (s.opensWith?.every((id) => own.has(id)) === true && s.opensWith.length > 0 ? [s.opensWith] : []));
  return [...new Map(lists.map((ids) => [ids.join(" "), ids])).values()];
}

/** Whether two ids name one move: an old id a save may still hold (2026-12-22), or one move at two places of an order. */
const sameMove = (a: ActionDef, b: ActionDef): boolean => a.name === b.name && JSON.stringify(a.effect) === JSON.stringify(b.effect);

/** A pattern's moves, each once: one that climbs (`roundsOf`) as its first round has it. */
export function movesOf(pattern: PatternDef): readonly ActionDef[] {
  const later = new Set([...(roundsOf(pattern)?.climbs.values() ?? [])].flatMap((c) => c.ids.slice(1)));
  return pattern.actions.filter((a, i, all) => !later.has(a.id) && all.findIndex((b) => sameMove(a, b)) === i);
}

/** A move as Hard plays it, where its words differ from Regular's; null where they are the same. */
export function hardMove(game: Game, def: ActionDef, actor: "enemy" | "scene" = "enemy"): { readonly intent: string; readonly name: string } | null {
  if (def.hardEffect === undefined) return null;
  const intent = actionText(tcOf(game), { ...def, effect: def.hardEffect }, actor);
  return intent === actionText(tcOf(game), def, actor) ? null : { intent, name: def.name };
}

/** The lines a game adds to a foe's page (own.ts `OwnPart`), all this file asks of them: a game's client reads it too. */
type Added = readonly { readonly lines: readonly string[] }[];

/** Whether a line of a foe's page speaks of the setting: "On Hard: ...", and no Hard fight, a stop of the map. */
const SAYS_HARD = /\b[Oo]n Hard\b(?! (?:fight|case|stop)s?\b)/;

/** Whether Hard changes more of a foe than its health: a move, the move its own rule puts in, a trait, or what the game says of it itself (own.ts `enemyParts`). */
export const changesOnHard = (game: Game, foe: EnemyDef, parts: Added = []): boolean =>
  movesOf(foe.pattern).some((m) => hardMove(game, m) !== null) ||
  mechFoePuts(game, foe.id)?.hard !== undefined ||
  (foe.traits ?? []).some((t) => t.hardSays !== undefined && t.hardSays !== t.says) ||
  parts.some((p) => p.lines.some((l) => SAYS_HARD.test(l)));

/** Whether the setting changes any foe of a game at all, asked once of each game. */
const settings = new WeakMap<Game, boolean>();
function foesChange(game: Game): boolean {
  const known = settings.get(game);
  if (known !== undefined) return known;
  const all = Object.values(game.content.enemies).some((e) => foeHealth(game, e).hard !== null || changesOnHard(game, e));
  settings.set(game, all);
  return all;
}

/**
 * What a foe's page says of Hard where none of its lines does: that its health alone is another, or nothing. Null where
 * the page says what changes, and in a game whose foes are all the same there. Regression (2026-12-22): "each foe's page
 * says how much" harder it hits on Hard, said Delve!'s front page, and the Great Tor's gave "123; on Hard 136" alone, so
 * a reader who planned a Hard run had to guess that its hits stay as they are.
 */
export function sameOnHard(game: Game, foe: EnemyDef, parts: Added = []): string | null {
  if (changesOnHard(game, foe, parts) || !foesChange(game)) return null;
  const w = wordsOf(game);
  return foeHealth(game, foe).hard === null ? "It is the same on Hard." : `On Hard only its ${w.healthLost ?? healthWord(w)} changes.`;
}

/** The health a foe has as it comes into one fight, on the first and the last day its people may be met on (content `CaseDef.grows`). */
export const healthIn = (game: Game, enemy: EnemyDef, difficulty: Difficulty, c: CaseDef): readonly number[] => (c.grows?.days ?? [1]).map((day) => enemyMaxHp(game, { difficulty, day }, enemy, c));

/** The least and the most health a foe has as it comes in, over every case that holds it and every day; its own where no case does. */
export function healthMet(game: Game, enemy: EnemyDef, difficulty: Difficulty): readonly [number, number] {
  const cases = Object.values(game.content.cases).filter((c) => enemiesOfCase(game.content, c).has(enemy.id));
  const all = cases.flatMap((c) => healthIn(game, enemy, difficulty, c));
  if (all.length === 0) all.push(enemyMaxHp(game, { difficulty }, enemy));
  return [Math.min(...all), Math.max(...all)];
}

/** Said after a health that is a range: by the fight a foe stands in, and by the day where any fight of its own gets ready (content `Growth`). */
export function healthBy(game: Game, enemy: EnemyDef): string {
  const waits = Object.values(game.content.cases).some((c) => c.grows !== undefined && c.grows.days[0] < c.grows.days[1] && enemiesOfCase(game.content, c).has(enemy.id));
  return `How much depends on the ${wordsOf(game).encounter ?? "case"}${waits ? " and the day you go in" : ""}.`;
}

/**
 * A foe's health as its page gives it, Hard's where it is another: one number, or from the least to the most a fight
 * gives it where the day changes it (content `CaseDef.grows`), and then `byDay`. Regression (2026-12-22): the page said
 * "HP 22" of a Torpedo whose plate in the fight said 33, since Act 2's people have more each day.
 */
export function foeHealth(game: Game, enemy: EnemyDef): { readonly regular: string; readonly hard: string | null; readonly byDay: boolean } {
  const [regular, hard] = (["regular", "hard"] as const).map((difficulty) => [...new Set(healthMet(game, enemy, difficulty))].join(" to ")) as [string, string];
  return { regular, hard: hard === regular ? null : hard, byDay: regular.includes(" to ") };
}

/**
 * How a foe picks its next move, naming its moves only: for a reader who has what each does beside it (its page in the
 * game, the ask file, its explanation in a fight). The same data as `describePattern`'s sentences, whose claims the
 * simulator holds. `beside`: the reader has the foe's own sentence beside this one already (its hover in a fight opens
 * with it), so a move its rule puts in is named and not said again. `next`: the reader has the foe before him, and this
 * is the move it makes next, so what other fights have its kind open with is left out, and what this one still opens
 * with is said. Regression (2026-12-22): four of a hover's twelve lines told of openings the fight did not have, and at 1024
 * by 768 they stood over the fight's own numbers.
 *
 * The owner, 2026-12-22 (BRIEF 5.95): "You're also going to have to explain how the mechanic where the enemy decides when
 * it's going to try to eat works". Every game's page of a foe gave its moves, and none said in what order they come.
 */
export function foeOrder(game: Game, enemy: Pick<EnemyDef, "pattern"> & Partial<Pick<EnemyDef, "id">>, called?: Called, beside = false, next?: ActionId | null): string {
  const { pattern } = enemy;
  const words = (id: ActionId): string => actionText(tcOf(game), actionOf(pattern, id), "enemy");
  const name = (id: ActionId): string => actionOf(pattern, id).name;
  // A move that grows is written as an action a time, the same but for its numbers: to a player it is one move.
  const move = (id: ActionId): string => `${name(id)} ${words(id).replace(/\d+/g, "#")}`;
  // Two moves of one name that do other things are told apart by their words (SCP-914's 1:1, which calls one in, then mends).
  const said = (id: ActionId): string => (pattern.actions.some((a) => a.name === name(id) && move(a.id) !== move(id)) ? words(id) : name(id));
  const inTurn = (ids: readonly ActionId[]): string => ids.map(said).join(", then ");
  if (pattern.ruled === true) return `The room's rule picks its move each turn: ${pattern.actions.map((x) => said(x.id)).join(", ")}.`;
  const opener = [...pattern.opener];
  const then = pattern.then;
  const out: string[] = [];
  const told = new Set<ActionId>([...opener, ...(then.kind === "cycle" ? then.order : then.options.map((o) => o.action))]);
  // What it still opens with here, after the move it makes next.
  const opening = next == null || told.has(next) ? undefined : opensWith(game, pattern).find((ids) => ids.includes(next));
  if (opening !== undefined) opener.unshift(...opening.slice(opening.indexOf(next!) + 1));
  // The opener said, `rest` goes on from it: "It opens with A. After that it ...".
  const after = (rest: string): string => {
    if (opening !== undefined) return opener.length === 0 ? `After this move ${rest}` : `After this move comes ${inTurn(opener)}. Then ${rest}`;
    return opener.length === 0 ? capitalize(rest) : `It opens with ${inTurn(opener)}. After that ${rest}`;
  };
  if (then.kind === "cycle") {
    const order = [...then.order];
    // An opener that ends as the round does is a part of the round.
    while (opener.length > 0 && move(opener.at(-1)!) === move(order.at(-1)!)) {
      opener.pop();
      order.unshift(order.pop()!);
    }
    const leaves = actionOf(pattern, order[0]!).effect.some((op) => op.op === "flee" && op.target.sel === "self");
    if (order.length > 1) out.push(after(`its moves go in order: ${inTurn(order)}, then round again.`));
    else if (opener.length === 0 && opening === undefined) out.push(`It does the same every turn: ${said(order[0]!)}.`);
    else out.push(after(leaves ? `comes ${said(order[0]!)}.` : `it uses ${said(order[0]!)} every turn.`));
  } else {
    const odds = pickOdds(then.options);
    const picks = (shares: readonly number[]): string => then.options.map((o, i) => `${i === 0 ? "" : i === then.options.length - 1 ? " or " : ", "}${said(o.action)} (about ${aboutPercent(shares[i]!)}%)`).join("");
    if (odds.first === null) out.push(after(`it picks each move at random: ${picks(odds.later)}.`));
    else out.push(after(`it picks its ${opener.length === 0 ? "first" : "next"} move at random: ${picks(odds.first)}.`), `From then on: ${picks(odds.later)}.`);
    const never = then.options.filter((o) => o.notTwice);
    if (never.length > 0) out.push(`It never uses ${never.map((o) => said(o.action)).join(" or ")} twice in a row.`);
  }
  const put = enemy.id === undefined ? null : mechFoePuts(game, enemy.id);
  if (put !== null) {
    told.add(put.move);
    out.push(`Its own rule can put in ${said(put.move)} instead.`, ...(beside ? [] : [putSays(put)]));
  }
  return [...out, ...changes(game, pattern, "enemy", said, told, calledBy(called, enemy.id), next !== undefined).sentences.map(plainSentence)].join(" ");
}

/**
 * A foe's moves from the one it makes `next`, by name, `most` at the most: for a hover with no room for its whole order
 * (`foeOrder`). The next alone where what follows can't be known: a pick at random, a room's rule, or a move that comes at
 * two places of its order.
 */
export function movesAhead(game: Game, enemy: Pick<EnemyDef, "pattern">, next: ActionId, most: number): readonly string[] {
  const { pattern } = enemy;
  const { then } = pattern;
  const name = (id: ActionId): string => actionOf(pattern, id).name;
  if (pattern.ruled === true || then.kind !== "cycle") return [name(next)];
  const opening = opensWith(game, pattern).find((ids) => ids.includes(next)) ?? [];
  const all = [...opening, ...pattern.opener, ...then.order];
  const at = all.indexOf(next);
  if (at < 0 || all.lastIndexOf(next) !== at) return [name(next)];
  const ahead = [...all.slice(at), ...then.order, ...then.order].slice(0, most).map(name);
  return new Set(ahead).size === 1 ? ahead.slice(0, 1) : ahead;
}

/** What a foe does beside its moves: what a case's own step makes of them, and what it does as something happens. */
export const besides = (game: Game, enemy: EnemyDef): Sentence[] => [...caseSwapSentences(game, enemy), ...enemy.triggers.map((t) => [triggerText(tcOf(game), t)])];

/**
 * A foe's traits, each its name and what it says, as its hover in a fight has them, with what it says on Hard where that
 * is other (the hover has the run's own; until 2026-12-22 a page gave Regular's alone).
 */
export const traitLines = (enemy: EnemyDef): string[] => {
  const whole = (s: string): string => `${s}${/[.!?]["”]?$/.test(s) ? "" : "."}`;
  return (enemy.traits ?? []).map((t) => `${t.name}: ${whole(t.says)}${t.hardSays === undefined || t.hardSays === t.says ? "" : ` On Hard: ${whole(t.hardSays)}`}`);
};

/** A foe's own rules, a line each: its traits, then what it does beside its moves (`describeEnemy`'s last sentences). */
export const foeRules = (game: Game, enemy: EnemyDef): string[] => [...traitLines(enemy), ...besides(game, enemy).map(plainSentence)];

export function describeEnemy(game: Game, enemy: EnemyDef, called?: Called): Behaviour {
  const b = describePattern(game, enemy.pattern, "enemy", calledBy(called, enemy.id), mechFoePuts(game, enemy.id));
  // Rule 139 by a case's own effect (a swapAction on a step's fill: Act 2's union hall turns the Captains' Call the Line
  // to Sign, run-whole.md R10's Choir its Choristers' Hold the Note to Hymnal). A look may show the action swapped in
  // where the pattern gives the one it replaced.
  const caseSwaps: (readonly [ActionId, ActionId])[] = [];
  for (const c of Object.values(game.content.cases)) {
    for (const op of [...caseEffects(c), ...(c.optional === null ? [] : [c.optional.reward])].flatMap((e) => opsIn(e))) {
      if (op.op === "swapAction" && op.actor.actor === "enemy" && op.actor.enemy === enemy.id && !caseSwaps.some(([to, from]) => to === op.to && from === op.from)) {
        caseSwaps.push([op.to, op.from]);
      }
    }
  }
  const swapsBack = [...b.swapsBack, ...caseSwaps];
  return { ...b, sentences: [...b.sentences, ...besides(game, enemy)], swapsBack, caseSwaps };
}

/**
 * The page says what a case's own swap does too, the step that makes it and what the swapped-in action does: Mayor
 * Hale's "Harrow Endures, Alone" was named on his page and never said (the owner's late notes, 2026-12-06, item 10:
 * every enemy's pattern, "the order or cycle of what they do, and what changes it"). One sentence per step and swap,
 * the cases that hold it listed together; a swap under a condition says the condition.
 */
function caseSwapSentences(game: Game, enemy: EnemyDef): Sentence[] {
  const tc = tcOf(game);
  const found = new Map<string, { readonly cases: string[]; readonly sentence: (cases: string) => Sentence }>();
  const walk = (caseName: string, step: string, effect: Effect, cond: Condition | null): void => {
    for (const op of effect) {
      if (op.op === "if") {
        walk(caseName, step, op.then, op.cond);
        walk(caseName, step, op.else, null);
      } else if (op.op === "swapAction" && op.actor.actor === "enemy" && op.actor.enemy === enemy.id) {
        const key = `${step}|${cond === null ? "" : JSON.stringify(cond)}|${op.from}|${op.to}`;
        const at = cond === null ? "" : `, ${conditionText(tc, cond)}`;
        const to = intentPart(game, actionOf(enemy.pattern, op.to), "enemy");
        const from = actionOf(enemy.pattern, op.from).name;
        const entry = found.get(key) ?? { cases: [], sentence: (cases: string) => [`In ${cases}, once ${step}${at}, `, to, ` replaces ${from} for the rest of the fight.`] };
        if (!entry.cases.includes(caseName)) entry.cases.push(caseName);
        found.set(key, entry);
      }
    }
  };
  for (const c of Object.values(game.content.cases)) {
    for (const s of caseSteps(c)) walk(c.name, `the step “${s.name}” fills`, s.onFill, null);
    if (c.optional !== null) walk(c.name, `the optional step “${c.optional.name}” fills`, c.optional.reward, null);
    // Rule 183: a beat that swaps an action as it opens.
    c.beats.forEach((b, i) => {
      if (b.onOpen !== undefined) walk(c.name, `beat ${i + 1} opens`, b.onOpen, null);
    });
  }
  return [...found.values()].map((f) => f.sentence(andList(f.cases)));
}

/** A sentence as plain text, for search and tests. */
export function plainSentence(s: Sentence): string {
  return s.map((p) => (typeof p === "string" ? p : p.intent)).join("");
}
