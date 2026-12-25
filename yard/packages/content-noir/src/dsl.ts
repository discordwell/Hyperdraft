// Small builders that keep content readable. Data only: each returns a plain
// object of a core content type. Unit: noir content (U6).

import type { ActionDef, Amount, Answer, AugiePose, BeatDef, CardFace, CaseId, CaseStepDef, CaseTier, DamageOp, Deed, DeedGoal, DefeatGoal, DefeatTarget, EnemyId, EnemySlot, Effect, FlagId, HowDone, Keyword, MechData, NonEmpty, Op, PatternDef, PatternSwap, PickOption, Place, SecondMove, StatusId, StepDef, StepRef, StepGoals, Sym, Symbols, SymbolsGoal, WaveDef, WaveTurn } from "@yard/core";
import { SYMBOLS, THROUGH_BLOCK, actionId, stepKey } from "@yard/core";
import type { CaseRoom, CaseRules, RuleSign } from "@yard/mechanics";

export const chosen = { sel: "chosen" } as const;
export const allEnemies = { sel: "allEnemies" } as const;
export const self = { sel: "self" } as const;
export const player = { sel: "player" } as const;

/** `held`: what it does if it is still in your hand as your turn ends. */
export function face(cost: number, effect: Effect, keywords: readonly Keyword[] = [], held?: Effect): CardFace {
  return { cost, keywords, effect, ...(held === undefined ? {} : { held }) };
}

export function damage(amount: Amount, opts: { times?: Amount; target?: DamageOp["target"] } = {}): Op {
  return { op: "damage", amount, times: opts.times ?? 1, target: opts.target ?? chosen };
}

export function apply(status: StatusId, stacks: Amount, target: (Op & { op: "applyStatus" })["target"] = chosen): Op {
  return { op: "applyStatus", status, stacks, target };
}

export const block = (amount: Amount): Op => ({ op: "block", amount });
export const draw = (n: Amount): Op => ({ op: "draw", n });
export const scry = (n: Amount): Op => ({ op: "scry", n });
export const gainEnergy = (n: Amount): Op => ({ op: "gainEnergy", n });
/** A card of yours puts n on the page you owe on (content RivalDef `page`). */
export const book = (n: number): Op => ({ op: "mech", id: "case", ev: "owe", n });
export const drink = (n: 1 | 2 | 5 = 1): Op => ({ op: "drink", n });
export const fill = (n: Amount): Op => ({ op: "fill", n });
export const ifPaired = (then: Effect, otherwise: Effect = []): Op => ({ op: "if", cond: { cond: "paired" }, then, else: otherwise });

/** "If the target is about to attack, ..." */
export const ifAttacking = (then: Effect, otherwise: Effect = []): Op => ({ op: "if", cond: { cond: "targetAboutToAttack", is: true }, then, else: otherwise });
/** "If the target is not about to attack, ..." */
export const ifQuiet = (then: Effect, otherwise: Effect = []): Op => ({ op: "if", cond: { cond: "targetAboutToAttack", is: false }, then, else: otherwise });
/** `base`, plus `n` for each enemy about to attack. */
export const perAttacker = (n: number, base = 0): Amount => ({ base, per: n, of: { count: "aboutToAttack" } });

/** More than a hand holds: "Exhaust any number", "draw until your hand is full". */
export const ANY_NUMBER = 10;

/** A face that shows more at its foot than the card does. */
export const shows = <F extends CardFace>(symbols: Symbols, on: F): F => ({ ...on, symbols });

export const setFlag = (flag: FlagId): Op => ({ op: "setFlag", flag });

// Enemy and Scene operations (section 8).
export const attack = (amount: Amount, times: number | Amount = 1): Op => ({ op: "attack", amount, times });
/** What a move does as well if its blow gets through your Block: stop the blow and it does not come. */
export const throughBlock = (...then: Op[]): Op => ({ op: "if", cond: THROUGH_BLOCK, then, else: [] });
export const gainBlock = (amount: number): Op => ({ op: "gainBlock", amount, target: self });
export const summon = (enemy: EnemyId, count: number, upTo: number | null = null): Op => ({ op: "summon", enemy, count, upTo });
export const advance = (n: number): Op => ({ op: "advance", n });
export const fleeAll = (enemy: EnemyId): Op => ({ op: "flee", target: { sel: "named", enemy } });
/** What he was about to do this turn, he does not. */
export const heHesitates = (enemy: EnemyId): Op => ({ op: "changeIntent", target: { sel: "named", enemy }, to: "hesitate" });
export const exposes = (enemy: EnemyId, stacks: number): Op => apply("exposed", stacks, { sel: "named", enemy });
/** The one enemy shown under a fixed cast name flees (rule 146): Stanley Kowalczyk, talked out, walks; the other Pickpockets stay. */
export const fleeCast = (enemy: EnemyId, cast: string): Op => ({ op: "flee", target: { sel: "named", enemy, cast } });
/** Rules 138 and 176: a step's on-fill effect brings the next wave in now (nothing when none is left). */
export const call: Op = { op: "call" };
export function rewrite(key: string, to: StepDef): Op {
  return { op: "rewriteStep", step: { step: "key", key: stepKey(key) }, to };
}

