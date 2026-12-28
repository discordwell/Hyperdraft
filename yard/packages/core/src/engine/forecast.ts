// What the coming enemy turn will do to you, as the screen shows it (rules 47,
// 154, 155). Unit: engine (U1).
//
// Rules 47 and 154 promise what lands "if you end your turn now". The forecast
// therefore ends the turn on a copy of the state, with the spend you name (none
// for the observation, the staged one for the screen's plan, plan.ts), and
// runs the enemy turn there: all of rule 21 (Both cards' symbols, end-of-turn
// effects, the steps they fill with their on-fill effects and swaps, your
// Exposed and Shaken dropping), then each actor left to right and the Scene.
// It keeps a copy of the encounter as each actor comes to act, so an intent's
// number is read from the state its hits land in, and it records the hits
// that land. An actor that never acts there (it flees or
// falls first, or the case closes first) does nothing, so shows no intent.
//
// Rule 179 reads the same copy for the tell: who the waves due next turn
// bring in at the end of the enemy turn, under rule 55's caps as they stand
// then.
//
// Rule 172 reads the same copy for Drunk: the Drunk your next turn reads as it
// starts (after your end-of-turn effects, such as Breath Mints, and the Drunk
// the enemies that live to act add), and the Drunk the turn after it reads if
// that turn drinks nothing. It stops before the next draw, so it never rolls
// the next turn's misses or dead symbols (rule 170).
//
// An enemy just in (rule 54: it came in during your turn, or the end of your
// turn brings it in) takes no part in the enemy turn, so it adds nothing to
// Incoming; its intent is its move in the turn after, as your next turn
// opens with it, and its numbers are read on the copy as that turn, played
// dry, leaves it (rule 47).
//
// It reads nothing hidden: the copy's seed, forced rolls and unseen order are
// drawn again from public information (public-sample.ts), and under
// hideIntents (V34f) the enemies' hidden intents do nothing in it, so the
// Scene's number is before them. A choice still pending is dropped, so the
// rest of a paused card does not run in it. Where you would fall to 0 HP it is
// played again with health to spare, so every hit is counted.
//
// What a page says of the end of a turn is `lost`, `foes` and `unknown`: the
// health it costs you by the start of your next turn, whatever took it, each
// foe as it stands then, and why either may come out worse. `hits` and
// `pastBlock` are the enemy turn's part of it alone.

import type { CardUid, EnemyId, EnemyOrigin, EnemyUid, StepKey } from "../ids.ts";
import { progressSteps } from "../query.ts";
import { stepSize } from "../view.ts";
import type { ActionDef, Mark, PatternDef } from "../content.ts";
import type { GameEvent } from "../events.ts";
import type { SummonOp } from "../ops.ts";
import type { EncSim, EventLog } from "../rules.ts";
import type { EffectCtx, EnemyState, PatternCursor, ShownIntent } from "../state.ts";
import type { IntentActor } from "../rng-keys.ts";
import { cloneState } from "./clone.ts";
import { createLog } from "./log.ts";
import { encSim, enemyByUid, enemyDef } from "./lookup.ts";
import { HESITATE, actionDef, clearsHisOwn, patternOf } from "./intents.ts";
import { evalCondition } from "./interpreter.ts";
import { wayPaid } from "../run/rewards.ts";
import { hasStatic } from "./in-force.ts";
import { activeTriggers } from "./triggers.ts";
import type { PayloadFire } from "../mechanic.ts";
import { mechComesTo, mechHidesIntent, mechTurnAhead, payloadsOf, uncompared } from "../mechanic.ts";
import type { ActWatch } from "./enemy-turn.ts";
import { runEnemyTurn } from "./enemy-turn.ts";
import { beginPlayerTurn, endTurnThroughEnemyTurn, openPlayerTurn, runTurnEnd } from "./turn.ts";
import { SCREEN_SEED, isFoundOut, redrawOtherwise, redrawPiles, waysUnseen } from "./public-sample.ts";
import { UNHURT } from "./unhurt.ts";
import { toldWave } from "./waves.ts";
import { hereOf } from "./down.ts";
import { isAbout, nobodyComes } from "../run/worn.ts";
import { caseHere } from "../run/jobs.ts";
import { decayStatuses, overTimeStacks } from "./statuses.ts";
import { statusTableOf } from "../statuses.ts";

const quiet = createLog(false);

/** Added to your health on the copy where you would fall, and to the most you can have: so much that no hit ends the forecast before the last one, and what heals you still stops where it would. */
const SPARE = UNHURT;

/** The fight on a copy that knows no more than the player does: its unseen order and its rolls to come are drawn again from public information. */
function publicCopy(es: EncSim, log: EventLog): EncSim {
  const state = cloneState(es.state, es.game);
  redrawPiles(state, SCREEN_SEED);
  return encSim({ game: es.game, state, log });
}

/** Why part of what ending the turn does cannot be known to you. Each is drawn as its cause (ui-v2 D7: never a bare "?"). */
export type PlanUnknown =
  /**
   * V34f (Smoked Glasses): the enemies' intents are hidden, so their hits are left out. `less`: one of them has a move that
   * strikes his own or sends somebody off, so what is seen may not land either, and the number is no least.
   */
  | { readonly why: "hiddenIntents"; readonly less?: true }
  /** An end-of-turn effect draws or shuffles cards you have not seen, so what follows may differ. */
  | { readonly why: "unseenCard" }
  /** A rule of the room keeps something from you that ending the turn tells (Knock Three Times: what the door wants). */
  | { readonly why: "foundOut" };

/** A foe as your next turn begins: its health and its Block, both 0 for one that has gone by then. */
export type FoeThen = { readonly hp: number; readonly block: number };

