// What a fork's player records of one run or fight (T4 unit forks, 2026-12-19; bible/forks.json; players/forks.ts plays
// them and measures.ts reads only these records). Everything is played through the engine's own `step`; the player
// decides from the observation and its public sample. Plain JSON, so a record crosses a thread as it is.
//
// What a record holds:
//   - a fight: its key, act and tier; won, or run to the turn cap; health in and out; inks chosen and given, and the turn
//     of the first chosen; Bites, quiet turns and quiet turns bitten (a quiet turn: Bold rises at its end, or would have
//     with no Bite: the same end of the turn stepped again on a copy, LN2073); Bold's rises; turns among the first three
//     with no card to play; whether a turn of the first four was short of sources (none laid, none in the hand, fewer on
//     the floor than the turn's number); turns with a follower, and those whose orders differ from the orders the game
//     proposed; the damage dealt to foes by each card played, at her turn's end, and in the hunt's turn (a guard's power
//     back on a kin); the keepsakes held;
//   - a run: its result, its fights, the same fights played again from the same start by another player or without a
//     keepsake or the last card taken (`shadows`), each choice between fights where an upgrade and a new card were both
//     offered and which was taken, the deck's cards and its sources by colour as it ended, and its keepsakes;
//   - a fight in the routes measure's shape (`dummy`): the damage dealt each turn, read to the late window's end.

import type { Action, CaseId, Difficulty, Game, GameEvent, GameState, LegalAction, LogEntry, Observation, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, cardId, cloneState, contentHash, createLog, encSim, finishEndedEncounters, initialRun, legalAction, newRun, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot, Decision } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, publicModel } from "../../../packages/sim/src/index.ts";
import { playOut as labPlayOut } from "../../../packages/discover/src/lab.ts";
import { BASIC, FIGHTS } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { fallOf } from "../mechanics/state.ts";
import type { Colour, FallPayload, Order } from "../mechanics/types.ts";
import { FALL, FALL_EV, INK, INK_EV, parsePayload, payloadText } from "../mechanics/types.ts";

// ---- the records ----------------------------------------------------------------------------------------------------

export type Tier = "normal" | "elite" | "boss";

/** Damage dealt to foes: by each card played (its key), at her turn's end (strikes, the Bite, the floor's own), and in the hunt's turn (guards). */
export type Dealt = { total: number; turnEnd: number; hunt: number; cards: Record<string, number> };

export type FightRecord = {
  /** What it was played for (the population's part): "run", "greedy", "never-strikes", "without:hollow-stone", a deck's name. */
  readonly tag: string;
  readonly player: string;
  /** The fight's key (content/keys.ts FIGHTS), or its case id where the key is not known. */
  readonly fight: string;
  readonly act: number;
  readonly tier: Tier;
  readonly seed: number;
  /** Its place among the run's fights (0 for a fight played alone): a shadow and the fight it plays again share it. */
  readonly at: number;
  readonly won: boolean;
  /** Not over by `TURN_CAP` turns: counted lost. */
  readonly capped: boolean;
  readonly turns: number;
  readonly hpStart: number;
  /** Health as the fight ended; 0 for a fight lost. */
  readonly hpEnd: number;
  /** Inks chosen in the payload, and the first ink given by the game (`INK_EV.given`). */
  readonly inks: number;
  readonly given: number;
  /** The turn of the first ink chosen, or 0 for none. */
  readonly firstInkTurn: number;
  readonly bites: number;
  /** Turns whose end raised Bold or would have with no Bite (LN2073), and of them the turns bitten (by her or by rule). */
  readonly quiet: number;
  readonly quietBitten: number;
  /** Bold's rises. */
  readonly bold: number;
  /** Turns among the first three that began with no card she could play (F11). */
  readonly nothingEarly: number;
  /** A turn of the first four ended short of sources: none laid, none in the hand, fewer on the floor than its number (F11, LN2069). */
  readonly shortOfSources: boolean;
  /** Turns that ended with a follower on her floor, and of them those whose orders differ from the game's proposal (F1). */
  readonly orderTurns: number;
  readonly ordersDiffer: number;
  readonly dealt: Dealt;
  /** Keepsakes held, by key. */
  readonly keepsakes: readonly string[];
};

