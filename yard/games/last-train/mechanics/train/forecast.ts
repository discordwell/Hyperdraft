// What an end of the turn will do, read by playing it on a copy of the fight. Nothing here adds a number of its own: each
// is read off the engine's own events, on a copy drawn from public information (core `redrawPiles`), so no reading
// sees a hidden card, and none writes to the state it is given.
//
// - `forecastWork`, the text game's (`play:session forecast`): the whistle the payload names, with the log on, and the
//   state after it, before the foes' turn. Null for an end the train refuses.
// - `turnAhead`, the page's (the owner, 2026-12-21, of another game: "they give precise combat calculations and let you
//   undo, since a lot of people will be playing it as a beginner"): core's whole end of the turn, through the foes'
//   turn and the next turn's opening pass, to the player's next choice. The payload says the lever's notch.
// - Its `fire` looks one whole turn's end further, for the carriages that burn up in it: the next turn ended with nothing
//   done in it, to the player's choice after that. The foes' moves then are public: each plate tells their order.
// - `movesAfter`: the move each foe makes after the one it shows, as it stands once the turn is only ended.
// - `movesAgain`: the next turns' moves of each foe that does again what it does.
// - `layAhead`, `liftAhead`, `moveAhead`, `aimAhead` and `playAhead`: the same reading after a card is laid, taken back,
//   after a carriage or the sight moves, or after a card is played.
//
// What the copy cannot know is given as far as it is known and marked not sure: a foe's intent hidden in smoke is left
// out, but a win is said only if it comes with every move it may make; and a pass that turns on which cards come up (it
// reads the hand's Cinders) is played on several draws.

import type { ActionId, CardUid, EncSim, EnemyUid, EnemyView, EventBlock, EventLog, Game, GameEvent, GameState, IntentView, LogEntry } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, UNHURT, cloneState, createLog, encSim, endTurn, enemyDef, intentHidden, intentNow, legalAction, mechDraw, observe, payloadsOf, redrawPiles, runTurnEnd, seed, step } from "../../../../packages/core/src/index.ts";
import { CINDER } from "../../content/keys.ts";
import type { Act, AshState, EndStep, Hires, Landing, Lay, TrainState } from "../types.ts";
import { trainRunOf } from "../road/state.ts";
import { ASH, at, countsOf, flatActs, hearsOf, MARKS, TRAIN } from "../types.ts";
import { ashIn } from "../ash/cinders.ts";
import { aimPayload } from "./aim.ts";
import { boltedOf } from "./bolted.ts";
import type { Bet } from "./foe-words/bets.ts";
import { betsOn } from "./foe-words/bets.ts";
import { standsUpWith } from "./family/road.ts";
import { cardData, foeDataOf } from "./data.ts";
import { behindNow } from "./foe-words/behind.ts";
import { besideNow } from "./foe-words/beside.ts";
import { energyStays, moonNow } from "./foe-words/moon.ts";
import { songsToCome } from "./foe-words/sings.ts";
import { holding, holdsNow } from "./holds.ts";
import { layPayload, liftPayload, movePayload } from "./lays.ts";
import { parsePayload } from "./payload.ts";
import type { NextTurn } from "./marks.ts";
import { AS_EVER, keepsHand } from "./marks.ts";
import { ctxOf, findsNone } from "./port.ts";
import { dataOfCard, tierOf } from "./side.ts";
import { trainTuning } from "./tuning.ts";
import { noHandNext, passesNext } from "./turn.ts";
import { allPlaceRules } from "./whose.ts";
import type { Work, WorkKind, Works } from "./works-now.ts";
import { WORK_KINDS, addWork, firstWorks, playWorks, watchWorks } from "./works-now.ts";

export function forecastWork(game: Game, state: GameState, payload: string): { readonly events: readonly EventBlock[]; readonly after: GameState } | null {
  if (state.screen.screen !== "encounter") return null;
  const after = cloneState(state);
  redrawPiles(after, SCREEN_SEED);
  const log = createLog(true);
  const es = encSim({ game, state: after, log });
  if (payloadsOf(game).problem(es, payload) !== null) return null;
  log.open("endTurn", "Forecast of the whistle");
  runTurnEnd(es, payload);
  log.close();
  return { events: log.take(), after };
}

// ---- the turn ahead --------------------------------------------------------------------------------------------------

/**
 * When a car works: as the laid cards couple, in the lever's pass, as the train hears the turn end, as a car burns up at
 * the turn's end, in the foes' turn (a car they take sets others off), or in the pass the next turn starts with.
 */
export type When = "laid" | "highball" | "end" | "burnUp" | "foes" | "pass";

/**
 * One activation of one car, in order, or a Play line (`line`, absent for any other work: its card's, or the one of the card
 * `of` that it does again), or what a car does as it
 * is destroyed (its own blast, and the burn of one that burns up): the health it took of each foe, and what it made. The cards and energy are in the hand and the purse only in the
 * `pass`; what any other work gives waits for the next turn.
 */
export type CarWork = {
  readonly when: When;
  readonly flatcar: number;
  readonly card: number;
  /** Its second activation in its own turn of a pass, for being alight. */
  readonly alight: boolean;
  readonly line?: true;
  readonly of?: number;
  readonly deals: readonly { readonly foe: number; readonly n: number }[];
  readonly heat: number;
  readonly block: number;
  readonly draws: number;
  readonly energy: number;
};

/**
 * One hit a foe lands: how much of it came to nothing (softened, or by what lets no hit deal anything), what Block took of
 * it, what each carriage took, destroyed for it or not, and what reached Daisy. `struck`: the card of the carriage it was
 * aimed at, whether or not Block stopped it there; null for one that came at Daisy, a carriage's too where none stood there.
 */
export type FoeHit = { readonly struck: number | null; readonly amount: number; readonly none: number; readonly blocked: number; readonly cars: Landing["took"]; readonly reached: number };

/**
 * One foe's act: its hits, the Drag it lays, the car it climbs onto, takes off or sets alight, or makes sit out the next
 * pass; the one that stands where it would have taken it off, with the damage that one took (`wears`); the money and the Heat it takes; whether it turns the train round. A foe that moves again in the turn has an act
 * for each move, and `move` is the one it shows only then, as it stands as it makes it; null for the move its plate shows.
 * `gained`: the Block the one its hook takes gained in the last pass, absent for none.
 * `bet`: the bet it settles, as it stood then, or the one it lets stand, made as this turn ends. Absent for none.
 * `loses`: the cards of the carriages destroyed in it, by its hits or by its move.
 * `carHolds`: how much of a hit a carriage takes as it acts.
 * `bursts`: it bursts in place of its move, and the health it loses by it; absent for one that makes its move.
 * `comesBack`: its train comes back along hers in place of its move, and so many of her places are beside it then.
 * `during`: when in her turn it makes this move, for one that doesn't wait for the foes' turn: before her Highball (`first`,
 *   `FoeData.quick`), or as it falls there (`parting`), the pass her next turn opens with among them.
 * `sung`: its song puts it back at so much health (`FoeData.sings`); absent where it had that.
 * `casts`: the cards it casts a copy of. `gives`: what each copy adds to its hit, by the card it is of.
 * `grows`: the status its move ends by giving it (content/foes.ts `effectOf`) and how much of it that is, which turns on
 * what it has by then; null for a move that gives it none.
 */
export type FoeWork = { readonly foe: number; readonly move: IntentView | null; readonly hits: readonly FoeHit[]; readonly drag: number; readonly boards: number | null; readonly takes: number | null; readonly gained?: number; readonly wears: { readonly flatcar: number; readonly n: number } | null; readonly loses: readonly number[]; readonly lights: number | null; readonly builds: boolean; readonly rests: number | null; readonly robs: number; readonly lets: number; readonly turns: boolean; readonly bursts?: number; readonly comesBack?: number; readonly sung?: number; readonly during?: When | "first"; readonly carHolds: number; readonly casts: readonly number[]; readonly gives: Readonly<Record<string, number>>; readonly bet?: Bet; readonly grows: { readonly status: string; readonly n: number } | null };

/** Whose place each foe has that came in as one fell (foe-words/behind.ts), told in order: the one on the board as the reading began, however many have stood there since. */
function seatsTaken() {
  const seat = new Map<number, number>();
  let free: number | null = null;
  const first = (foe: number): number => seat.get(foe) ?? foe;
  return {
    first,
    /** A foe has fallen, and the next to come has its place. */
    frees: (fell: number): void => void (free = first(fell)),
    /** One comes in: `inPlaceOf` where a place was freed for it. */
    takes: (foe: number): { readonly inPlaceOf?: number } => {
      if (free === null) return {};
      const inPlaceOf = free;
      seat.set(foe, inPlaceOf);
      free = null;
      return { inPlaceOf };
    },
  };
}

/** Cows that climb aboard a card's carriage, or into the cab (`card` null). Those whose carriage goes climb again. */
export type CowsClimb = { readonly when: When; readonly card: number | null; readonly flatcar: number | null; readonly n: number };

/** A number the turn leaves: `sure` false where it is only known as far as `n` (a foe's health: this or less). */
export type Left = { readonly n: number; readonly sure: boolean };

/**
 * What a turn's end comes to by a moment of it: the damage her side has dealt the foes, all of them together, the Block
 * and the Heat Daisy has then, and the cards and the energy it brings her.
 */
export type Came = Readonly<Record<"damage" | "block" | "draw" | "energy" | "heat", number>>;
type Had = Pick<Came, "block" | "heat">;

/**
 * What a turn's end comes to on each draw it was played on (one, where nothing turns on what comes up), as the foes begin
 * to act (`foes`; or the fight is over) and as the player next acts, past the pass her next turn opens with (`next`; its
 * Block is still what she met them with). `had`: the Block and the Heat she had as it began, less the Block that a foe who
 * moved in her turn took, so that what the train gives in it is told whole. `sure`: whether nothing
 * nobody can know comes into it by then; `foes` not sure holds so much of it as is known; `draw`: of the cards alone.
 */
export type Gains = { readonly on: readonly { readonly had: Had; readonly foes: Came; readonly next: Came }[]; readonly sure: { readonly foes: boolean; readonly next: boolean; readonly draw: boolean } };

/** A carriage that burns up, as this turn ends or as the next one does, where it stands then, the foes that fall as it goes, and whether its card comes `back` to the hand as the turn after starts, `better` where it is upgraded as it goes. */
export type Gone = { readonly at: "this" | "next"; readonly card: number; readonly flatcar: number; readonly fells: readonly number[]; readonly back: boolean; readonly better?: true; readonly sure: boolean };

/**
 * What the fires come to, two turn ends ahead, were the next turn only ended.
 * - `gone`: the carriages that will have burned up, in the order they go.
 * - `foes`: each foe's health when the player acts after the next turn, those that come in by then among them: the number
 *   `TurnAhead.foes` says of it a turn later, if nothing is done. Null where none burns then: the turn's own numbers hold
 *   every burn there is.
 */
export type FireAhead = { readonly gone: readonly Gone[]; readonly foes: Readonly<Record<string, Left & { readonly falls: boolean }>> | null };

/**
 * How a foe goes in a turn: felled before it acts or after, or gone once it has acted with nobody's blow, as the house her
 * train runs into is; or `spared`, a herd still standing as the last of the others falls, which rides with her.
 */
export type Falls = "before" | "after" | "leaves" | "spared";

/** Whether an event spares the herd: those sent off after it in the same log go with her, and none of them is felled. */
const spares = (e: GameEvent): boolean => byTrain(e) && e.ev === "spared";

/**
 * A foe that comes in by the time a turn has ended: the health it comes with (`came`), what the next pass leaves it (`hp`,
 * all of it where that is not `sure`), how it falls again by then, and the flatcar it stands on (`on`), null for none.
 * `inPlaceOf`: one of those that wait behind (`FoeData.behind`), and the foe on the board now whose place it has: it moves
 * with the others.
 */
