// The forks' fights and acts, played and recorded turn by turn (bible/forks.json; players/forks.ts runs them). A fight
// starts from a run built for it: the deck at its tiers, the Beast's health, and the modules' run state carried from the
// fight before in an act. The player plays it through the engine's own `step`, from the observation and its public
// sample only. The record reads the step's events: what a turn cost him, what its door did, and who it caged. measures.ts
// reads only these records.
//
// What is counted, as the synthesis's simulation counts it (docs/yard/beast/mechanic/synthesis/sim.py `fight`, `act`):
//   - a turn's health: his health as the turn's first decision is made, so the health a turn cost is this turn's less the
//     next's (or the fight's end), the things' hits and a held door's price among it (fork left's slope);
//   - a card kept: at the turn's end a card is still in hand that could be played (a card the room refuses is not kept
//     by choice and is not counted);
//   - the door: the turn's end payload; things caged at it, health paid at it (a held door's price, inside the turn's
//     end and before the things' turn), and a burst (the cage's `burst` event there);
//   - a fight not over by `TURN_CAP` turns: counted lost and reported as run to the cap.

import type { Action, ActNo, CardId, CaseId, Difficulty, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, contentHash, createLog, finishEndedEncounters, initRunMech, initialRun, legalAction, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, publicModel } from "../../../packages/sim/src/index.ts";
import { CAGE } from "../mechanics/types.ts";

// ---- the records ----------------------------------------------------------------------------------------------------

export type TurnRecord = {
  readonly turn: number;
  /** His health as the turn's first decision is made, after its start (a forfeit due lands there). */
  readonly hp: number;
  /** Cards in hand at the turn's start: the turn's draw. */
  readonly drawn: number;
  /** Cards played this turn. */
  readonly played: number;
  /** Cards in hand at the turn's end that could still be played. */
  readonly kept: number;
  /** The turn's end payload: "press" or "hold"; "" for a turn a door in the middle of it ended the fight. */
  readonly door: string;
  /** Things caged this turn: by a door in the middle of it (Slam the Door, A Hundred Days) and at its end. */
  readonly caged: number;
  /** Things caged at the turn's end. */
  readonly shut: number;
  /** Health paid at the turn's end, before the things' turn: a held door's price. */
  readonly paid: number;
  /** The cage burst at the turn's end. */
  readonly burst: boolean;
};

export type FightRecord = {
  /** The case. */
  readonly fight: string;
  readonly tier: "normal" | "elite" | "boss";
  /** The act whose size the things were at. */
  readonly size: ActNo;
  readonly deck: string;
  readonly player: string;
  readonly seed: number;
  readonly won: boolean;
  /** Not over by the turn cap: counted as lost. */
  readonly capped: boolean;
  readonly hpStart: number;
  /** Health as the fight ended, before the case's own heal; 0 for a fight lost. */
  readonly hpEnd: number;
  readonly turns: readonly TurnRecord[];
};

export type ActRecord = {
  readonly size: ActNo;
  readonly deck: string;
  readonly player: string;
  readonly seed: number;
  /** Every fight of the act won, in order. */
  readonly cleared: boolean;
  /** Health as the act ended; 0 for an act lost. */
  readonly hpEnd: number;
  readonly fights: readonly FightRecord[];
};

// ---- reading a step's events ----------------------------------------------------------------------------------------

/** The events inside the step's blocks of one kind ("endTurn": the turn's end before the things' turn), in order. */
export function eventsIn(entries: readonly LogEntry[], block: string, inside = false): GameEvent[] {
  const out: GameEvent[] = [];
  for (const x of entries) {
    if ("block" in x) out.push(...eventsIn(x.children, block, inside || x.block === block));
    else if (inside) out.push(x);
  }
  return out;
}

/** Things these events cage (core `defeated` with `caged`). */
export const cagedIn = (events: readonly GameEvent[]): number => events.filter((e) => e.e === "defeated" && e.caged === true).length;

/** Health the Beast loses in these events. */
export const healthLostIn = (events: readonly GameEvent[]): number => events.reduce((n, e) => n + (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 ? -e.delta : 0), 0);

/** Whether these events hold one of the cage's own of this word. */
export const cageSaid = (events: readonly GameEvent[], ev: string): boolean => events.some((e) => e.e === "mech" && e.by === CAGE && e.ev === ev);

// ---- a fight's start ------------------------------------------------------------------------------------------------

export type DeckEntry = { readonly card: CardId; readonly tier: number };

export type FightSetup = {
  readonly caseId: CaseId;
  readonly deck: readonly DeckEntry[];
  readonly hp: number;
  readonly maxHp: number;
  /** The modules' run state carried from the fight before; null for a fresh run's. */
  readonly mech: RunState["mech"] | null;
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

/** A fight's first state, as the sim's `encounterState` makes it, with the deck at its own tiers and the modules' run state carried in. */
export function fightStart(game: Game, f: FightSetup): GameState {
  const run = initialRun(game, {
    seed: seed(f.seed), difficulty: f.difficulty ?? "regular", forced: {}, deck: f.deck.map((c) => ({ card: c.card, upgraded: false, tier: c.tier })),
    hp: f.hp, gold: 0, relics: [], flags: [],
  });
  const def = caseDef(game.content, f.caseId);
  run.act = def.act;
  run.maxHp = f.maxHp;
  run.hp = f.hp;
  const mech = f.mech ?? initRunMech(game, run);
  if (mech !== undefined) run.mech = mech;
  const state: GameState = { schema: SCHEMA, contentHash: hashOf(game), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: f.caseId, soured: false, street: def.street ? { act: run.act, day: 2 } : null });
  finishEndedEncounters(sim);
  return state;
}