/** A choice between fights where an upgrade and a new card were both offered (F10): which way the player went. */
export type OfferRecord = { readonly act: number; readonly took: "upgrade" | "card" | "neither" };

export type RunRecord = {
  readonly tag: string;
  readonly seed: number;
  readonly player: string;
  readonly result: "won" | "lost" | "capped";
  readonly act: number;
  readonly fights: readonly FightRecord[];
  /** The run's fights played again from the same start: by another player, or without a keepsake or the last card taken. */
  readonly shadows: readonly FightRecord[];
  readonly offers: readonly OfferRecord[];
  /** The deck's cards as the run ended, by key. */
  readonly deck: readonly string[];
  /** Source cards in the deck as it ended, by colour (a seam counts in each of its colours). */
  readonly sources: Readonly<Record<Colour, number>>;
  readonly keepsakes: readonly string[];
};

/** A fight in the routes measure's shape: damage dealt each turn (index 0 is turn 1), read to the late window's end. */
export type DummyRecord = { readonly tag: string; readonly deck: string; readonly seed: number; readonly fight: string; readonly dealt: readonly number[]; readonly turns: number };

// ---- reading the engine ---------------------------------------------------------------------------------------------

/** A fight not over by this turn counts as lost and run to the cap (synthesis 15.4 reads the cap at 40). */
export const TURN_CAP = 40;

/** Decisions before a fight is called capped whatever its turn: a guard against a card that loops. */
const DECISION_CAP = TURN_CAP * 120;

/** Decisions before a run is called capped, whatever its screen. */
const RUN_DECISION_CAP = 60_000;

const fail = (why: string): never => {
  throw new Error(why);
};

/** A content id back to its key (data.ts `idOf` turns dashes to underscores; every key of the pack is dashes). */
export const keyOf = (id: string): string => id.replaceAll("_", "-");

/** Each fight's key by the case id the pack gives it (`idOf`). */
const FIGHT_BY_ID: ReadonlyMap<string, (typeof FIGHTS)[number]> = new Map(FIGHTS.map((f) => [idOf(f.key), f]));
export const fightOfCase = (id: string): (typeof FIGHTS)[number] | undefined => FIGHT_BY_ID.get(id);

const tierOf = (game: Game, caseId: string): Tier => {
  const t = fightOfCase(caseId)?.tier ?? (caseDef(game.content, caseId as CaseId).tier as string);
  return t === "boss" || t === "elite" ? t : "normal";
};

const said = (e: GameEvent, by: string, ev: string): e is Extract<GameEvent, { e: "mech" }> => e.e === "mech" && e.by === by && e.ev === ev;
const countSaid = (events: readonly GameEvent[], by: string, ev: string): number => events.filter((e) => said(e, by, ev)).length;

/** Damage to foes in a step's log, split by where it stands: inside the hunt's turn (`enemyTurn`) or outside it. */
export function damageSplit(entries: readonly LogEntry[]): { readonly own: number; readonly hunt: number } {
  let own = 0;
  let hunt = 0;
  const walk = (xs: readonly LogEntry[], inHunt: boolean): void => {
    for (const x of xs) {
      if ("block" in x) walk(x.children, inHunt || x.block === "enemyTurn");
      else if (x.e === "hp" && x.unit.unit === "enemy" && x.delta < 0) {
        if (inHunt) hunt -= x.delta;
        else own -= x.delta;
      }
    }
  };
  walk(entries, false);
  return { own, hunt };
}

function endedIn(events: readonly GameEvent[]): "victory" | "loss" | null {
  const e = events.find((x): x is Extract<GameEvent, { e: "encounterEnded" }> => x.e === "encounterEnded");
  return e === undefined ? null : e.result;
}

