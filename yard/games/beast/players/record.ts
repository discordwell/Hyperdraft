// The forks' fights and runs, played and recorded turn by turn (bible/forks.json; players/forks.ts runs them). A fight
// starts from a run built for it: the deck at its tiers, the Beast's health, and the modules' run state carried from the
// fight before in an act. The player plays it through the engine's own `step`, from the observation and its public
// sample only. The record reads what the player cannot: the pen's and the dare's state around each turn's end, the
// pen's events in it, and where a fork asks, the same turn's end on a copy of the true state (the engine is
// deterministic, so a copy's turn end is the step's own). measures.ts reads only these records.
//
// What is counted, as the synthesis's simulation counts it (docs/yard/beast/mechanic/synthesis/sim.py `endTurn`):
//   - a turn with a card kept: at its end a card is still in hand that could be played (sim.py `turns_held_back`;
//     a card with nothing to aim at is not kept by choice and is not counted);
//   - a held door and a shut one, of the turns something is in the pen at the press; a burst is neither
//     (sim.py `holds`, `shuts`, `bursts`);
//   - days by rattle: the days chalked between the turn's end and the next turn's start (sim.py `rattle_days`; the
//     forks' populations hold no trophy, so nothing else chalks there);
//   - the tally's change to the line (fork hundred-days): the same turn's end under the game with the tally switched
//     off (no lock as given; no day-bars in the variant) bursts where it did not, or keeps fewer bars.

import type { Action, ActNo, CardId, CaseId, Difficulty, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, cloneState, contentHash, createLog, encSim, endTurnThroughEnemyTurn, finishEndedEncounters, initRunMech, initialRun, legalAction, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, publicModel } from "../../../packages/sim/src/index.ts";
import type { DareState, PenState, ThingClass, ThingData } from "../mechanics/types.ts";
import { CLASSES, DARE, PEN } from "../mechanics/types.ts";

// ---- the records ----------------------------------------------------------------------------------------------------

/** The turn's end under the game with the tally switched off (fork hundred-days). */
export type TallyProbe = {
  /** That turn's end bursts the pen. */
  readonly burst: boolean;
  /** Neither turn's end bursts, both fights go on, and that one leaves fewer bars standing. */
  readonly barsLess: boolean;
};

export type TurnRecord = {
  readonly turn: number;
  /** Cards in hand at the turn's start: the turn's draw. */
  readonly drawn: number;
  /** Cards played this turn. */
  readonly played: number;
  /** Cards in hand at the turn's end that could still be played. */
  readonly kept: number;
  /** The door: the end-turn payload. */
  readonly door: string;
  /** Things that ran into the pen at the press, by their nerve or by the pot. */
  readonly ran: number;
  readonly burst: boolean;
  /** The hundred days locked the door (as given). */
  readonly locked: boolean;
  /** A door shut on the pen, by the player, the lock or a thing's move. */
  readonly shut: boolean;
  /** The pen held with someone behind a held door. */
  readonly held: boolean;
  /** The highest class of the things behind the door at the press; null with nobody there. */
  readonly cls: ThingClass | null;
  /** Days chalked between the turn's end and the next turn's start: the rattle's. */
  readonly rattleDays: number;
  /** Health the Beast lost at the next turn's start: the dare's forfeits. */
  readonly forfeit: number;
  /** Dare cards played this turn, and still in hand at its end. */
  readonly darePlayed: number;
  readonly dareKept: number;
  /** Dares judged at this turn's end, and of them lost (null where the dare was not read). */
  readonly daresJudged: number | null;
  readonly daresLost: number | null;
  /** At the turn's start: intents shown on the board, and of them hidden. */
  readonly intents: number;
  readonly hidden: number;
  readonly tally: TallyProbe | null;
};

/** A thing that hides (`mech.pen.hides`): the turn a card was first aimed at it, and the turn it first acted; null for never. */
export type HiderRecord = { readonly uid: number; readonly found: number | null; readonly acted: number | null };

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
  readonly hiders: readonly HiderRecord[];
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