/** What somebody does to the case and not to you: the step that is being worked, or the one named, asks `n` more; or `n` of what stands on it come off. */
const on = (key?: string): StepRef => (key === undefined ? { step: "open" } : { step: "key", key: stepKey(key) });
export const asksMore = (n: number, key?: string): Op => ({ op: "rewriteStep", step: on(key), to: { grow: n } });
export const takesOff = (n: number, key?: string): Op => ({ op: "rewriteStep", step: on(key), to: { grow: 0, back: n } });

/** The symbols a step takes, in rule 1's order however they are given. */
export function symbols(count: number, ...accepts: [Sym, ...Sym[]]): SymbolsGoal {
  return { goal: "symbols", accepts: accepts.sort((a, b) => SYMBOLS.indexOf(a) - SYMBOLS.indexOf(b)), count };
}

/** `symbolWorth`: once every other step of the case is full, any symbol goes on this one too, each worth so much health (mechanics case/lays.ts). */
export function defeat(enemy: DefeatTarget, more: Pick<DefeatGoal, "symbolWorth"> = {}): DefeatGoal {
  return { goal: "defeat", enemy, ...more };
}

/** What a symbol is worth on somebody, in health: one number for Acts 1 and 2, and twice it in Act 3, where they stand that much longer. */
export const A_SYMBOL = 6;
export const A_SYMBOL_IN_ACT_3 = 12;
/** The last of the case, on whom any symbol goes too in the end: Captain Royce, the Ragman, the Professor, Victor and Soldier Dace, and in Act 3 the County Recorder and Matron Pruce. */
export const defeatOrLay = (enemy: DefeatTarget, worth = A_SYMBOL): DefeatGoal => defeat(enemy, { symbolWorth: worth });

/** A way through a step by something done: `says` is its line, `mark` what its tile shows, `count` how often it is wanted, `pic` its picture where the mark is a word. */
export function deed(says: string, mark: string, what: Deed, count = 1, pic?: DeedGoal["pic"]): DeedGoal {
  return { goal: "deed", deed: what, count, says, mark, ...(pic === undefined ? {} : { pic }) };
}

/** A step a Rewrite puts in place (rule 44). */
export function rewritten(name: string, goals: StepGoals): StepDef {
  return { name, goals, onFill: [], startProgress: [] };
}

/** Where Augie stood before staging (the client's stage.detectiveX), the mechanical conversion's spot for every step. */
export const MECHANICAL_SPOT = 0.17;

/**
 * A step's pose in the mechanical conversion (A4, 2026-12-04, until the
 * content batches stage each case by hand): its symbol way's first symbol, or
 * the jab for a Defeat step. Encounter v2 2.6 authors the pose per step, not
 * read from the symbol spent, so a hand-staged step names its own.
 */
export function mechanicalPose(goals: StepGoals): AugiePose {
  const way = goals.find((g): g is SymbolsGoal => g.goal === "symbols");
  return way === undefined ? "boot" : way.accepts[0];
}

export function step(key: string, name: string, goals: StepGoals, extra: Partial<Pick<CaseStepDef, "onFill" | "hardOnFill" | "startProgress" | "startFrom" | "at" | "pose" | "names" | "faces" | "subject" | "out" | "line" | "piece" | "payroll" | "life">> = {}): CaseStepDef {
  return {
    key: stepKey(key),
    name,
    goals,
    onFill: extra.onFill ?? [],
    ...(extra.hardOnFill === undefined ? {} : { hardOnFill: extra.hardOnFill }),
    startProgress: extra.startProgress ?? [],
    at: extra.at ?? MECHANICAL_SPOT,
    pose: extra.pose ?? mechanicalPose(goals),
    ...(extra.names === undefined ? {} : { names: extra.names }),
    ...(extra.faces === undefined ? {} : { faces: extra.faces }),
    ...(extra.subject === undefined ? {} : { subject: extra.subject }),
    ...(extra.out === undefined ? {} : { out: extra.out }),
    ...(extra.line === undefined ? {} : { line: extra.line }),
    // Rules 141 and 193 (Her Mark 4c): a start from a group of flags or a kit piece, and the piece the step is worked with.
    ...(extra.startFrom === undefined ? {} : { startFrom: extra.startFrom }),
    ...(extra.piece === undefined ? {} : { piece: extra.piece }),
    ...(extra.payroll === undefined ? {} : { payroll: extra.payroll }),
    ...(extra.life === undefined ? {} : { life: extra.life }),
  };
}