/** A card's kind by its key (source, follower or trick), or null for a card the fall does not know. */
const kindOfCard = (game: Game, id: string): string | null => cardOf(game, cardId(id))?.kind ?? null;

/** The orders of a payload as a set a follower's wait does not change ("a follower not named waits"). */
const ordersKey = (orders: readonly Order[]): string =>
  orders
    .filter((o) => o.kind !== "w")
    .map((o) => `${o.follower}:${o.kind}${o.guards === undefined ? "" : `>${o.guards}`}`)
    .sort()
    .join(",");

const payloadOf = (text: string): FallPayload | null => {
  const p = parsePayload(text);
  return "refused" in p ? null : p;
};

// ---- the seat ---------------------------------------------------------------------------------------------------------

/** Who plays and on what: `game` is the rules the fight is stepped under, `bot` the player. */
export type Seat = { readonly game: Game; readonly bot: Bot; readonly name: string };

/** A player's decision on the true state, made from the observation and the public sample; refused when not legal. */
function decided(seat: Seat, state: GameState, obs: Observation): LegalAction {
  const d = seat.bot.decide(obs, publicModel(seat.game, state));
  return legalAction(seat.game, state, d.key) ?? fail(`${seat.bot.name} chose ${d.key}, which is not legal on ${state.screen.screen}`);
}

/**
 * A player whose every end of the turn is changed by `rule` (the never-striking player's strikes made waits; the no-ink
 * player's ink struck): the searching player decides, and the rule changes what it sent. Where the changed end is not
 * legal, the player's own stands.
 */
export class RuledBot implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  private readonly rule: (p: FallPayload) => FallPayload;
  constructor(inner: Bot, name: string, rule: (p: FallPayload) => FallPayload) {
    this.inner = inner;
    this.name = name;
    this.rule = rule;
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: ReturnType<typeof publicModel>): Decision {
    const d = this.inner.decide(obs, model);
    if (!d.key.startsWith("endTurn:")) return d;
    const p = payloadOf(d.key.slice("endTurn:".length));
    if (p === null) return d;
    const key = `endTurn:${payloadText(this.rule(p))}`;
    return legalAction(model.game, ruledTruth(obs, model), key) === null ? d : { ...d, key: key as Decision["key"] };
  }
}

/**
 * The truth a ruled end of the turn is checked on: the public sample's first, which holds what the payload names (the
 * floor, the hand and the foes are public; only the deck's order is sampled).
 */
const ruledTruth = (_obs: Observation, model: ReturnType<typeof publicModel>): GameState => model.sample(0);

/** The never-striking player's rule: every strike waits, and no Bite (synthesis 15.4: no strike and no damage card). */
export const neverStrikes = (p: FallPayload): FallPayload => ({ ...p, orders: p.orders.map((o) => (o.kind === "s" ? { follower: o.follower, kind: "w" } : o)), bite: false });
/** The no-ink player's rule: she never chooses to ink (the first ink, where the game gives it, still comes). */
export const noInk = (p: FallPayload): FallPayload => ({ ...p, ink: false });

// ---- a fight's start --------------------------------------------------------------------------------------------------

export type FightSetup = {
  readonly fight: string;
  /** The deck by card key. */
  readonly deck: readonly string[];
  readonly hp: number;
  readonly maxHp: number;
  /** Keepsakes held, by key. */
  readonly keepsakes?: readonly string[];
  /** The run seed: the fight's shuffles and rolls are keyed by it. */
  readonly seed: number;
  readonly difficulty?: Difficulty;
};

const hashes = new WeakMap<Game["content"], string>();
const hashOf = (game: Game): string => {
  let h = hashes.get(game.content);
  if (h === undefined) hashes.set(game.content, (h = contentHash(game.content)));
  return h;
};