/** Rule 55: how many of this summon would arrive now. */
export function arriving(es: EncSim, op: SummonOp): number {
  if (nobodyComes(es.game, es.run) && !isAbout(caseHere(es), op.enemy)) return 0;
  const room = op.upTo === null ? op.count : op.upTo - hereOf(es, op.enemy);
  const left = op.inAll === undefined ? op.count : op.inAll - es.enc.arrived.filter((o) => o.includes(`/${op.enemy}#`)).length;
  return Math.max(0, Math.min(op.count, room, left));
}

/**
 * Rule 155: why an action would do nothing if you end your turn now: its enemy
 * will not live to act (it falls or flees first), the case closes before it
 * acts, or it acts and changes nothing (an arrival at its "up to N", a count
 * of 0, a full meter).
 */
export type NothingWhy = "falls" | "closes" | "noEffect";

/** One a told wave brings in, and the move he comes in to make where that is told ahead, with the encounter it is read in. */
export type ComesIn = { readonly uid: EnemyUid; readonly enemy: EnemyId; readonly first?: ComingMove };

/** A move shown a turn before it is made, and the encounter it is read in. `answered`: he was stopped from it already, and Hesitates over it. */
export type ComingMove = { readonly intent: ShownIntent; readonly at: EncSim; readonly answered?: true };

/** One actor in the forecast. */
export type ActorForecast = {
  readonly actor: IntentActor;
  /** The intent it comes to act with (an end-of-turn swap applied), or its intent now when it never comes to act. */
  readonly intent: ShownIntent | null;
  /** The encounter as it comes to act, or now when it never does: its intent's numbers are read here (rule 47). */
  readonly at: EncSim;
  /** Whether the screen shows its intent: not hidden (V34f), and Hesitate (rule 57) or an action that can do something, not a Scene's Quiet. */
  readonly shown: boolean;
  /** Rule 155: why its shown intent would do nothing now, drawn with its numbers 0; null when it does something, and for Hesitate. */
  readonly nothing: NothingWhy | null;
  /**
   * Rule 54: it is just in, so it takes no part in the coming enemy turn: one on the board that came in this turn, or
   * one the end of your turn brings in. Its intent is its move in the enemy turn after, read as that turn would land it.
   */
  readonly justIn: boolean;
  /** An enemy the end of your turn brings in, with the way it came in by (null: the right edge); null for one on the board now and the Scene. */
  readonly arrival: { readonly origin: EnemyOrigin; readonly from: Mark | null } | null;
  /** Its move cannot be known: an arrival's pick not yet rolled (rule 48), or an arrival's intent under hideIntents (V34f). It does nothing on the copy. */
  readonly unknown: boolean;
  /** Its hits on you on the copy, before Block and past it. */
  readonly hits: number;
  readonly pastBlock: number;
  /**
   * Its move in the turn after, and the encounter that move is read in: where it is one shown ahead (content
   * ActionDef.ahead) and it stands to make it, and for a room that sits your first turn out (engine/intents.ts showIntents).
   */
  readonly next?: ComingMove;
  /** One just in who was stopped already from the move he shows (engine/answer.ts, a turn early): `intent` is that move, and he Hesitates over it. */
  readonly answered?: true;
  /** It was on the board as its turn came on the copy (an enemy that fell or fled first, or a case closed first, never comes). */
  readonly came: boolean;
  /** He moves before the enemy turn, for a card this end of the turn spends past your limit (enemy-turn.ts `oneGoesFirst`). Absent for whoever does not. */
  readonly first?: true;
};