export type Arrives = { readonly foe: number; readonly key: string; readonly came: number; readonly hp: number; readonly sure: boolean; readonly falls: Falls | null; readonly on: number | null; readonly inPlaceOf?: number };

/**
 * What a carriage does the next time it works (`now`, works-now.ts): by the card played first, where that sets it off, else
 * if it works now; and what it does as the next turn starts, of each
 * kind that differs (`then`): 0 of one it no longer makes, null with none that differs, where it sits that pass out or is gone,
 * and where nobody can know.
 */
export type WorkAhead = { readonly now: Work; readonly then: Work | null };

export type TurnAhead = {
  readonly gains: Gains;
  /** Each carriage's own numbers, by its card: what leaves it, whatever comes of that. */
  readonly works: Readonly<Record<string, WorkAhead>>;
  /** How many carriages the lever sets alight, pulled all the way. */
  readonly lit: number;
  /** Each foe standing now: its health when the player next acts, and whether it is gone by then (`Falls`). */
  readonly foes: Readonly<Record<string, Left & { readonly falls: Falls | null }>>;
  /**
   * Daisy's health when the player next acts, and what took it: the foes' hits (of which `none` came to nothing, Block
   * took `blocked` and the carriages `byCars`), the Boiler's burn (`boiler`), the Cinders that burned in her hand
   * (`cinders`), what her own cards cost her and a foe that pricks (`own`). `falls`: she falls.
   * `stands`: her health reaches 0 on the way and becomes `n`, by the fitting or what she is owed with the key `by`.
   * `unseen`: a foe acts whose intent is hidden.
   */
  readonly daisy: Left & { readonly falls: boolean; readonly stands: { readonly by: string; readonly n: number } | null; readonly unseen: boolean; readonly hits: number; readonly none: number; readonly blocked: number; readonly byCars: number; readonly boiler: number; readonly cinders: number; readonly own: number };
  readonly heat: Left;
  /** The Cinders in the hand that burn as the turn ends. */
  readonly burned: number;
  /** The Cinders the turn's end throws, and those a carriage throws in the foes' turn and the pass. */
  readonly cinders: Left;
  /** Those of them that the lever's Highball drops: a carriage gone by then drops none. */
  readonly drops: number;
  /**
   * What the train gives as the turn ends and in the foes' turn: there as the next turn starts, past its own cards and
   * energy, and with them the energy she keeps against a foe in the moon. `back`: the cards that come back to the hand by
   * then, which are there before the draw. `drawn`: where she keeps her hand, how many cards come up to it by the time she
   * acts, and whether it took no more (`full`); null where her hand goes and the draw is what it always is.
   */
  readonly next: { readonly draw: number; readonly energy: number; readonly block: number; readonly back: number; readonly drawn: (Left & { readonly full: boolean }) | null };
  /** The flatcars a card off the top of the draw pile couples on by then: which card it is nobody knows, so what it would do is in no number here. */
  readonly fromPile: readonly number[];
  /** The cards that couple of themselves as the next turn starts, and where: those everybody can see now, off the discard pile. */
  readonly joins: readonly Lay[];
  /** The Drag then, and the flatcars whose cars sit out the pass for it. `rests`: those whose cars miss their turn in it for having been told to (a `sitOut`, a foe's `freeze`). */
  readonly drag: number;
  readonly sitsOut: readonly number[];
  readonly rests: readonly number[];
  /** How many of your places are beside the foe's train as its passes run and the foe moves; null where none runs beside yours (foe-words/beside.ts). What its coming back makes of that is told of its move (`FoeWork.comesBack`). */
  readonly beside: number | null;
  /** How many still wait behind the foes as the player next acts; null where none did, and where that turns on what nobody knows (foe-words/behind.ts). */
  readonly behind: number | null;
  /** What a hit on the foe with the moon behind it counts as the player next acts: its light by then, put out or not; null where none stands there, and where nobody knows (foe-words/moon.ts). */
  readonly light: number | null;
  /** The fight is won by it, whatever a foe in smoke does. */
  readonly won: boolean;
  /** The working: what each car does, in order, each foe's act, and the cows that climb aboard. */
  readonly cars: readonly CarWork[];
  readonly acts: readonly FoeWork[];
  /** The foes that have no act for she falls first, and would have found no carriage for their move (port.ts `findsNone`). */
  readonly misses: readonly number[];
  readonly cows: readonly CowsClimb[];
  /** The cards of the carriages her own cards destroy as the turn ends and in the pass after it: those a foe does are its act's (`FoeWork.loses`), and a fire's in `fire`. */
  readonly loses: readonly number[];
  /** Foes that come in by then (the Company Town's next model, the one a felled foe becomes, the next of a pack), in their order. */
  readonly arrives: readonly Arrives[];
  /** The foes that fall by then and join the train (language.ts `hire`), in order. */
  readonly hires: readonly Hires[];
  /** Her next turn as it starts: with no hand drawn, or with more passes than one; and the one after it. */
  readonly starts: NextTurn;
  /** A carriage a foe stands on activates all the same then (language.ts `worksBoarded`). */
  readonly worksBoarded: boolean;
  /** The bets that stand as the player next acts, each of a foe whose health is sure then: the pass her turn opens with can bring the Riverboat Queen to her new game. */
  readonly bets: readonly Bet[];
  /** The carriages that burn up as this turn ends or as the next one does, or null when none does. */
  readonly fire: FireAhead | null;
};

/** What a card played now does at once: the health it takes of each foe it hits and what that foe is left with (not sure: so much or more, and that or less), and Daisy's Block then and what it gained her (below 0: what it spent). */
export type PlayNow = { readonly foes: Readonly<Record<string, Left & { readonly took: number }>>; readonly block: Left & { readonly gained: number } };

/** `turnAhead` with a card played first, and what the card itself does. */
export type PlayAhead = TurnAhead & { readonly now: PlayNow };

type Mech = Extract<GameEvent, { readonly e: "mech" }>;
const byTrain = (e: GameEvent): e is Mech => e.e === "mech" && e.by === TRAIN;
const flatcarOf = (e: Mech): number | null => (e.about?.block === undefined ? null : e.about.block + 1);
/** The foe a `hire` tells of: with no card, one nobody knows to have been about to hit. */
const hiresOf = (e: Mech): Hires => ({ foe: e.about!.foe as number, blow: e.about?.card === undefined ? null : e.n, flatcar: flatcarOf(e) });
/** What the turn's end tells past a car's loss: what was done for the last car lost ends there, as it does where a step of the turn's end begins. */
const STEPS: ReadonlySet<string> = new Set(["couple", "out", "highball", "later", "laterEnergy", "laterBlock"]);
/** When a carriage acts in each step of the turn's end. */
const STEP_AT: Readonly<Record<EndStep, When>> = { laid: "laid", lever: "highball", end: "end", hand: "end" };

/** Whether a shuffle put a Cinder into the draw pile. */
const hidesCinder = (state: GameState, e: Extract<GameEvent, { readonly e: "shuffled" }>): boolean => e.order.some((uid) => isCinder(state, uid));
/** A Cinder, by its card. */
const isCinder = (state: GameState, uid: CardUid): boolean => state.run.deck[uid]?.card === CINDER;

/** One draw a reading is played on: the page's own (0), another by its number, or the draw pile's Cinders all first or all last. */
type Draw = number | "cinders first" | "cinders last";
/**
 * The other draws a reading that turns on the draw is held to: a number that is the same on every one is said, any other is
 * not sure. What reads the Cinders that come up reads the most there on one of them and the fewest on another, for a few
 * draws of a big pile hold none.
 */
const DRAWS: readonly Draw[] = ["cinders first", "cinders last", 1, 2];

/** What is hidden of the piles, drawn again from public information, as `draw` has it. */
function redraw(copy: GameState, draw: Draw): void {
  redrawPiles(copy, typeof draw === "number" && draw !== 0 ? seed(draw) : SCREEN_SEED);
  if (typeof draw === "number" || copy.screen.screen !== "encounter") return;
  const { piles } = copy.screen.enc;
  const ash = piles.unseen.filter((uid) => isCinder(copy, uid));
  const rest = piles.unseen.filter((uid) => !isCinder(copy, uid));
  piles.unseen = draw === "cinders first" ? [...ash, ...rest] : [...rest, ...ash];
}

/** On a public copy: whose moves nobody knows, those an act taken before this moment found in smoke among them (types.ts `unseen`). */
function unseenOn(es: EncSim): void {
  const s = es.enc.mech?.[TRAIN] as unknown as TrainState | undefined;
  if (s !== undefined) s.unseen = [...new Set([...(s.unseen ?? []), ...es.enc.enemies.filter((e) => intentHidden(es, e.uid)).map((e) => e.uid as number)])];
}

/** A move for each foe whose intent is hidden, by its uid. */
type Moves = ReadonlyMap<number, ActionId>;
/** Every way the foes in smoke may move: each move of each of them, for the page tells no more. */
function waysToMove(game: Game, state: GameState): readonly Moves[] {
  const es = encSim({ game, state, log: createLog(false) });
  return es.enc.enemies
    .filter((e) => e.hp > 0 && intentHidden(es, e.uid))
    .reduce<readonly Moves[]>((ways, e) => ways.flatMap((way) => enemyDef(game.content, e.enemy).pattern.actions.map((a) => new Map([...way, [e.uid as number, a.id]]))), [new Map()]);
}

/** The copy the page plays forward: what is hidden drawn again from public information, a hidden intent left out, or as `moves` has it. */
function publicCopy(game: Game, state: GameState, draw: Draw, log: EventLog, moves?: Moves): { readonly es: EncSim; readonly hidden: ReadonlySet<number> } {
  const real = encSim({ game, state, log: createLog(false) });
  const copy = cloneState(state);
  redraw(copy, draw);
  const es = encSim({ game, state: copy, log });
  const hidden = new Set<number>();
  for (const e of es.enc.enemies) {
    if (!intentHidden(real, e.uid)) continue;
    const action = moves?.get(e.uid as number);
    if (action !== undefined) {
      e.intent = { action, hesitate: false };
      continue;
    }
    hidden.add(e.uid as number);
    e.intent = null;
  }
  if (moves === undefined) unseenOn(es);
  return { es, hidden };
}

/** Each foe's health, by its uid. */
type Healths = ReadonlyMap<number, number>;
/** Everyone's health at one moment: past the last thing a reading knows, no one has more. */
type Moment = { readonly hp: Healths; readonly daisy: number };

/**
 * The next turn's end on one copy, nothing done in the turn: the foes' health when the player acts after it.
 * - `guessed`: their health at the first thing nobody can know by then (a card off the draw pile couples, a foe acts out of
 *   smoke), null with none: from there on every number leaves out what it does. `firesGuessed`: it came before the fires,
 *   and may put them out.
 * - `onDraw`: which cards come up may change it. `mixed`: as `Read.mixed`, in this turn's end. `came`: the health of each foe
 *   that comes in it, as it came.
 */
type Later = { readonly hp: Healths; readonly came: Healths; readonly guessed: Healths | null; readonly firesGuessed: boolean; readonly onDraw: boolean; readonly mixed: boolean };

