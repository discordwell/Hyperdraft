// What ending your turn with a spend will do, as the screen draws it: where
// the spend's symbols land (rules 21 to 29, 33, 38, 183; the ghost pips, ui-v2
// D9), whether the case closes first (rule 39), and each actor's move as it
// lands after the spend, with the total past your Block (rules 47, 154, 155;
// the chips, the heart tag and the hatch, ui-v2 D7 and D21). The owner will
// not playtest (2026-12-04), so what the screen shows must be what the rules
// do: one call answers for the chips and the tag alike, for no spend (the
// observation's intents and Incoming are this with none) and for the staged
// one. The staged spend is the client's, not the state's, so this is a call
// beside `observe`, not a field of it. Unit: protocol (U7).
//
// It ends the turn on a copy whose hidden parts are drawn again from public
// information (engine/forecast.ts, public-sample.ts). An enemy the spend
// brings in (a step's call, a cleared room) acts in that enemy turn: its move
// is shown when its pattern fixes it (an opener, a cycle); a pick it rolls as
// it comes in (rule 48) is not rolled yet, so its hits are left out and the
// plan says so. What cannot be known is named in `unknown`, never guessed:
// then `total` and `afterBlock` are the part that is known, a floor.

import type { ActionId, CardUid, CaseId, EnemyId, EnemyOrigin, EnemyUid, StepKey } from "./ids.ts";
import type { ActionDef, Answer, Mark, PatternDef } from "./content.ts";
import { fixedCast } from "./content.ts";
import type { IntentActor } from "./rng-keys.ts";
import type { Statuses } from "./statuses.ts";
import type { EncSim, EventLog, Game } from "./rules.ts";
import type { EffectCtx, EnemyState, GameState } from "./state.ts";
import type { Effect } from "./ops.ts";
import type { AnswerView, BribeView, IntentView, SecondView, StopView, TellView } from "./observe.ts";
import { answerOf, answeringCards, bribesLeft, bribingCards, earlyAnswerOf, earlyAnswersTo, ownAnswersTo, priced } from "./engine/answer.ts";
import { secondOf } from "./engine/second.ts";
import type { GameEvent } from "./events.ts";
import { hisCards } from "./ops/playsYours.ts";
import { attackNow } from "./ops/attack.ts";
import { tradeOf } from "./ops/trade.ts";
import type { ActorForecast, ComesIn, FoeThen, PlanUnknown, TurnForecast } from "./engine/forecast.ts";
import { forecastTurn, intentAction } from "./engine/forecast.ts";
import { isFoundOut } from "./engine/public-sample.ts";
import { caseDef, encSim, enemyByUid, enemyDef } from "./engine/lookup.ts";
import { spendLimit } from "./engine/turn.ts";
import { aboutToPlay, actionDef, effectiveAction, intentHidden } from "./engine/intents.ts";
import { cloneState } from "./engine/clone.ts";
import { runEffect } from "./engine/interpreter.ts";
import { createLog } from "./engine/log.ts";
import { decayStatuses } from "./engine/statuses.ts";
import { addEnemy } from "./engine/encounter.ts";
import { legalAction } from "./engine/step.ts";
import type { MechEvent } from "./mechanic.ts";
import { mechEnemyOpUnlogged, mechFoePuts, mechIntentText, payloadsOf } from "./mechanic.ts";
import { actionText, asClause, clauses } from "./text/render.ts";
import type { PartView } from "./parts.ts";
import { arrivalOf, known, landingAndStopped, partsOf, zeroed } from "./parts.ts";
import { waitingSlots, waveMark } from "./stage.ts";
import { onInAt, toldWave, waveSlots, waveSlotsAt } from "./engine/waves.ts";
import { hereOf } from "./engine/down.ts";
import { caseSteps, openBeatIndex, openSteps } from "./query.ts";
import type { ArrivalView } from "./parts.ts";
import type { TextCtx } from "./rules.ts";
import { andList, capitalize, enemyCount, midSentence, orList } from "./text/grammar.ts";
import { answerSays, secondWhen, wordsOf } from "./text/words.ts";
import type { Sym } from "./symbols.ts";
import { inSymbolOrder } from "./symbols.ts";
import { caseHere } from "./run/jobs.ts";

/** One step the spend puts symbols or wilds on: how many, and its count after. */
export type StepLanding = { readonly step: StepKey; readonly optional: boolean; readonly adds: number; readonly after: number };

/** Symbols that go onto no step this turn: the real ones in rule 1's order, and wilds. */
export type SymbolPool = { readonly symbols: readonly Sym[]; readonly wilds: number };

/** Where the spend's symbols go, read before the enemy turn: a step's call or a cleared room mid-spend leaves the rest of it to land as it would. */
export type SpendLanding = {
  /** Each step the spend reaches, in the order symbols first land on it, the optional step marked (rules 27, 33, 42, 183). */
  readonly steps: readonly StepLanding[];
  /** The steps somebody else puts symbols on in their turn, and how many lie there then; absent where nobody does. */
  readonly theirs?: readonly { readonly step: StepKey; readonly after: number }[];
  /** How often what a step asks to be done has been done by then (`TurnForecast.deeds`); absent where none asks. */
  readonly deeds?: readonly { readonly step: StepKey; readonly times: number }[];
  /** The steps that ask another number by then, and that number (`TurnForecast.asks`); absent where none does. */
  readonly asks?: readonly { readonly step: StepKey; readonly size: number }[];
  /** How many symbols of the cards put on a step by hand, and of the wilds these made, lie on that very step, or are tried there and nobody knows yet. */
  readonly own: number;
  /** The steps it fills, in order: those it places on, and a Defeat step already true as its beat opens (rule 35). */
  readonly filled: readonly { readonly step: StepKey; readonly optional: boolean }[];
  /** Rule 26: Hunch's wilds. */
  readonly hunch: number;
  /** Rule 29: the Floor's wilds. */
  readonly floor: number;
  /**
   * Of the Floor's wilds, those a step takes; the rest are held or lost with the spend's other symbols. The screen draws
   * the Floor's "+N wild" from this, so a wild that goes nowhere never reads as a gain (screen look 2, defect 9).
   */
  readonly floorPlaced: number;
  /** The wilds that symbols which fit nothing make, two by two, those of them a step takes, and how many symbols wait for another then (event `matched`); absent where nothing matches them. */
  readonly matched?: { readonly wilds: number; readonly placed: number; readonly left: number };
  /** Rule 28: symbols and wilds no step took and no later step needs. */
  readonly lost: SymbolPool;
  /** Rule 28 (ruling 10): the symbols and wilds held for later steps once the spend is placed, those held before it included. */
  readonly held: SymbolPool;
  /** False when a card you have not seen, drawn or shuffled at the end of your turn, or something a rule keeps from you, decides some of it. */
  readonly certain: boolean;
};