// ---- the seat: a player and what is recorded ------------------------------------------------------------------------

/** Who plays and on what: `game` is the rules the fight is stepped under, `bot` the player. */
export type Seat = { readonly game: Game; readonly bot: Bot };

/** A fight not over by this turn counts as lost (sim.py `TURN_CAP`: the rules have no cap; 60 reports a stall). */
export const TURN_CAP = 60;

/** Decisions before a fight is called a stall whatever its turn: a guard against a card that loops. */
const DECISION_CAP = TURN_CAP * 80;

/** One fight's track while it is played. */
type Track = {
  readonly caseId: string;
  readonly hpStart: number;
  readonly turns: TurnRecord[];
  turn: number;
  hp: number;
  drawn: number;
  played: number;
  caged: number;
};

function track(state: GameState): Track {
  if (state.screen.screen !== "encounter") throw new Error("a fight's track starts on its screen");
  return { caseId: state.screen.enc.caseId, hpStart: state.run.hp, turns: [], turn: 0, hp: state.run.hp, drawn: 0, played: 0, caged: 0 };
}

/** Before a decision in a fight: a new turn's start is noted (his health, the draw). */
function beforeDecision(t: Track, state: GameState): void {
  if (state.screen.screen !== "encounter") return;
  const enc = state.screen.enc;
  if (enc.turn === t.turn || enc.pending !== null) return;
  t.turn = enc.turn;
  t.hp = state.run.hp;
  t.drawn = enc.piles.hand.length;
  t.played = 0;
  t.caged = 0;
}

/** One turn's end: its record, from the state before it and the step's events. */
function turnRecord(t: Track, obs: Observation, action: Extract<Action, { t: "endTurn" }>, events: readonly EventBlock[]): TurnRecord {
  const end = eventsIn(events, "endTurn");
  const shut = cagedIn(end);
  const playable = new Set(obs.legal.flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : [])));
  return {
    turn: t.turn,
    hp: t.hp,
    drawn: t.drawn,
    played: t.played,
    kept: playable.size,
    door: action.payload,
    caged: t.caged + shut,
    shut,
    paid: healthLostIn(end),
    burst: cageSaid(end, "burst"),
  };
}

/** Whether these events close the encounter, and how. */
function endedIn(events: readonly EventBlock[]): "victory" | "loss" | null {
  const e = flat(events).find((x): x is Extract<GameEvent, { e: "encounterEnded" }> => x.e === "encounterEnded");
  return e === undefined ? null : e.result;
}

export type FightMeta = { readonly size: ActNo; readonly deck: string; readonly player: string; readonly seed: number };

/** One decision of the seat's player on the true state, stepped; a turn's end is recorded into `t`. */
function decide(seat: Seat, t: Track, state: GameState): { readonly after: GameState; readonly events: readonly EventBlock[] } {
  const obs = observe(seat.game, state);
  beforeDecision(t, state);
  const d = seat.bot.decide(obs, publicModel(seat.game, state));
  const legal = legalAction(seat.game, state, d.key);
  if (legal === null) throw new Error(`${seat.bot.name} chose ${d.key}, which is not legal`);
  const r = step(seat.game, state, legal.action, { events: true });
  if (!r.ok) throw new Error(`a legal action was rejected (${d.key})`);
  const a = legal.action;
  if (a.t === "play") t.played++;
  if (a.t === "endTurn" && state.screen.screen === "encounter" && state.screen.enc.pending === null) t.turns.push(turnRecord(t, obs, a, r.events));
  else {
    t.caged += cagedIn(flat(r.events));
    // A door in the middle of the turn that clears the room ends the fight with no turn's end: the turn is still one the fight took.
    if (endedIn(r.events) !== null) t.turns.push({ turn: t.turn, hp: t.hp, drawn: t.drawn, played: t.played, kept: 0, door: "", caged: t.caged, shut: 0, paid: 0, burst: false });
  }
  return { after: r.state, events: r.events };
}

function fightRecord(game: Game, t: Track, meta: FightMeta, won: boolean, capped: boolean, hpEnd: number): FightRecord {
  const tier = game.content.cases[t.caseId as CaseId]?.tier ?? "normal";
  return { fight: t.caseId, tier, ...meta, won, capped, hpStart: t.hpStart, hpEnd, turns: t.turns };
}

/** A fight the run ended as it started (a forfeit owed from the fight before took his last health): lost, with no turn. */
export function lostAtStart(game: Game, caseId: CaseId, meta: FightMeta, hp: number): FightRecord {
  const tier = game.content.cases[caseId]?.tier ?? "normal";
  return { fight: caseId, tier, ...meta, won: false, capped: false, hpStart: hp, hpEnd: 0, turns: [] };
}

/** Plays one fight from `start` to its end with the seat's player, recording each turn. Returns the record and the state after. */
export function playFight(seat: Seat, start: GameState, meta: FightMeta): { readonly record: FightRecord; readonly end: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("playFight: the start is not a fight");
  const t = track(start);
  seat.bot.reset();
  let state = start;
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`playFight: the fight left its screen with no end (${state.screen.screen})`);
    if (state.screen.enc.turn > TURN_CAP) return { record: fightRecord(seat.game, t, meta, false, true, 0), end: state };
    const { after, events } = decide(seat, t, state);
    const ended = endedIn(events);
    if (ended !== null) return { record: fightRecord(seat.game, t, meta, ended === "victory", false, ended === "victory" ? hpAfterFight(flat(events), state.run.hp) : 0), end: after };
    state = after;
  }
  return { record: fightRecord(seat.game, t, meta, false, true, 0), end: state };
}