/** What a payload leaves on one copy: every number, and everyone's health as the foes begin to act and as the next hand is drawn. */
type Read = {
  /** `known`: what of it is sure from the first card nobody knows on, where one coupled by then: the damage, the cards and the energy it had come to; Block and Heat can be spent again. `mixed`: as below, by then. */
  readonly byFoes: Came & { readonly known: Came | null; readonly mixed: boolean };
  /** The same as the player next acts. */
  readonly byNext: Came;
  readonly had: Had;
  readonly lit: number;
  readonly hp: Healths;
  readonly felled: ReadonlyMap<number, Falls>;
  readonly daisy: Omit<TurnAhead["daisy"], "sure" | "unseen">;
  readonly heat: number;
  readonly burned: number;
  readonly cinders: number;
  readonly drops: number;
  readonly next: TurnAhead["next"];
  readonly fromPile: readonly number[];
  /** The cards that couple of themselves as the next turn starts, and where: those everybody can see now, off the discard pile. */
  readonly joins: readonly Lay[];
  readonly drag: number;
  readonly sitsOut: readonly number[];
  readonly rests: readonly number[];
  readonly beside: number | null;
  readonly behind: number | null;
  readonly light: number | null;
  readonly won: boolean;
  readonly cars: readonly CarWork[];
  readonly acts: readonly FoeWork[];
  readonly misses: readonly number[];
  readonly cows: readonly CowsClimb[];
  readonly loses: readonly number[];
  readonly arrives: readonly Omit<Arrives, "hp" | "sure" | "falls">[];
  readonly hires: readonly Hires[];
  readonly starts: NextTurn;
  readonly worksBoarded: boolean;
  readonly bets: readonly Bet[];
  readonly beforeActs: Moment;
  readonly beforeDraw: Moment;
  /** The next hand was drawn: the fight was not over by then. */
  readonly drew: boolean;
  /** A foe whose intent is hidden stood to act. */
  readonly unseen: boolean;
  /** As the first card nobody knows coupled (`fromPile`), and whether the foes had acted: from there on every number leaves out what it does. Null where none did. */
  readonly blinded: (Moment & { readonly acted: boolean }) | null;
  /** The discard pile went into the draw pile with a Cinder in it: whether it comes up again is a chance the few draws played need not show. */
  readonly mixed: boolean;
  /** The next hand takes more than the draw pile holds: it is shuffled whatever comes up. */
  readonly empties: boolean;
  readonly gone: readonly Omit<Gone, "sure">[];
  /** What each carriage that activated as the next turn started did then. */
  readonly opening: Works;
  /** Null where no carriage burns up as the next turn ends. */
  readonly later: Later | null;
};

type Write<T> = { -readonly [K in keyof T]: T[K] extends readonly (infer U)[] ? U[] : T[K] };

/**
 * What an act taken first did on the copy: everyone's health as the first card nobody knows coupled in it, null where
 * none did, whether a Cinder went into the draw pile (`Read.mixed`), and what each carriage it set off did (`works`).
 * `moves`: what the foes in smoke are taken to do, in place of nothing.
 */
type Before = { readonly guess: Moment | null; readonly mixed: boolean; readonly works: Works; readonly moves?: Moves };
const NOTHING_FIRST: Before = { guess: null, mixed: false, works: {} };