/**
 * An enemy the end of your turn brings in, just in (rule 54): the wave it comes with (null for a summon), where its figure waits now
 * (an index of `stage.waiting`), else the way it comes in by (null: the right edge).
 */
export type PlanArrival = { readonly enemy: EnemyId; readonly name: string; readonly cast: string | null; readonly wave: number | null; readonly waiting: number | null; readonly from: Mark | null };

export type PlanActor = {
  /** The enemy (an arrival's uid is the one it will have), or null for the Scene. */
  readonly uid: EnemyUid | null;
  readonly arrival: PlanArrival | null;
  /**
   * Its move as it lands, each number what lands (rule 47); rule 155's view, its numbers 0 and `nothing` saying why,
   * when it will not act. Null: no move shown (a Scene's Quiet, a hidden intent, a pick not yet rolled).
   */
  readonly intent: IntentView | null;
  /** Its move in the turn after, where it is shown ahead (`EnemyView.next`, `EncounterView.scene`). */
  readonly next?: IntentView;
  /** It comes to act and its move lands: false when it falls or flees first, the case closes first, or it is just in. */
  readonly acts: boolean;
  /**
   * Rule 54 (2026-12-06, BRIEF 5.8): it came in during your turn, or the end of your turn brings it in, so it takes no
   * part in the coming enemy turn; `intent` is its move in the enemy turn after, numbers as that turn would land them.
   */
  readonly justIn: boolean;
  /** It moves before your cards land, for one of them spent past your limit (content `DealRules` oneGoesFirst). Absent for whoever does not. */
  readonly first?: true;
  /** Its move cannot be known (`unknown` names why). */
  readonly unknown: boolean;
  /** Its hits on you, before Block and past it, as they land in order. */
  readonly hits: number;
  readonly pastBlock: number;
  /** The cards of yours he plays at you as this turn ends (ops.ts PlaysYoursOp), the next first, those you know: they lie face up. Absent for whoever plays none. */
  readonly plays?: readonly CardUid[];
  /** The statuses its chips' arithmetic reads: as shown now for an enemy on the board, as it comes in for an arrival; null for the Scene. */
  readonly statuses: Statuses | null;
};

export type EndTurnPlan = {
  /** The health you will have lost when your next turn begins, whatever took it, and each foe as it stands then (`TurnForecast.lost`, `foes`): what a page says an end of turn costs. */
  readonly lost: number;
  readonly foes: Readonly<Record<EnemyUid, FoeThen>>;
  /** The health left to each foe who loses some before your next turn begins (`TurnForecast.struck`). Absent when nobody does. */
  readonly struck?: Readonly<Record<EnemyUid, number>>;
  /** The run ends on it (`TurnForecast.falls`). */
  readonly falls: boolean;
  readonly landing: SpendLanding;
  /** What the case's own count comes to (`TurnForecast.comesTo`); absent where it says none. */
  readonly comesTo?: number;
  /** By what name the case pays as it closes so (`TurnForecast.pays`); absent where it does not close, or pays in one way. */
  readonly pays?: string;
  /** Rule 39 (or a pass, rule 181): the case closes at the end of your turn, before anyone acts but those who land a last blow (`total`; content CaseDef `lastBlows`). */
  readonly closes: boolean;
  /** It closes all the same before you play again, by what others do or what you have in play (`TurnForecast.closesThen`): Mrs. Abernathy's hatchet takes the last man, or Airtight Case as your next turn starts. Absent when it does not, and where something of it cannot be known. */
  readonly closesThen?: true;
  /** The coming enemy turn's actors in the order they act: the enemies on the board now, those the end of your turn brings in (just in, rule 54: they do not act), the Scene. */
  readonly actors: readonly PlanActor[];
  /** Rule 154: every hit that lands on you, before Block, and what gets past your Block as it stands when each lands; the known part when `unknown` is not empty. */
  readonly total: number;
  readonly afterBlock: number;
  /** The part of `total` that comes from cards you still hold (engine/held.ts), in hand order. Absent with none. */
  readonly fromHand?: readonly { readonly card: CardUid; readonly hits: number }[];
  /**
   * What the modules' steps before Block took of `total` (ask T3-contract 1; the forecast's `taken`): neither Block's
   * nor past it, as the beast's bars a thing breaks getting out (A4 r3; beast LN719, the preview shows them). Absent
   * when none took any.
   */
  readonly taken?: number;
  /** The run's money that goes for what was `taken` (`TurnForecast.gold`). Absent for none. */
  readonly gold?: number;
  /** The hits on you as your turn ends, before any enemy comes to act (a module's own: the beast's Third Chair, ramming him as a door shuts), which `total` and `afterBlock` leave out. Absent when there are none. */
  readonly early?: { readonly total: number; readonly afterBlock: number };
  readonly unknown: readonly PlanUnknown[];
  /** What is not known only adds to `lost`: "at least". Absent where nothing is unknown, and where it can come out lower too. */
  readonly least?: true;
  /** The hand cards that stay in your hand (rule 19's exceptions: Pocket, endOfTurnKeep). */
  readonly kept: readonly CardUid[];
  /** Rules 13, 77: the HP your Bleeding takes as your next turn starts, after the enemy turn; Block does not stop it. */
  readonly bleedNext: number;
  /** What blows take of you a turn late (`TurnForecast.late`): `now` is in `lost`, `then` is not. Absent where nothing waits. */
  readonly late?: { readonly now: number; readonly then: number };
  /** The boxes filled on the rival's meter as your next turn begins (`TurnForecast.meter`): what its dashed boxes are drawn from. Null with no meter. */
  readonly meter: number | null;
  /**
   * The modules' public events of this end of the turn, before the enemy turn (mechanic.ts emitMech), in order: what the
   * payload would do that the modules say, a price shown before it is paid (delve's noise telling an arrival) among
   * them. Absent when the modules say nothing.
   */
  readonly mech?: readonly MechEvent[];
  /**
   * You change places with one of them before your next turn (ops/trade.ts), once everybody has swung: what that has
   * taken by then, the health it leaves you, which is his from then on, and what you get for it. `lost` has it all in
   * one number. Absent when nobody does, and where you fall first.
   */
  readonly trade?: { readonly foe: EnemyUid; readonly lost: number; readonly had: number; readonly gets: number };
  /** Who comes in because the enemies' own turn leaves nobody standing (the last man climbs out of the ring), as a wave's tell says it. Absent when nobody does, and where that wave's own tell stands already. */
  readonly tell?: TellView;
};

