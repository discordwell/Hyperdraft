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

import type { ActionDef, ActionId, CaseDef, Condition, Difficulty, Effect, EnemyDef, EnemyId, EnemySlot, FoePut, Game, Op, PatternDef, PatternSwap, PickOption, PieceKind, TextCtx } from "@yard/core";
import { actionText, andList, caseEffects, caseSlots, slotHealth, capitalize, caseSteps, conditionText, healthWord, mechFoePuts, opsIn, getsUpSays, standsAsClause, triggerText, withVoice, wordsOf, enemiesOfCase, enemyMaxHp } from "@yard/core";
import { shareWords } from "./plan/core-words.ts";

/** A sentence as parts: plain words, and intents the page styles as the game shows them. */
export type Part = string | { readonly intent: string; readonly name: string };
export type Sentence = readonly Part[];

export type Claim =
  /** Always: the pattern's first actions are these, in order. */
  | { readonly kind: "opens"; readonly actions: readonly ActionId[] }
  /** Wherever a fight has it open with moves of the fight's own: they are those of one of these, and its order goes on from that one's place. */
  | { readonly kind: "opensWith"; readonly openings: readonly Opening[] }
  /** Whoever a fight's own slot brings without such moves begins at one of these places of its order, from 0 (one called in begins where who calls it says). */
  | { readonly kind: "starts"; readonly at: readonly number[] }
  /** Always: after what comes `once`, the actions repeat in this order. `sizes`: the actions that are one move growing, any of which stands for the others (`opens` holds which comes when). */
  | { readonly kind: "cycle"; readonly order: readonly ActionId[]; readonly once: readonly ActionId[]; readonly sizes?: readonly (readonly ActionId[])[] }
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

/** What a slot of some fight has its foe make before its order (core `EnemySlot.opensWith`, `hardOpensWith`), and the place in that order it goes on from (`opensOn`, `skip`), from 0. */
export type Opening = { readonly moves: readonly ActionId[]; readonly from: number };