/** A case's own picture (the catalog's `bg/case/<id>`), not mirrored, with no ways in: the mechanical conversion's place. */
export function ownPlate(id: CaseId): Place {
  return { plate: `bg/case/${id}`, mirror: false, ways: [] };
}

/**
 * A fight's odd rule: its line, said large as the fight begins (with `more`, what is said after it where its sign is pointed at), its short form, and the small sign it folds into with his
 * first press, a thing of the place with the number that counts; `gold` makes money a symbol there, and `rule` names the
 * room rule it is played by, with the rule's numbers (mechanics case/rooms/rule.ts `CaseRoom`).
 */
export function says(said: string | readonly [line: string, more: string], short: string, sign: RuleSign, room: Omit<CaseRoom, "says"> = {}): MechData {
  const [line, more] = typeof said === "string" ? [said, undefined] : said;
  return { case: { says: { line, ...(more === undefined ? {} : { more }), short, sign }, ...room } };
}

/** The same for a rule whose line gives numbers that are its own on Hard: the rule, and what of it is otherwise there. */
export const saysOnHard = (room: CaseRules, hard: CaseRules): MechData => ({ case: { ...room, hard } });

/** A room as it is, whose man on Hard your Block only half stops (mechanics case/rooms/half-block.ts), said as the fight begins with the room's own rule. */
export const halfStopped = (who: EnemyId, room: Required<Pick<CaseRules, "says" | "rule">>): MechData => saysOnHard(room, { says: { ...room.says, line: `${room.says.line} Against him your Block counts half.` }, rule: { ...room.rule, halves: who } });

/** Rule 183: steps open together, in one beat. */
export function together(first: CaseStepDef, ...rest: CaseStepDef[]): BeatDef {
  return { steps: [first, ...rest] };
}

/** Steps open side by side, any one of which is enough: the first filled goes through and the others are not needed. */
export function anyOf(first: CaseStepDef, ...rest: CaseStepDef[]): BeatDef {
  return { any: true, steps: [first, ...rest] };
}

/** Rule 183: steps that go one after another, each in a beat of its own. */
export function inOrder(first: CaseStepDef, ...rest: CaseStepDef[]): NonEmpty<BeatDef> {
  return [together(first), ...rest.map((s) => together(s))];
}

/** A step in a beat of its own that on Hard opens as a turn starts: nothing that fills the one before it reaches it that turn. */
export const nextTurn = (s: CaseStepDef): BeatDef => ({ ...together(s), nextTurn: "hard" });

/** A pattern that does one action every turn. */
export function always(id: string, name: string, effect: Effect, how?: HowDone): PatternDef {
  const a = action(id, name, effect, how);
  return { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] };
}

export function action(id: string, name: string, effect: Effect, how?: HowDone): ActionDef {
  return how === undefined ? { id: actionId(id), name, effect } : { id: actionId(id), name, effect, how };
}

/** A move whose numbers its fight's line gives: on Hard this is what it does (and `saysOnHard` has the line for it). Any other move's hits are the level's (level.ts). */
export const onHard = (effect: Effect, a: ActionDef): ActionDef => ({ ...a, hardEffect: effect });

/** An action you can stop: with a card of this symbol pitched at him, or with gold (core engine/answer.ts). */
export const stoppedBy = (answer: Answer, a: ActionDef): ActionDef => ({ ...a, answer });

/** A move on the case, or on your next turn, and not on you: a card with this symbol pitched at him keeps him from it, and he shows it in the turn before as well, so that there is time to keep one. */
export const onTheCase = (symbol: Sym, a: ActionDef): ActionDef => ({ ...stoppedBy({ symbol }, a), ahead: true });

/** An action he drops for another of his, `instead`, this turn, once you do what he minds (core engine/second.ts). Put `instead` in his pattern with `also`. */
export const until = (when: SecondMove["when"], instead: ActionDef, a: ActionDef): ActionDef => ({ ...a, second: { when, to: instead.id } });

/** A move that turns at a hit on anybody, but for one on these. */
export const butNot = (but: NonEmpty<EnemyId>, a: ActionDef): ActionDef => ({ ...a, second: { ...a.second!, but } });

/** A pattern that does its first action until the room's rule, or the action's own second move, picks another of these for him (PatternDef `ruled`). */
export const untilRuled = (first: ActionDef, ...others: readonly ActionDef[]): PatternDef => ({ actions: [first, ...others], opener: [], then: { kind: "cycle", order: [first.id] }, swaps: [], ruled: true });

/** A pattern with actions beside its own: the second moves of those it has. */
export const also = (p: PatternDef, ...more: readonly ActionDef[]): PatternDef => ({ ...p, actions: [...p.actions, ...more] });