/** Every hit an end of turn brings you, and what gets past your Block: the ones that land as your turn ends (a car hitting something) and the ones that come after. */
export function coming(p: Pick<EndTurnPlan, "total" | "afterBlock" | "early">): { readonly total: number; readonly afterBlock: number } {
  return { total: p.total + (p.early?.total ?? 0), afterBlock: p.afterBlock + (p.early?.afterBlock ?? 0) };
}

/** A move as it is shown: whose, which, and the encounter its numbers are read in. */
type Move = Pick<ActorForecast, "actor" | "intent" | "at" | "shown" | "nothing" | "answered">;

/**
 * An intent as shown, its numbers read as the actor comes to act (rule 47):
 * what it does part by part, and its sentence for the log. Rule 155 (the
 * maintainer's decision 1, 2026-12-04): an action that would do nothing now
 * shows its glyph with 0 and says why: an enemy that will not live to act, a
 * case that closes first, the Ragman's Foreclose with no Debtor, Call in a
 * Debt with both Debtors standing, an Advance on a full meter. Its sentence
 * is then the action as written ("Call the Boys: 1 Goon arrives, up to 2
 * Goons"), so its condition shows. No intent: none shown, hidden (V34f), or
 * an action that never does anything (a Scene's Quiet).
 */
export function intentView(now: EncSim, f: Move, after = false): IntentView | null {
  if (f.intent === null || !f.shown) return null;
  const { def, ctx } = intentAction(f.at, f.actor, f.intent);
  const { lands: parts, stopped } = landingAndStopped({ es: f.at, ctx, how: def.how ?? null, now, after }, def.effect);
  // A move of the turn after that counts what your next turn makes anew is told as it is written: its number now is not the one that lands.
  // One the module sizes (Rooke's question) has no such words: it is told as its least, and what your turn adds to it.
  const [blow] = def.effect, adds = after && def.effect.length === 1 && blow!.op === "attack" ? attackNow(f.at, blow!, ctx).more : undefined;
  const guess = adds === undefined && parts.some((p) => p.part === "plays" || (p.part === "hit" && p.more !== undefined));
  const own = f.actor.actor === "enemy" && enemyByUid(now, f.actor.uid) !== null ? mechIntentText(now, f.actor.uid) : null;
  // Hits counted up as you play are none yet, which is no move that does nothing: it says what each would be. Nor is one with
  // a word to a module that comes to something its log does not show (mechanic.ts `unlogged`), asked of the fight as it stands.
  const { actor } = f;
  const something = parts.some((p) => p.part === "hit" && p.counting === true) || (actor.actor === "enemy" && def.effect.some((o) => o.op === "mech" && typeof o.n === "number" && mechEnemyOpUnlogged(now, o, o.n, actor.uid)));
  const nothing = f.nothing === "noEffect" && something ? null : f.nothing;
  const text = own ?? `${actionText({ game: f.at.game, combat: nothing === null && !guess ? { es: f.at, ctx } : null }, def, f.actor.actor)}${adds === undefined ? "" : `, and ${adds}`}`;
  const held = nothing === "noEffect" ? heldBy(f.at, def.effect) : null;
  const second = secondView(now, f);
  // One rule for every place a move is shown: what stops it stands with it from the first moment.
  const stop = def.answer === undefined || f.actor.actor === "scene" ? null : stopView(priced(now, f.actor.uid, def.answer));
  return { action: def.id, name: def.name, text, ...(own === null ? {} : { worded: true }), hesitate: f.intent.hesitate, nothing, ...(held === null ? {} : { heldBy: held }), parts: nothing === null ? parts : zeroed(parts), ...(stopped.length === 0 || nothing !== null ? {} : { stopped }), ...(second === null ? {} : { second }), ...(stop === null ? {} : { stop }), ...(f.answered === true ? { answered: true } : {}) };
}

/** The move an enemy on the board shows, or `move` where it is another of his that is asked for, its numbers read off the encounter as it stands: for a reader inside a turn, where nothing is to be played forward. Null where it shows none. */
export function intentNow(es: EncSim, uid: EnemyUid, move?: ActionId): IntentView | null {
  const intent = move === undefined ? (enemyByUid(es, uid)?.intent ?? null) : { action: move, hesitate: false };
  return intentView(es, { actor: { actor: "enemy", uid }, intent, at: es, shown: true, nothing: null });
}