/** Plays the payload on a copy drawn as `draw` says, and the next turn's end after it where a carriage burns up then, and reads each event as it is told. */
function readOn(game: Game, state: GameState, payload: string, draw: Draw, before: Before): Read {
  /** What the copy's log hands each event and each block to: the turn's reader, then the next end's. */
  let on: (e: GameEvent) => void = () => {};
  let opened: (block: EventBlock["block"]) => void = () => {};
  let closed: (block: EventBlock["block"]) => void = () => {};
  const blocks: EventBlock["block"][] = [];
  const log: EventLog = {
    enabled: true,
    emit: (e) => on(e),
    open: (block) => {
      blocks.push(block);
      opened(block);
    },
    close: () => closed(blocks.pop()!),
    take: () => [],
  };
  const { es, hidden } = publicCopy(game, state, draw, log, before.moves);
  const now = es.enc.enemies.filter((e) => e.hp > 0).map((e) => ({ uid: e.uid as number, hp: e.hp, justIn: e.justIn }));
  const s = es.enc.mech?.[TRAIN] as unknown as TrainState;
  const thrown = ashIn(es)?.thrown ?? 0;
  // On this copy the cards that come off the draw pile are told apart (types.ts `blind`), beside those an act taken first drew.
  s.blind ??= [];

  const opening: Record<string, Partial<Record<WorkKind, number[]>>> = {};
  const ctx = ctxOf(es, s);
  watchWorks(ctx, (card, kind, ns) => {
    // Of a turn that starts with several passes, the first: no number is several passes in one.
    if (when === "pass" && starts.passes === 0) addWork(opening, card, kind, ns);
  });
  // Whose each thing is: that of the carriage whose act is under way.
  const { act: watched, ...others } = ctx.sees!;
  ctx.sees = {
    ...others,
    act: (a, d, does) => {
      settleKept();
      const outer = acting;
      acting = d.at.face === "coupled" ? { card: d.at.card, flatcar: d.at.flatcar, work: null } : null;
      watched(a, d, does);
      settleKept();
      acting = outer;
    },
  };

  const hp = new Map(now.map((e) => [e.uid, e.hp]));
  const felled = new Map<number, Falls>();
  /** Whether the herd that stands has been spared by now. */
  let herdRides = false;
  const daisy = { n: state.run.hp, falls: false, stands: null as TurnAhead["daisy"]["stands"], hits: 0, none: 0, blocked: 0, byCars: 0, boiler: 0, cinders: 0, own: 0 };
  const cars: Write<CarWork>[] = [];
  const acts: Write<FoeWork>[] = [];
  const cows: CowsClimb[] = [];
  const wrecks: number[] = [];
  const arrives: Omit<Read["arrives"][number], "on">[] = [];
  const seats = seatsTaken();
  const hires: Hires[] = [];
  const joins: Lay[] = [];
  /** How the next turn starts, as it does: a carriage that burns up may be back by then, and the foes may have taken one. */
  const starts: Write<Pick<NextTurn, "hand" | "passes">> = { hand: true, passes: 0 };
  /** The passes it is to start with: a fight won in one of them makes no more. */
  let toMake = 0;
  let givenAway = false;
  const gone: Write<Omit<Gone, "sure">>[] = [];
  const rests: number[] = [];
  const next = { draw: 0, energy: 0, block: 0 };
  /** The cards and the energy the pass at the next turn's start brings. */
  const passes = { draw: 0, energy: 0 };
  /** The energy she does not use and keeps, which no pull and no carriage gives her. */
  let spared = 0;
  /** The cards that come up from her next turn's start on, and whether her hand took no more; and how many of them the turn draws with nothing from the train. */
  const drawn = { n: 0, full: false };
  let own = 0;
  /** The cards that come up before anything a drawn card does. */
  let opens = 0;
  let empties = false;
  let keeps = false;
  let lit = 0;
  /** The Cinders the lever's Highball drops, and whether the last event told of that Highball: its Cinders are the next. */
  let drops = 0;
  let pulled = false;
  let burned = 0;
  let beside = besideNow(ctxOf(es, s));
  let behind = behindNow(ctxOf(es, s));
  let when: When = "laid";
  /** The step of the turn's end the last event fell in. */
  let step: EndStep = "laid";
  let act: Write<FoeWork> | null = null;
  /** The activations under way, the inmost last. */
  const firing: Write<CarWork>[] = [];
  /** The carriage whose act is under way, and the work an act of its own makes that is no part of an activation: an answer to something. Null for none's, and for a card's Play line. */
  let acting: { readonly card: number; readonly flatcar: number; work: Write<CarWork> | null } | null = null;
  /** What the train had kept for the next turn when last looked at: what it keeps past that is the work's under way. */
  const kept = { ...s.next };
  /** The car that left last and what it does as it goes, at the depth of activations it left at: a foe's hit that knocked it loose is told after it. */
  let left: { readonly work: Write<CarWork>; readonly depth: number } | null = null;
  /** The carriage burning up. */
  let burning: Write<Omit<Gone, "sure">> | null = null;
  /** Why Daisy's next loss of health comes, told just before it. `landing`: a foe's hit, whose own numbers say it. */
  let why: "boiler" | "cinders" | null = null;
  let landing = false;
  let unseen = false;
  let { mixed } = before;
  let blinded: Read["blinded"] = before.guess === null ? null : { ...before.guess, acted: false };
  /** The damage her side has dealt the foes, those too who came in as another fell: not what one pays of its own health, nor what one that leaves takes with it, and no less for what another gives back. */
  let damage = 0;
  const had = { block: es.enc.player.block, heat: s.heat };
  const cameNow = (): Came => ({ damage, block: es.enc.player.block, draw: s.next.draw, energy: s.next.energy - spared, heat: s.heat });
  const sureOf = (): Came => ({ ...cameNow(), block: 0, heat: 0 });
  let guessed: Came | null = before.guess === null ? null : { ...sureOf(), draw: 0, energy: 0 };
  let byFoes: Read["byFoes"] | null = null;
  let beforeActs: Moment | null = null;
  let beforeDraw: Moment | null = null;
  /** The carriages its Drag held as the next turn's pass began: a fight won in that pass leaves no train to read them from. */
  let heldThen: readonly number[] = [];
  /** The foes still to act, in board order, and the one that acted last: shown another move before the next acts, it acts again (`again`). */
  let row: number[] = [];
  let acted: number | null = null;
  let again = false;
  // The next to move does it before a Highball, and not as it falls.
  let quick = false;

  const coupledNow = (): number[] => Object.keys(s.cars).map(Number).filter((f) => s.cars[at(f)] !== undefined).sort((a, b) => a - b);
  const heldNow = (): number[] => (s.drag <= 0 ? [] : coupledNow().slice(-s.drag));
  const moment = (): Moment => ({ hp: new Map(hp), daisy: daisy.n });
  const work = (flatcar: number, card: number, alight: boolean): Write<CarWork> => ({ when, flatcar, card, alight, deals: [], heat: 0, block: 0, draws: 0, energy: 0 });

  /** Whether a carriage's work counts the carriages the foes go for. */
  const countsMoves = (card: number): boolean => {
    const c = dataOfCard(ctxOf(es, s), card);
    return c !== null && flatActs(c.data.coupled[c.tier]).some((a) => countsOf(a).some((of) => of === "named" || of === "goesForTrain"));
  };

  /** The carriages that burn up as a turn ends, and the foes that fall as each does. */
  const onBurn = (e: GameEvent, at: Gone["at"]): void => {
    if (e.e === "defeated" && !(herdRides && e.how === "fled")) burning?.fells.push(e.enemy as number);
    if (!byTrain(e) || e.ev !== "burnUp") return;
    gone.push((burning = { at, card: e.about!.card as number, flatcar: flatcarOf(e)!, fells: [], back: false }));
  };

  const onTrain = (e: Mech): void => {
    const flatcar = flatcarOf(e);
    const card = (e.about?.card as number | undefined) ?? null;
    if (firing.length === 0 && STEPS.has(e.ev)) left = burning = null;
    switch (e.ev) {
      case "noHand":
        starts.hand = false;
        return;
      case "run":
        starts.passes += 1;
        return;
      case "couple":
        if (card !== null && when === "pass" && !s.blind!.includes(card)) joins.push({ card, flatcar: flatcar! });
        if (card === null || !s.blind!.includes(card)) return;
        blinded ??= { ...moment(), acted: beforeDraw !== null };
        guessed ??= sureOf();
        return;
      case "firing": {
        if (flatcar === null || card === null) return;
        // A carriage's hit lifts the smoke at once, and a carriage that counts what the foes go for counts a move nobody saw.
        if (countsMoves(card) && [...hidden].some((uid) => s.turn.hitFoes.includes(uid))) {
          blinded ??= { ...moment(), acted: beforeDraw !== null };
          guessed ??= sureOf();
        }
        const w = work(flatcar, card, e.n === 1);
        cars.push(w);
        firing.push(w);
        return;
      }
      case "line": {
        const w = { ...work(flatcar!, e.n > 0 ? e.n : card!, false), line: true as const, ...(e.n > 0 ? { of: card! } : {}) };
        cars.push(w);
        firing.push(w);
        return;
      }
      case "fire":
      case "lined":
        firing.pop();
        if (left !== null && left.depth > firing.length) left = null;
        return;
      case "heat": {
        const maker = acting?.card === card ? whose() : firing.findLast((w) => (w.of ?? w.card) === card);
        if (maker !== undefined) maker.heat += e.n;
        return;
      }
      case "hire":
        hires.push(hiresOf(e));
        // What it would bring from here on nobody knows.
        if (card !== null) return;
        blinded ??= { ...moment(), acted: beforeDraw !== null };
        guessed ??= sureOf();
        return;
      case "standsUp":
        daisy.stands = { by: trainRunOf(es.run)!.done!.at(-1)!, n: e.n };
        return;
      case "boiler":
        why = "boiler";
        return;
      case "wide":
        lit = e.n;
        return;
      case "held":
        burned = e.n;
        return;
      case "later":
        next.draw += e.n;
        return;
      case "laterEnergy":
        next.energy += e.n;
        if (energyStays(ctxOf(es, s))) spared = es.enc.player.energy;
        return;
      case "laterBlock":
        next.block += e.n;
        return;
      case "cows":
      case "cab":
        cows.push({ when, card, flatcar, n: e.n });
        return;
      case "burnUp":
        when = "burnUp";
        break;
      case "hook":
      case "pull":
      case "tip":
      case "cut":
      case "kick":
        if (act === null) break;
        act.takes = flatcar;
        if (e.ev !== "hook") act.loses.push(card!);
        else if ((s.lastBlock?.[String(card)] ?? 0) > 0) act.gained = s.lastBlock![String(card)]!;
        break;
      case "loose":
      case "saved":
        (act?.loses ?? wrecks).push(card!);
        break;
      case "uncouple":
        break;
      case "drag":
        if (act !== null) act.drag += e.n;
        return;
      case "board":
        if (act !== null) act.boards = flatcar;
        return;
      case "light":
        if (act !== null) act.lights = flatcar;
        return;
      case "build":
        if (act !== null) act.builds = true;
        return;
      case "rest":
        if (when === "pass" && flatcar !== null) rests.push(flatcar);
        return;
      case "worn":
        if (act !== null && flatcar !== null) act.wears = { flatcar, n: e.n };
        return;
      case "freeze":
        if (act !== null) act.rests = flatcar;
        return;
      case "halve":
        if (act !== null) act.lets += e.n;
        return;
      case "turned":
        if (act !== null) act.turns = true;
        return;
      case "beside":
        beside = e.n;
        return;
      case "comesBack":
        if (act !== null) act.comesBack = e.n;
        return;
      case "quick":
      case "parting": {
        const foe = e.about!.foe as number;
        row = [foe];
        quick = e.ev === "quick";
        if (!hidden.has(foe)) return;
        // What it does nobody knows, nor what the train meets after it.
        unseen = true;
        beforeActs ??= moment();
        guessed ??= sureOf();
        return;
      }
      case "cast":
        act?.casts.push(card!);
        return;
      case "gives":
        if (act !== null) act.gives = { ...act.gives, [String(card)]: e.n };
        return;
      case "bursts":
        if (act !== null) act.bursts = e.n;
        return;
      case "sung":
        if (act !== null) act.sung = e.n;
        return;
      case "leaps":
        seats.frees(e.about!.foe as number);
        behind = e.n;
        return;
      case "betMet":
      case "betMissed":
        if (act !== null) act.bet = betsOn(ctxOf(es, s)).find((b) => b.foe === act!.foe)!;
        return;
      default:
        return;
    }
    left = { work: work(flatcar!, card!, false), depth: firing.length };
  };

  /**
   * The work a thing belongs to: that of the carriage whose act is under way, in its own activation, as it leaves, or as it
   * answers something; with none under way, the inmost activation, or for a `blow` that of the car that has just left. Regression
   * (2026-12-24): the hit of a Wrecking Crane was told of the carriage it had just destroyed, and a Ratchet's of nobody.
   */
  const whose = (blow = false): Write<CarWork> | undefined => {
    const has = (w: Write<CarWork>): Write<CarWork> => {
      if (!cars.includes(w)) cars.push(w);
      return w;
    };
    if (acting === null) return blow && left !== null && left.depth === firing.length ? has(left.work) : firing.at(-1);
    const { card } = acting;
    const own = firing.findLast((w) => w.card === card);
    if (own !== undefined) return own;
    if (left?.work.card === card) return has(left.work);
    return has((acting.work ??= work(acting.flatcar, card, false)));
  };
  const dealt = (foe: number, n: number): void => void whose(true)?.deals.push({ foe, n });

  /** Puts down what the train keeps for the next turn since the last look. */
  const settleKept = (): void => {
    if (s.turn.ending !== null) {
      const [draw, energy] = [s.next.draw - kept.draw, s.next.energy - kept.energy];
      const by = draw > 0 || energy > 0 ? whose() : undefined;
      if (by !== undefined) {
        by.draws += Math.max(0, draw);
        by.energy += Math.max(0, energy);
      }
    }
    kept.draw = s.next.draw;
    kept.energy = s.next.energy;
  };

  const onTurn = (e: GameEvent): void => {
    if (byTrain(e) && MARKS.has(e.ev)) return;
    if (s.turn.ending !== null && s.turn.ending !== step) {
      step = s.turn.ending;
      when = STEP_AT[step];
      left = burning = null;
    }
    const told = pulled;
    pulled = false;
    settleKept();
    switch (e.e) {
      case "mech":
        if (e.by === ASH && e.ev === "burned") why = "cinders";
        if (e.by === ASH && e.ev === "dropped" && told) drops += e.n;
        pulled = byTrain(e) && e.ev === "highball" && firing.length === 0 && s.turn.ending === "lever";
        herdRides ||= spares(e);
        if (byTrain(e)) onTrain(e);
        break;
      case "hit": {
        if (e.target.unit !== "player") break;
        const none = s.turn.landing?.none ?? 0;
        const reached = e.amount - e.absorbed - (e.taken ?? 0);
        daisy.hits += e.amount;
        daisy.none += none;
        daisy.blocked += e.absorbed;
        daisy.byCars += (e.taken ?? 0) - none;
        landing = reached > 0;
        // The train has met the hit by now, and what each carriage took of it stands in the turn until it is heard.
        act?.hits.push({ struck: s.turn.landing?.struck?.card ?? null, amount: e.amount, none, blocked: e.absorbed, cars: [...(s.turn.landing?.took ?? [])], reached });
        if (act?.during !== undefined && when !== "pass") had.block -= e.absorbed;
        left = null;
        break;
      }
      case "hp":
        if (e.unit.unit === "player") {
          daisy.n = Math.max(0, e.after);
          if (why !== null) daisy[why] -= e.delta;
          else if (!landing && e.delta < 0) daisy.own -= e.delta;
          why = null;
          landing = false;
          break;
        }
        hp.set(e.unit.uid as number, Math.max(0, e.after));
        // What a foe pays of its own health (the Town for its models, and for the house it throws) nothing of hers dealt.
        if (e.delta >= 0) break;
        if (e.by?.src !== "enemy") dealt(e.unit.uid as number, -e.delta);
        // What it loses as it bursts, her Cinders do; and what a met bet costs the Riverboat Queen, the damage that met it.
        // Regression (a player's look, 2026-12-24): the lever said a Highball adds 6, and Old Bessemer's bar fell 46 further by it.
        else if (act?.bursts == null && act?.bet == null) break;
        damage -= e.delta;
        break;
      case "block":
        if (e.unit.unit === "player" && e.delta > 0) {
          const by = whose();
          if (by !== undefined) by.block += e.delta;
        }
        break;
      case "status":
        if (act !== null && e.unit.unit === "enemy" && (e.unit.uid as number) === act.foe) act.grows = { status: String(e.status), n: e.delta };
        break;
      case "energy": {
        const by = e.delta > 0 ? whose() : undefined;
        if (by === undefined) break;
        by.energy += e.delta;
        if (when === "pass") passes.energy += e.delta;
        break;
      }
      case "gold":
        if (act !== null && e.delta < 0) act.robs -= e.delta;
        break;
      case "handFull":
        if (when === "pass") drawn.full = true;
        break;
      case "cardMoved": {
        if (when === "pass" && e.to === "hand" && (e.from === "window" || e.from === "unseen")) drawn.n += 1;
        // A card a carriage takes off the train comes to the hand too, and is not drawn.
        const by = e.to === "hand" && (e.from === "window" || e.from === "unseen") ? whose() : undefined;
        if (by === undefined) break;
        by.draws += 1;
        if (when === "pass") passes.draw += 1;
        break;
      }
      case "shuffled":
        mixed ||= hidesCinder(es.state, e);
        break;
      case "intent":
        if (act === null && e.actor !== null && (e.actor as number) === acted) {
          row.unshift(acted);
          again = true;
        }
        break;
      case "arrived":
        hp.set(e.enemy as number, e.hp);
        arrives.push({ foe: e.enemy as number, key: String(e.def), came: e.hp, ...seats.takes(e.enemy as number) });
        break;
      case "defeated":
        // Regression (a player by hand, 28 December): the Night Herd, spared, wore a skull and "0", as if it were to be felled.
        if (herdRides && e.how === "fled") {
          felled.set(e.enemy as number, "spared");
          break;
        }
        hp.set(e.enemy as number, 0);
        felled.set(e.enemy as number, !acts.some((a) => a.foe === (e.enemy as number)) ? "before" : e.how === "fled" ? "leaves" : "after");
        break;
      case "turnStarted":
        // The hand is drawn after this, and the pass that follows is the one part of a turn's end a hidden card can change.
        when = "pass";
        left = null;
        beforeDraw = moment();
        heldThen = heldNow();
        toMake = passesNext(ctxOf(es, s));
        givenAway = s.next.noHand === "card";
        opens = mechDraw(es, game.content.tuning.draw);
        own = opens - s.next.draw;
        empties = !mixed && es.enc.piles.window.length + es.enc.piles.unseen.length < opens;
        break;
      default:
        break;
    }
    onBurn(e, "this");
  };
  on = onTurn;
  // The foes act in board order, a block each (core enemy-turn.ts); one just in, and one felled before its turn, have none.
  // One that moves in her turn has its own there, told by its event, and none after it.
  opened = (block) => {
    if (block === "enemyTurn") {
      beforeActs ??= moment();
      byFoes = { ...cameNow(), known: guessed, mixed };
      // What was not to stay in it is put away by now.
      keeps = es.enc.piles.hand.length > 0;
      when = "foes";
      // Its own steps are over, also where nothing was told in the last of them.
      step = s.turn.ending ?? step;
      left = burning = null;
      row = es.enc.enemies.filter((e) => !e.justIn && e.moved !== true && e.hp > 0).map((e) => e.uid as number);
      unseen ||= row.some((uid) => hidden.has(uid));
    } else if (block === "enemyAct") {
      left = null;
      let uid = row.shift();
      while (uid !== undefined && (hp.get(uid) ?? 0) <= 0) uid = row.shift();
      acted = uid ?? null;
      if (uid !== undefined) acts.push((act = { foe: uid, move: again || when === "pass" ? intentNow(es, uid as EnemyUid) : null, ...(when === "foes" ? {} : { during: quick ? "first" : when }), hits: [], drag: 0, boards: null, takes: null, wears: null, loses: [], lights: null, builds: false, rests: null, robs: 0, lets: 0, turns: false, carHolds: holding(ctxOf(es, s), "carHolds", trainTuning(game).hold), casts: [], gives: {}, grows: null }));
      const waits = act === null ? undefined : betsOn(ctxOf(es, s)).find((b) => b.foe === act!.foe && b.waits);
      if (waits !== undefined) act!.bet = waits;
      again = quick = false;
    }
  };
  closed = (block) => {
    if (block === "enemyAct") act = null;
  };
  endTurn(es, payload);
  delete ctx.sees;
  for (const w of cars) if (w.when === "pass") opening[String(w.card)] ??= {};
  // They are in the hand before the pass, so a fight won in it had them back too.
  const returned = beforeDraw === null ? [] : (s.turn.returned ?? []);
  /** Whether something has upgraded a card on this copy since the turn as it stands. */
  const grown = (card: number): { readonly better?: true } => ((es.run.deck[card as CardUid]?.tier ?? 0) > (state.run.deck[card as CardUid]?.tier ?? 0) ? { better: true } : {});
  for (const g of gone) Object.assign(g, { back: returned.includes(g.card) }, grown(g.card));

  const blind = s.blind ?? [];
  const byThen = byFoes ?? { ...cameNow(), known: guessed, mixed };
  // What she is given is what her hand has room for. Regression (a look, 2026-12-24): with ten cards kept against the Devil
  // in the moon, HIGHBALL said 3 cards and none came.
  const given = next.draw + passes.draw;
  // Where Cinders are shuffled into the draw, one that comes up on this copy need not come up: what one of them draws is
  // not counted. Regression (2026-12-24, Clinker's Cap and a hand the Baggage Car kept): "at least 5" was said and 4 came.
  const loose = mixed && flatActs([...boltedOf(game, state.run).flatMap((b) => b.rules), ...Object.values(state.run.deck).flatMap((c) => cardData(game.content.cards[c.card]!)?.coupled.flat() ?? [])]).some((a) => a.do === "on" && hearsOf(a).includes("cinderDrawn"));
  const read = {
    byFoes: byThen,
    byNext: { ...cameNow(), block: byThen.block, draw: drawn.full ? Math.min(given, Math.max(0, drawn.n - own)) : given, energy: next.energy - spared + passes.energy },
    had,
    lit,
    hp: new Map(hp),
    felled,
    daisy: { ...daisy, falls: es.enc.outcome === "loss" },
    heat: s.heat,
    burned,
    cinders: (ashIn(es)?.thrown ?? 0) - thrown,
    drops,
    next: { ...next, back: returned.length, drawn: keeps ? { full: drawn.full, n: loose ? Math.min(drawn.n, opens) : drawn.n, sure: !loose } : null },
    joins,
    fromPile: coupledNow().filter((f) => blind.includes(s.cars[at(f)]!)),
    drag: s.drag,
    sitsOut: es.enc.outcome === null ? heldNow() : heldThen,
    rests,
    beside,
    behind,
    light: es.enc.outcome === null ? moonNow(ctxOf(es, s)) : null,
    won: es.enc.outcome === "victory",
    cars,
    acts,
    misses: es.enc.outcome !== "loss" ? [] : now.flatMap(({ uid, justIn }) => (justIn || acts.some((a) => a.foe === uid) || !findsNone(es, s, uid) ? [] : [uid])),
    cows,
    loses: wrecks,
    arrives: arrives.map((x) => ({ ...x, on: standsOn(s, x.foe) })),
    hires,
    // Regression (a stranger's look, 2026-12-24): of four passes promised it said the two it took to win.
    starts: { hand: starts.hand, passes: es.enc.outcome === null ? starts.passes : Math.max(starts.passes, toMake), dealt: givenAway, after: { hand: !noHandNext(ctxOf(es, s)), passes: passesNext(ctxOf(es, s)) }, keeps: keepsHand(ctxOf(es, s)) },
    worksBoarded: holdsNow(ctxOf(es, s), "worksBoarded"),
    bets: betsOn(ctxOf(es, s)),
    beforeActs: beforeActs ?? moment(),
    beforeDraw: beforeDraw ?? moment(),
    drew: beforeDraw !== null,
    unseen,
    blinded,
    mixed,
    empties,
    gone,
    opening,
  };
  if (es.enc.outcome !== null || !Object.values(s.alight).some((n) => n <= 1)) return { ...read, later: null };

  // The next turn, ended with nothing done in it. Daisy is kept standing, so what the Boiler or a foe takes of her then
  // does not stop it being read.
  const onDraw = turnsOnTheDraw(game, es.state, "", { later: true }) === "all";
  const smoke = new Set(es.enc.enemies.filter((e) => intentHidden(es, e.uid)).map((e) => e.uid));
  for (const e of es.enc.enemies) if (smoke.has(e.uid)) e.intent = null;
  let unknown: Healths | null = null;
  let firesGuessed = false;
  let laterMixed = false;
  const came = new Map<number, number>();
  /** Every carriage that burns up in it has. */
  let burntOut = false;
  closed = () => {};
  opened = (block) => {
    // As in the first turn's end: what comes back to the hand is promised by now, and is in it before anything is drawn.
    if (block === "turnStart") for (const g of gone) if (g.at === "next") Object.assign(g, { back: s.next.hand.includes(g.card) }, grown(g.card));
    if (block !== "enemyTurn") return;
    burntOut = true;
    if (es.enc.enemies.some((e) => e.hp > 0 && !e.justIn && smoke.has(e.uid))) unknown ??= new Map(hp);
  };
  on = (e) => {
    // The Cinders in that hand burn after the carriages, and what hears them is no fire's.
    if (s.turn.ending === "hand") burntOut = true;
    if (byTrain(e) && e.ev === "couple" && s.blind!.includes(e.about?.card as number)) {
      unknown ??= new Map(hp);
      firesGuessed ||= !burntOut;
    }
    if (e.e === "shuffled") laterMixed ||= hidesCinder(es.state, e);
    if (e.e === "hp" && e.unit.unit === "enemy") hp.set(e.unit.uid as number, Math.max(0, e.after));
    if (e.e === "defeated") hp.set(e.enemy as number, 0);
    if (e.e === "arrived") for (const has of [hp, came]) has.set(e.enemy as number, e.hp);
    if (!burntOut) onBurn(e, "next");
  };
  es.run.hp += UNHURT;
  es.run.maxHp += UNHURT;
  burning = null;
  endTurn(es, "");
  return { ...read, later: { hp, came, guessed: unknown, firesGuessed, onDraw, mixed: laterMixed } };
}