export type TurnForecast = {
  /**
   * The health you will have lost when your next turn begins, whatever took it: the hits past your Block, your Bleeding,
   * a price a module takes as this turn ends or as the next one starts, less what heals you. Below 0 where you end up
   * with more. It counts on past your last health; whether you fall is `falls`. With anything in `unknown`, it is the
   * part that is known: a hidden hit adds to it, and once in a long while a hidden move takes from it (it heals you, or
   * ends the fight before a shown one lands). The next turn has begun once all that comes before its draw is done
   * (turn.ts `openPlayerTurn`).
   */
  readonly lost: number;
  /** The known part of it takes your last health and the run ends. Not the same as `lost >= run.hp`: a fight won by the blow that takes you to 0 is won. */
  readonly falls: boolean;
  /**
   * Each foe as your next turn begins, by its id: everyone on the board now, and everyone who came in and stood as the
   * enemy turn ended. One a module brings in as your next turn starts is its own to tell: when it comes may be a roll (delve).
   */
  readonly foes: Readonly<Record<EnemyUid, FoeThen>>;
  /** The health left to each foe who loses some before your next turn begins, as he has lost the last of it: by a step you fill, the room, what he has on him, or a blow of one of his own (Mrs. Abernathy's hatchet). What mends him after that is told by who mends him. */
  readonly struck: Readonly<Record<EnemyUid, number>>;
  /** What of it cannot be known, and why; empty when the numbers are what happens. */
  readonly unknown: readonly PlanUnknown[];
  /** Each enemy on the board now. */
  readonly enemies: ReadonlyMap<EnemyUid, ActorForecast>;
  /** Each enemy the end of your turn brings in and still on the board as the enemy turn ends, in the order it came: each just in (rule 54). */
  readonly arrivals: readonly ActorForecast[];
  readonly scene: ActorForecast;
  /** Rule 154: every hit the enemy turn lands on you, before Block. */
  readonly hits: number;
  /** What of those hits gets past your Block as it stands when each one lands. */
  readonly pastBlock: number;
  /**
   * What the modules' steps before Block (ask T3-contract 1) took of those hits, so it is neither Block's nor past it:
   * the beast's bars a thing breaks getting out (A4 r3; beast LN704, LN719). 0 where none took any.
   */
  readonly taken: number;
  /** The run's money those steps took for it (the `hit` event's `gold`: Harrow's Dips on the Trolley). 0 for none. */
  readonly gold: number;
  /**
   * Rule 172: the Drunk your next turn starts with (`next`), and the Drunk
   * the turn after it starts with if that turn drinks nothing and no enemy
   * adds more (`then`); null when the encounter ends before your next turn.
   */
  readonly drunk: { readonly next: number; readonly then: number } | null;
  /**
   * Rule 179: each enemy the waves due next turn bring in at the end of the enemy turn, in the order they come; empty when
   * none is due. `first`: what he comes in to do, where it is a move shown ahead (content ActionDef.ahead).
   */
  readonly comes: readonly ComesIn[];
  /** The wave that comes in because the enemies' own turn leaves nobody standing (the last man climbs out of the ring), where it is not the told one; null when none does. */
  readonly emptied: { readonly wave: number; readonly comes: readonly ComesIn[] } | null;
  /** Rule 154 by source: each actor's hits on you (null: the Scene), in the order they first land, and what of them gets past your Block. */
  readonly bySource: readonly { readonly actor: EnemyUid | null; readonly hits: number; readonly pastBlock: number }[];
  /** What the cards you still hold do to you as your turn ends (engine/held.ts), in hand order: part of `hits` and `pastBlock`. */
  readonly fromHand: readonly { readonly card: CardUid; readonly hits: number; readonly pastBlock: number }[];
  /** The hits on you as your turn ends, before any enemy comes to act, that no held card deals (a module's own: the car in Taken for a Ride, the beast's Third Chair): not in `hits` or `pastBlock`. */
  readonly early: { readonly hits: number; readonly pastBlock: number };
  /** Rule 39 (or a pass, rule 181): the encounter is won at the end of your turn, before anyone acts but those who land a last blow (content CaseDef `lastBlows`), whose hits are in `hits`. */
  readonly closes: boolean;
  /** Not so, and yet it is won before you play again: somebody else's blow, or what a foe has on him, takes the last of them, or what you have in play does it as your next turn starts. Never with anything in `unknown`. */
  readonly closesThen: boolean;
  /** The hand cards still in your hand when the enemy turn starts (rule 19's exceptions: Pocket, endOfTurnKeep). */
  readonly kept: readonly CardUid[];
  /** Rules 13, 77: the HP your Bleeding takes as your next turn starts, after the enemy turn (0 when the encounter ends first). */
  readonly bleedNext: number;
  /** Where a blow is felt late (`blowsLate`): what comes off your health as this turn ends, for blows from before it, and what as the next one does. Null where nothing waits. */
  readonly late: { readonly now: number; readonly then: number } | null;
  /** Rules 60 to 62: the boxes filled on the rival's meter as your next turn begins, or as the case ended if it does first; null with no meter. */
  readonly meter: number | null;
  /** How often what a step asks to be done (content `DeedGoal`) has been done by then: Dunphy's pots. Empty where none asks. */
  readonly deeds: readonly { readonly step: StepKey; readonly times: number }[];
  /** The steps that ask another number of symbols by then than they do now, and that number: as your next turn starts, or as each filled. */
  readonly asks: readonly { readonly step: StepKey; readonly size: number }[];
  /** What the module's own count comes to (`Mechanic.comesTo`); null where it says none. */
  readonly comesTo: number | null;
  /** By what name the case pays as it closes so (`PayWay.says`); null where it does not close, or pays in one way. */
  readonly pays: string | null;
};

/** What to end the turn with on the copy, and an ear on its events (plan.ts reads the spend's landing there). */
export type ForecastOpts = {
  /** The end-turn payload (mechanic.ts); the defining module's `none` by default. */
  readonly payload?: string;
  /** Each event of the copy, with whether the enemy turn has begun. */
  readonly listen?: (e: GameEvent, enemyTurn: boolean) => void;
  /**
   * The copy as the end of your turn leaves it, before the enemy turn (`endTurnThroughEnemyTurn`'s `between`; not
   * called where the encounter ended there), and as the enemy turn leaves it: a screen reads what each figure will hold
   * from the engine's own run of the turn (Pelagic's numbers on the board before END TURN, 2026-12-21). Read `between`'s
   * copy, never change it. `after` has a copy of its own, where the fight goes on past the enemy turn, so a module may
   * play on in it what it does as the next turn starts (delve's Get Behind the Wall, 2026-12-22); `listen` hears it.
   */
  readonly between?: (copy: EncSim) => void;
  readonly after?: (copy: EncSim) => void;
};

const byChance = (pattern: PatternDef, cursor: PatternCursor): boolean => cursor.taken > pattern.opener.length && pattern.then.kind !== "cycle";

/** Rule 48: whether the move an enemy showed last was picked at random (not an opener's, not a cycle's). */
function pickedLast(es: EncSim, uid: EnemyUid): boolean {
  const e = enemyByUid(es, uid);
  if (e === null || e.intent === null || e.intent.hesitate) return false;
  return byChance(enemyDef(es.game.content, e.enemy).pattern, e.cursor);
}

/** The action an intent shows and the context it runs in (a Hesitate runs the built-in Hesitate, rule 57). */
export function intentAction(at: EncSim, actor: IntentActor, intent: ShownIntent): { readonly def: ActionDef; readonly ctx: EffectCtx } {
  const def = intent.hesitate ? HESITATE : actionDef(patternOf(at.game, at, actor), intent.action, at.run.difficulty);
  const ctx: EffectCtx = { source: actor.actor === "scene" ? { src: "scene" } : { src: "enemy", enemy: actor.uid }, target: null, subject: null, paired: false };
  return { def, ctx };
}