/** A fight's first state: the deck at tier 0 and the keepsakes held, as a run's stops would leave them, in the fight's act. */
export function fightStart(game: Game, f: FightSetup): GameState {
  const caseId = idOf(f.fight) as CaseId;
  const run = initialRun(game, {
    seed: seed(f.seed), difficulty: f.difficulty ?? "hard", forced: {}, deck: f.deck.map((k) => ({ card: cardId(idOf(k)), upgraded: false, tier: 0 })),
    hp: f.hp, gold: 0, relics: (f.keepsakes ?? []).map((k) => relicId(idOf(k))), flags: [],
  });
  run.act = caseDef(game.content, caseId).act;
  run.maxHp = f.maxHp;
  run.hp = f.hp;
  const state: GameState = { schema: SCHEMA, contentHash: hashOf(game), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId, soured: false, street: null });
  finishEndedEncounters(sim);
  return state;
}

// ---- a fight ----------------------------------------------------------------------------------------------------------

export type FightMeta = { readonly tag: string; readonly seed: number; readonly at?: number };

type Track = {
  inks: number;
  given: number;
  firstInkTurn: number;
  bites: number;
  quiet: number;
  quietBitten: number;
  bold: number;
  nothingEarly: number;
  shortOfSources: boolean;
  orderTurns: number;
  ordersDiffer: number;
  dealt: Dealt;
};

/** At the end of a turn: whether it was short of sources (none laid, none in the hand, fewer on the floor than its number). */
function shortAt(game: Game, state: GameState): boolean {
  if (state.screen.screen !== "encounter") return false;
  const enc = state.screen.enc;
  const f = fallOf(encSim({ game, state, log: createLog(false) }));
  if (f === null || f.laid) return false;
  const inHand = enc.piles.hand.some((c) => kindOfCard(game, state.run.deck[c.uid]?.card as string) === "source");
  return !inHand && f.sources.length < enc.turn;
}

/** Whether the turn's end the player sent names orders other than the game's proposal, on a floor with a follower; null with none. */
export function differs(game: Game, state: GameState, chosen: FallPayload): boolean | null {
  const es = encSim({ game, state, log: createLog(false) });
  const f = fallOf(es);
  if (f === null || f.followers.length === 0) return null;
  const first = fallEndTurn.menu(es)[0];
  const proposed = first === undefined ? null : payloadOf(first);
  return proposed === null ? null : ordersKey(proposed.orders) !== ordersKey(chosen.orders);
}

/** Whether the same end of the turn with no Bite raises Bold: stepped again on a copy. */
function boldWithoutBite(game: Game, state: GameState, chosen: FallPayload): boolean {
  const r = step(game, cloneState(state), { t: "endTurn", payload: payloadText({ ...chosen, bite: false }) }, { events: true });
  return r.ok && countSaid(flat(r.events), FALL, FALL_EV.bold) > 0;
}

/**
 * An end of the turn as LN2073 reads it: `quiet` when Bold rose at its end, `bitten` when a Bite held Bold off (hers,
 * when the same end with no Bite raises Bold; or the game's by rule under F13's byRule, whose payload holds none), and
 * `none` otherwise. `state` is the state the end was sent on, `events` what its step did.
 */
export function quietOf(game: Game, state: GameState, chosen: FallPayload | null, events: readonly GameEvent[]): "quiet" | "bitten" | "none" {
  if (countSaid(events, FALL, FALL_EV.bold) > 0) return "quiet";
  if (countSaid(events, FALL, FALL_EV.bite) === 0) return "none";
  return chosen === null || !chosen.bite || boldWithoutBite(game, state, chosen) ? "bitten" : "none";
}

/**
 * Plays one fight from `start` to its end with the seat's player, recording; returns the record and the state after. A
 * fight not over by `TURN_CAP` is counted lost and capped.
 */