/** Whether an act turns on the Cinders in the hand. */
const readsCinders = (a: Act): boolean => a.do === "burn" || (a.do === "discard" && a.what === "cinder") || (a.do === "on" && hearsOf(a).includes("cinderDrawn")) || countsOf(a).includes("cinders");

/** Whether all an act does with a Cinder that comes up is to draw cards for it. */
const drawsFor = (a: Act): boolean => a.do === "on" && hearsOf(a).every((h) => h === "cinderDrawn") && a.then.every((x) => x.do === "draw");

/** Whether an act turns on how many cards come up, or on what is in the hand then. */
const readsDrawn = (a: Act): boolean =>
  (a.do === "on" && hearsOf(a).some((h) => h === "drawn" || h === "drawnPast" || h === "shuffled")) || countsOf(a).some((t) => t === "drawn" || t === "drawnPast" || t === "hand");

/** Whether an act turns on the Cinders that burned with the hand: it hears them, counts them, or counts what they left of her health. */
const readsBurned = (a: Act): boolean => (a.do === "on" && hearsOf(a).includes("burned")) || countsOf(a).some((t) => t === "burnedFight" || t === "health");

/** Whether an act has a carriage do its Play line. */
const givesPlayLines = (a: Act): boolean => a.do === "playLine" || (a.do === "while" && a.what === "bothLines");

/**
 * Whether the next pass may turn on which cards come up: a car coupled then, or a fitting, burns or counts Cinders where
 * one may lie under the cards that come up: in a pile now, on a carriage a foe can send to the discard pile, or thrown
 * there by then, for a draw that shuffles takes them all in. A card that comes up and couples does nothing in any reading (types.ts `blind`), and every other car does the
 * same whatever is drawn. `played`: a card played first, which may bring up Cinders that burn as the turn ends: what turns
 * on their burning is a chance then too. `later`: `state` is a copy whose hand came up already, and whose end is read: the
 * Cinders in that hand are a chance, and what turns on their burning. `empties`: as `Read.empties`, so what hears the shuffle hears it for certain.
 *
 * "draws": nothing turns on it but how many cards come up. Regression (a player, 2026-12-27): with Clinker's Cap on, which
 * draws a card for a Cinder, HIGHBALL said "?" for the 3 its one gun would deal, and the foe's plate 15 for the 12 it was
 * left with, in every fight from the first Cinder on.
 */
function turnsOnTheDraw(game: Game, state: GameState, payload: string, { played = null, later = false, empties = false }: { readonly played?: number | null; readonly later?: boolean; readonly empties?: boolean } = {}): false | "draws" | "all" {
  if (state.screen.screen !== "encounter") return false;
  const { enc } = state.screen;
  const { deck } = state.run;
  const train = enc.mech?.[TRAIN] as unknown as TrainState | undefined;
  const cars = [...Object.values(train?.cars ?? {}), ...(train?.laid ?? []).map((l) => l.card), ...payloadsOf(game).cards(payload)];
  // At its own tier and, for one something may have tuned, upgraded too.
  const sides = cars.flatMap((uid): readonly Act[] => {
    const c = deck[uid as CardUid];
    const def = c === undefined ? undefined : game.content.cards[c.card];
    return (def === undefined ? undefined : cardData(def)?.coupled.slice(tierOf(c!.tier)).flat()) ?? [];
  });
  // The Play side too of each card whose Play line a carriage may do, whichever the train has do so: its own card's, or one played.
  const playSides = [...cars, ...(train?.plays ?? []), ...(played === null ? [] : [played])].flatMap((uid): readonly Act[] => {
    const c = deck[uid as CardUid];
    const def = c === undefined ? undefined : game.content.cards[c.card];
    return (def === undefined ? undefined : cardData(def)?.played.slice(tierOf(c!.tier)).flat()) ?? [];
  });
  const card = played === null ? undefined : deck[played as CardUid];
  const first = card === undefined ? [] : (cardData(game.content.cards[card.card]!)?.played[tierOf(card.tier)] ?? []);
  const own = flatActs([...first, ...sides, ...allPlaceRules(train?.whose).flat(), ...(train?.lasting ?? []).map((l) => l.rule), ...boltedOf(game, state.run, enc.tier).flatMap((b) => b.rules)]);
  const acts = own.some(givesPlayLines) || train?.laid.some((l) => l.lines !== undefined) === true ? [...own, ...flatActs(playSides)] : own;
  if (acts.some((a) => a.do === "discard")) return "all";
  // A pass of the lever's or a card's throws some.
  const throws = parsePayload(payload)?.lever !== "end" || acts.some((a) => a.do === "throw" || a.do === "highball");
  const burns = (later || played !== null) && acts.some(readsBurned);
  if (!burns && !acts.some(readsCinders)) return false;
  if (!throws && ![...(later ? enc.piles.hand.map((h) => h.uid) : []), ...(cars as CardUid[])].some((uid) => isCinder(state, uid)) && !cinderLies(state)) return false;
  return burns || acts.some((a) => (readsCinders(a) && !drawsFor(a)) || (readsDrawn(a) && !(empties && a.do === "on" && hearsOf(a).every((h) => h === "shuffled")))) ? "all" : "draws";
}

/** Whether a Cinder lies in a pile a draw may bring up. */
function cinderLies(state: GameState): boolean {
  if (state.screen.screen !== "encounter") return false;
  const { window, unseen, discard } = state.screen.enc.piles;
  return [...window, ...unseen, ...discard].some((uid) => isCinder(state, uid));
}

/** The most health she can have where it is known only as far as `n`, for nothing heals her inside a fight (shape.ts `NO_STAYING`): that, or what she stands up again with where that may be yet to come. */
const mostOf = (game: Game, state: GameState, n: number): number => Math.max(n, standsUpWith(game, state.run));

/** Whether her health can turn on the cards that come up: something costs her health in the pass after them, or a foe there does as it is hit or falls. */
const turnsHers = (game: Game, state: GameState, played: boolean): boolean =>
  mayDo(game, state, played, ["loseHealth"]) ||
  (state.screen.screen === "encounter" && state.screen.enc.enemies.some((e) => { const own = foeDataOf(game, e.enemy, state.run.difficulty); return own?.pricks !== undefined || own?.herd !== undefined || own?.parting === true; }));