/** What follows if you end your turn now with `opts.payload` (nothing by default). Changes nothing in `es`. */
export function forecastTurn(es: EncSim, opts: ForecastOpts = {}): TurnForecast {
  return uncompared(() => {
    // With the health she has: a rule may read it (Harrow's man in the mirror changes places with her) or keep her up as
    // she falls (only-skating's Bail Money).
    const { told, fell } = playEnd(es, opts, 0);
    if (fell === null) return told;
    // She falls, and it is played again with health to spare, so what would land after that is counted too.
    const over = playEnd(es, fell === "turn" ? opts : opts.payload === undefined ? {} : { payload: opts.payload }, SPARE).told;
    const all = fell === "turn" ? over : told;
    // What she changes for his health there is the spare too, and says nothing.
    return { ...all, falls: true, closesThen: false, ...(over.lost * 2 < SPARE ? { lost: Math.max(told.lost, over.lost), foes: over.foes } : { lost: told.lost, foes: told.foes }) };
  });
}

/** The end of the turn on a copy where she has `spare` more health than she has, and whether she fell there: before the enemy turn was over (nothing has heard it then), or as her next turn opened. */
function playEnd(es: EncSim, opts: ForecastOpts, spare: number): { readonly told: TurnForecast; readonly fell: "turn" | "opening" | null } {
  const none = payloadsOf(es.game).none(es);
  const payload = opts.payload ?? none;
  const staged = payload !== none;
  // V34f: hideIntents hides every enemy's intent, read on the real state; ask T3-contract 6: a module hides one enemy's,
  // read on the real state for an enemy on the board now and on the copy for one that comes in.
  const allHidden = hasStatic(es, "hideIntents");
  const hiddenNow = new Set(es.enc.enemies.filter((e) => allHidden || mechHidesIntent(es, e.uid)).map((e) => e.uid));
  const onBoard = new Set(es.enc.enemies.map((e) => e.uid));
  const hidden = (at: EncSim, uid: EnemyUid): boolean => allHidden || (onBoard.has(uid) ? hiddenNow.has(uid) : mechHidesIntent(at, uid));
  // Whether the copy plays the coming enemy turn: on your turn, the encounter going on.
  const plays = es.enc.phase === "player" && es.enc.outcome === null;
  // An actor that never comes to act keeps its intent as it stands now.
  type Entry = { actor: IntentActor; intent: ShownIntent | null; at: EncSim; ran: boolean; didNothing: boolean; justIn: boolean; arrival: ActorForecast["arrival"]; unknown: boolean; hits: number; pastBlock: number; came: boolean; first?: true; stopped?: true; answered?: true };
  const now = (actor: IntentActor, intent: ShownIntent | null, justIn = false): Entry => ({ actor, intent, at: es, ran: false, didNothing: false, justIn, arrival: null, unknown: false, hits: 0, pastBlock: 0, came: false });
  const enemies = new Map<EnemyUid, Entry>(es.enc.enemies.map((e) => [e.uid, now({ actor: "enemy", uid: e.uid }, e.intent, e.justIn)]));
  const arrivals = new Map<EnemyUid, Entry>();
  const coming = new Map<EnemyUid, ComingMove>();
  let scene: Entry = now({ actor: "scene" }, es.enc.scene.intent);
  let sceneNext: ComingMove | null = null;
  let hits = 0;
  let pastBlock = 0;
  let taken = 0;
  let gold = 0;
  let drunk: TurnForecast["drunk"] = null;
  let comes: readonly ComesIn[] = [];
  // Regression (Down in the Third, 2026-12-25): the Kid climbed out as the last man there, and two came in with no sign at any door.
  let emptied = null as TurnForecast["emptied"];
  const bySource: { actor: EnemyUid | null; hits: number; pastBlock: number }[] = [];
  const fromHand: { card: CardUid; hits: number; pastBlock: number }[] = [];
  const early = { hits: 0, pastBlock: 0 };
  const struck: Record<EnemyUid, number> = {};
  let drew = false;
  let foundOut = false;
  let met = false;
  let closes = false;
  let closesThen = false;
  let bleedNext = 0;
  let late: TurnForecast["late"] = null;
  let lateNow = 0;
  let lost = 0;
  let meter = es.enc.progress.meter?.filled ?? null;
  let deeds: TurnForecast["deeds"] = [];
  let asks: TurnForecast["asks"] = [];
  let comesTo: number | null = null;
  let pays: string | null = null;
  const then: Record<EnemyUid, FoeThen> = {};
  const standing = (at: EncSim, who: ReadonlySet<EnemyUid>): void => {
    for (const e of at.enc.enemies) if (who.has(e.uid)) then[e.uid] = { hp: e.hp, block: e.block };
  };
  standing(es, onBoard);
  let kept: readonly CardUid[] = es.enc.piles.hand.map((h) => h.uid);
  // The copy's encounter, once its enemy turn has run: who is still on the board, and whether the case closed.
  let ended: { readonly enemies: readonly { readonly uid: EnemyUid }[]; readonly outcome: unknown } | null = null;
  let fell: "turn" | "opening" | null = null;
  const toldNow = toldWave(es.enc);

  if (plays) {
    let acting: Entry | null = null;
    let events = 0;
    let enemyTurn = false;
    // Rule 179: a told wave's enemies are the `arrived` events right after its `waveIn`.
    let wave: "told" | "emptied" | null = null;
    // The enemies the end of your turn brings in, by uid, before the enemy turn begins.
    const brought = new Map<EnemyUid, Mark | null>();
    // What `listen` is told, kept until it is known that she stands.
    let unheard: [GameEvent, boolean][] | null = [];
    const log: EventLog = {
      enabled: true,
      emit(e) {
        events += 1;
        if (unheard === null) opts.listen?.(e, enemyTurn);
        else if (opts.listen !== undefined) unheard.push([e, enemyTurn]);
        if (e.e === "hit") gold += e.gold ?? 0;
        if (e.e === "hp" && e.cause === "late") lateNow -= e.delta;
        if (e.e === "hit" && e.target.unit === "player" && acting !== null) {
          hits += e.amount;
          // A module's step before Block (ask T3-contract 1) took `taken` of it; Block absorbed of the rest.
          const past = e.amount - (e.taken ?? 0) - e.absorbed;
          pastBlock += past;
          taken += e.taken ?? 0;
          acting.hits += e.amount;
          acting.pastBlock += past;
          const who = acting.actor.actor === "scene" ? null : acting.actor.uid;
          let source = bySource.find((x) => x.actor === who);
          if (source === undefined) bySource.push((source = { actor: who, hits: 0, pastBlock: 0 }));
          source.hits += e.amount;
          source.pastBlock += past;
        }
        const held = fromHand[fromHand.length - 1];
        if (e.e === "hit" && e.target.unit === "player" && !enemyTurn && acting === null) {
          const past = e.amount - (e.taken ?? 0) - e.absorbed;
          const by = held ?? early;
          by.hits += e.amount;
          by.pastBlock += past;
          if (held !== undefined) {
            hits += e.amount;
            pastBlock += past;
            taken += e.taken ?? 0;
          }
        }
        if ((e.e === "cardMoved" && e.from === "unseen") || e.e === "shuffled") drew = true;
        if (isFoundOut(e)) foundOut = true;
        // One who bleeds to death as he comes to move falls however the turn is ended.
        if (e.e === "defeated" || (e.e === "stepFilled" && !enemyTurn)) changed = true;
        // Regression (somebody at Ma Mulcahy's Table on Hard, 2026-12-25): a relic's 3 to each of them was in no bar beforehand, for supper mended 8 after it.
        if (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0) struck[e.unit.uid] = e.after;
        if (e.e === "arrived" && !enemyTurn) brought.set(e.enemy, e.from);
        if (e.e === "waveIn") {
          wave = e.wave === toldNow ? "told" : enemyTurn && emptied === null && (e.why === "cleared" || e.why === "again") ? "emptied" : null;
          if (wave === "emptied") emptied = { wave: e.wave, comes: [] };
        } else if (e.e === "arrived" && wave !== null) {
          const one = { uid: e.enemy, enemy: e.def };
          if (wave === "told") comes = [...comes, one];
          else if (emptied !== null) emptied = { ...emptied, comes: [...emptied.comes, one] };
        } else wave = null;
      },
      open(block) {
        if (block === "enemyTurn") {
          enemyTurn = true;
          kept = sim.enc.piles.hand.map((h) => h.uid).filter((u) => kept.includes(u));
        }
      },
      close() {},
      take: () => [],
    };
    const sim = publicCopy(es, log);
    sim.run.hp += spare;
    sim.run.maxHp += spare;
    sim.enc.pending = null;
    for (const e of sim.enc.enemies) if (hiddenNow.has(e.uid) && e.intent !== null) e.intent = { ...e.intent, unseen: true };
    // A step filled as the turn ends, or a man felled: with nothing spent it is a Habit's doing, however the turn is ended.
    let changed = false;
    let mark = { events: 0, swaps: 0 };
    const watch: ActWatch = (at, actor, moment) => {
      const arrived = actor.actor === "enemy" && brought.has(actor.uid);
      const entry = actor.actor === "scene" ? scene : (enemies.get(actor.uid) ?? arrivals.get(actor.uid));
      if (moment === "comes") {
        const e = actor.actor === "scene" ? null : enemyByUid(at, actor.uid);
        // An arrival's pick (rule 48) on the copy's public seed is not the real one, and under hideIntents no enemy's
        // intent is shown: it does nothing here, so every number after it is what is known, a floor.
        const unknown = arrived && e !== null && (hidden(at, actor.uid) || pickedLast(at, actor.uid));
        if (unknown && e !== null) e.intent = null;
        const shows = actor.actor === "scene" ? at.enc.scene.intent : unknown ? null : (e?.intent ?? null);
        // The move he makes now, kept as it is: his own swing may turn him to the next man (Both Sides of the Street).
        const intent = shows === null ? null : { ...shows };
        const arrival = arrived && e !== null ? { origin: e.origin, from: brought.get(actor.uid) ?? null } : null;
        const snapshot: Entry = { actor, intent, at: encSim({ game: at.game, state: cloneState(at.state, at.game), log: quiet }), ran: false, didNothing: false, justIn: false, arrival, unknown, hits: 0, pastBlock: 0, came: true, ...(enemyTurn ? {} : { first: true as const }) };
        // A move the end of the turn itself takes from it (a module's word on how she ended it): the intent stays the move it
        // means to make, since she may end the turn another way. `hits` has nothing of it. Of an end of turn chosen already
        // (a spend staged), it shows what that end makes of it, and so it does where a step the end of the turn fills stops
        // him, for a Habit fills it however she ends the turn (the Other Mr. Sloane at his drawer, 2026-12-23), or where a
        // man felled there does (Last Man Standing puts the keeper down, and the lamp comes to rest on a bootlegger, 2026-12-24), or where he is
        // another foe by then, with moves of his own (Santa Claude's Krampus takes up his next thing, 2026-12-25).
        const was = e === null ? null : enemyByUid(es, e.uid);
        const meant = e === null || arrived || staged || changed || e.intent?.hesitate !== true || was?.enemy !== e.enemy ? null : was.intent;
        if (e !== null && meant !== null && !meant.hesitate) {
          snapshot.intent = enemyByUid(snapshot.at, e.uid)!.intent = { ...meant };
          snapshot.stopped = true;
        }
        if (actor.actor === "scene") scene = snapshot;
        else if (arrived) arrivals.set(actor.uid, snapshot);
        else if (entry !== undefined && !hiddenNow.has(actor.uid)) enemies.set(actor.uid, snapshot);
        else if (entry !== undefined) {
          entry.came = true;
          if (!enemyTurn) entry.first = true;
        }
      } else if (moment === "runs") {
        acting = entry ?? null;
        // What he has on him has hurt him since he came: his move is read with the health he makes it with.
        if (actor.actor === "enemy" && entry !== undefined && entry.at !== es && !entry.ran) enemyByUid(entry.at, actor.uid)!.hp = enemyByUid(at, actor.uid)!.hp;
        mark = { events, swaps: at.enc.swaps.length };
      } else {
        acting = null;
        // Rule 155: it did nothing if it changed nothing the log records and added no swap. A move a foe's own rule stood
        // in for was made there, maybe as the turn ended (delve's Stone Hound bites in the player's Work).
        // One that moves again did nothing only where none of its moves did anything.
        if (entry !== undefined) {
          entry.didNothing = (entry.didNothing || !entry.ran) && moment === "ran" && events === mark.events && at.enc.swaps.length === mark.swaps;
          entry.ran = true;
        }
      }
    };
    // What hits you from here to the enemy turn is this card's: a room's own blow as the turn ends comes before any of them.
    const goesOff = (card: CardUid): void => void fromHand.push({ card, hits: 0, pastBlock: 0 });
    // An end that leaves the turn going on is done, and then the turn is ended.
    if (!endTurnThroughEnemyTurn(sim, payload, watch, opts.between, goesOff) && sim.enc.outcome === null) endTurnThroughEnemyTurn(sim, payloadsOf(sim.game).none(sim), watch, opts.between, goesOff);
    if (sim.enc.outcome === "loss") fell = "turn";
    else for (const [e, theirs] of unheard) opts.listen?.(e, theirs);
    unheard = null;
    // Rule 39: won before the enemy turn began (the spend filled the last step, or a pass at the end of the turn), or as
    // soon as those with a blow ready have landed it (content CaseDef `lastBlows`), unless that lost it: whoever you were
    // to bring home went down in it.
    closes = sim.enc.outcome === "victory" && (!enemyTurn || (sim.enc.closing === true && sim.enc.unpaid !== true));
    const tells = (e: EnemyState): boolean => (comes.some((c) => c.uid === e.uid) || (enemies.get(e.uid)?.justIn === false && !hiddenNow.has(e.uid))) && enemyDef(sim.game.content, e.enemy).pattern.actions.some((a) => a.ahead === true);
    // A room that hurts you shows nothing on your first turn, which it sits out as its people do; its blow of the next is
    // told from the start, as theirs are. Regression (played on Hard, 2026-12-25): the roof of Section Four fell for 18 on
    // turn 2, and nothing on turn 1 said that there was a roof to shore up.
    const roomPattern = patternOf(sim.game, sim, { actor: "scene" });
    const roomWakes = es.enc.scene.intent === null && sim.enc.scene.intent !== null && roomPattern !== null && !byChance(roomPattern, sim.enc.scene.cursor);
    // The fight as it stands, kept where somebody shows a move of the turn after: as the enemy turn leaves it, and as your next turn opens.
    const copy = (): EncSim => encSim({ game: sim.game, state: cloneState(sim.state, sim.game), log: quiet });
    const left = sim.enc.outcome === null && (roomWakes || brought.size > 0 || sim.enc.enemies.some((e) => enemies.get(e.uid)?.justIn === true || tells(e))) ? copy() : null;
    ended = { enemies: [...sim.enc.enemies], outcome: sim.enc.outcome };
    met = drew;
    const nextDrunk = sim.enc.player.drunk;
    // Your next turn as far as its draw, with no one listening: `listen` hears this turn's end and the enemy turn.
    const next = encSim({ game: sim.game, state: sim.state, log: quiet });
    if (ended.outcome === null) {
      bleedNext = overTimeStacks(statusTableOf(sim.game), sim.enc.player.statuses);
      opts.after?.(encSim({ game: sim.game, state: cloneState(sim.state, sim.game), log }));
      openPlayerTurn(next);
      if (next.enc.outcome === "loss") fell = "opening";
    }
    const later = left === null || next.enc.outcome === "victory" ? left : copy();
    closesThen = !closes && (next.enc.outcome === null ? closesAsItStarts(next) : next.enc.outcome === "victory" && next.enc.unpaid !== true);
    lost = es.run.hp + spare - sim.run.hp;
    const lateThen = next.enc.outcome === null ? (next.enc.late?.due ?? 0) : 0;
    if (lateNow + lateThen > 0) late = { now: lateNow, then: lateThen };
    meter = sim.enc.progress.meter?.filled ?? null;
    deeds = progressSteps(sim.enc.progress).flatMap((s) => (s.deeds === undefined ? [] : [{ step: s.key, times: s.deeds.times }]));
    const sizes = new Map(progressSteps(es.enc.progress).map((s) => [s.key, stepSize(s.def)]));
    asks = progressSteps(sim.enc.progress).flatMap((s) => ((size) => (size === null || size === sizes.get(s.key) ? [] : [{ step: s.key, size }]))(stepSize(s.def)));
    comesTo = mechComesTo(sim);
    if (closes) pays = wayPaid(sim)?.says ?? null;
    // One who fell in the enemy turn may stand again as your turn opens (Harrow's Around the Block), and one who came in
    // may be gone by then.
    const everyone = new Set([...onBoard, ...ended.enemies.map((e) => e.uid)]);
    for (const uid of everyone) then[uid] = { hp: 0, block: 0 };
    standing(sim, everyone);
    // The turn after is shown as it will read, Breath Mints' drop on a dry turn included, wherever it stands.
    if (ended.outcome === null) drunk = { next: nextDrunk, then: nextDrunk > 0 ? dryTurnDrunk(next) : 0 };
    if (left !== null && later !== null) {
      // Rules 47 and 54: the enemies just in, on the board now or brought in by the end of your turn, sit the enemy turn
      // out, so the watch never met them. The numbers of the move each makes in the turn after are read here, off the fight as
      // that turn finds it: your next one opened and played dry, and your Exposed and Shaken dropped as it ends. Regression
      // (the page held to what comes, 2026-12-25): read off this turn's end, the Judge's nephews counted a Drunk that was gone
      // by then, Rooke what you had said this turn, and Loom none of the cards that came back to you.
      if (later === left) later.enc.turn += 1;
      if (fell === "opening") later.enc.outcome = null;
      if (drunk !== null) later.enc.player.drunk = drunk.then;
      decayStatuses(later, "player");
      mechTurnAhead(later);
      const reads = new Map<EnemyUid | "scene", EncSim>();
      turnAfter(later, (e) => hidden(later, e.uid) || (enemies.get(e.uid)?.justIn !== true && pickedLast(later, e.uid)), (uid, at) => reads.set(uid, at));
      if (roomWakes) sceneNext = { intent: { ...later.enc.scene.intent! }, at: reads.get("scene") ?? later };
      // Each just in that still stands shows that move as your next turn opens, where a room's own rule may stop it.
      for (const was of left.enc.enemies) {
        const { uid } = was;
        const e = enemyByUid(later, uid);
        const shows = (e ?? was).intent;
        // A move he was stopped from a turn early is told as the move it was, and as stopped.
        const answered = shows?.hesitate === true && enemyByUid(es, uid)?.nextStopped === true;
        const early = answered ? { answered } : {};
        const at = reads.get(uid) ?? (e === null ? left : later);
        const move = shows === null ? null : { ...shows, hesitate: shows.hesitate && !answered };
        const entry = enemies.get(uid);
        if (entry !== undefined && entry.justIn) {
          enemies.set(uid, { ...entry, intent: hidden(later, uid) ? null : move, at, ...early });
          continue;
        }
        // One who acts this turn, or comes in with the told wave, shows what he does in the next as well, where it is a
        // move that wants time to answer. A blow that is only told, and that he lands this turn too, is not told twice.
        const does = move === null || e === null ? null : intentAction(later, { actor: "enemy", uid }, move).def;
        const same = does?.answer === undefined && enemies.get(uid)?.intent?.action === move?.action;
        if (tells(was) && fell === null && next.enc.outcome === null && move !== null && !move.hesitate && e !== null && !hidden(later, uid) && !pickedLast(later, uid) && does?.ahead === true && !same) coming.set(uid, { intent: move, at, ...early });
        if (!brought.has(uid) || entry !== undefined) continue;
        // An arrival's pick (rule 48) on the copy's public seed is not the real one, and under hideIntents no intent shows.
        const unknown = hidden(later, uid) || pickedLast(e === null ? left : later, uid);
        arrivals.set(uid, { ...now({ actor: "enemy", uid }, unknown ? null : move, true), at, arrival: { origin: was.origin, from: brought.get(uid) ?? null }, unknown });
      }
    }
  }

  const shown = (x: Entry): ActorForecast => {
    // Hesitate (rule 57) shows though it does nothing, whether a card changed the intent or a swap made it the action.
    const hesitates = x.intent !== null && (x.intent.hesitate || x.intent.action === HESITATE.id);
    const something = x.intent !== null && intentAction(x.at, x.actor, x.intent).def.effect.length > 0;
    // Rule 49: the Scene shows an intent every turn, an action with no effect by its name alone (teeth, 2026-12-07: the
    // loft's "Interest due in 3" counts down to the interest; BRIEF 5.10, the owner reads a fight by eye). An enemy's
    // action that never does anything is no intent at all.
    // One that would do something else if you did what he minds (engine/second.ts) is shown too: it is a warning. So is
    // one that waits for an answer (engine/answer.ts), or nobody would know he can be given one.
    const does = x.intent === null ? null : intentAction(x.at, x.actor, x.intent).def;
    const named = does !== null && (x.actor.actor === "scene" || does.second !== undefined || does.answer !== undefined);
    const visible = x.intent !== null && !(x.actor.actor === "enemy" && hidden(x.at, x.actor.uid)) && (hesitates || something || named);
    return { actor: x.actor, intent: x.intent, at: x.at, shown: visible, nothing: visible && !hesitates && something && x.stopped !== true ? nothingWhy(x) : null, justIn: x.justIn, arrival: x.arrival, unknown: x.unknown, hits: x.hits, pastBlock: x.pastBlock, came: x.came, ...(x.first === true ? { first: true } : {}), ...(x.answered === true ? { answered: true } : {}) };
  };
  /**
   * Rules 47 and 155: an actor the copy's enemy turn never runs does nothing if you end your turn now: its enemy is
   * gone from the copy's board (it fell or fled first), or the case closed first; with no copy (not your turn, or
   * the encounter over) nothing comes to act. One that runs and changes nothing the log records did nothing too.
   */
  const nothingWhy = (x: Entry): NothingWhy | null => {
    if (x.ran) return x.didNothing ? "noEffect" : null;
    if (!plays || ended === null || x.actor.actor === "scene") return "closes";
    const uid = x.actor.uid;
    const stands = ended.enemies.some((e) => e.uid === uid);
    // Rule 54: one just in acts in the turn after, if it still stands and the case goes on.
    if (x.justIn && stands && !closes && ended.outcome === null) return null;
    return stands ? "closes" : "falls";
  };
  const unknown: PlanUnknown[] = [];
  // Only the hits of enemies that act are left out; one just in lands nothing in the coming enemy turn (rule 54).
  const unseen = es.enc.enemies.filter((e) => hiddenNow.has(e.uid) && !e.justIn);
  if (unseen.length > 0) unknown.push({ why: "hiddenIntents", ...(unseen.some((e) => clearsHisOwn(es, e)) ? { less: true } : {}) });
  if (met) unknown.push({ why: "unseenCard" });
  if (foundOut) unknown.push({ why: "foundOut" });
  const told: TurnForecast = {
    lost,
    falls: fell !== null,
    foes: then,
    struck,
    unknown,
    enemies: new Map([...enemies].map(([uid, x]) => [uid, coming.has(uid) ? { ...shown(x), next: coming.get(uid)! } : shown(x)])),
    arrivals: [...arrivals.values()].map(shown),
    scene: { ...shown(scene), ...(sceneNext === null || fell !== null ? {} : { next: sceneNext }) },
    hits,
    pastBlock,
    taken,
    gold,
    drunk,
    comes: comes.map((c) => (coming.has(c.uid) ? { ...c, first: coming.get(c.uid)! } : c)),
    emptied,
    bySource,
    fromHand,
    early,
    closes,
    closesThen: closesThen && unknown.length === 0,
    kept,
    bleedNext,
    late,
    meter,
    deeds,
    asks,
    comesTo,
    pays,
  };
  return { told, fell };
}