export function playFight(seat: Seat, start: GameState, meta: FightMeta): { readonly record: FightRecord; readonly end: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("playFight: the start is not a fight");
  const { game } = seat;
  const caseId = start.screen.enc.caseId as string;
  const def = caseDef(game.content, caseId as CaseId);
  const t: Track = { inks: 0, given: 0, firstInkTurn: 0, bites: 0, quiet: 0, quietBitten: 0, bold: 0, nothingEarly: 0, shortOfSources: false, orderTurns: 0, ordersDiffer: 0, dealt: { total: 0, turnEnd: 0, hunt: 0, cards: {} } };
  const record = (won: boolean, capped: boolean, hpEnd: number, turns: number): FightRecord => ({
    tag: meta.tag, player: seat.name, fight: fightOfCase(caseId)?.key ?? caseId, act: def.act, tier: tierOf(game, caseId), seed: meta.seed, at: meta.at ?? 0,
    won, capped, turns, hpStart: start.run.hp, hpEnd, ...t, keepsakes: (start.run.relics as readonly string[]).map(keyOf),
  });
  seat.bot.reset();
  let state = start;
  let turnNo = 0;
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`playFight: the fight left its screen with no end (${state.screen.screen})`);
    const enc = state.screen.enc;
    if (enc.turn > TURN_CAP) return { record: record(false, true, 0, enc.turn), end: state };
    const obs = observe(game, state);
    if (enc.turn !== turnNo && enc.pending === null) {
      turnNo = enc.turn;
      if (turnNo <= 3 && !obs.legal.some((l) => l.action.t === "play")) t.nothingEarly++;
    }
    const legal = decided(seat, state, obs);
    const a: Action = legal.action;
    const ending = a.t === "endTurn" && enc.pending === null;
    const chosen = ending ? payloadOf(a.payload) : null;
    if (chosen !== null) {
      if (turnNo <= 4 && shortAt(game, state)) t.shortOfSources = true;
      const d = differs(game, state, chosen);
      if (d !== null) {
        t.orderTurns++;
        if (d) t.ordersDiffer++;
      }
      if (chosen.ink) {
        t.inks++;
        if (t.firstInkTurn === 0) t.firstInkTurn = turnNo;
      }
    }
    const r = step(game, state, a, { events: true });
    if (!r.ok) throw new Error(`playFight: a legal action was rejected (${legal.key})`);
    const events = flat(r.events);
    // A Bite in an end of the turn is hers (the payload's) or the game's by rule (F13 byRule): either holds Bold off.
    const bit = countSaid(events, FALL, FALL_EV.bite);
    const rose = countSaid(events, FALL, FALL_EV.bold);
    t.bites += bit;
    t.bold += rose;
    t.given += countSaid(events, INK, INK_EV.given);
    if (ending) {
      const q = quietOf(game, state, chosen, events);
      if (q !== "none") t.quiet++;
      if (q === "bitten") t.quietBitten++;
    }
    const split = damageSplit(r.events);
    t.dealt.total += split.own + split.hunt;
    t.dealt.hunt += split.hunt;
    if (a.t === "play") {
      const key = keyOf((state.run.deck[a.card]?.card as string | undefined) ?? "?");
      if (split.own > 0) t.dealt.cards[key] = (t.dealt.cards[key] ?? 0) + split.own;
    } else t.dealt.turnEnd += split.own;
    const ended = endedIn(events);
    if (ended !== null) return { record: record(ended === "victory", false, ended === "victory" ? hpAfterFight(events, state.run.hp) : 0, enc.turn), end: r.state };
    state = r.state;
  }
  return { record: record(false, true, 0, turnNo), end: state };
}

// ---- whole runs -------------------------------------------------------------------------------------------------------

/** The run's fights played again from the same start (`RunRecord.shadows`). */
export type Shadow =
  /** By another seat: the greedy player (F1), the never-striking player (F3, F13). */
  | { readonly kind: "seat"; readonly tag: string; readonly seat: Seat }
  /** Without each of these keepsakes held, and without the last card taken since the fight before (F14, LN139). */
  | { readonly kind: "without"; readonly keepsakes: readonly string[]; readonly card: boolean };

export type RunPlan = {
  readonly difficulty: Difficulty;
  readonly shadows: readonly Shadow[];
  /** Plays the deck by these card keys in place of the starter (F8's deck shapes). */
  readonly starter?: readonly string[];
};

export type RunMeta = { readonly tag: string };

const isBasic = (id: string): boolean => (Object.values(BASIC) as string[]).map(idOf).includes(id);