/** A move to come, its numbers as its foe comes to make it, and the statuses the foe has then. */
export type MoveToCome = IntentView & { readonly has: Statuses };
/** The moves a foe makes after the one it shows: those that come once more, then the round it goes on with, from its place in it. */
export type MovesToCome = { readonly once: readonly MoveToCome[]; readonly round: readonly MoveToCome[] };
/**
 * What the order of a foe's moves turns on that a game's module knows. `skip`: how many of those to come it makes in the same
 * turn as the one it shows. `again`: on how many of its next turns it will be had to do this turn's over (ops/changeIntent.ts
 * `showsNext`). `acts`: in how many turns it still acts, for one that this turn fells: what it gives the others ends there.
 */
export type MakesThem = { readonly skip?: number; readonly again?: number; readonly acts?: number };

/** What a foe makes, by its actions: this turn's moves, then those to come. `turn`: how many of these it makes in each. Null once and round where no row of moves tells its order. */
type Order = { readonly now: readonly ActionId[]; readonly once: readonly ActionId[]; readonly round: readonly ActionId[]; readonly turn: number };

function orderOf(es: EncSim, e: EnemyState, { skip = 0, again = 0 }: MakesThem): Order | null {
  const { pattern } = enemyDef(es.game.content, e.enemy);
  const { then } = pattern;
  if (pattern.ruled === true || then.kind !== "cycle" || pattern.swaps.length > 0 || mechFoePuts(es.game, e.enemy) !== null) return null;
  // Its place in its order is not to be told: the whole of it, from its top.
  if (intentHidden(es, e.uid)) return { now: [], once: pattern.opener, round: then.order, turn: 1 + skip };
  const first = e.cursor.first ?? [];
  const taken = e.cursor.taken + Math.max(0, skip - first.length);
  const from = Math.max(0, taken - pattern.opener.length) % then.order.length;
  const round = [...then.order.slice(from), ...then.order.slice(0, from)];
  const held = first.slice(skip);
  const start = Math.max(0, e.cursor.taken - pattern.opener.length) % then.order.length;
  const order = [...first, ...pattern.opener.slice(e.cursor.taken), ...then.order.slice(start), ...then.order.slice(0, start)];
  const now = e.intent === null || e.intent.hesitate ? [] : [e.intent.action, ...Array.from({ length: skip }, (_, i) => order[i % order.length]!)];
  if (again > 0 && now.length > 0) {
    // Turns it was to do them in already count, as `showsNext` has it.
    let there = 0;
    while (there < again && now.every((m, i) => held[there * now.length + i] === m)) there += 1;
    held.unshift(...Array.from({ length: again - there }, () => now).flat());
  }
  return { now, once: [...held, ...pattern.opener.slice(taken)], round, turn: 1 + skip };
}

/** The move a foe makes after the one it shows, by its order alone and at no cost; null where no row of moves tells it. */
export function moveAfter(es: EncSim, uid: EnemyUid, makes: MakesThem = {}): ActionId | null {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  const order = e === undefined ? null : orderOf(es, e, makes);
  return order === null ? null : ([...order.once, ...order.round][0] ?? null);
}

/**
 * Each enemy's moves to come in their order, every one with its numbers as they will stand when its turn comes, as far as
 * the foes' own moves say: turn after turn, each foe as it acts, what a move gives the foes in statuses (its Strength) is
 * given on a copy, and theirs count down. What the player does till then, and what a module's word makes of the board, are
 * nobody's to know. For one whose move is hidden the whole order from its top, its numbers as it stands: neither its place in
 * it nor what it gives the others is told. None for one whose order isn't told by a row of moves: a pick at random, a room's
 * rule, a step or a module that changes one (packages/wiki `foeOrder` says those).
 *
 * Regression (a stranger's look, 2026-12-24): they were read off the encounter as it stood, so a foe that grows was said to
 * hit for 20 two turns on and hit for 22.
 */
export function movesToCome(es: EncSim, of: (uid: EnemyUid) => MakesThem = () => ({})): ReadonlyMap<EnemyUid, MovesToCome> {
  const at = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });
  const foes = at.enc.enemies.map((e) => {
    const makes = of(e.uid);
    // One that has just come in makes the move it shows a turn later.
    return { e, order: orderOf(at, e, makes), hidden: intentHidden(at, e.uid), acts: makes.acts ?? Number.POSITIVE_INFINITY, late: e.justIn ? 1 : 0, read: [] as MoveToCome[] };
  });
  const view = (e: EnemyState, id: ActionId): MoveToCome => {
    const actor = { actor: "enemy", uid: e.uid } as const;
    return { ...intentView(at, { actor, intent: { action: effectiveAction(at, actor, id), hesitate: false }, at, shown: true, nothing: null })!, has: { ...e.statuses } };
  };
  /** What a move gives the foes' side in statuses; the others get nothing of one who is gone by then. */
  const give = (e: EnemyState, id: ActionId, stands: boolean): void => {
    const { def, ctx } = intentAction(at, { actor: "enemy", uid: e.uid }, { action: effectiveAction(at, { actor: "enemy", uid: e.uid }, id), hesitate: false });
    runEffect(at, def.effect.filter((op) => op.op === "gainGrit" || (op.op === "applyStatus" && (op.target.sel === "self" || (stands && op.target.sel === "allEnemies")))), ctx, null);
  };
  for (const f of foes) if (f.hidden && f.order !== null) f.read.push(...[...f.order.once, ...f.order.round].map((id) => view(f.e, id)));
  const wants = ({ order, read }: (typeof foes)[number]): boolean => order !== null && read.length < order.once.length + order.round.length;
  for (let turn = 0; foes.some(wants); turn++) {
    decayStatuses(at, "player");
    for (const f of foes) {
      const { e, order, acts, late, read } = f;
      const mine = turn - late;
      if (f.hidden || mine < 0) continue;
      const stands = mine < acts;
      // One whose order nobody can tell shows this turn's move all the same.
      if (mine === 0) for (const id of order?.now ?? (e.intent === null || e.intent.hesitate ? [] : [e.intent.action])) give(e, id, stands);
      if (mine === 0 || order === null) continue;
      const row = [...order.once, ...order.round];
      for (let i = 0; i < order.turn; i++) {
        const nth = (mine - 1) * order.turn + i;
        const id = nth < row.length ? row[nth]! : order.round[(nth - order.once.length) % order.round.length]!;
        if (nth < row.length) read.push(view(e, id));
        give(e, id, stands);
      }
    }
    decayStatuses(at, "enemies");
  }
  return new Map(foes.flatMap(({ e, order, read }) => (order === null ? [] : [[e.uid, { once: read.slice(0, order.once.length), round: read.slice(order.once.length) }] as const])));
}