/**
 * Whether the case closes as your next turn starts, by what you have in play (Airtight Case) or have put off till then:
 * tried with each kind of the cards nobody has seen on top once, and told only where it closes in every one, for the draw
 * comes first. Regression (a player on Hard, 2026-12-24): the Habit was about to end the case, and the page said END TURN.
 */
function closesAsItStarts(next: EncSim): boolean {
  if (next.enc.delayed.length === 0 && !activeTriggers(next).some((t) => t.trigger.on === "turnStart")) return false;
  return Array.from({ length: waysUnseen(next.state) }, (_, way) => way).every((way) => {
    const state = cloneState(next.state, next.game);
    redrawOtherwise(state, way);
    const es = encSim({ game: next.game, state, log: quiet });
    beginPlayerTurn(es);
    return es.enc.outcome === "victory" && es.enc.unpaid !== true;
  });
}

/**
 * The enemies' turn after this one played out on a copy, for what each of them reads as he comes to act in it: whoever
 * stands before him may have left you Exposed by then, or steadied his arm. Whoever's move is not known does nothing.
 * Regression (2026-12-24): at Ma Mulcahy's table Big Pat's grey number was 10 and he hit for 15, his brother's kick before it.
 */
function turnAfter(later: EncSim, unseen: (e: EnemyState) => boolean, reads: (who: EnemyUid | "scene", at: EncSim) => void): void {
  const copy = (s: EncSim): EncSim => encSim({ game: s.game, state: cloneState(s.state), log: quiet });
  const sim = copy(later);
  // Nobody falls in it: every one of them is read.
  sim.run.hp += STANDS;
  sim.run.maxHp += STANDS;
  for (const e of sim.enc.enemies) {
    e.justIn = false;
    if (unseen(e)) e.intent = null;
  }
  runEnemyTurn(sim, (at, actor, moment) => {
    if (moment !== "comes") return;
    const seen = copy(at);
    seen.run.hp -= STANDS;
    seen.run.maxHp -= STANDS;
    reads(actor.actor === "scene" ? "scene" : actor.uid, seen);
  });
}
const STANDS = 1_000_000;