/** What the run did at Nan's hatch (the content's Fence): prize money spent, and the cards and trophies it bought. */
export type Bought = { readonly gold: number; readonly cards: number; readonly relics: number };

export type RunRecord = {
  readonly deck: string;
  readonly player: string;
  readonly seed: number;
  readonly result: "victory" | "loss" | "capped";
  /** Health and the cards in the deck as the run ended. */
  readonly hpEnd: number;
  readonly cards: number;
  /** Health lost to forfeits owed from a fight before, landing as the next fight starts (outside any turn's end). */
  readonly owedLanded: number;
  /** Prize money gained over the run (every source), and what the hatch took of it. */
  readonly goldGained: number;
  readonly bought: Bought;
  readonly fights: readonly FightRecord[];
};

// ---- reading the content and the state ------------------------------------------------------------------------------

/** A thing's pen data (`mech.pen` on its definition), or undefined for an enemy the pen holds no data for. */
export function thingData(game: Game, enemy: string): ThingData | undefined {
  return game.content.enemies[enemy as keyof Game["content"]["enemies"]]?.mech?.[PEN] as ThingData | undefined;
}

/**
 * The enemy ids that hide in a case: a thing whose own data says it hides (types.ts `ThingData.hides`), or one the
 * case's `mech.pen.hides` lists (the map's pieces name them there, content/fights.ts).
 */
export function hidersIn(game: Game, caseId: string): ReadonlySet<string> {
  const c = game.content.cases[caseId as CaseId];
  if (c === undefined) return new Set();
  const listed = (c.mech?.[PEN] as { readonly hides?: unknown } | undefined)?.hides;
  const named = new Set(Array.isArray(listed) ? listed.filter((x): x is string => typeof x === "string") : []);
  const all = [...c.enemies, ...c.waves.flatMap((w) => [...w.enemies])].map((s) => s.enemy as string);
  return new Set(all.filter((e) => named.has(e) || thingData(game, e)?.hides === true));
}

/** The cards that open a dare: either face carries the dare's operation. */
export function dareCards(game: Game): ReadonlySet<string> {
  const out = new Set<string>();
  for (const def of Object.values(game.content.cards)) {
    if (def.type === "junk" || def.type === "habit") continue;
    const ops = [...def.base.effect, ...def.upgraded.effect] as readonly { readonly op: string; readonly id?: string }[];
    if (ops.some((o) => o.op === "mech" && o.id === DARE)) out.add(def.id);
  }
  return out;
}

const penIn = (s: GameState): PenState | null => (s.screen.screen === "encounter" ? ((s.screen.enc.mech?.[PEN] as unknown as PenState | undefined) ?? null) : null);
const dareIn = (es: EncSim): DareState | null => (es.enc.mech?.[DARE] as unknown as DareState | undefined) ?? null;

/** The pen's events inside the step's blocks of one kind ("endTurn": the press), in order. */
export function penEvents(entries: readonly LogEntry[], block: string, inside = false): Extract<GameEvent, { e: "mech" }>[] {
  const out: Extract<GameEvent, { e: "mech" }>[] = [];
  for (const x of entries) {
    if ("block" in x) out.push(...penEvents(x.children, block, inside || x.block === block));
    else if (inside && x.e === "mech" && x.by === PEN) out.push(x);
  }
  return out;
}

/** Health the Beast lost inside the step's turn-start blocks: the dare's forfeits, the one hit a turn's start deals him. */
export function turnStartLoss(entries: readonly LogEntry[], inside = false): number {
  let n = 0;
  for (const x of entries) {
    if ("block" in x) n += turnStartLoss(x.children, inside || x.block === "turnStart");
    else if (inside && x.e === "hp" && x.unit.unit === "player" && x.delta < 0) n -= x.delta;
  }
  return n;
}

/** The highest class among these things (Keter over Euclid over Safe), or null for none. */
export function topClass(classes: readonly (ThingClass | undefined)[]): ThingClass | null {
  let top = -1;
  for (const c of classes) if (c !== undefined) top = Math.max(top, CLASSES.indexOf(c));
  return top < 0 ? null : CLASSES[top]!;
}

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