/** The cards a step gained for good (no basic: the button and the setting move basics), by uid. */
const gainedIn = (events: readonly GameEvent[]): number[] =>
  events.flatMap((e) => (e.e === "cardGained" && e.lifetime === "run" && !isBasic(e.def as string) ? [e.card as number] : []));

type Way = "upgrade" | "card" | null;

/** What an act between fights leads to: an upgrade, a new card, or neither, read through two steps on copies. */
function wayOf(game: Game, state: GameState, a: Action, depth: number): Way {
  if (a.t === "upgrade" || (a.t === "offDuty" && a.what === "study")) return "upgrade";
  if (a.t === "takeCard" || a.t === "buyCard") return "card";
  if (a.t !== "mech" || depth === 0) return null;
  const r = step(game, cloneState(state), a, { events: true });
  if (!r.ok) return null;
  const events = flat(r.events);
  if (events.some((e) => e.e === "cardUpgraded")) return "upgrade";
  if (gainedIn(events).length > 0) return "card";
  if (r.state.screen.screen === "encounter" || r.state.screen.screen === "over") return null;
  const next = observe(game, r.state).legal.map((l) => wayOf(game, r.state, l.action, depth - 1));
  return next.includes("upgrade") ? "upgrade" : next.includes("card") ? "card" : null;
}

/** Where an upgrade and a new card are both offered: the ways the legal acts lead to; null when not both. */
function bothOffered(game: Game, state: GameState, legal: readonly LegalAction[]): Map<string, Way> | null {
  if (!legal.some((l) => l.action.t === "upgrade" || l.action.t === "offDuty" || l.action.t === "takeCard" || l.action.t === "buyCard" || l.action.t === "mech")) return null;
  const ways = new Map(legal.map((l) => [l.key as string, wayOf(game, state, l.action, 2)]));
  const all = [...ways.values()];
  return all.includes("upgrade") && all.includes("card") ? ways : null;
}

/** The deck's source cards by colour (a seam in each of its colours). */
export function sourcesOf(game: Game, run: RunState): Record<Colour, number> {
  const out: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };
  for (const c of Object.values(run.deck)) {
    if (c.lifetime !== "run") continue;
    for (const col of cardOf(game, c.card)?.source?.colours ?? []) out[col]++;
  }
  return out;
}

const deckKeys = (run: RunState): string[] => Object.values(run.deck).filter((c) => c.lifetime === "run").map((c) => keyOf(c.card as string)).sort();

/** The fight `action` starts from `before`, played again under a change to the run (a keepsake or a card taken out). */
function againWithout(game: Game, before: GameState, action: Action, change: (run: RunState) => void): GameState | null {
  const copy = cloneState(before);
  change(copy.run);
  const r = step(game, copy, action);
  return r.ok && r.state.screen.screen === "encounter" ? r.state : null;
}

/** The run's starter replaced by these card keys (F8's deck shapes), before its first day. */
function withStarter(game: Game, state: GameState, keys: readonly string[]): GameState {
  const s = cloneState(state);
  const run = s.run as RunState & { deck: Record<number, RunState["deck"][keyof RunState["deck"]]> };
  // Hard's junk (core `hardJunk`) stays: it is the difficulty's, not the starter's.
  const kept = Object.values(run.deck).filter((c) => c.lifetime === "run" && game.content.cards[c.card]?.type !== "junk");
  if (kept.length !== keys.length) throw new Error(`a deck shape of ${keys.length} cards replaces a starter of ${kept.length}`);
  const uids = kept.map((c) => c.uid as number).sort((a, b) => a - b);
  uids.forEach((uid, i) => (run.deck[uid] = { ...run.deck[uid]!, card: cardId(idOf(keys[i]!)), tier: 0 }));
  return s;
}

/**
 * One whole run on a run seed: the content's starter (or the plan's), the seat's player everywhere, each fight recorded
 * and played again as the plan's shadows say, each choice of an upgrade against a new card recorded.
 */