/** Whether anything that may be on the train by the next pass does one of these, or a card just played (`played`). */
function mayDo(game: Game, state: GameState, played: boolean, what: readonly Act["do"][]): boolean {
  const lasting = [...(trainOn(state)?.lasting.map((l) => l.rule) ?? []), ...allPlaceRules(trainOn(state)?.whose).flat()];
  const sides = Object.values(state.run.deck).flatMap((c) => cardData(game.content.cards[c.card]!) ?? []);
  const coupled = sides.flatMap((d) => d.coupled.flat());
  const playSides = sides.flatMap((d) => d.played.flat());
  const cards = played || flatActs([...lasting, ...coupled]).some(givesPlayLines) || trainOn(state)?.laid.some((l) => l.lines !== undefined) === true ? [...coupled, ...playSides] : coupled;
  return flatActs([...lasting, ...boltedOf(game, state.run).flatMap((b) => b.rules), ...cards]).some((a) => what.includes(a.do));
}

/**
 * What ending the turn on `payload` leaves when the player next acts; null off a turn, and for an end the train refuses.
 * It reads `state` and writes nothing.
 */
export const turnAhead = (game: Game, state: GameState, payload: string): TurnAhead | null => aheadOf(game, state, payload, NOTHING_FIRST);

/**
 * Each foe's move after the one it shows, by its uid, its numbers as they stand once this turn is only ended: what the
 * word `seeTwo` lets the player see. A foe gone by then, or one whose move nobody can read then, has none.
 */
export function movesAfter(game: Game, state: GameState): Readonly<Record<string, IntentView>> {
  if (state.screen.screen !== "encounter") return {};
  const here = new Set(state.screen.enc.enemies.map((e) => e.uid));
  const [then] = turnsOn(game, state, 1);
  return Object.fromEntries((then ?? []).flatMap((e) => (e.intent === null || !here.has(e.uid) ? [] : [[String(e.uid), e.intent]])));
}

/** The foes as each of the next turns starts, every one only ended: none past the fight's end. Daisy is kept standing. */
function turnsOn(game: Game, state: GameState, turns: number): (readonly EnemyView[])[] {
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  copy.run.hp += UNHURT;
  copy.run.maxHp += UNHURT;
  const out: (readonly EnemyView[])[] = [];
  for (let i = 0; i < turns; i++) {
    endTurn(encSim({ game, state: copy, log: createLog(false) }), "");
    const then = observe(game, copy).screen;
    if (then.view !== "encounter") break;
    out.push(then.enemies);
  }
  return out;
}

/**
 * The moves of the next turns of each foe that does again what it does (language.ts `again`), by its uid, its numbers as
 * they stand then; null for one nobody can read: in smoke then, or now, when the move it does again is not known. `act`:
 * once a card is played, by core's own key of it.
 */
export function movesAgain(game: Game, state: GameState, act: string | null = null): Readonly<Record<string, readonly (IntentView | null)[]>> {
  const at = act === null ? state : actAhead(game, state, act);
  if (at === null || at.screen.screen !== "encounter") return {};
  const asked = trainOn(at)?.again ?? {};
  const turns = new Map(at.screen.enc.enemies.flatMap((e): readonly (readonly [EnemyUid, number])[] => {
    // What was asked of it before, and is still to come, stands before its order (core `showsNext`).
    const left = Math.floor((e.cursor.first?.length ?? 0) / (foeDataOf(game, e.enemy)?.twice === true ? 2 : 1));
    const n = Math.max(asked[String(e.uid)] ?? 0, left);
    return n === 0 || e.hp <= 0 ? [] : [[e.uid, n]];
  }));
  if (turns.size === 0) return {};
  const now = observe(game, at).screen;
  const read = new Set(now.view === "encounter" ? now.enemies.filter((e) => e.intent !== null).map((e) => e.uid) : []);
  const then = turnsOn(game, at, Math.max(...turns.values()));
  return Object.fromEntries([...turns].map(([uid, n]) => [String(uid), then.slice(0, n).flatMap((foes) => foes.filter((e) => e.uid === uid).map((e) => (read.has(uid) ? e.intent : null)))]));
}

function aheadOf(game: Game, state: GameState, payload: string, before: Before): TurnAhead | null {
  if (state.screen.screen !== "encounter") return null;
  const es = encSim({ game, state, log: createLog(false) });
  if (payloadsOf(game).problem(es, payload) !== null) return null;
  const r = readOn(game, state, payload, 0, before);
  const turns = r.drew && turnsOnTheDraw(game, state, payload, { empties: r.empties });
  const onDraw = turns !== false;
  const all = onDraw || r.later?.onDraw === true ? [r, ...DRAWS.map((d) => readOn(game, state, payload, d, before))] : [r];
  /** The draws this turn's own numbers are held to: this one alone, where only the next turn's hang on what comes up. */
  const reads = onDraw ? all : [r];
  const alike = (of: readonly Read[], f: (x: Read) => unknown): boolean => of.every((x) => f(x) === f(of[0]!));
  const chance = turns === "all" && reads.some((x) => x.mixed);
  const same = (f: (x: Read) => unknown): boolean => !chance && alike(reads, f);
  const wins = r.won && r.blinded === null && same((x) => x.won);
  /**
   * An end that wins past the turn of a foe in smoke, played with each move he may make. Regression (a check of the text,
   * 2026-12-26): over the Drovers a win was told that one of their three moves undoes, by the carriage it takes.
   */
  const ways = wins && r.unseen ? waysToMove(game, state).flatMap((moves) => (onDraw ? [0, ...DRAWS] : [0]).map((d) => readOn(game, state, payload, d, { ...before, moves }))) : [];
  const won = wins && ways.every((x) => x.won && x.blinded === null);
  /** The health each foe may be mended back to in the foes' turn (types.ts `mends`, `sings`), by its uid: what it stood at before that is not the most it can have. */
  const { enemies } = state.screen.enc;
  const mends = enemies.some((e) => foeDataOf(game, e.enemy)?.mends === true);
  const songs = songsToCome(ctxOf(es, trainOn(state)!));
  const full = new Map(enemies.flatMap((e): (readonly [number, number])[] => {
    const own = foeDataOf(game, e.enemy, state.run.difficulty);
    return mends && own?.role === "model" ? [[e.uid as number, e.maxHp]] : songs[String(e.uid)] === true ? [[e.uid as number, own!.sings!.health]] : [];
  }));
  /**
   * A foe's health in a reading: sure, or no more than it is as far as the foes' turn (a hidden act can change what the
   * pass then does), as far as the first card nobody knows coupled (it can fell a foe that a carriage then goes past, or
   * stand in another's place), or as far as the draw (nothing before it turns on what comes up).
   */
  const health = (uid: number, of: (x: Read) => number | undefined): Left => {
    // He falls whatever anybody in smoke does.
    if (won && ways.length > 0 && [...reads, ...ways].every((x) => of(x) === 0)) return { n: 0, sure: true };
    const known = [...(r.unseen && r.beforeActs.hp.get(uid) !== 0 ? [r.beforeActs] : []), ...(r.blinded !== null && r.blinded.hp.get(uid) !== 0 ? [r.blinded] : []), ...(same(of) ? [] : [r.beforeDraw])];
    if (known.length === 0) return { n: of(r)!, sure: true };
    const n = Math.max(full.get(uid) ?? 0, ...known.map((x) => x.hp.get(uid) ?? r.beforeDraw.hp.get(uid) ?? of(r)!));
    // With none left before anything is a chance, it has fallen. Regression (a player by hand, 2026-12-28): "≤0", and no skull.
    return { n, sure: n === 0 };
  };
  /**
   * Hers the same way: a carriage can cost her health in the pass, and a card that works for her is there or is not. Where
   * nothing does, no draw changes it.
   * Regression (a player's look, 2026-12-24): with a Cinder shuffled in, hers was "?" on the turn a bet of 40 stood, and
   * the bet is settled before any card comes up.
   */
  const drawn = (chance && turnsHers(game, state, before.guess !== null)) || !alike(reads, (x) => x.daisy.n);
  const hers = [...(r.unseen ? [r.beforeActs] : []), ...(r.blinded === null ? [] : [r.blinded]), ...(drawn ? [r.beforeDraw] : [])];
  const daisy = hers.length === 0 ? { sure: true } : { n: mostOf(game, state, Math.max(...hers.map((x) => x.daisy))), falls: r.daisy.falls && r.blinded === null && same((x) => x.daisy.falls), sure: false };
  const goes = (uid: number): TurnAhead["foes"][string] => {
    const n = health(uid, (x) => x.hp.get(uid));
    return { ...n, falls: n.sure ? (r.felled.get(uid) ?? null) : null };
  };
  const foes = Object.fromEntries(enemies.filter((e) => e.hp > 0).map((e) => [String(e.uid), goes(e.uid as number)]));
  return {
    gains: gainsOf(reads, turns === "all"),
    works: worksOf(reads, reads.map((_, i) => {
      const copy = cloneState(state);
      redraw(copy, i === 0 ? 0 : DRAWS[i - 1]!);
      return { ...firstWorks(game, copy, payload), ...before.works };
    })),
    lit: r.lit,
    foes,
    daisy: { ...r.daisy, ...daisy, unseen: r.unseen },
    heat: { n: r.heat, sure: !r.unseen && r.blinded === null && same((x) => x.heat) },
    burned: r.burned,
    cinders: { n: r.cinders, sure: !r.unseen && r.blinded === null && same((x) => x.cinders) },
    drops: r.drops,
    next: { ...r.next, drawn: r.next.drawn === null ? null : { ...r.next.drawn, n: Math.min(...reads.map((x) => x.next.drawn?.n ?? 0)), sure: !r.unseen && r.blinded === null && reads.every((x) => x.next.drawn?.sure !== false) && same((x) => x.next.drawn?.n) } },
    fromPile: r.fromPile,
    joins: !r.unseen && r.blinded === null && same((x) => JSON.stringify(x.joins)) ? r.joins : [],
    drag: r.drag,
    sitsOut: r.sitsOut,
    rests: r.rests,
    beside: r.beside,
    behind: !r.unseen && r.blinded === null && same((x) => x.behind) ? r.behind : null,
    light: !r.unseen && r.blinded === null && same((x) => x.light) ? r.light : null,
    won,
    cars: r.cars,
    acts: r.acts,
    misses: r.misses,
    cows: r.cows,
    loses: r.loses,
    arrives: r.arrives.map((x) => {
      const { n, sure, falls } = goes(x.foe);
      return { ...x, hp: sure ? n : x.came, sure, falls };
    }),
    hires: r.hires,
    starts: r.starts,
    worksBoarded: r.worksBoarded,
    bets: r.bets.filter((b) => foes[String(b.foe)]?.sure === true),
    // Where some draw wins the fight and some other does not, the fires are told off one that goes on.
    fire: fireOf(all.find((x) => x.later !== null) ?? r, same, health, (f) => ((turns !== "all" && r.later?.onDraw !== true) || !all.some((x) => x.mixed || x.later?.mixed === true)) && alike(all, f)),
  };
}

/** What several readings all say of one carriage: the kinds whose numbers are the same in each. One that is not is left out, for nobody can say it. */
const shared = (works: readonly (Work | null | undefined)[]): Work =>
  Object.fromEntries(WORK_KINDS.flatMap((kind) => (works[0]?.[kind] !== undefined && works.every((w) => String(w?.[kind]) === String(works[0]![kind])) ? [[kind, works[0][kind]]] : [])));
const orNone = (w: Work): Work | null => (Object.keys(w).length === 0 ? null : w);