const stopView = (a: Answer): StopView => ("gold" in a ? { symbol: null, gold: a.gold } : { symbol: a.symbol, ...(a.does === undefined ? {} : { does: a.does }), gold: null });

const butNames = (game: Game, but: readonly EnemyId[] | undefined): string | undefined => (but === undefined || but.length === 0 ? undefined : orList(but.map((e) => enemyDef(game.content, e).name)));

/** The end of an action's words where he has a second move (engine/second.ts): "; hit him and it is Shovel 9 instead". */
export function insteadOf(game: Game, kase: CaseId | null, pattern: PatternDef, def: ActionDef, who: "scene" | "enemy"): string {
  if (def.second === undefined) return "";
  const { when, to, but } = def.second;
  const step = typeof when === "object" && kase !== null ? orList(caseSteps(caseDef(game.content, kase)).filter((s) => when.reach.includes(s.key)).map((s) => s.name)) : null;
  return `; ${secondWhen(typeof when === "object" ? "reach" : when, step, butNames(game, but))} and it is ${midSentence(actionText({ game, combat: null }, actionDef(pattern, to), who))} instead`;
}

/** What this enemy does instead of the move he shows now (engine/second.ts), its numbers as they would land. */
function secondView(now: EncSim, f: Move): SecondView | null {
  const uid = f.actor.actor === "enemy" ? f.actor.uid : null;
  const e = now.enc.enemies.find((x) => x.uid === uid);
  const s = e === undefined || f.intent === null ? null : secondOf(now, e);
  // With a spend staged that he minds, `f.intent` is the second move already.
  if (e === undefined || s === null || f.intent!.action !== e.intent!.action) return null;
  const { ctx } = intentAction(f.at, f.actor, { action: s.does.id, hesitate: false });
  const guards: readonly StepKey[] = typeof s.when === "object" ? s.when.reach : [];
  const step = openSteps(now.enc.progress).find((x) => guards.includes(x.key))?.def.name ?? null;
  return {
    when: typeof s.when === "object" ? "reach" : s.when,
    step, ...(s.but.length === 0 ? {} : { but: butNames(now.game, s.but)! }),
    name: s.does.name, text: actionText({ game: f.at.game, combat: { es: f.at, ctx } }, s.does, f.actor.actor), parts: partsOf({ es: f.at, ctx, how: s.does.how ?? null, now }, s.does.effect),
  };
}

/** What any card spent on this enemy does by the `bribe` rule (engine/answer.ts); null when he cannot be held so now. */
export function bribeView(now: EncSim, e: EnemyState): BribeView | null {
  const left = bribesLeft(now, e);
  if (left === 0) return null;
  const cards = bribingCards(now, e);
  return { left, cards, open: cards.length > 0 && spendLimit(now) > 0 };
}

/** What stops the move this enemy means to make (engine/answer.ts), or with `ahead` the one he shows for the turn after, and whether you hold it. */
export function answerView(now: EncSim, e: EnemyState, ahead = false): AnswerView | null {
  const a = ahead ? earlyAnswerOf(now, e) : answerOf(now, e);
  if (a === null) return null;
  const stop = stopView(a);
  const given = { cards: answeringCards(now, a), open: (ahead ? earlyAnswersTo : ownAnswersTo)(now, e).length > 0 };
  return stop.symbol === null ? { ...stop, ...given, afford: now.run.gold >= stop.gold } : { ...stop, ...given };
}

/**
 * The piece the run holds that stops a move (ask delve T5-chassis-words-r6): the first `if` of its effect on a flag that
 * is set whose branch taken does nothing while the other does something; its meaning as a clause, or null.
 */
function heldBy(es: EncSim, effect: Effect): string | null {
  for (const op of effect) {
    if (op.op !== "if" || op.cond.cond !== "flag" || !es.run.flags.includes(op.cond.flag)) continue;
    const [taken, other] = op.cond.set ? [op.then, op.else] : [op.else, op.then];
    const meaning = es.game.content.flags[op.cond.flag]?.meaning;
    if (taken.length === 0 && other.length > 0 && meaning !== undefined) return asClause(meaning);
  }
  return null;
}

/** The wave and slot an enemy came in from, read from its origin (rule 129: `w{wave}s{slot}` the first time a wave comes). */
function waveSlot(origin: string): { readonly wave: number; readonly slot: number } | null {
  const digits = (x: string | undefined): number | null => (x === undefined || x === "" || [...x].some((c) => c < "0" || c > "9") ? null : Number(x));
  const parts = origin.startsWith("w") ? origin.slice(1).split("s") : [];
  const wave = digits(parts[0]);
  const slot = digits(parts[1]);
  return parts.length !== 2 || wave === null || slot === null ? null : { wave, slot };
}