/**
 * Rule 172's second turn of the night, on the forecast's copy as your next turn has opened (the drop of rule 82 is in
 * it): a turn that plays nothing and spends nothing, with its end-of-turn effects (Breath Mints after a dry turn). Its
 * draw is left out, for it would read the unseen pile; what the turn's start does to Drunk after it is not (Smelling Salts).
 */
function dryTurnDrunk(next: EncSim): number {
  for (const { trigger, source } of activeTriggers(next)) {
    if (trigger.on !== "turnStart") continue;
    const sets = trigger.effect.find((op) => op.op === "setDrunk");
    if (sets === undefined || (trigger.when !== null && !evalCondition(next, trigger.when, { source, target: null, subject: null, paired: false }))) continue;
    next.enc.player.drunk = sets.n;
  }
  runTurnEnd(next, payloadsOf(next.game).none(next));
  return next.enc.player.drunk;
}

/**
 * What ending the turn on `payload` would fire (mechanic.ts `EndTurnPayloads.forecast`; ask T5-forecast-member), read on
 * a copy of the fight drawn from public information with the log off, so it changes nothing in `es` and reads nothing
 * hidden. Null for a payload the defining module refuses; undefined for a module that forecasts nothing.
 */
export function payloadForecast(es: EncSim, payload: string): readonly PayloadFire[] | null | undefined {
  const p = payloadsOf(es.game);
  if (p.forecast === undefined) return undefined;
  const copy = publicCopy(es, quiet);
  if (p.problem(copy, payload) !== null) return null;
  return p.forecast(copy, payload);
}