/** Each carriage's numbers on the draws an end was played on: `reads`, and what each does first on the same ones (`firsts`). */
function worksOf(reads: readonly Read[], firsts: readonly Works[]): TurnAhead["works"] {
  /** Whether the next turn starts on every draw, with nothing in it that nobody knows. */
  const goesOn = reads.every((r) => r.drew && !r.won && !r.unseen && r.blinded === null);
  return Object.fromEntries(
    [...new Set([...firsts, ...reads.map((r) => r.opening)].flatMap(Object.keys))].map((card) => {
      const now = shared(firsts.map((x) => x[card]));
      if (!goesOn || reads.some((r) => r.opening[card] === undefined)) return [card, { now, then: null }];
      const made = WORK_KINDS.filter((kind) => firsts.some((x) => x[card]?.[kind] !== undefined) || reads.some((r) => r.opening[card]![kind] !== undefined));
      const next = shared(reads.map((r) => Object.fromEntries(made.map((kind) => [kind, r.opening[card]![kind] ?? [0]]))));
      // A kind that is not the same on every draw has no number now, and none for later either.
      const known = made.filter((kind) => now[kind] !== undefined || firsts.every((x) => x[card]?.[kind] === undefined));
      return [card, { now, then: orNone(Object.fromEntries(known.flatMap((kind) => (next[kind] === undefined || String(next[kind]) === String(now[kind]) ? [] : [[kind, next[kind]]])))) }];
    }),
  );
}

/** The same of a play, on each of the draws it was made on. */
const worksInAll = (all: readonly TurnAhead["works"][]): TurnAhead["works"] =>
  Object.fromEntries(Object.keys(all[0]!).map((card) => [card, { now: shared(all.map((x) => x[card]?.now)), then: orNone(shared(all.map((x) => x[card]?.then))) }]));

const CAME = ["damage", "block", "draw", "energy", "heat"] as const;
const each = <T>(of: (k: keyof Came) => T): Readonly<Record<keyof Came, T>> => Object.fromEntries(CAME.map((k) => [k, of(k)])) as Readonly<Record<keyof Came, T>>;
/** What the readings of one end come to, as `Gains` has it: of a draw the few played need not show, nothing is known but, where only the cards that come up turn on it (`all` false), all else. */
function gainsOf(reads: readonly Read[], all: boolean): Gains {
  const chance = (mixed: (r: Read) => boolean): boolean => all && reads.some(mixed);
  const chanceByFoes = chance((r) => r.byFoes.mixed);
  return {
    on: reads.map((r) => ({ had: r.had, foes: each((k) => (chanceByFoes ? 0 : (r.byFoes.known ?? r.byFoes)[k])), next: each((k) => r.byNext[k]) })),
    sure: { foes: !chanceByFoes && reads.every((r) => r.byFoes.known === null), next: !chance((r) => r.mixed) && reads.every((r) => !r.unseen && r.blinded === null), draw: reads.length === 1 || !reads.some((r) => r.mixed) },
  };
}

/**
 * What one end of the turn gives in all, never less than nothing: the Block she gains by the time the foes act, all else by
 * the time she acts again. Regressions: damage was counted no further than the foes' turn, and a Wide open that said 10
 * took 17, for the next turn's pass goes on burning (a player's look, 2026-12-24); it was said as what the pull adds to the
 * turn only ended, and with a fitting that deals damage for the energy left over a HIGHBALL that dealt damage stood as "-4"
 * (a stranger's look, 2026-12-24); and what the Company Town gives a model back was taken off it.
 *
 * Where something nobody can know comes into it (a foe in smoke, a card off the draw pile, a Cinder that may come up), it
 * is so much or more: the least of what is known by the foes' turn and of what the draws played come to.
 *
 * `till`: how far the damage is counted. Against a foe that bets on it, no further than her move, for that is as far as she
 * counts. Regression (a player's look, 2026-12-24): 10 of 40 dealt and Wide open at 30 looked like her bet met, and a third
 * of the 30 came with the next turn's pass. And no further in the dark of a moon: beside a sign that says ×0 a HIGHBALL
 * said 48, which End turn would deal as well, for it came with the next turn's pass under the half moon (another's, the same day).
 */
export function givenBy({ gains: { on, sure } }: TurnAhead, till: "foes" | "next" = "next"): Readonly<Record<keyof Came, Left>> {
  return each((k) => {
    const [by, next] = (["foes", "next"] as const).map((at) => on.map((x) => Math.max(0, x[at][k] - (k === "block" || k === "heat" ? x.had[k] : 0)))) as [number[], number[]];
    if (!sure.foes) return { n: Math.min(...by), sure: false };
    if (k === "damage" && till === "foes") return { n: Math.min(...by), sure: by.every((n) => n === by[0]) };
    const known = (k === "block" || sure.next) && (k !== "draw" || sure.draw) && next.every((n) => n === next[0]);
    return known ? { n: next[0]!, sure: true } : { n: Math.min(...by, ...next), sure: false };
  });
}

/**
 * What the fires come to in a reading: what burns up as this turn ends is sure, and what the next one burns so far as no
 * hidden act, unknown card or draw decides it. `same`, `health`: this turn's (`aheadOf`). `sameLater`: whether every draw
 * says the same of the next turn's end.
 */
function fireOf(r: Read, same: (f: (x: Read) => unknown) => boolean, health: (uid: number, of: (x: Read) => number | undefined) => Left, sameLater: (f: (x: Read) => unknown) => boolean): FireAhead | null {
  if (r.gone.length === 0) return null;
  const { later } = r;
  /** Its health when the player acts after the next turn. */
  const leaves = (uid: number): Left => {
    const n = later!.hp.get(uid)!;
    // Not sure as this turn leaves it, it is no surer a turn later.
    const by = r.hp.has(uid) ? health(uid, (x) => x.hp.get(uid)) : { n, sure: true };
    if (!by.sure) return by;
    const bounds = [...(later!.guessed === null ? [] : [later!.guessed]), ...(sameLater((x) => (x.later?.hp ?? x.hp).get(uid)) ? [] : [r.hp])].map((hp) => hp.get(uid) ?? later!.came.get(uid) ?? n).filter((x) => x > 0);
    return bounds.length === 0 ? { n, sure: true } : { n: Math.max(n, ...bounds), sure: false };
  };
  const foes =
    later === null
      ? null
      : Object.fromEntries(
          [...later.hp.keys()].map((uid) => {
            const n = leaves(uid);
            return [String(uid), { ...n, falls: n.sure && n.n <= 0 }];
          }),
        );
  const gone = r.gone.map((g): Gone => {
    if (g.at === "this") return { ...g, sure: r.blinded === null || r.blinded.acted };
    const fells = (x: Read): string => String(x.gone.find((o) => o.at === "next" && o.card === g.card && o.flatcar === g.flatcar)?.fells);
    return { ...g, fells: g.fells.filter((uid) => foes?.[String(uid)]?.falls === true), sure: !r.unseen && r.blinded === null && later?.firesGuessed !== true && same(fells) };
  });
  return { gone, foes };
}

/** Everyone's health once `events` have happened to `state`. */
function healthAfter(state: GameState, events: readonly GameEvent[]): Moment {
  const hp = new Map(state.screen.screen === "encounter" ? state.screen.enc.enemies.map((e) => [e.uid as number, e.hp]) : []);
  let daisy = state.run.hp;
  for (const e of events) {
    if (e.e === "defeated") hp.set(e.enemy as number, 0);
    if (e.e !== "hp") continue;
    if (e.unit.unit === "player") daisy = Math.max(0, e.after);
    else hp.set(e.unit.uid as number, Math.max(0, e.after));
  }
  return { hp, daisy };
}

/**
 * An act taken on a public copy drawn as `draw` has it, with what it did (`Before`) and whether it drew. `known`: its
 * events, as far as the first card it couples that nobody knows, or foe that joins or does not. `least`: the least energy she is given to have after it,
 * for an end she could not pay. Null where the game refuses it.
 */
function taken(game: Game, state: GameState, draw: Draw, act: string, least = 0): { readonly state: GameState; readonly known: readonly GameEvent[]; readonly before: Before; readonly drew: boolean; readonly hires: readonly Hires[] } | null {
  const copy = cloneState(state);
  redraw(copy, draw);
  const train = trainOn(copy);
  if (train !== null) {
    train.blind = [];
    unseenOn(encSim({ game, state: copy, log: createLog(false) }));
  }
  const a = legalAction(game, copy, act);
  if (a === null) return null;
  const works = a.action.t === "play" ? playWorks(game, cloneState(copy), a.action.card, a.action.target) : {};
  const next = step(game, copy, a.action);
  if (!next.ok) return null;
  const events = flat(next.events);
  // Read off the events and not the train's own `blind`, for a play that ends the fight leaves no train.
  const offPile = new Set(events.flatMap((e) => (e.e === "cardMoved" && (e.from === "window" || e.from === "unseen") ? [e.card as number] : [])));
  const at = events.findIndex((e) => byTrain(e) && ((e.ev === "couple" && offPile.has(e.about?.card as number)) || (e.ev === "hire" && e.about?.card === undefined)));
  const known = at < 0 ? events : events.slice(0, at);
  if (next.state.screen.screen === "encounter") next.state.screen.enc.player.energy = Math.max(least, next.state.screen.enc.player.energy);
  return {
    state: next.state,
    known,
    before: {
      guess: at < 0 ? null : healthAfter(state, known),
      mixed: events.some((e) => e.e === "shuffled" && hidesCinder(next.state, e)),
      works,
    },
    drew: offPile.size > 0,
    hires: events.flatMap((e) => (byTrain(e) && e.ev === "hire" ? [hiresOf(e)] : [])),
  };
}

/** The fight once a card is played or laid in the turn (core's own key of it), on a public copy. Null where the train refuses it. */
export const actAhead = (game: Game, state: GameState, act: string): GameState | null => taken(game, state, 0, act)?.state ?? null;

/** The same reading once an act inside the turn is taken, on a public copy, so a card the act draws is not seen. `least`: as in `taken`. Null where the train refuses the act or the end. */
function afterAct(game: Game, state: GameState, act: string, payload: string, least?: number): TurnAhead | null {
  const next = taken(game, state, 0, `mech:${TRAIN}:${act}`, least);
  return next === null ? null : aheadOf(game, next.state, payload, next.before);
}

/** What ending the turn would leave were a card first laid in it, or a laid one moved (lays.ts). Null where the train refuses either. */
export const layAhead = (game: Game, state: GameState, lay: Lay, payload: string, least?: number): TurnAhead | null => afterAct(game, state, layPayload(lay), payload, least);

/** The same were a laid card first taken back. */
export const liftAhead = (game: Game, state: GameState, card: number, payload: string, least?: number): TurnAhead | null => afterAct(game, state, liftPayload(card), payload, least);

/** The same were a coupled carriage first moved. */
export const moveAhead = (game: Game, state: GameState, move: Lay, payload: string): TurnAhead | null => afterAct(game, state, movePayload(move), payload);

/** What ending the turn would leave were the sight first set on a foe. Null where the train can't reach it, and for an end the train refuses. */
export const aimAhead = (game: Game, state: GameState, foe: number, payload: string): TurnAhead | null => afterAct(game, state, aimPayload(foe), payload);

/** The herd a play spares, off its events: who is sent off once the last of the others has fallen. */
function ridesOff(events: readonly GameEvent[]): ReadonlySet<number> {
  const from = events.findIndex(spares);
  return new Set(from < 0 ? [] : events.slice(from).flatMap((e) => (e.e === "defeated" && e.how === "fled" ? [e.enemy as number] : [])));
}