/** The actors of a forecast as the screen draws them, and what of them cannot be known. `es` is the state now. */
export function planOf(es: EncSim, fc: TurnForecast): { readonly actors: readonly PlanActor[]; readonly unknown: readonly PlanUnknown[]; readonly least: boolean; readonly tell: TellView | null } {
  const kase = caseHere(es);
  const waiting = waitingSlots(
    kase,
    es.enc.waves.map((w) => w.came),
    (i) => waveSlotsAt(es, i),
  );
  // It acts when its turn comes on the copy: not when it falls or flees first or the case closes first, Hesitate (whose
  // `nothing` is always null) included.
  const acts = (f: ActorForecast): boolean => f.shown && f.came;
  const nextIn = (f: ActorForecast): Pick<PlanActor, "next"> => (f.next === undefined ? {} : { next: intentView(es, { ...f, ...f.next, shown: true, nothing: null }, true)! });
  const board = es.enc.enemies.map((e): PlanActor => {
    const f = fc.enemies.get(e.uid)!;
    const hidden = intentHidden(es, e.uid);
    // A hidden move of his is never read on the copy, and his cards lie on the table all the same.
    const plays = f.came ? hisCards(f.at, f.at.enc.enemies.reduce((n, x) => n + (x.uid === e.uid ? aboutToPlay(f.at, x) : 0), 0)).filter((uid) => known(es, uid)) : [];
    // A hidden intent (V34f; one a module hides) is not known, but whether its enemy is still there as its turn comes is.
    return { uid: e.uid, arrival: null, intent: intentView(es, f, f.justIn), ...nextIn(f), acts: hidden ? f.came : acts(f), justIn: f.justIn, ...(f.first === true ? { first: true } : {}), unknown: hidden, hits: f.hits, pastBlock: f.pastBlock, ...(plays.length === 0 ? {} : { plays }), statuses: { ...e.statuses } };
  });
  const arrivals = fc.arrivals.map((f): PlanActor => {
    const uid = f.actor.actor === "enemy" ? f.actor.uid : null;
    const e = uid === null ? null : enemyByUid(f.at, uid);
    if (e === null || f.arrival === null) throw new Error("an arrival is not on the board as the enemy turn ends");
    const ws = waveSlot(f.arrival.origin);
    const at = ws === null ? -1 : waiting.findIndex((w) => w.wave === ws.wave && w.slot === ws.slot);
    const slot = ws === null ? undefined : kase.waves[ws.wave]?.enemies[ws.slot];
    // Rule 146: a fixed cast name is known; one rolled from the cases closed is chosen as it comes in, on the real seed.
    const cast = slot?.cast?.cast === "fixed" ? slot.cast.name : null;
    const arrival: PlanArrival = { enemy: e.enemy, name: enemyDef(es.game.content, e.enemy).name, cast, wave: ws?.wave ?? null, waiting: at === -1 ? null : at, from: f.arrival.from };
    return { uid, arrival, intent: intentView(es, f, true), acts: false, justIn: true, unknown: f.unknown, hits: 0, pastBlock: 0, statuses: { ...e.statuses } };
  });
  const scene: PlanActor = { uid: null, arrival: null, intent: intentView(es, fc.scene), ...nextIn(fc.scene), acts: acts(fc.scene), justIn: false, unknown: false, hits: fc.scene.hits, pastBlock: fc.scene.pastBlock, statuses: null };
  // Moves come on top of the number; a card not seen or a thing found out can change it either way (Knock Three Times: the
  // last knock may win the case), and so can a move that strikes his own. Regression (Smoked Glasses at Both Sides of the
  // Street, 2026-12-25): the strikers closed the case among themselves before the truck came, and "At least −15" had stood there.
  const least = fc.unknown.length > 0 && fc.unknown.every((u) => u.why === "hiddenIntents" && u.less !== true);
  return { actors: [...board, ...arrivals, scene], unknown: fc.unknown, least, tell: fc.emptied === null ? null : tellView(es, fc.emptied.comes, fc.emptied.wave) };
}

/** "2 Yard Bulls and 1 Goon come in": who arrives, as the tell says it (rule 179). */
export function comeInText(arrivals: readonly ArrivalView[]): string {
  const n = arrivals.reduce((k, a) => k + a.count, 0);
  return `${andList(arrivals.map((a) => a.said))} ${n === 1 ? "comes" : "come"} in`;
}

/**
 * Rule 179: the told wave's enemies (one wave a turn, rule 177), by type in the order they first come, and where they
 * come in: those fixed as its tell first showed (ruling 24), with rule 55's cap when it can cut them, read on the board
 * as it stands and as the enemy turn after ending your turn now leaves it (`comes`, the forecast's arrivals), and what
 * the wave does as it first comes in (ruling 27). Null when no wave is due next turn or it brings no one. `wave`: another
 * one the end of this turn brings in.
 */