/**
 * What a seat reads beyond the turn's own facts: `tally`, the game with the tally switched off, whose turn end is
 * stepped beside the real one (fork hundred-days); `dry`, each turn's end run through the things' turn on a copy, for
 * who acted (the hiders) and the dares judged.
 */
export type Probes = { readonly tally: Game | null; readonly dry: boolean };
export const NO_PROBES: Probes = { tally: null, dry: false };

/** Who plays and on what: `game` is the rules the fight is stepped under, `bot` the player. */
export type Seat = { readonly game: Game; readonly bot: Bot; readonly probes: Probes };

/** A fight not over by this turn counts as lost (sim.py `TURN_CAP`: the rules have no cap; 120 reports a stall). */
export const TURN_CAP = 120;

/** Decisions before a fight is called a stall whatever its turn: a guard against a card that loops. */
const DECISION_CAP = TURN_CAP * 80;

const quiet = createLog(false);

/** One fight's track while it is played. */
type Track = {
  readonly caseId: string;
  /** The enemy ids that hide in this case (`hidersIn`). */
  readonly hide: ReadonlySet<string>;
  readonly hpStart: number;
  readonly turns: TurnRecord[];
  readonly hiders: Map<number, { found: number | null; acted: number | null }>;
  turn: number;
  drawn: number;
  played: number;
  darePlayed: number;
  intents: number;
  hidden: number;
};

function track(game: Game, state: GameState): Track {
  if (state.screen.screen !== "encounter") throw new Error("a fight's track starts on its screen");
  const caseId = state.screen.enc.caseId;
  return { caseId, hide: hidersIn(game, caseId), hpStart: state.run.hp, turns: [], hiders: new Map(), turn: 0, drawn: 0, played: 0, darePlayed: 0, intents: 0, hidden: 0 };
}

/** Before a decision in a fight: a new turn's start is noted (its draw, its intents), and every hider on the board. */
function beforeDecision(seat: Seat, t: Track, state: GameState, obs: Observation): void {
  if (state.screen.screen !== "encounter" || obs.screen.view !== "encounter") return;
  const enc = state.screen.enc;
  for (const e of enc.enemies) if (t.hide.has(e.enemy) && !t.hiders.has(e.uid)) t.hiders.set(e.uid, { found: null, acted: null });
  if (enc.turn === t.turn || enc.pending !== null) return;
  t.turn = enc.turn;
  t.drawn = enc.piles.hand.length;
  t.played = 0;
  t.darePlayed = 0;
  const shown = obs.screen.enemies.filter((e) => e.intent !== null || e.intentHidden === true);
  t.intents = shown.length;
  t.hidden = shown.filter((e) => e.intentHidden === true).length;
}