/** The end of a fight a play ends: every foe that stood is down before it can act, or Daisy is. */
function over(state: GameState, stood: readonly number[], hp: number): TurnAhead {
  const falls = hp <= 0;
  const s = trainOn(state);
  return {
    gains: { on: [{ had: { block: 0, heat: 0 }, foes: each(() => 0), next: each(() => 0) }], sure: { foes: true, next: true, draw: true } },
    works: {},
    lit: 0,
    foes: falls ? {} : Object.fromEntries(stood.map((uid) => [String(uid), { n: 0, sure: true, falls: "before" as const }])),
    daisy: { n: falls ? 0 : state.run.hp, sure: true, falls, stands: null, unseen: false, hits: 0, none: 0, blocked: 0, byCars: 0, boiler: 0, cinders: 0, own: 0 },
    heat: { n: s?.heat ?? 0, sure: true },
    burned: 0,
    cinders: { n: 0, sure: true },
    drops: 0,
    next: { draw: 0, energy: 0, block: 0, back: 0, drawn: null },
    fromPile: [],
    joins: [],
    drag: s?.drag ?? 0,
    sitsOut: [],
    rests: [],
    beside: null,
    behind: null,
    light: null,
    won: !falls,
    cars: [],
    acts: [],
    misses: [],
    cows: [],
    loses: [],
    arrives: [],
    hires: [],
    starts: AS_EVER,
    worksBoarded: false,
    bets: [],
    fire: null,
  };
}

/** The train of a fight on a public copy, or null off one. */
const trainOn = (state: GameState): TrainState | null => (state.screen.screen === "encounter" ? ((state.screen.enc.mech?.[TRAIN] ?? null) as unknown as TrainState | null) : null);

/** The flatcar a foe stands on, or null. */
const standsOn = (s: TrainState | null, foe: number): number | null => Number(Object.keys(s?.boarders ?? {}).find((k) => s!.boarders[k] === foe) ?? 0) || null;

/** Every event of a log, in order, out of its blocks. */
const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/**
 * What a play did, off its events: the health it took of each foe and what it left, and Daisy's Block. `guessed`: the
 * events stop where it coupled a card nobody knows, and what that card does may change all it does after. So a foe still
 * standing there is left with this or less, and she with other Block.
 */
function playedNow(state: GameState, events: readonly GameEvent[], guessed: boolean): PlayNow {
  const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
  const foes: Record<string, { took: number; n: number; sure: boolean }> = {};
  const had = enc?.player.block ?? 0;
  let block = had;
  if (guessed) for (const e of enc?.enemies ?? []) if (e.hp > 0) foes[String(e.uid)] = { took: 0, n: e.hp, sure: false };
  for (const x of events) {
    // A hit for nothing is one all the same. Regression (a player's look, 2026-12-24): a card held over a foe that nothing
    // hits this turn had the frame and the arrow of any other, and no number.
    if (x.e === "hit" && x.target.unit === "enemy") {
      const { uid } = x.target;
      foes[String(uid)] ??= { took: 0, n: enc?.enemies.find((e) => e.uid === uid)?.hp ?? 0, sure: !guessed };
    } else if (x.e === "hp" && x.unit.unit === "enemy") {
      const f = (foes[String(x.unit.uid)] ??= { took: 0, n: 0, sure: !guessed });
      f.took -= x.delta;
      f.n = Math.max(0, x.after);
    } else if (x.e === "block" && x.unit.unit === "player") block = x.after;
  }
  return { foes, block: { n: block, gained: block - had, sure: !guessed } };
}

/**
 * What a card played now does, and what ending the turn on `payload` would leave after it: `play` is the play's key, a
 * card held over the foe or the ground it would be played at. A foe the play itself fells is one that falls before it can
 * act. Read on public copies: where the play draws, a number that is not the same on every one is not sure; a card it
 * couples off the draw pile does nothing here, for nobody knows which it will be (types.ts `blind`), and no number is sure
 * that it could change. `least`: as in `taken`. Null for a play or an end the game refuses, and for a play that leaves a choice open. Regression (a player's run, 2026-12-22): a
 * card held over a carriage showed what it would leave everyone with, and the same card held over a foe showed nothing.
 */
export function playAhead(game: Game, state: GameState, play: string, payload: string, least?: number): PlayAhead | null {
  if (state.screen.screen !== "encounter") return null;
  const { enemies } = state.screen.enc;
  const stood = enemies.filter((e) => e.hp > 0).map((e) => e.uid as number);
  const read = (draw: Draw): { readonly turn: PlayAhead; readonly drew: boolean; readonly mixed: boolean } | null => {
    const next = taken(game, state, draw, play, least);
    if (next === null) return null;
    const { state: after, before, drew } = next;
    const { mixed, guess } = before;
    const now = playedNow(state, next.known, guess !== null);
    /** A foe the copy no longer has after the play: felled by it, or, past a card nobody knows, perhaps not. */
    const rides = ridesOff(next.known);
    const fallen = (uid: number): TurnAhead["foes"][string] => {
      if (rides.has(uid)) return { n: now.foes[String(uid)]?.n ?? enemies.find((e) => (e.uid as number) === uid)!.hp, sure: true, falls: "spared" };
      const n = guess?.hp.get(uid) ?? 0;
      return n === 0 ? { n, sure: true, falls: "before" } : { n, sure: false, falls: null };
    };
    const foesOf = (uids: readonly number[]): TurnAhead["foes"] => Object.fromEntries(uids.map((uid) => [String(uid), fallen(uid)]));
    const enc = after.screen.screen === "encounter" && after.screen.enc.outcome === null ? after.screen.enc : null;
    if (enc === null) {
      const ends = over(state, stood, after.run.hp);
      if (guess === null) return { turn: { ...ends, ...(rides.size === 0 ? {} : { foes: foesOf(stood) }), now }, drew, mixed };
      const daisy = { ...ends.daisy, n: mostOf(game, state, guess.daisy), sure: false, falls: false };
      return { turn: { ...ends, foes: foesOf(stood), daisy, heat: { ...ends.heat, sure: false }, won: false, now }, drew, mixed };
    }
    const turn = aheadOf(game, after, payload, before);
    if (turn === null) return null;
    const up = new Set(enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number));
    const fell = foesOf(stood.filter((uid) => !up.has(uid)));
    // Who came in by the play itself: what one it fells becomes, or the next of a pack, which it may have felled too.
    const seats = seatsTaken();
    const came = next.known.flatMap((e): TurnAhead["arrives"] => {
      if (e.e === "mech" && e.by === TRAIN && e.ev === "leaps") seats.frees(e.about!.foe as number);
      if (e.e !== "arrived") return [];
      const foe = e.enemy as number;
      const { n: hp, sure, falls } = turn.foes[String(foe)] ?? fallen(foe);
      return [{ foe, key: String(e.def), came: e.hp, hp, sure, falls, on: standsOn(trainOn(after), foe), ...seats.takes(foe) }];
    });
    const arrives = [...came, ...turn.arrives.map((x) => (x.inPlaceOf === undefined ? x : { ...x, inPlaceOf: seats.first(x.inPlaceOf) }))];
    return { turn: { ...turn, foes: { ...fell, ...turn.foes }, arrives, hires: [...next.hires, ...turn.hires], now }, drew, mixed };
  };
  const first = read(0);
  if (first === null || !first.drew) return first?.turn ?? null;
  const reads = [first, ...DRAWS.map(read)].flatMap((r) => r ?? []);
  const chance = reads.some((r) => r.mixed);
  const all = reads.map((r) => r.turn);
  const t = first.turn;
  const counted = chance && turnsOnTheDraw(game, state, payload, { played: Number(/^play:(\d+)/.exec(play)?.[1]) }) === "all";
  // The Cinders that came up on the draws played and felled her need not come up: then she stands, and the train makes its
  // next pass. Regression (2026-12-24, any-train's 561): every draw played felled her, and the foe's health was told as sure.
  const spares = chance && all.some((x) => x.daisy.falls);
  const same = (f: (x: PlayAhead) => unknown): boolean => !counted && !spares && all.every((x) => f(x) === f(t));
  /** A number every draw gives the same, or the most any gives; where the few draws played need not show the most there is, no less than `now`. */
  const most = (f: (x: PlayAhead) => Left | undefined, now = 0): Left => {
    const n = f(t)!;
    return same((x) => f(x)?.n) ? n : { n: Math.max(...(counted ? [now] : []), ...all.map((x) => f(x)?.n ?? 0)), sure: false };
  };
  const hpOf = (uid: string): number => enemies.find((e) => String(e.uid) === uid)?.hp ?? 0;
  // A Cinder that comes up burns her as the turn ends, whatever else it does.
  const hers = most((x) => x.daisy, state.run.hp);
  const spared = chance ? { n: Math.max(hers.n, standsUpWith(game, state.run), ...all.map((x) => x.daisy.n + x.daisy.cinders)), sure: false } : hers;
  /** The cards her next turn draws to a hand she keeps: a Cinder the play may bring up burns there, and leaves its room to one more. */
  const { drawn } = t.next;
  const ups = all.flatMap((x) => (x.next.drawn === null ? [] : [x.next.drawn.n - x.burned]));
  const { fire } = t;
  /** A carriage that burns up, off every draw: this turn's is sure where each has it go alike, from the same place. Its card comes back where the fight goes on, though a draw that wins first has no turn for it to come back in. */
  const burnsOn = (g: Gone): Gone => {
    const on = all.map((x) => x.fire?.gone.find((o) => o.at === g.at && o.card === g.card));
    return { ...g, back: on.some((o) => o?.back === true), sure: g.at === "this" && g.sure && on.every((o) => o?.flatcar === g.flatcar && String(o.fells) === String(g.fells)) };
  };
  return {
    ...t,
    // Each draw of the play with every draw of the end after it, so that two ends are held against each other on the same ones.
    gains: {
      on: all.flatMap((x) => Array.from({ length: DRAWS.length + 1 }, (_, i) => x.gains.on[i % x.gains.on.length]!)),
      sure: { foes: !counted && !spares && all.every((x) => x.gains.sure.foes), next: !counted && !spares && all.every((x) => x.gains.sure.next), draw: !chance && all.every((x) => x.gains.sure.draw) },
    },
    works: worksInAll(all.map((x) => x.works)),
    foes: Object.fromEntries(Object.entries(t.foes).map(([uid, f]) => [uid, same((x) => x.foes[uid]?.falls) ? { ...f, ...most((x) => x.foes[uid], hpOf(uid)) } : { ...most((x) => x.foes[uid], hpOf(uid)), sure: false, falls: null }])),
    arrives: t.arrives.map((a) => (same((x) => JSON.stringify(x.arrives.find((o) => o.foe === a.foe))) ? a : { ...a, hp: a.came, sure: false, falls: null })),
    behind: same((x) => x.behind) ? t.behind : null,
    daisy: { ...t.daisy, ...spared, falls: t.daisy.falls && !chance && same((x) => x.daisy.falls) },
    next: { ...t.next, drawn: drawn === null || (drawn.sure && same((x) => x.next.drawn?.n) && !cinderLies(state)) ? drawn : { ...drawn, n: Math.max(0, Math.min(...ups)), sure: false } },
    heat: { ...t.heat, sure: t.heat.sure && same((x) => x.heat.n) },
    cinders: { ...t.cinders, sure: t.cinders.sure && same((x) => x.cinders.n) },
    fire: fire === null || same((x) => JSON.stringify(x.fire)) ? fire : { gone: fire.gone.map(burnsOn), foes: fire.foes === null ? null : Object.fromEntries(Object.entries(fire.foes).map(([uid]) => [uid, { ...most((x) => x.fire?.foes?.[uid], hpOf(uid)), sure: false, falls: false }])) },
    now: {
      // One hit on some draws alone is among them, for it may be. Not sure, it is hit for this much or more.
      foes: Object.fromEntries([...new Set(all.flatMap((x) => Object.keys(x.now.foes)))].map((uid) => {
        const each = all.map((x) => x.now.foes[uid] ?? { took: 0, n: hpOf(uid), sure: true });
        if (each[0]!.sure && same((x) => x.now.foes[uid]?.n)) return [uid, each[0]!];
        return [uid, counted ? { took: 0, n: hpOf(uid), sure: false } : { took: Math.min(...each.map((f) => f.took)), n: Math.max(...each.map((f) => f.n)), sure: false }];
      })),
      block: { ...t.now.block, sure: t.now.block.sure && same((x) => x.now.block.n) },
    },
  };
}