export function playRun(seat: Seat, plan: RunPlan, runSeed: number, meta: RunMeta): RunRecord {
  const { game } = seat;
  let state = newRun(game, { seed: seed(runSeed), difficulty: plan.difficulty });
  if (plan.starter !== undefined) state = withStarter(game, state, plan.starter);
  seat.bot.reset();
  const fights: FightRecord[] = [];
  const shadows: FightRecord[] = [];
  const offers: OfferRecord[] = [];
  let lastTaken: number | null = null;
  // The step that led into the fight now open: a fight entered from the board can be played again under a change to
  // the run before it (a keepsake or a card taken out); a fight the run opens on (an act's cold open) cannot.
  let entered: { readonly before: GameState; readonly action: Action } | null = null;
  let result: RunRecord["result"] = "capped";
  for (let i = 0; i < RUN_DECISION_CAP; i++) {
    const screen = state.screen;
    if (screen.screen === "over") {
      result = screen.result === "won" ? "won" : "lost";
      break;
    }
    if (screen.screen === "encounter") {
      const at = fights.length;
      for (const sh of plan.shadows) {
        if (sh.kind === "seat") shadows.push(playFight(sh.seat, state, { tag: sh.tag, seed: runSeed, at }).record);
        else if (entered !== null) {
          const { before, action } = entered;
          const held = new Set((before.run.relics as readonly string[]).map(keyOf));
          for (const k of sh.keepsakes.filter((x) => held.has(x))) {
            const again = againWithout(game, before, action, (run) => void (run.relics = run.relics.filter((x) => keyOf(x as string) !== k)));
            if (again !== null) shadows.push(playFight(seat, again, { tag: `without:${k}`, seed: runSeed, at }).record);
          }
          const card = lastTaken;
          if (sh.card && card !== null && before.run.deck[card as keyof RunState["deck"]] !== undefined) {
            const again = againWithout(game, before, action, (run) => void delete (run.deck as Record<number, unknown>)[card]);
            if (again !== null) shadows.push(playFight(seat, again, { tag: "without:card", seed: runSeed, at }).record);
          }
        }
      }
      lastTaken = null;
      entered = null;
      const { record, end } = playFight(seat, state, { tag: meta.tag, seed: runSeed, at });
      fights.push(record);
      seat.bot.reset();
      if (record.capped) {
        result = "capped";
        break;
      }
      state = end;
      continue;
    }
    const obs = observe(game, state);
    const both = bothOffered(game, state, obs.legal);
    const d = seat.bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, d.key) ?? fail(`${seat.bot.name} chose ${d.key}, which is not legal on ${state.screen.screen}`);
    if (both !== null) offers.push({ act: state.run.act, took: both.get(legal.key as string) ?? "neither" });
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`between fights: ${legal.key} was refused`);
    const taken = gainedIn(flat(r.events));
    if (taken.length > 0) lastTaken = taken[taken.length - 1]!;
    if (r.state.screen.screen === "encounter") entered = { before: state, action: legal.action };
    state = r.state;
  }
  return {
    tag: meta.tag, seed: runSeed, player: seat.name, result, act: state.run.act, fights, shadows, offers,
    deck: deckKeys(state.run), sources: sourcesOf(game, state.run), keepsakes: (state.run.relics as readonly string[]).map(keyOf).sort(),
  };
}

// ---- the routes measure's shape ---------------------------------------------------------------------------------------

/**
 * One fight in the routes measure's shape (discover's ROUTE_SHAPE: the hunter's health and hers times its stress, the
 * kin at their own, as the fall's `measures.stress` "named" says; read to the late window's end; `pnpm
 * discover:routes`), on `seat.game` already shaped by discover's `shaped`.
 */
export function playDummy(seat: Seat, setup: FightSetup, turns: number, meta: { readonly tag: string; readonly deck: string; readonly seed: number }): DummyRecord {
  const out = labPlayOut(seat.game, fightStart(seat.game, setup), seat.bot, turns);
  return { ...meta, fight: setup.fight, dealt: out.dealt, turns: out.turns };
}