/** One turn's end: its record, from the state before it, the step, and the probes. */
function turnRecord(seat: Seat, t: Track, before: GameState, obs: Observation, action: Extract<Action, { t: "endTurn" }>, events: readonly EventBlock[], after: GameState, dares: ReadonlySet<string>): TurnRecord {
  const { game } = seat;
  if (before.screen.screen !== "encounter") throw new Error("a turn's end is on the fight's screen");
  const enc = before.screen.enc;
  const press = penEvents(events, "endTurn");
  const has = (ev: string): boolean => press.some((e) => e.ev === ev);
  const penBefore = penIn(before);
  const penAfter = penIn(after);
  const ranIn = press.filter((e) => e.ev === "ran" || e.ev === "lured");
  const behind = new Set<number>([...(penBefore?.inside ?? []), ...ranIn.flatMap((e) => (e.about?.foe === undefined ? [] : [e.about.foe as number]))]);
  const enemyOf = new Map(enc.enemies.map((e) => [e.uid as number, e.enemy as string]));
  const playable = new Set(obs.legal.flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : [])));
  const hand = enc.piles.hand.map((h) => before.run.deck[h.uid]?.card ?? "");

  // The dry run: who acts in the things' turn, and the dares judged (the dare books a lost one's forfeit as it judges).
  let judged: number | null = null;
  let lost: number | null = null;
  if (seat.probes.dry) {
    const dry = encSim({ game, state: cloneState(before), log: quiet });
    const actors = new Set<number>();
    const dareBefore = dareIn(dry);
    const openBefore = dareBefore?.open.length ?? 0;
    const dueBefore = dareBefore?.due.length ?? 0;
    endTurnThroughEnemyTurn(dry, action.payload, (_x, actor, at) => {
      if (actor.actor === "enemy" && at === "runs") actors.add(actor.uid as number);
    });
    const dareAfter = dareIn(dry);
    if (dareBefore !== null && dareAfter !== null) {
      judged = openBefore - dareAfter.open.length;
      lost = dareAfter.due.length - dueBefore;
    }
    for (const [uid, h] of t.hiders) if (h.acted === null && actors.has(uid)) h.acted = enc.turn;
  }

  let tally: TallyProbe | null = null;
  if (seat.probes.tally !== null) {
    const r = step(seat.probes.tally, before, action, { events: true });
    if (!r.ok) throw new Error("the tally's probe: the turn's end was refused under the game with the tally off");
    const burst = penEvents(r.events, "endTurn").some((e) => e.ev === "burst");
    const cf = penIn(r.state);
    tally = { burst, barsLess: !burst && !has("burst") && cf !== null && penAfter !== null && cf.bars < penAfter.bars };
  }

  return {
    turn: enc.turn,
    drawn: t.drawn,
    played: t.played,
    kept: playable.size,
    door: action.payload,
    ran: ranIn.length,
    burst: has("burst"),
    locked: has("locked"),
    shut: has("shut") || has("locked"),
    held: has("held") && !has("shut") && !has("locked"),
    cls: topClass([...behind].map((uid) => thingData(game, enemyOf.get(uid) ?? "")?.cls)),
    rattleDays: penBefore !== null && penAfter !== null ? Math.max(0, penAfter.days - penBefore.days) : 0,
    forfeit: turnStartLoss(events),
    darePlayed: t.darePlayed,
    dareKept: hand.filter((c) => dares.has(c)).length,
    daresJudged: judged,
    daresLost: lost,
    intents: t.intents,
    hidden: t.hidden,
    tally,
  };
}

/** Whether these events close the encounter, and how. */
function endedIn(events: readonly EventBlock[]): "victory" | "loss" | null {
  const e = flat(events).find((x): x is Extract<GameEvent, { e: "encounterEnded" }> => x.e === "encounterEnded");
  return e === undefined ? null : e.result;
}

export type FightMeta = { readonly size: ActNo; readonly deck: string; readonly player: string; readonly seed: number };

/** One decision of the seat's player on the true state, stepped; a turn's end is recorded into `t`. */
function decide(seat: Seat, t: Track | null, state: GameState, dares: ReadonlySet<string>): { readonly after: GameState; readonly events: readonly EventBlock[] } {
  const obs = observe(seat.game, state);
  if (t !== null) beforeDecision(seat, t, state, obs);
  const d = seat.bot.decide(obs, publicModel(seat.game, state));
  const legal = legalAction(seat.game, state, d.key);
  if (legal === null) throw new Error(`${seat.bot.name} chose ${d.key}, which is not legal`);
  const r = step(seat.game, state, legal.action, { events: true });
  if (!r.ok) throw new Error(`a legal action was rejected (${d.key})`);
  const a = legal.action;
  if (t === null) return { after: r.state, events: r.events };
  if (a.t === "play") {
    t.played++;
    // A hider is found by a card aimed at it (synthesis 8): the turn a play first names it as its target.
    const hider = a.target === null ? undefined : t.hiders.get(a.target as number);
    if (hider !== undefined && hider.found === null) hider.found = t.turn;
    if (dares.has(state.run.deck[a.card]?.card ?? "")) t.darePlayed++;
  } else if (a.t === "endTurn" && state.screen.screen === "encounter" && state.screen.enc.pending === null) {
    t.turns.push(turnRecord(seat, t, state, obs, a, r.events, r.state, dares));
  }
  return { after: r.state, events: r.events };
}