export function tellView(es: EncSim, comes: readonly ComesIn[], wave = toldWave(es.enc)): TellView | null {
  if (wave === null) return null;
  const slots = waveSlots(es, wave);
  if (slots.length === 0) return null;
  const arrivals: ArrivalView[] = [];
  for (const { enemy, cast } of slots) {
    const at = arrivals.findIndex((a) => a.enemy === enemy);
    if (at === -1) arrivals.push(arrivalOf(es.game, enemy, 1, fixedCast(cast)));
    else arrivals[at] = arrivalOf(es.game, enemy, arrivals[at]!.count + 1);
  }
  for (const [i, a] of arrivals.entries()) {
    const him = comes.find((c) => c.enemy === a.enemy && c.first !== undefined);
    const first = him === undefined ? null : intentView(es, { ...him.first!, actor: { actor: "enemy", uid: him.uid }, shown: true, nothing: null }, true);
    if (first !== null) arrivals[i] = { ...a, first };
  }
  const kase = caseHere(es);
  const cap = kase.waves[wave]!.upTo;
  const standing = (enemy: EnemyId) => hereOf(es, enemy);
  // Of several kinds, the cap is said of those it can cut.
  const over = cap === undefined ? [] : arrivals.filter((a) => standing(a.enemy) + a.count > cap);
  const cuts = cap !== undefined && (comes.length < slots.length || over.length > 0);
  const upTo = cuts ? cap : null;
  const tc: TextCtx = { game: es.game, combat: null };
  const capText = upTo === null ? "" : `, up to ${andList((over.length > 0 ? over : arrivals).map((a) => enemyCount(tc, a.enemy, upTo)))} on the board`;
  const text = `${capitalize(comeInText(arrivals))}${capText}${onInText(es, wave)}`;
  return { wave, arrivals, upTo, onIn: onInParts(es, wave), text, at: waveMark(kase, openBeatIndex(es.enc.progress.beats), wave) };
}

/** Rule 176 (ruling 27): wave `i`'s own effect the first time it comes in, as the case's, or null (none, or it has come). */
function onInOf(es: EncSim, i: number): { readonly effect: Effect; readonly ctx: EffectCtx } | null {
  const effect = onInAt(es, i);
  if (effect === undefined || effect.length === 0 || es.enc.waves[i]!.came > 0) return null;
  return { effect, ctx: { source: { src: "case" }, target: null, subject: null, paired: false } };
}

/** Rule 176 (ruling 27): what wave `i` does as it first comes in, as "; then ..." after who it brings, or nothing. */
export function onInText(es: EncSim, i: number): string {
  const on = onInOf(es, i);
  return on === null ? "" : `; then ${clauses({ game: es.game, combat: { es, ctx: on.ctx, countsUnknown: true } }, on.effect)}`;
}

/** Rule 176 (ruling 27): the same, part by part, as the screen draws it. */
export function onInParts(es: EncSim, i: number): PartView[] {
  const on = onInOf(es, i);
  return on === null ? [] : partsOf({ es, ctx: on.ctx, how: null, now: es }, on.effect);
}

/** A log that records nothing. */
const quiet: EventLog = { enabled: false, emit() {}, open() {}, close() {}, take: () => [] };

/**
 * What ending your turn now with this payload (mechanic.ts; the first game's spend, engine/turn.ts spendPayload) would
 * do; null when that end of turn is not a legal action. With the payload of a turn that does nothing it is the
 * observation's own plan, so it is there whenever the observation's Incoming is, a choice pending included (its rest
 * is dropped, as the forecast drops it).
 */
export function endTurnPlan(game: Game, state: GameState, payload: string): EndTurnPlan | null {
  if (state.screen.screen !== "encounter") return null;
  const es = encSim({ game, state, log: quiet });
  if (payload !== payloadsOf(game).none(es) && legalAction(game, state, `endTurn:${payload}`) === null) return null;
  const steps: { step: StepKey; optional: boolean; adds: number; after: number }[] = [];
  const filled: { step: StepKey; optional: boolean }[] = [];
  const theirs = new Map<StepKey, number>();
  let own = 0;
  let hunch = 0;
  let floor = 0;
  let floorPlaced = 0;
  // The placements right after the Floor's wilds come, until what is left of them is held or lost (mechanics spend.ts).
  let afterFloor = false;
  let matched = null as { wilds: number; left: number } | null;
  let matchedPlaced = 0;
  let afterMatch = false;
  const lostSymbols: Sym[] = [];
  let lostWilds = 0;
  let held: SymbolPool = { symbols: [...es.enc.progress.held.symbols], wilds: es.enc.progress.held.wilds };
  let certain = true;
  const mech: MechEvent[] = [];
  const trades: Extract<GameEvent, { readonly e: "mech" }>[] = [];
  const fc = forecastTurn(es, {
    payload,
    listen(e, enemyTurn) {
      if (e.e === "mech" && tradeOf(e) !== null) trades.push(e);
      if (enemyTurn) {
        if (e.e === "placed") theirs.set(e.step, e.after);
        return;
      }
      // Ask T3-plan-about: what each is about, as the log's events keep it, so a screen draws who runs and who is caught.
      if (isFoundOut(e)) {
        certain = false;
        own += e.n;
      } else if (e.e === "mech") mech.push(e.about === undefined ? { by: e.by, ev: e.ev, n: e.n } : { by: e.by, ev: e.ev, n: e.n, about: e.about });
      else if (e.e === "placed") {
        if (afterFloor) floorPlaced += e.n;
        if (afterMatch) matchedPlaced += e.n;
        let s = steps.find((x) => x.step === e.step && x.optional === e.optional);
        if (s === undefined) steps.push((s = { step: e.step, optional: e.optional, adds: 0, after: e.after }));
        s.adds += e.n;
        s.after = e.after;
        own += e.own ?? 0;
      } else if (e.e === "stepFilled") filled.push({ step: e.step, optional: e.optional });
      else if (e.e === "hunch") hunch += e.wilds;
      else if (e.e === "floor") {
        floor += e.wilds;
        afterFloor = true;
      } else if (e.e === "matched") {
        afterFloor = false;
        afterMatch = e.wilds > 0;
        matched = { wilds: (matched?.wilds ?? 0) + e.wilds, left: e.left };
      } else if (e.e === "symbolsLost") {
        afterFloor = afterMatch = false;
        lostSymbols.push(...e.symbols);
        lostWilds += e.wilds;
      } else if (e.e === "held") {
        afterFloor = afterMatch = false;
        held = { symbols: [...e.symbols], wilds: e.wilds };
      }
      else if ((e.e === "cardMoved" && e.from === "unseen") || e.e === "shuffled") certain = false;
    },
  });
  const { actors, unknown, least, tell } = planOf(es, fc);
  const last = trades.at(-1);
  const trade = last === undefined ? null : tradeOf(last);
  return { lost: fc.lost, foes: fc.foes, ...(Object.keys(fc.struck).length === 0 ? {} : { struck: fc.struck }), falls: fc.falls, landing: { steps, ...(theirs.size === 0 ? {} : { theirs: [...theirs].map(([step, after]) => ({ step, after })) }), ...(fc.deeds.length === 0 ? {} : { deeds: fc.deeds }), ...(fc.asks.length === 0 ? {} : { asks: fc.asks }), own, filled, hunch, floor, floorPlaced: Math.min(floor, floorPlaced), ...(matched === null ? {} : { matched: { ...matched, placed: Math.min(matched.wilds, matchedPlaced) } }), lost: { symbols: inSymbolOrder(lostSymbols), wilds: lostWilds }, held, certain }, ...(fc.comesTo === null ? {} : { comesTo: fc.comesTo }), ...(fc.pays === null ? {} : { pays: fc.pays }), closes: fc.closes, ...(fc.closesThen ? { closesThen: true as const } : {}), actors, total: fc.hits, afterBlock: fc.pastBlock, ...((xs) => (xs.length === 0 ? {} : { fromHand: xs }))(fc.fromHand.filter((x) => x.hits > 0).map((x) => ({ card: x.card, hits: x.hits }))), ...(fc.taken === 0 ? {} : { taken: fc.taken }), ...(fc.gold === 0 ? {} : { gold: fc.gold }), ...(fc.early.hits === 0 ? {} : { early: { total: fc.early.hits, afterBlock: fc.early.pastBlock } }), unknown, ...(least ? { least: true as const } : {}), kept: fc.kept, bleedNext: fc.bleedNext, ...(fc.late === null ? {} : { late: fc.late }), meter: fc.meter, ...(mech.length === 0 ? {} : { mech }), ...(trade === null || fc.falls ? {} : { trade: { ...trade, lost: es.run.hp - trade.had } }), ...(tell === null ? {} : { tell }) };
}