/** A beginning that is not the top of the order, and who has it: every one of its kind; one of those that stand together as a fight begins (`of` them, null where that differs); whoever comes in later; or some, in some fights. `hard`: nobody has it but one who comes in on Hard alone (core `CaseDef.hardWaves`). */
type Start = Opening & { readonly hard?: true } & ({ readonly who: "all" | "later" | "some" } | { readonly who: "one"; readonly of: number | null });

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
function longRunShares(options: readonly PickOption[]): number[] {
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

/** A part of a foe's moves told once for all that have it: whether an operation is that part, and the sentence. */
type Shared = { readonly has: (op: Op) => boolean; readonly says: string };
/**
 * What three of a foe's moves or more do in the same words, eight of them or more. Regression (2026-12-24): "What it does"
 * of the Beast's Doorman gave, at each move he makes, what his door does where the hit is blocked.
 */
function sharedParts(game: Game, pattern: PatternDef, actor: "enemy" | "scene"): readonly Shared[] {
  if (actor !== "enemy") return [];
  const clause = (op: Op): string => actionText(tcOf(game), { ...pattern.actions[0], name: "", effect: [op] }, actor).slice(": ".length);
  const by = new Map<string, Set<string>>();
  for (const a of pattern.actions) for (const op of a.effect) if (op.op !== "attack") by.set(clause(op), new Set([...(by.get(clause(op)) ?? []), a.name]));
  const hits = new Set(pattern.actions.filter((a) => a.effect.some((op) => op.op === "attack")).map((a) => a.name));
  return [...by].flatMap(([says, of]): Shared[] => {
    if (of.size < 3 || says.split(" ").length < 8) return [];
    const every = of.size === hits.size && [...of].every((name) => hits.has(name));
    // A clause says what the foe does ("lets in the first in line") or hangs on something first ("if none of it gets past"); one
    // with a subject of its own ("its tail stuns each follower") stays with its moves.
    const opens = says.startsWith("if ") ? (every ? "On each move that hits, " : null) : /^(?!its |his |this )[a-z]+s /.test(says) ? `With ${andList([...of])} it also ` : null;
    return opens === null ? [] : [{ has: (op) => op.op !== "attack" && clause(op) === says, says: `${opens}${says}.` }];
  });
}

/** `actor` words the intents as an enemy's or a Scene's (rule 155: a Scene's arrival shows only what arrives). `put`: the move a foe's own rule puts in. */
export function describePattern(game: Game, pattern: PatternDef, actor: "enemy" | "scene" = "enemy", called: (move: ActionId) => string | null = () => SET_BY_FIGHT, put: FoePut | null = null): Behaviour {
  const sentences: Sentence[] = [];
  const claims: Claim[] = [];
  // An action is written out the first time a page names it and by its name after (tune-fights, 2026-12-06, for the
  // owner's 12,000-word manual, 2026-12-03): "Punch 7 (about 50%) or Grab: 3 damage and 2 Exposed on you ... Punch
  // (about 65%) or Grab (about 35%)".
  const told = new Set<ActionId>();
  const sizes = sizesOf(game, pattern);
  const shared = sharedParts(game, pattern, actor);
  const besidesShared = (all: Sizes): Sizes => {
    const left = (effect: Effect): Effect => effect.filter((op) => !shared.some((s) => s.has(op)));
    return shared.length === 0 ? all : Object.assign(all.map((a) => ({ ...a, effect: left(a.effect), ...(a.hardEffect === undefined ? {} : { hardEffect: left(a.hardEffect) }) })), all.byRound === undefined ? {} : { byRound: all.byRound });
  };
  const allOf = (id: ActionId): Sizes | undefined => sizes.find((x) => x.some((a) => a.id === id));
  const part = (id: ActionId): Part => {
    if (told.has(id)) return actionOf(pattern, id).name;
    const all = allOf(id) ?? [actionOf(pattern, id)];
    for (const a of all) told.add(a.id);
    return { intent: moveText(game, besidesShared(all), actor), name: all[0]!.name };
  };
  // An action a sequence names a second time is that action "again", never its bare name, which reads as another move
  // (W1 r1 p1, looker-rules F22: Fieldstone "Roll 8 (...), then Roll, then Settle").
  const inOrder = (ids: readonly ActionId[]): Part[] => ids.map((id, i) => (ids.slice(0, i).some((was) => was === id || (allOf(id) !== undefined && allOf(was) === allOf(id))) ? `${actionOf(pattern, id).name} again` : part(id)));
  if (pattern.ruled === true) {
    const all = pattern.actions.map((x) => x.id);
    return { sentences: [["The room's rule picks its move each turn: ", ...all.flatMap((id, i) => (i === 0 ? [part(id)] : [i === all.length - 1 ? " or " : ", ", part(id)])), "."]], claims, swapsBack: [], setByFight: [] };
  }
  const k = pattern.opener.length;
  const starts = actor === "enemy" ? startsOf(game, pattern) : [];
  const every = starts.find((o) => o.who === "all");
  const met = orderOf(game, pattern, every);
  if (k > 0 && (every?.from ?? 0) < k) claims.push({ kind: "opens", actions: pattern.opener });
  const opener = inOrder(met.once);
  const once = opener.length > 0;
  // Regression (2026-12-23): "Always opens with Show Its Teeth" stood over a Kennel Dog whose room has it growl in that place.
  const always = starts.length === 0 || every !== undefined;
  // ", then " between every opening action: an intent's own text may hold a comma ("1 Mack arrives, up to 1 Mack").
  const lead: Part[] = once ? [always ? "Always opens with " : "Opens with ", ...opener.flatMap((p, i) => (i === 0 ? [p] : [", then ", p])), ". "] : [];

  const then = pattern.then;
  if (then.kind === "cycle") {
    const order = inOrder(met.round);
    const top = orderOf(game, pattern);
    const grow = sizes.filter((all) => all.length > 1).map((all) => all.map((a) => a.id));
    claims.push({ kind: "cycle", order: top.round, once: top.once, ...(grow.length === 0 ? {} : { sizes: grow }) });
    // An action that sends the enemy away happens once: "then Leave: flees", not "every turn".
    const leaves = actionOf(pattern, then.order[0]).effect.some((op) => op.op === "flee" && op.target.sel === "self");
    if (order.length === 1) {
      sentences.push(once ? [...lead.slice(0, -1), ", then ", order[0]!, leaves ? "." : " every turn."] : ["Every turn: ", order[0]!, "."]);
    } else if (order.length === 2) {
      sentences.push(
        once
          ? [...lead.slice(0, -1), ", then alternates ", order[0]!, " and ", order[1]!, "."]
          : ["Alternates ", order[0]!, " and ", order[1]!, ", starting with ", actionOf(pattern, met.round[0]!).name, "."],
      );
    } else {
      const seq = order.flatMap((p, i) => (i === 0 ? [p] : [", then ", p]));
      sentences.push(once ? [...lead.slice(0, -1), ", then repeats in order: ", ...seq, "."] : ["Repeats in order: ", ...seq, "."]);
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
      const start = once ? [...lead, "After that, each turn it picks at random: "] : ["Each turn it picks at random: "];
      sentences.push([...start, ...picks(odds.later, k, null), "."]);
    } else {
      const start = once ? [...lead, "On its next turn it picks at random: "] : ["On its first turn it picks at random: "];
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
  sentences.push(...changed.sentences, ...shared.map((s) => [s.says]));
  claims.push(...changed.claims);
  sentences.push(...hardSaid(game, sizes.map(besidesShared), actor));
  return { sentences, claims, swapsBack: changed.swapsBack, setByFight: changed.setByFight };
}

/** When a foe's own rule puts a move in, in its own words, Hard's apart where they are others. */
const putSays = (put: FoePut): string => (put.hard === undefined ? put.says : `On Regular: ${put.says} On Hard: ${put.hard}`);

/** What opens the sentence naming the moves a fight itself sets, where the game's wiki says it in no words of its own (`Called`). */
export const SET_BY_FIGHT = "When the fight calls for it, instead: ";

/**
 * When the moves come that only the fight itself sets (own.ts `OwnLines.called`), as what opens the sentence that names
 * them, its colon and its space with it: one for every foe of the game ("On the last turn: "), or one for a foe's move by
 * their ids in core, undefined where the game says nothing of it (`SET_BY_FIGHT` then opens it), and null for one that no fight has
 * it make any more, kept for the fights saved with it: that one is named nowhere.
 */
export type Called = string | ((enemy: string, move: string) => string | null | undefined);
const calledBy = (called: Called | undefined, enemy: string | undefined) => (move: ActionId): string | null => {
  const when = typeof called === "function" ? (enemy === undefined ? undefined : called(enemy, move)) : called;
  return when === undefined ? SET_BY_FIGHT : when;
};

/**
 * What changes a pattern: rule 139's swaps, then the moves only the fight itself sets, each opened by what `called` says
 * of it, those of one opening in one sentence. `part` says a move, and `told` holds the ones said already. `here`: for a
 * reader in the fight, who is not told what others open with, but where the move he sees could be either: one of its order
 * made once more before it.
 */
function changes(game: Game, pattern: PatternDef, actor: "enemy" | "scene", part: (id: ActionId) => Part, told: ReadonlySet<ActionId>, called: (move: ActionId) => string | null, here = false): Behaviour {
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
  // A move that only Hard or the case's own rule brings into the order is hardly in a fight the statements are held to
  // (simulate.ts), so what replaces it is said and not counted.
  const its = ownMoves(pattern);
  for (const s of pattern.swaps) {
    swapsBack.push([s.to, root(s.from)]);
    if (its.has(root(s.from))) claims.push({ kind: "swap", swap: s, order });
    const from = actionOf(pattern, s.from).name;
    const flagBefore = order.slice(0, order.indexOf(s)).find((o) => o.from === s.from && o.to !== s.to && o.when.swap !== "stepFilled");
    const named = flagBefore === undefined ? from : `${from} (unless ${actionOf(pattern, flagBefore.to).name} does)`;
    const into = s.when.swap === "stepFilled" ? byStep : s.when.swap === "flag" ? byFlag : byPiece;
    const key = s.when.swap === "stepFilled" ? s.when.step : s.when.swap === "flag" ? s.when.flag : s.when.kind;
    const clauses = into.get(key) ?? new Map<ActionId, string[]>();
    clauses.set(s.to, [...(clauses.get(s.to) ?? []), named]);
    into.set(key, clauses);
  }
  const each = (clauses: Map<ActionId, string[]>) => [...clauses].flatMap(([to, froms], i): Part[] => [...(i === 0 ? [] : [i === clauses.size - 1 ? ", and " : ", "]), part(to), ` replaces ${andList(froms)}`]);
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

  // Where the fights have it begin elsewhere: with moves before its order (core `EnemySlot.opensWith`; the Beast's
  // wind-ups, 2026-12-22), or further on in it. One that every fight has so is told in the order itself.
  const starts = actor === "enemy" ? startsOf(game, pattern) : [];
  const openings = starts.filter((o) => o.moves.length > 0);
  const some = openings.filter((o) => (here ? o.moves.some((id) => its.has(id)) : o.who !== "all"));
  const at = (o: Opening): ActionId | undefined => orderFrom(pattern, o.from)[0];
  // One made before its order that its order begins with is made twice (the Fence Walker's Step Over, 2026-12-23).
  const onTo = (o: Opening): Part[] => (at(o) === undefined ? [] : o.moves.at(-1) === at(o) ? [" twice"] : o.from === 0 ? [] : [", then goes straight to ", actionOf(pattern, at(o)!).name]);
  // Two of them in words at once had to be read twice, so each then stands by its name, its words in its own line beside the
  // order. Regression (2026-12-24, the Beast's Night Guard): "opens with Roll Up His Sleeves: winds up, and hits for 15 next
  // turn, then Baton and Net 15, or with Roll Up His Sleeves: winds up, and hits for 15 the turn after next, then Roll Up ...".
  const name = (id: ActionId): string => actionOf(pattern, id).name;
  const inWords = new Set(some.flatMap((o) => o.moves).filter((id) => !told.has(id) && actionText(tcOf(game), actionOf(pattern, id), actor).startsWith(`${name(id)}: `)));
  const byName = (id: ActionId | undefined): boolean => inWords.size > 1 && id !== undefined && inWords.has(id);
  const made = ({ moves }: Opening): Part[] =>
    moves.flatMap((id, i): Part[] => {
      const same = (at: number): boolean => byName(id) && byName(moves[at]) && name(moves[at]!) === name(id);
      if (same(i - 1)) return [];
      let n = 1;
      while (same(i + n)) n++;
      return [...(i === 0 ? [] : [", then "]), byName(id) ? `${name(id)}${["", "", " twice"][n] ?? ` ${n} times`}` : part(id)];
    });
  // One that is the start of another before it and no more: "or with just Turn to Face You".
  const just = (o: Opening, k: number): boolean => o.moves.length === 1 && byName(o.moves[0]) && some.slice(0, k).some((p) => p.moves.length > 1 && name(p.moves[0]!) === name(o.moves[0]!));
  // Three or more such lists, all of moves its order has told, are nothing a reader can use (2026-12-24: the Front Trooper's page had four, of up to five moves each).
  const inOrder = new Set(orderFrom(pattern, 0));
  if (!here && some.length > 2 && some.every((o) => o.moves.every((id) => inOrder.has(id)))) sentences.push(["In some fights it begins in another order."]);
  else if (some.length > 0) sentences.push(["In some fights it opens with ", ...some.flatMap((o, k): Part[] => [...(k === 0 ? [] : [`, or with ${just(o, k) ? "just " : ""}`]), ...made(o), ...onTo(o)]), "."]);
  // The fights it is held to have nobody in them who comes in on Hard alone (simulate.ts).
  if (openings.some((o) => o.hard !== true)) claims.push({ kind: "opensWith", openings });
  if (!here) sentences.push(...beginnings(starts, (o) => (at(o) === undefined ? null : actionOf(pattern, at(o)!).name)));
  if (starts.some((o) => o.moves.length === 0)) claims.push({ kind: "starts", at: [...(starts.some((o) => o.who === "all") ? [] : [0]), ...starts.flatMap((o) => (o.moves.length > 0 ? [] : [o.from]))] });

  // A move the pattern holds and never picks is one the fight itself sets (a game module: the Beast's spiders on the
  // last turn of SCP-3125's script). No odds or place in an order can be claimed for it, so it is only named.
  // Regression (2026-12-21, ask A4-wiki-besides): the page left it out, and the game's shelf build failed on it.
  const swapped = new Set(pattern.swaps.map((w) => w.to));
  const setByFight = pattern.actions.filter((a) => !told.has(a.id) && !its.has(a.id) && !swapped.has(a.id) && !openings.some((o) => o.moves.includes(a.id)));
  // One that is the same as a move said already, or as one before it here, is no news. Regression (2026-12-22): "Every
  // turn: Swings Wide 8. When the fight calls for it, instead: Swings Wide 8.", and four foes of Delve! with a move kept
  // under its old id for the fights saved on it.
  const said = pattern.actions.filter((a) => told.has(a.id) || swapped.has(a.id) || some.some((o) => o.moves.includes(a.id)));
  // One that no fight has it make any more, kept for the fights saved with it, is said nowhere (`called` answers null).
  const news = setByFight.filter((a, i) => called(a.id) !== null && ![...said, ...setByFight.slice(0, i)].some((b) => sameMove(a, b)));
  if (actor === "enemy") for (const when of new Set(news.map((a) => called(a.id)!))) sentences.push([when, ...news.filter((a) => called(a.id) === when).flatMap((a, i): Part[] => [...(i === 0 ? [] : ["; or "]), part(a.id)]), "."]);
  return { sentences, claims, swapsBack, setByFight: setByFight.map((a) => a.id) };
}

const TOP: Opening = { moves: [], from: 0 };
const isStart = (a: Opening) => (b: Opening): boolean => a.from === b.from && a.moves.join(" ") === b.moves.join(" ");

/** A pattern's opener and then its round once, from the place `from`: a pick at random has no round. */
const orderFrom = (pattern: PatternDef, from: number): readonly ActionId[] => [...pattern.opener, ...(pattern.then.kind === "cycle" ? pattern.then.order : [])].slice(from);

/** The moves a pattern gives of itself: its order's, or those it picks from. */
const ownMoves = (pattern: PatternDef): ReadonlySet<ActionId> => new Set([...orderFrom(pattern, 0), ...(pattern.then.kind === "cycle" ? [] : pattern.then.options.map((o) => o.action))]);

/** Whether some fight or foe of the game's data calls this one in, beside the slots that bring it. */
const calledIn = (game: Game, kind: EnemyId): boolean =>
  [...Object.values(game.content.cases).flatMap(caseEffects), ...Object.values(game.content.enemies).flatMap((e) => [...e.pattern.actions, ...e.triggers].map((x) => x.effect))].some((e) => opsIn(e).some((op) => op.op === "summon" && op.enemy === kind));

const known = new WeakMap<Game, Map<PatternDef, readonly Start[]>>();
/**
 * Where the game's fights have the kind of this pattern begin, other than at the top of its order: each such beginning
 * once, and who has it. Regression (the lead of Hyperdraft, 2026-12-23): a foe that a fight starts further on (core
 * `EnemySlot.opensOn`, `skip`) was told as one that begins at the top, which Lord Alabaster never does.
 */
function startsOf(game: Game, pattern: PatternDef): readonly Start[] {
  const of = known.get(game) ?? new Map<PatternDef, readonly Start[]>();
  known.set(game, of);
  const had = of.get(pattern);
  if (had !== undefined) return had;
  const starts = readStarts(game, pattern);
  of.set(pattern, starts);
  return starts;
}

function readStarts(game: Game, pattern: PatternDef): readonly Start[] {
  const kind = Object.values(game.content.enemies).find((e) => e.pattern === pattern)?.id;
  if (kind === undefined) return [];
  const order = orderFrom(pattern, 0);
  const k = pattern.opener.length;
  const round = order.length - k;
  const startOf = (s: EnemySlot): Opening => {
    const at = (s.opensOn === undefined ? 0 : order.indexOf(s.opensOn)) + (s.skip ?? 0);
    return { moves: s.opensWith ?? [], from: at <= k ? at : k + (round === 0 ? 0 : (at - k) % round) };
  };
  const slots = (all: readonly EnemySlot[]): readonly Opening[] => all.filter((s) => s.enemy === kind).flatMap((s) => [startOf(s), ...(s.hardOpensWith === undefined ? [] : [startOf({ ...s, opensWith: s.hardOpensWith })])]);
  const firsts = Object.values(game.content.cases).map((c) => slots(c.enemies));
  const laters = slots(Object.values(game.content.cases).flatMap((c) => [...c.waves, ...(c.hardWaves ?? [])].flatMap((w) => w.enemies)));
  // What the check's fights show (simulate.ts): Regular's slots, and what those have of their own on Hard.
  const shown = slots(Object.values(game.content.cases).flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]));
  const all = [...firsts.flat(), ...laters].filter((o, i, list) => list.findIndex(isStart(o)) === i);
  if (all.length === 1 && !isStart(TOP)(all[0]!) && !calledIn(game, kind)) return [{ ...all[0]!, who: "all" }];
  const together = firsts.filter((f) => f.length > 1);
  const apart = [...firsts.filter((f) => f.length === 1).flat(), ...laters];
  return all.filter((o) => !isStart(TOP)(o)).map((o): Start => {
    const is = isStart(o), hard = shown.some(is) ? {} : ({ hard: true } as const);
    if (together.length > 0 && together.every((f) => f.filter(is).length === 1) && !apart.some(is)) return { ...o, ...hard, who: "one", of: together.every((f) => f.length === together[0]!.length) ? together[0]!.length : null };
    if (laters.length > 0 && laters.every(is) && !firsts.flat().some(is)) return { ...o, ...hard, who: "later" };
    return { ...o, ...hard, who: "some" };
  });
}

const COUNTS = ["", "", "two", "three", "four", "five"];
/** A sentence for each beginning further on in the order, by who has it: "Of two together, one starts with Nip the Heels." */
function beginnings(starts: readonly Start[], name: (o: Opening) => string | null): readonly Sentence[] {
  const further = starts.filter((o) => o.moves.length === 0 && o.who !== "all" && name(o) !== null);
  const one = further.flatMap((o) => (o.who === "one" ? [[`Of ${o.of === null ? "those" : (COUNTS[o.of] ?? o.of)} together, one starts with ${name(o)}.`]] : []));
  const later = further.flatMap((o) => (o.who === "later" ? [[`One that comes in later starts with ${name(o)}.`]] : []));
  const some = further.filter((o) => o.who === "some").map((o) => name(o)!);
  return [...one, ...later, ...(some.length === 0 ? [] : [[`In some fights it starts with ${some.join(", or with ")}.`]])];
}

/** A move as a player tells it from another: its name and words, the same whatever its numbers. */
const shapeOf = (game: Game, def: ActionDef): string => `${def.name} ${actionText(tcOf(game), def, "enemy").replace(/\d+/g, "#")}`;

/** By how much a move's one number steps from each of its sizes to the next, and where it ends; null where more than one number changes, or not by the same step. */
function stepOf(texts: readonly string[]): { readonly by: number; readonly last: number } | null {
  const numbers = texts.map((t) => (t.match(/\d+/g) ?? []).map(Number));
  const other = numbers[0]!.flatMap((n, i) => (numbers.some((all) => all[i] !== n) ? [i] : []));
  const of = numbers.map((all) => all[other[0]!]!);
  const by = of[1]! - of[0]!;
  return other.length === 1 && by !== 0 && of.every((n, i) => i === 0 || n - of[i - 1]! === by) ? { by, last: of.at(-1)! } : null;
}

/** A move with all its sizes, in the order they come. `byRound`: it comes more than once in a round at one size, so it is more each round and not each time. */
export type Sizes = readonly ActionDef[] & { readonly byRound?: true };

const grown = new WeakMap<Game, Map<PatternDef, ReadonlyMap<ActionId, Sizes>>>();
/**
 * The moves of a pattern that grow, each of their actions with all the sizes in the order they come: written as an action a
 * time, the same but for one number, which goes up by the same step each time it comes until its last size goes round, on
 * Hard too. One that changes in any other way (Pelagic's leviathans, whose blows grow each by its own) stays move by move.
 */
function growing(game: Game, pattern: PatternDef): ReadonlyMap<ActionId, Sizes> {
  const of = grown.get(game) ?? new Map<PatternDef, ReadonlyMap<ActionId, Sizes>>();
  grown.set(game, of);
  const had = of.get(pattern);
  if (had !== undefined) return had;
  const out = new Map<ActionId, Sizes>();
  of.set(pattern, out);
  if (pattern.then.kind !== "cycle") return out;
  const all = orderFrom(pattern, 0).map((id) => actionOf(pattern, id));
  const shapes = all.map((a) => shapeOf(game, a));
  const round = pattern.then.order.length;
  let from = all.length - round;
  while (from > 0 && shapes[from - 1] === shapes[from - 1 + round]) from--;
  for (const shape of new Set(shapes.slice(from))) {
    const come = all.filter((_, i) => i >= from && shapes[i] === shape);
    const once = come.filter((a, i) => come.findIndex((b) => sameMove(a, b)) === i);
    // Its last size goes round and so always comes again.
    const byRound = once.slice(0, -1).some((a) => come.filter((b) => sameMove(a, b)).length > 1);
    const sizes: Sizes = byRound ? Object.assign(once, { byRound } as const) : once;
    if (sizes.length > 1 && [false, true].every((hard) => stepOf(sizes.map((a) => wordsAt(game, a, hard))) !== null)) for (const a of come) out.set(a.id, sizes);
  }
  return out;
}

/**
 * A pattern's order as one who begins at `start` meets it: what comes once, then the round. A move that grows is written as
 * an action a time, so what comes before the round and goes as the round does, but for such a move's size, is a part of it.
 * `reads`: how the reader is told a move, where that says less than its numbers; two that read the same are one to him.
 */
function orderOf(game: Game, pattern: PatternDef, start: Opening = TOP, reads: (id: ActionId) => string = (id) => id): { readonly once: readonly ActionId[]; readonly round: readonly ActionId[] } {
  const then = pattern.then.kind === "cycle" ? pattern.then.order : [];
  const turned = Math.max(0, start.from - pattern.opener.length);
  const once = [...start.moves, ...pattern.opener.slice(start.from)];
  const round = [...then.slice(turned), ...then.slice(0, turned)];
  const sizes = growing(game, pattern);
  const same = (a: ActionId, b: ActionId): boolean => reads(a) === reads(b) || sameMove(actionOf(pattern, a), actionOf(pattern, b)) || (sizes.has(a) && sizes.get(a) === sizes.get(b));
  while (once.length > 0 && round.length > 0 && same(once.at(-1)!, round.at(-1)!)) {
    round.pop();
    round.unshift(once.pop()!);
  }
  return { once, round };
}

/** What is left before its round begins anew, of the order it goes on from at the place `from`. */
const beforeRound = (pattern: PatternDef, from: number): readonly ActionId[] => (from > pattern.opener.length ? orderFrom(pattern, from) : pattern.opener.slice(from));

/** Whether two ids name one move: an old id a save may still hold (2026-12-22), or one move at two places of an order. */
const sameMove = (a: ActionDef, b: ActionDef): boolean => a.name === b.name && JSON.stringify(a.effect) === JSON.stringify(b.effect);

/** A pattern's moves, each once. */
export const movesOf = (pattern: PatternDef): readonly ActionDef[] => pattern.actions.filter((a, i, all) => all.findIndex((b) => sameMove(a, b)) === i);

/**
 * A pattern's moves, each once, and of one that grows (`growing`) all its sizes. Regression (2026-12-23): ten of Only
 * Skating's foes, its bosses among them, had their one growing move written out ten times on their pages, and the order
 * that holds it as often.
 */
export function sizesOf(game: Game, pattern: PatternDef): readonly Sizes[] {
  const sizes = growing(game, pattern);
  return movesOf(pattern).flatMap((a, _, all) => {
    const mine = sizes.get(a.id) ?? [a];
    return all.find((b) => mine.some((c) => sameMove(b, c))) === a ? [mine] : [];
  });
}

/** A move's words as the setting has them: Hard's own where it has any. */
const wordsAt = (game: Game, a: ActionDef, hard: boolean, actor: "enemy" | "scene" = "enemy"): string => actionText(tcOf(game), hard && a.hardEffect !== undefined ? { ...a, effect: a.hardEffect } : a, actor);

/** How much more a growing move's number is each time it comes, or null for one that does not grow by an even step. */
export const growsBy = (game: Game, sizes: readonly ActionDef[]): number | null => (sizes.length === 1 ? null : (stepOf(sizes.map((a) => wordsAt(game, a, false)))?.by ?? null));

/** A move's words, or its name alone where it hits for nothing. Regression (2026-12-24): the Beast's Extra Dog "Every turn: Sit and Stare 0." */
export const withoutNone = (a: Pick<ActionDef, "name">, words: string): string => (words === `${a.name} 0` ? a.name : words);

/**
 * A move's words, every size of it told at once: "Great Swing 19 (3 more each time it comes, up to 46)". Regression
 * (2026-12-23): the Pay Wagon's cannon, which fires twice a round at one size, was said to be 2 more each time.
 */
export function moveText(game: Game, sizes: Sizes, actor: "enemy" | "scene" = "enemy", hard = false): string {
  const all = sizes.map((a) => wordsAt(game, a, hard, actor));
  const step = all.length === 1 ? null : stepOf(all);
  if (step === null) return withoutNone(sizes[0]!, all[0]!);
  const says = `${Math.abs(step.by)} ${step.by > 0 ? "more" : "less"} each ${sizes.byRound ? "round" : "time it comes"}, ${step.by > 0 ? "up" : "down"} to ${step.last}`;
  return all[0]!.endsWith(")") ? `${all[0]!.slice(0, -1)}; ${says})` : `${all[0]!} (${says})`;
}

/** A move as Hard plays it, where its words differ from Regular's; null where they are the same. Every size of one that grows at once (`sizesOf`). */
export function hardMove(game: Game, def: ActionDef | readonly ActionDef[], actor: "enemy" | "scene" = "enemy"): { readonly intent: string; readonly name: string } | null {
  const sizes = "id" in def ? [def] : def;
  const intent = moveText(game, sizes, actor, true);
  return intent === moveText(game, sizes, actor) ? null : { intent, name: sizes[0]!.name };
}

/**
 * Hard's own sizes of the moves of a pattern (core `ActionDef.hardEffect`), said once after it, for its order is Hard's too.
 * Regression (2026-12-22): a page gave Regular's hits alone, so a player on Hard read a number no foe hit for; the pages of
 * the rooms that hit went on doing so until 2026-12-25 (cases.ts `describeScene`).
 */
export function hardSaid(game: Game, moves: readonly (ActionDef | readonly ActionDef[])[], actor: "enemy" | "scene"): readonly Sentence[] {
  const hard = moves.flatMap((m) => hardMove(game, m, actor) ?? []);
  return hard.length === 0 ? [] : [["On Hard: ", ...hard.flatMap((p, i): Part[] => (i === 0 ? [p] : ["; ", p])), "."]];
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

/**
 * The health a foe has as it comes into one fight, the least first: what its place in that fight gives it (content `EnemySlot.hp`), else its kind's, on the
 * first and the last day its people may be met on (`CaseDef.grows`).
 * Regression (a newcomer to Santa Claude, 2026-12-27): "51 health" on Hard under each of four fights, and the foe had 60 in the one he came from.
 */
export function healthIn(game: Game, enemy: EnemyDef, difficulty: Difficulty, c: CaseDef): readonly number[] {
  const kind = (c.grows?.days ?? [1]).map((day) => enemyMaxHp(game, { difficulty, day }, enemy, c)), places = caseSlots(c).filter((s) => s.enemy === enemy.id);
  return (places.length === 0 ? kind : places.flatMap((s) => slotHealth({ difficulty }, s).hp ?? kind)).sort((a, b) => a - b);
}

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
 * is the move it makes next, so where other fights have its kind begin is left out, and of what comes before its round only
 * what is still to come is said. Regression (2026-12-22): four of a hover's twelve lines told of openings the fight did not
 * have, and at 1024 by 768 they stood over the fight's own numbers.
 *
 * The owner, 2026-12-22 (BRIEF 5.95): "You're also going to have to explain how the mechanic where the enemy decides when
 * it's going to try to eat works". Every game's page of a foe gave its moves, and none said in what order they come.
 */
export function foeOrder(game: Game, enemy: Pick<EnemyDef, "pattern"> & Partial<Pick<EnemyDef, "id">>, called?: Called, beside = false, next?: ActionId | null): string {
  const { pattern } = enemy;
  const words = (id: ActionId): string => actionText(tcOf(game), actionOf(pattern, id), "enemy");
  const name = (id: ActionId): string => actionOf(pattern, id).name;
  const move = (id: ActionId): string => shapeOf(game, actionOf(pattern, id));
  // Two moves of one name that do other things are told apart by their words (SCP-914's 1:1, which calls one in, then mends).
  const said = (id: ActionId): string => (pattern.actions.some((a) => a.name === name(id) && move(a.id) !== move(id)) ? words(id) : name(id));
  const inTurn = (ids: readonly ActionId[]): string => ids.map(said).join(", then ");
  if (pattern.ruled === true) return `The room's rule picks its move each turn: ${pattern.actions.map((x) => said(x.id)).join(", ")}.`;
  const then = pattern.then;
  const out: string[] = [];
  const starts = startsOf(game, pattern);
  const its = ownMoves(pattern);
  // Where it began: where every fight has it begin, and in a hover where the one did that has it make this move before its order.
  const began = next == null || its.has(next) ? starts.find((o) => o.who === "all") : starts.find((o) => o.moves.includes(next));
  const { once, round: order } = orderOf(game, pattern, began, said);
  const told = new Set<ActionId>([...its, ...(began?.moves ?? [])]);
  // Regression (2026-12-23): a Kennel Dog's hover had it show its teeth after it growled, and it snaps. A move with two
  // places in what comes once, or one there and one in the round, does not say how far it is, and the whole is said.
  const places = next == null ? [] : once.flatMap((id, i) => (id === next ? [i] : []));
  const at = places.length === 1 && !order.includes(next!) ? places[0]! : -1;
  const opener = at >= 0 ? once.slice(at + 1) : next != null && places.length === 0 && then.kind === "cycle" ? [] : once;
  // The opener said, `rest` goes on from it: "It opens with A. After that it ...".
  const after = (rest: string): string => {
    if (at >= 0) return opener.length === 0 ? `After this move ${rest}` : `After this move comes ${inTurn(opener)}. Then ${rest}`;
    return opener.length === 0 ? capitalize(rest) : `It opens with ${inTurn(opener)}. After that ${rest}`;
  };
  if (then.kind === "cycle") {
    const leaves = actionOf(pattern, order[0]!).effect.some((op) => op.op === "flee" && op.target.sel === "self");
    if (order.length > 1) out.push(after(`its moves go in order: ${inTurn(order)}, then round again.`));
    else if (opener.length === 0 && at < 0) out.push(`It does the same every turn: ${said(order[0]!)}.`);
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
  const opening = startsOf(game, pattern).find((o) => o.moves.includes(next)) ?? TOP;
  const all = [...opening.moves, ...beforeRound(pattern, opening.from), ...then.order];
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
export const traitLines = (game: Game, enemy: EnemyDef): string[] => {
  const whole = (s: string): string => `${s}${/[.!?]["”]?$/.test(s) ? "" : "."}`;
  const up = enemy.getsUp;
  const health = up === undefined ? "" : up.healthBps === 10000 ? "full health" : `${shareWords(up.healthBps)} of full health`;
  const rises = up === undefined ? [] : [{ name: "Gets up", says: getsUpSays(game.content, up, health, false), hardSays: getsUpSays(game.content, up, health, true) }];
  return [...(enemy.traits ?? []), ...rises].map((t) => `${t.name}: ${whole(t.says)}${t.hardSays === undefined || t.hardSays === t.says ? "" : ` On Hard: ${whole(t.hardSays)}`}`);
};

/** A foe's own rules, a line each: its traits, then what it does beside its moves (`describeEnemy`'s last sentences). */
export const foeRules = (game: Game, enemy: EnemyDef): string[] => [...traitLines(game, enemy), ...besides(game, enemy).map(plainSentence)];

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