function fightRecord(game: Game, t: Track, meta: FightMeta, won: boolean, capped: boolean, hpEnd: number): FightRecord {
  const tier = game.content.cases[t.caseId as CaseId]?.tier ?? "normal";
  const hiders = [...t.hiders].map(([uid, h]) => ({ uid, ...h }));
  return { fight: t.caseId, tier, ...meta, won, capped, hpStart: t.hpStart, hpEnd, turns: t.turns, hiders };
}

/** Plays one fight from `start` to its end with the seat's player, recording each turn. Returns the record and the state after. */
export function playFight(seat: Seat, start: GameState, meta: FightMeta): { readonly record: FightRecord; readonly end: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("playFight: the start is not a fight");
  const dares = dareCards(seat.game);
  const t = track(seat.game, start);
  seat.bot.reset();
  let state = start;
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`playFight: the fight left its screen with no end (${state.screen.screen})`);
    if (state.screen.enc.turn > TURN_CAP) return { record: fightRecord(seat.game, t, meta, false, true, 0), end: state };
    const { after, events } = decide(seat, t, state, dares);
    const ended = endedIn(events);
    if (ended !== null) return { record: fightRecord(seat.game, t, meta, ended === "victory", false, ended === "victory" ? hpAfterFight(flat(events), state.run.hp) : 0), end: after };
    state = after;
  }
  return { record: fightRecord(seat.game, t, meta, false, true, 0), end: state };
}

/** Actions before a whole run counts as capped (sim harness.ts `RUN_DEFAULTS`). */
const RUN_CAP = 20_000;

/**
 * Plays a whole run from `start` with the seat's player: its fights recorded as `playFight` records them, the run's
 * other screens decided by the player's run policy (the searching player's `runDecision`), and the prize money the run
 * gained and spent at the hatch.
 */
export function playRun(seat: Seat, start: GameState, meta: Omit<FightMeta, "size">): RunRecord {
  const dares = dareCards(seat.game);
  const fights: FightRecord[] = [];
  let gained = 0;
  let owedLanded = 0;
  const bought = { gold: 0, cards: 0, relics: 0 };
  seat.bot.reset();
  let state = start;
  let t: Track | null = state.screen.screen === "encounter" ? track(seat.game, state) : null;
  let result: RunRecord["result"] = "capped";
  for (let i = 0; i < RUN_CAP; i++) {
    if (state.screen.screen === "over") {
      result = state.screen.result === "won" ? "victory" : "loss";
      break;
    }
    const atHatch = state.screen.screen === "fence";
    const inFight = state.screen.screen === "encounter";
    if (inFight && t === null) t = track(seat.game, state);
    if (t !== null && state.screen.screen === "encounter" && state.screen.enc.turn > TURN_CAP) {
      fights.push(fightRecord(seat.game, t, { ...meta, size: state.run.act }, false, true, 0));
      result = "capped";
      break;
    }
    const { after, events } = decide(seat, t, state, dares);
    // A fight that starts in this step lands what the run owes at its first turn's start.
    if (!inFight) owedLanded += turnStartLoss(events);
    for (const e of flat(events)) {
      if (e.e === "gold" && e.delta > 0) gained += e.delta;
      if (atHatch && e.e === "gold" && e.delta < 0) bought.gold -= e.delta;
      if (atHatch && e.e === "cardGained") bought.cards++;
      if (atHatch && e.e === "relic") bought.relics++;
    }
    const ended = inFight ? endedIn(events) : null;
    if (ended !== null && t !== null) {
      fights.push(fightRecord(seat.game, t, { ...meta, size: state.run.act }, ended === "victory", false, ended === "victory" ? hpAfterFight(flat(events), state.run.hp) : 0));
      t = null;
    }
    // A step can end one fight and start the next: its track starts at the next decision.
    state = after;
  }
  const cards = Object.values(state.run.deck).filter((c) => c.lifetime === "run").length;
  return { ...meta, result, hpEnd: result === "loss" ? 0 : Math.max(0, state.run.hp), cards, owedLanded, goldGained: gained, bought, fights };
}