/** One move of an enemy's pattern: what it is, its printed words, and what it does part by part (its glyphs). */
export type PatternMove = {
  readonly action: ActionId;
  readonly name: string;
  /** As printed ("Two Swings: deal 7 damage, twice"), before any status; for the tooltip. */
  readonly text: string;
  /** Its parts read as if it acted now: the screen draws their glyphs and hit counts, not their numbers, which a later turn's statuses change. */
  readonly parts: readonly PartView[];
};

/**
 * Rule 48: an enemy's pattern as the rules let a player know it (the wiki prints every pattern): the opener in order,
 * then a cycle in order or a pick among options, each move as rule 139's swaps in force now make it.
 */
export type PatternView = { readonly opener: readonly PatternMove[]; readonly then: { readonly kind: "cycle" | "pick"; readonly moves: readonly PatternMove[] } };

/** The pattern of the enemy `uid` on the board now (the inspect panel's and its tooltip's), or null for none there. */
export function enemyPattern(game: Game, state: GameState, uid: EnemyUid): PatternView | null {
  if (state.screen.screen !== "encounter") return null;
  const es = encSim({ game, state, log: quiet });
  const e = enemyByUid(es, uid);
  return e === null ? null : patternView(es, { actor: "enemy", uid }, enemyDef(game.content, e.enemy).pattern);
}

/**
 * The pattern of an enemy of a wave still to come, standing in the picture (rule 184's waiting figure): read on a copy
 * of the fight with it come in now, so its moves are the ones it would show (the item 10 of the owner's late notes,
 * 2026-12-06: "only some enemies have the Wiki and the mouseover showing their attack patterns"). Null outside a fight.
 */
export function waitingPattern(game: Game, state: GameState, enemy: EnemyId, cast: string | null): PatternView | null {
  if (state.screen.screen !== "encounter") return null;
  const copy = cloneState(state);
  const uid = addEnemy(encSim({ game, state: copy, log: quiet }), enemy, { origin: "pattern" as EnemyOrigin, cast, ownStep: null, from: null });
  return enemyPattern(game, copy, uid);
}

/** The Scene's pattern (rule 49), or null outside a fight or for a Scene that does nothing. */
export function scenePattern(game: Game, state: GameState): PatternView | null {
  if (state.screen.screen !== "encounter") return null;
  const es = encSim({ game, state, log: quiet });
  const pattern = caseDef(game.content, es.enc.caseId).scene.pattern;
  return pattern === null ? null : patternView(es, { actor: "scene" }, pattern);
}

function patternView(es: EncSim, actor: IntentActor, pattern: PatternDef): PatternView {
  const game = es.game;
  const source = actor.actor === "scene" ? ({ src: "scene" } as const) : ({ src: "enemy", enemy: actor.uid } as const);
  const move = (picked: ActionId): PatternMove => {
    const def = actionDef(pattern, effectiveAction(es, actor, picked), es.run.difficulty);
    const ctx = { source, target: null, subject: null, paired: false } as const;
    // A move still to come shows what it brings if its blow gets through: whether you will stop it is not yet known.
    const { lands, stopped } = landingAndStopped({ es, ctx, how: def.how ?? null, now: es }, def.effect);
    return { action: def.id, name: def.name, text: `${actionText({ game, combat: null }, def, actor.actor)}${def.answer === undefined ? "" : ` (${answerSays(def.answer, wordsOf(game))})`}${insteadOf(game, es.enc.caseId, pattern, def, actor.actor)}`, parts: [...lands, ...stopped] };
  };
  const then = pattern.then;
  return { opener: pattern.opener.map(move), then: then.kind === "cycle" ? { kind: "cycle", moves: then.order.map(move) } : { kind: "pick", moves: then.options.map((o) => move(o.action)) } };
}