/** He is at his first move as you walk in, though nobody swings on turn 1 (PatternDef.atIt). */
export const atIt = (p: PatternDef): PatternDef => ({ ...p, atIt: true });

/** Every action a pattern names, each once, in first-use order. */
function actionsOf(used: readonly ActionDef[]): NonEmpty<ActionDef> {
  const out: ActionDef[] = [];
  for (const a of used) {
    const prior = out.find((b) => b.id === a.id);
    if (prior === undefined) out.push(a);
    else if (prior !== a) throw new Error(`two actions named ${a.id}`);
  }
  const [first, ...rest] = out;
  if (first === undefined) throw new Error("a pattern needs an action");
  return [first, ...rest];
}

type Swap = { readonly when: PatternSwap["when"]; readonly from: ActionDef; readonly to: ActionDef; readonly says?: string };

function swapsOf(swaps: readonly Swap[]): PatternSwap[] {
  return swaps.map(({ from, to, ...s }) => ({ ...s, from: from.id, to: to.id }));
}

/** Nothing: what is left of a move that a step has put a stop to. */
export const HESITATES = action("hesitate", "Hesitate", []);

/** Once this step has filled he does `to` where he would have done `from`: nothing, unless it is said. */
export const onceFilled = (step: string, from: ActionDef, to: ActionDef = HESITATES): Swap => ({ when: { swap: "stepFilled", step: stepKey(step) }, from, to });

/** Rule 48: an opener done once in order, then a cycle repeated. */
export function cycle(opener: readonly ActionDef[], order: NonEmpty<ActionDef>, swaps: readonly Swap[] = []): PatternDef {
  const [first, ...rest] = order;
  return {
    actions: actionsOf([...opener, ...order, ...swaps.flatMap((s) => [s.from, s.to])]),
    opener: opener.map((a) => a.id),
    then: { kind: "cycle", order: [first.id, ...rest.map((a) => a.id)] },
    swaps: swapsOf(swaps),
  };
}

/** Rule 48: an opener, then a weighted pick rolled when the intent is shown. */
export function pick(opener: readonly ActionDef[], options: NonEmpty<{ readonly action: ActionDef; readonly weight: number; readonly notTwice: boolean }>): PatternDef {
  const [first, ...rest] = options;
  const option = (o: typeof first): PickOption => ({ action: o.action.id, weight: o.weight, notTwice: o.notTwice });
  return {
    actions: actionsOf([...opener, ...options.map((o) => o.action)]),
    opener: opener.map((a) => a.id),
    then: { kind: "pick", options: [option(first), ...rest.map(option)] },
    swaps: [],
  };
}

/**
 * Rules 176-178: a later wave: its enemies, its turn (a set turn, [N, N + 1] by the coin, or null) and rule 55's cap.
 * Rule 184: where its figures wait in the picture (null: out of sight), and the way in it comes by (null: the right
 * edge); the mechanical conversion (A4) waits out of sight and comes in at the edge.
 */
export function wave(enemies: NonEmpty<EnemySlot>, turn: WaveTurn, upTo?: number, staging: Pick<WaveDef, "waits" | "via" | "onItsTurn" | "ifQuiet" | "hardFromTheStart" | "hardTurn"> = {}): WaveDef {
  return { enemies, turn, ...(upTo === undefined ? {} : { upTo }), ...staging };
}

/**
 * Rule 185's people (tune-attrition, 2026-12-05): an enemy in a wave only once the act's calendar has set `flag`
 * (word_out from day 5, ragman_paying from day 9). The maintainer's ruling 22: "a deck that waits meets harder people,
 * not the same ones."
 */
export function later(flag: FlagId, enemy: EnemyId): EnemySlot {
  return { enemy, cast: null, ownStep: null, ifFlag: flag };
}

/**
 * Encounter v2 2.2: the last wave's turn by tier. An ordinary case's is in the room on turn 4 or 5 and an elite's on
 * turn 5 or 6 (rule 178's coin); a boss's comes only when his room is cleared. The owner, 2026-12-04: "Maybe around
 * turn 5, more or harder enemies show up." and "I don't think a hard 5-turn clock is the correct approach necessarily."
 */
export const LAST_WAVE_TURN: Readonly<Record<CaseTier, WaveTurn>> = { normal: [4, 5], elite: [5, 6], boss: null };

/**
 * A case's last wave until encounter v2's content batches rewrite the case by hand (audit 5.2): step A2's mechanical
 * placeholder. Its enemies are the case's first wave again without the ones a Defeat step or way or a rival names,
 * under the cap of the Scene's own arrivals of that enemy, if any (`upTo`); its turn is LAST_WAVE_TURN's for the tier.
 */
export function placeholderLastWave(tier: CaseTier, enemies: NonEmpty<EnemySlot>, upTo?: number): WaveDef {
  return wave(enemies, LAST_WAVE_TURN[tier], upTo);
}
