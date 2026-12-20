// What a measured run or fight keeps (unit forks; bible/forks.json; players/forks.ts plays them and measures.ts reads only
// these records). Everything is played through the engine's own `step`; the player decides from the observation and its
// public sample. The line's and the debt's events and states are the contract's (mechanics/types.ts).
//
// What a record holds:
//   - a turn: how it ended (a landing, a ride, a stay with an empty line, the skate), the line's cards and bar then, what
//     the landing dealt by the Land button's own reckoning (promise 3) with its 720 and signature, the Ultimates and the
//     debts it let go, the riding god trick the Ride on button named, the closing-in hit and what Dead Hang held, the
//     Grip spent, a wipe-out, decay, the health she lost before her next turn, the debts owed, a Bailiff standing, and,
//     where read, how the same turn ends against the matched neutral foes;
//   - a fight: its act, tier and party, won, run to the turn cap, health and most health in and out, the blessings held
//     and owed as it started, 720s, Ultimates by kind, debts let go and seen, most health cut, Bailiffs who came in and
//     the health their hits took, Velvet stopped at 1, the Receiver, the secret ending;
//   - a run: its result, its fights, each offer answered, each debt opened with how it ended, the blessings held, its
//     deck read for its kinds, its parts, its most health, whether it ended free and clear;
//   - a wait (LN644): a fight in which the waiter rode on every turn it could for its first turns, with the health lost,
//     the hit held and whether a landing would have felled every foe, turn by turn.

import type { Action, CaseId, Difficulty, EnemyDef, Game, GameEvent, GameState, LegalAction, LogEntry, Observation, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, cardId, cloneState, contentHash, createLog, finishEndedEncounters, initialRun, legalAction, newRun, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, publicModel } from "../../../packages/sim/src/index.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";
import type { Bar, BarRead, Blessing, Debt, DebtFrom, DebtRun, DebtState, GodTrick, Kind, LineState, LineView } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, KINDS, LINE, LINE_EV, barOf, emptyBar, parsePayload } from "../mechanics/types.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { deckBar, deckLead } from "./decks.ts";

// ---- the records ----------------------------------------------------------------------------------------------------

/** How a turn ended: a landing, a ride, a stay with nothing in the line, or the skate with Velvet. */
export type TurnEnd = "land" | "ride" | "stay" | "skate";

export type TurnRecord = {
  readonly turn: number;
  readonly end: TurnEnd;
  /** Cards in the line, and the bar, as the turn ended. */
  readonly cards: number;
  readonly bar: BarRead;
  /** What the landing dealt before any Block, as the Land button reckoned it (promise 3); its 720 and the signature's fifths. 0 for a ride. */
  readonly deals: number;
  readonly seven20: boolean;
  readonly signature: number;
  /** Ultimates landed (four or more of a kind), and debts let go, in the step. */
  readonly ultimates: number;
  readonly letGo: number;
  /** The riding god trick the Ride on button named as she rode, or null. */
  readonly godTrick: GodTrick | null;
  /** The closing-in hit dealt as she rode (0 when held); Dead Hang's held hit as the turn ended and after the step, and what of it landed on her. */
  readonly closingHit: number;
  readonly heldIn: number;
  readonly held: number;
  readonly heldLanded: number;
  /** Grip spent covering their turn, a wipe-out, and the symbols decay took. */
  readonly grip: number;
  readonly wipedOut: boolean;
  readonly decayed: number;
  /** Health she lost from the turn's end to her next turn. */
  readonly lost: number;
  /** Debts owed as the turn ended, and whether a Bailiff of hers stood. */
  readonly owed: number;
  readonly bailiff: boolean;
  /** The same turn's end against the matched neutral foes (LN352's reading); null where it was not read. */
  readonly neutral: TurnEnd | null;
};

export type Tier = "normal" | "elite" | "boss";

export type FightRecord = {
  /** What the record was played for (the population's part): "run", "placed", "wait" and the like. */
  readonly tag: string;
  readonly fight: string;
  readonly act: number;
  readonly tier: Tier;
  readonly party: string;
  readonly deck: string;
  readonly player: string;
  readonly seed: number;
  readonly won: boolean;
  /** Not over by `TURN_CAP` turns: counted lost. */
  readonly capped: boolean;
  readonly hpStart: number;
  /** Health as the fight ended, before the case's own heal; 0 for a fight lost. */
  readonly hpEnd: number;
  readonly maxHpStart: number;
  readonly maxHpEnd: number;
  /** Blessings held as it started, and of them those working (awake in the session arm; every one in the codex arm). */
  readonly blessings: number;
  readonly working: number;
  /** Debts owed as it started. */
  readonly owedStart: number;
  /** Landings that were a 720, and Ultimates landed by kind. */
  readonly seven20s: number;
  readonly ultimates: Readonly<Record<Kind, number>>;
  /** Debts let go by a feat, feats the gods had seen (LN569), most health cut for a debt left unpaid. */
  readonly letGo: number;
  readonly seen: number;
  readonly cut: number;
  /** Bailiffs who came in, and the health their hits took from her. */
  readonly bailiffs: number;
  readonly bailiffHp: number;
  /** The Last Park: Velvet stopped at 1, the Receiver stood up, she skated with Velvet (the secret ending). */
  readonly velvet: boolean;
  readonly receiver: boolean;
  readonly skated: boolean;
  readonly turns: readonly TurnRecord[];
};

/**
 * One offer of the gods, as the screen listed it between fights: the act, the kind of stop it stood at, the blessings
 * shown and those taken before she moved on. Read from the listing, since an offer left by moving on writes nothing in
 * the run's state (`DebtRun.offers` holds none).
 */
export type OfferRecord = { readonly act: number; readonly at: string; readonly shown: number; readonly taken: number };

/** A listed act that takes a blessing (debt/hub.ts's payload `take:<id>`). */
const TAKES = `mech:${DEBT}:take:`;

/** The blessings the gods' offer shows on this screen, by the keys that take them. */
const shownOn = (obs: Observation): readonly string[] =>
  ((obs.screen as { readonly hub?: readonly { readonly key: string; readonly by: string }[] }).hub ?? []).filter((h) => h.by === DEBT && h.key.startsWith(TAKES)).map((h) => h.key);

/** One debt of the run and how it ended: let go by a feat, handed back at a Rest, or still owed when the run ended. */
export type DebtEnd = "letGo" | "handedBack" | "owed";
/** `cut`: most health taken for it (session); `toll`: health its toll took (codex). */
export type DebtRecord = { readonly id: number; readonly god: Kind; readonly blessing: string | null; readonly act: number; readonly from: DebtFrom; readonly end: DebtEnd; readonly cut: number; readonly toll: number };

export type RunRecord = {
  readonly tag: string;
  readonly seed: number;
  readonly player: string;
  /** The offer the run was played under (`DebtTuning.offer`), and the deck plan it drafted by, or null. */
  readonly offer: string;
  readonly plan: string | null;
  readonly result: "won" | "lost" | "capped";
  /** The act the run ended in, and the bosses beaten. */
  readonly act: number;
  readonly actsCleared: number;
  readonly fights: readonly FightRecord[];
  readonly offers: readonly OfferRecord[];
  readonly debts: readonly DebtRecord[];
  /** Blessings held as the run ended, and the most held at once. */
  readonly blessings: readonly { readonly id: string; readonly god: Kind; readonly act: number; readonly awake: boolean }[];
  readonly mostBlessings: number;
  /** Free and clear (the arm's Q4): eight blessings, all awake (session) or every debt let go by a feat (codex). */
  readonly free: boolean;
  /** The deck's cards as the run ended (by id), the symbols they print, and its lead kind. */
  readonly deck: readonly string[];
  readonly deckBar: BarRead;
  readonly lead: Kind | null;
  readonly parts: readonly string[];
  readonly maxHp: number;
  /** She skated with Velvet: the secret ending. */
  readonly skated: boolean;
};

/** A wait (LN644): the waiter rode on each of its first turns it could; each list is by waited turn (index 0: turn 1). */
export type WaitRecord = {
  readonly tag: string;
  readonly deck: string;
  readonly fight: string;
  readonly act: number;
  readonly seed: number;
  /** Turns it rode on. */
  readonly waited: number;
  /** Health lost by the end of each waited turn (from the fight's start). */
  readonly lostBy: readonly number[];
  /** Dead Hang's held hit after each waited turn. */
  readonly heldBy: readonly number[];
  /** Whether, as each waited turn ended, a landing on some foe would have felled every foe standing. */
  readonly fellsAllBy: readonly boolean[];
  readonly won: boolean;
  readonly capped: boolean;
  readonly hpEnd: number;
  readonly turns: number;
  /** What Dead Hang held as the landing that won the fight was made: never paid (promise 14); 0 for a fight not won. */
  readonly heldUnpaid: number;
};

// ---- reading the engine ---------------------------------------------------------------------------------------------

/** A fight not over by this turn counts as lost and run to the cap (LN154 reads none reach it). */
export const TURN_CAP = 40;

/** Decisions before a fight is called capped whatever its turn: a guard against a card that loops. */
const DECISION_CAP = TURN_CAP * 80;

/** Decisions before a run is called capped, whatever its screen. */
const RUN_DECISION_CAP = 40_000;

/** Decisions a neutral read may take before it is given up (one turn's plays). */
const NEUTRAL_CAP = 60;

const fail = (why: string): never => {
  throw new Error(why);
};

/** The line's and the debt's states in a fight, or null outside one. */
export const lineOf = (state: GameState): LineState | null => (state.screen.screen === "encounter" ? ((state.screen.enc.mech?.[LINE] as unknown as LineState | undefined) ?? null) : null);
export const debtOf = (state: GameState): DebtState | null => (state.screen.screen === "encounter" ? ((state.screen.enc.mech?.[DEBT] as unknown as DebtState | undefined) ?? null) : null);

/** The debt's run state, or an empty one for a run that has none. */
export const debtRunOf = (run: RunState): DebtRun => (run.mech?.[DEBT] as unknown as DebtRun | undefined) ?? { blessings: [], owed: [], letGo: [], seen: [], nextId: 1, offer: null, offers: [], receipts: [] };

/** The gods as they stand: the fight's copy in a fight, else the run's. */
const godsOf = (state: GameState): Pick<DebtState, "blessings" | "owed" | "letGo"> => debtOf(state) ?? debtRunOf(state.run);

/** The line as the screen shows it, or null outside a fight. */
export const lineView = (obs: Observation): LineView | null => (obs.screen.view === "encounter" ? ((obs.screen.mech?.[LINE] as unknown as LineView | undefined) ?? null) : null);

const said = (e: GameEvent, by: string, ev: string): e is Extract<GameEvent, { e: "mech" }> => e.e === "mech" && e.by === by && e.ev === ev;
const saidOf = (events: readonly GameEvent[], by: string, ev: string): Extract<GameEvent, { e: "mech" }>[] => events.filter((e): e is Extract<GameEvent, { e: "mech" }> => said(e, by, ev));

/** Health she lost in these events (hits and bleeding; never a heal). */
export const lostIn = (events: readonly GameEvent[]): number => events.reduce((n, e) => n + (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 && e.cause !== "heal" ? -e.delta : 0), 0);

/** What one step's log says the modules did. */
export type StepRead = {
  readonly landed: number;
  readonly ultimates: readonly Kind[];
  readonly closingHit: number;
  /** Dead Hang's held hit as last said in the step, or null where it was not said. */
  readonly held: number | null;
  readonly heldLanded: number;
  readonly grip: number;
  readonly wipedOut: boolean;
  readonly decayed: number;
  readonly letGo: number;
  readonly seen: number;
  readonly cut: number;
  /** Bailiffs who came in, by uid. */
  readonly bailiffs: readonly number[];
  readonly velvet: boolean;
  readonly receiver: boolean;
  readonly skated: boolean;
  readonly lost: number;
  /** Health taken from her by the hits of foes of these names, in their acts (core's `enemyAct` block, labelled by the foe's name). */
  readonly lostTo: (names: ReadonlySet<string>) => number;
};

export function readStep(entries: readonly LogEntry[]): StepRead {
  const events = flat(entries);
  const n = (ev: string, by: string = LINE) => saidOf(events, by, ev);
  const held = n(LINE_EV.held);
  return {
    landed: n(LINE_EV.landed).length,
    ultimates: n(LINE_EV.ultimate).map((e) => KINDS[e.n] ?? KINDS[0]!),
    closingHit: n(LINE_EV.rode).reduce((s, e) => s + e.n, 0),
    held: held.length === 0 ? null : held[held.length - 1]!.n,
    heldLanded: n(LINE_EV.heldLanded).reduce((s, e) => s + e.n, 0),
    grip: n(LINE_EV.grip).length,
    wipedOut: n(LINE_EV.wipedOut).length > 0,
    decayed: n(LINE_EV.decayed).reduce((s, e) => s + e.n, 0),
    letGo: n(DEBT_EV.letGo, DEBT).length,
    seen: n(DEBT_EV.seen, DEBT).length,
    cut: n(DEBT_EV.cut, DEBT).reduce((s, e) => s + e.n, 0),
    bailiffs: n(DEBT_EV.bailiff, DEBT).flatMap((e) => (e.about?.foe === undefined ? [] : [e.about.foe as number])),
    velvet: n(LINE_EV.velvet).length > 0,
    receiver: n(LINE_EV.receiver).length > 0,
    skated: n(LINE_EV.skated).length > 0,
    lost: lostIn(events),
    lostTo: (names) => lostInActs(entries, names),
  };
}

/** The health she lost to hits inside the acts of foes of these names, wherever those acts stand in the log. */
function lostInActs(entries: readonly LogEntry[], names: ReadonlySet<string>): number {
  let n = 0;
  for (const x of entries) {
    if (!("block" in x)) continue;
    if (x.block === "enemyAct" && names.has(x.label)) n += flat(x.children).reduce((k, e) => k + (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 && e.cause === "damage" ? -e.delta : 0), 0);
    else n += lostInActs(x.children, names);
  }
  return n;
}

/** The names of the foes with these uids standing or fallen in a state's fight. */
const namesOf = (game: Game, state: GameState, uids: ReadonlySet<number>): Set<string> =>
  new Set(state.screen.screen === "encounter" ? state.screen.enc.enemies.filter((e) => uids.has(e.uid as number)).map((e) => (game.content.enemies as Readonly<Record<string, EnemyDef>>)[e.enemy as string]?.name ?? "") : []);

function endedIn(events: readonly GameEvent[]): "victory" | "loss" | null {
  const e = events.find((x): x is Extract<GameEvent, { e: "encounterEnded" }> => x.e === "encounterEnded");
  return e === undefined ? null : e.result;
}

/** The Bailiffs of her debts standing on the board, by uid. */
const standingIn = (state: GameState): number[] => {
  const d = debtOf(state);
  if (d === null || state.screen.screen !== "encounter") return [];
  const on = new Set(state.screen.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number));
  return d.standing.filter((b) => on.has(b.uid)).map((b) => b.uid);
};

/** How a turn ends on a payload: an empty line's ride is a stay. */
const endOf = (payload: string, cards: number): TurnEnd => {
  const p = parsePayload(payload);
  if (p === null) return cards === 0 ? "stay" : "ride";
  return p.t === "ride" ? (cards === 0 ? "stay" : "ride") : p.t;
};

// ---- a fight's start --------------------------------------------------------------------------------------------------

export type FightSetup = {
  readonly caseId: CaseId;
  /** Cards by id, each at tier 0. */
  readonly deck: readonly string[];
  readonly hp: number;
  readonly maxHp: number;
  /** Board parts held, by id. */
  readonly parts?: readonly string[];
  /** The debt's run state as the run's stops would leave it. */
  readonly debt?: DebtRun;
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

/** A fight's first state: the deck at tier 0, the parts held, the gods' state, as a run's stops would leave them. */
export function fightStart(game: Game, f: FightSetup): GameState {
  const run = initialRun(game, {
    seed: seed(f.seed), difficulty: f.difficulty ?? "hard", forced: {}, deck: f.deck.map((c) => ({ card: cardId(c), upgraded: false, tier: 0 })),
    hp: f.hp, gold: 0, relics: (f.parts ?? []).map((p) => relicId(p)), flags: [],
  });
  const def = caseDef(game.content, f.caseId);
  run.act = def.act;
  run.maxHp = f.maxHp;
  run.hp = f.hp;
  if (f.debt !== undefined) run.mech = { ...run.mech, [DEBT]: f.debt as never };
  const state: GameState = { schema: SCHEMA, contentHash: hashOf(game), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: f.caseId, soured: false, street: null });
  finishEndedEncounters(sim);
  return state;
}

/** The debt's run state of a placed player free and clear: these blessings held, awake, each debt let go. */
export function freeAndClear(blessings: readonly { readonly id: string; readonly god: Kind }[], act: number): DebtRun {
  const held: Blessing[] = blessings.map((b, i) => ({ id: b.id as Blessing["id"], god: b.god, act: Math.min(act, Math.floor(i / 2) + 1), debt: i + 1, awake: true }));
  return { blessings: held, owed: [], letGo: held.map((b) => b.debt), seen: [], nextId: held.length + 1, offer: null, offers: [], receipts: [] };
}

// ---- the seat ---------------------------------------------------------------------------------------------------------

/** Who plays and on what: `game` is the rules the fight is stepped under, `bot` the player. */
export type Seat = { readonly game: Game; readonly bot: Bot };

/** A player's decision on the true state, made from the observation and the public sample; refused when not legal. */
function decided(seat: Seat, state: GameState, obs: Observation = observe(seat.game, state)): LegalAction {
  const d = seat.bot.decide(obs, publicModel(seat.game, state));
  return legalAction(seat.game, state, d.key) ?? fail(`${seat.bot.name} chose ${d.key}, which is not legal`);
}

// ---- the matched neutral foe (LN352) ----------------------------------------------------------------------------------

const hitOf = (amount: unknown): number => (typeof amount === "number" ? amount : typeof amount === "object" && amount !== null && typeof (amount as { base?: unknown }).base === "number" ? (amount as { base: number }).base : 0);

/** A foe whose every act is one plain hit of its acts' average (a growing hit at its base), with no reaction and no trait. */
export function neutralFoe(e: EnemyDef): EnemyDef {
  const hits = e.pattern.actions.map((a) => a.effect.reduce((n, op) => n + (op.op === "attack" ? hitOf(op.amount) * (typeof op.times === "number" ? op.times : hitOf(op.times)) : 0), 0));
  const avg = Math.round(hits.reduce((a, b) => a + b, 0) / Math.max(1, hits.length));
  const how = e.pattern.actions.find((a) => a.how !== undefined)?.how;
  const actions = e.pattern.actions.map((a) => ({ id: a.id, name: a.name, effect: [{ op: "attack" as const, amount: avg, times: 1 }], ...(how === undefined ? {} : { how }) }));
  const { traits: _traits, ...rest } = e;
  return { ...rest, triggers: [], pattern: { ...e.pattern, actions: actions as unknown as EnemyDef["pattern"]["actions"] } };
}

/** The game with every foe neutral and every room's own acts gone: the parties' holds, ground and armour removed. */
export function neutralGame(game: Game): Game {
  const enemies = Object.fromEntries(Object.entries(game.content.enemies as Readonly<Record<string, EnemyDef>>).map(([id, e]) => [id, neutralFoe(e)]));
  const cases = Object.fromEntries(Object.entries(game.content.cases).map(([id, c]) => [id, { ...c, scene: { ...c.scene, pattern: null } }]));
  return { ...game, content: { ...game.content, enemies: enemies as unknown as Game["content"]["enemies"], cases: cases as unknown as Game["content"]["cases"] } };
}

/** The state with her marks of the parties gone (grabbed, roped, whistled, sand, the mark, tricks seized), the spot's bonus back and every foe's Block off. */
export function neutralState(state: GameState): GameState {
  const s = cloneState(state);
  if (s.screen.screen !== "encounter") return s;
  const line = s.screen.enc.mech?.[LINE] as unknown as LineState | undefined;
  if (line !== undefined) {
    line.grabbedBy = null;
    line.roped = false;
    line.whistled = false;
    line.sand = 0;
    line.marked = false;
    line.seized = [];
    line.spot = { ...line.spot, bonus: true };
  }
  for (const e of s.screen.enc.enemies) e.block = 0;
  return s;
}

/** How the turn from `state` ends against the matched neutral foes, played by the seat on the neutral game; null where it cannot be read. */
export function neutralEnd(seat: Seat, state: GameState): TurnEnd | null {
  try {
    let s = neutralState(state);
    seat.bot.reset();
    for (let i = 0; i < NEUTRAL_CAP; i++) {
      if (s.screen.screen !== "encounter") return null;
      const legal = decided(seat, s);
      if (legal.action.t === "endTurn" && s.screen.enc.pending === null) return endOf(legal.action.payload, lineOf(s)?.cards.length ?? 0);
      const r = step(seat.game, s, legal.action);
      if (!r.ok) return null;
      s = r.state;
    }
    return null;
  } catch {
    return null;
  }
}

// ---- a fight ----------------------------------------------------------------------------------------------------------

export type FightMeta = { readonly tag: string; readonly deck: string; readonly player: string; readonly seed: number };

export type FightOptions = {
  /** Where given, each turn's end is also read against the matched neutral foes, by this seat (on `neutralGame`). */
  readonly neutral?: Seat;
  /** Called with the state after each step (a run's ledger reads it). */
  readonly after?: (state: GameState) => void;
};

/** Each fight's key by the case id `fight` gives it (content/keys.ts), read once. */
const KEY_OF_ID: ReadonlyMap<string, string> = new Map(
  FIGHT_KEYS.flatMap((k) => {
    try {
      return [[fight(k) as string, k] as const];
    } catch {
      return [];
    }
  }),
);

/** The fight spec of a case the engine names by its id. */
export const fightSpecOf = (id: string): (typeof FIGHTS)[string] | undefined => FIGHTS[KEY_OF_ID.get(id) ?? id];

const tierOf = (game: Game, caseId: string): Tier => {
  const t = fightSpecOf(caseId)?.tier ?? (caseDef(game.content, caseId as CaseId).tier as string);
  return t === "boss" || t === "elite" ? t : "normal";
};

/** The landing the payload names, as the Land button priced it, or null. */
const landingAt = (view: LineView | null, payload: string) => view?.lands.find((l) => l.payload === payload)?.landing ?? null;

/** One turn's track while it is played. */
type Turn = { -readonly [K in keyof TurnRecord]: TurnRecord[K] };

const blankTurn = (turn: number, neutral: TurnEnd | null): Turn => ({
  turn, end: "stay", cards: 0, bar: emptyBar(), deals: 0, seven20: false, signature: 0, ultimates: 0, letGo: 0, godTrick: null, closingHit: 0, heldIn: 0, held: 0, heldLanded: 0, grip: 0, wipedOut: false, decayed: 0, lost: 0, owed: 0, bailiff: false, neutral,
});

/**
 * Plays one fight from `start` to its end with the seat's player, recording each turn; returns the record and the state
 * after. A fight not over by `TURN_CAP` is counted lost and capped.
 */
export function playFight(seat: Seat, start: GameState, meta: FightMeta, o: FightOptions = {}): { readonly record: FightRecord; readonly end: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("playFight: the start is not a fight");
  const { game } = seat;
  const caseId = start.screen.enc.caseId as string;
  const def = caseDef(game.content, caseId as CaseId);
  const gods = godsOf(start);
  const codex = debtTuning(game).bargain === "codex";
  const sums = { seven20s: 0, letGo: 0, seen: 0, cut: 0, bailiffHp: 0 };
  const ultimates: Record<Kind, number> = { spin: 0, grind: 0, hands: 0, flip: 0 };
  const flags = { velvet: false, receiver: false, skated: false };
  // Every Bailiff seen in the fight: those standing as it starts (they come in as the fight opens), each the debt says
  // came in, and each the debt's state holds after a step.
  const bailiffUids = new Set<number>(standingIn(start));
  const turns: TurnRecord[] = [];
  let t: Turn | null = null;
  const close = (): void => {
    if (t !== null) turns.push({ ...t });
    t = null;
  };
  const record = (won: boolean, capped: boolean, end: GameState, hpEnd: number): FightRecord => ({
    tag: meta.tag, fight: caseId, act: def.act, tier: tierOf(game, caseId), party: fightSpecOf(caseId)?.party ?? "?", deck: meta.deck, player: meta.player, seed: meta.seed,
    won, capped, hpStart: start.run.hp, hpEnd, maxHpStart: start.run.maxHp, maxHpEnd: end.run.maxHp,
    blessings: gods.blessings.length, working: gods.blessings.filter((b) => codex || b.awake).length, owedStart: gods.owed.length,
    ...sums, ultimates, bailiffs: bailiffUids.size, ...flags, turns,
  });
  seat.bot.reset();
  let state = start;
  let turnNo = 0;
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`playFight: the fight left its screen with no end (${state.screen.screen})`);
    const enc = state.screen.enc;
    if (enc.turn > TURN_CAP) {
      close();
      return { record: record(false, true, state, 0), end: state };
    }
    // A new turn's first decision.
    if (enc.turn !== turnNo && enc.pending === null) {
      close();
      turnNo = enc.turn;
      t = blankTurn(turnNo, o.neutral === undefined ? null : neutralEnd(o.neutral, state));
    }
    const obs = observe(game, state);
    const legal = decided(seat, state, obs);
    const a: Action = legal.action;
    const ending = a.t === "endTurn" && enc.pending === null;
    if (ending && t !== null) {
      const line = lineOf(state);
      const view = lineView(obs);
      const cards = line?.cards.length ?? 0;
      const end = endOf(a.payload, cards);
      const landing = end === "land" ? landingAt(view, a.payload) : null;
      Object.assign(t, {
        end, cards, bar: barOf(line?.bar ?? {}), heldIn: line?.held ?? 0, owed: godsOf(state).owed.length, bailiff: standingIn(state).length > 0,
        deals: landing?.deals ?? 0, seven20: landing?.seven20 ?? false, signature: landing?.signature ?? 0,
        godTrick: end === "ride" ? (view?.ride.godTrick ?? null) : null,
      } satisfies Partial<Turn>);
    }
    const r = step(game, state, a, { events: true });
    if (!r.ok) throw new Error(`playFight: a legal action was rejected (${legal.key})`);
    const read = readStep(r.events);
    for (const uid of [...read.bailiffs, ...standingIn(r.state)]) bailiffUids.add(uid);
    sums.letGo += read.letGo;
    sums.seen += read.seen;
    sums.cut += read.cut;
    for (const k of read.ultimates) ultimates[k] += 1;
    // A Bailiff's acts are labelled by his name, which a content fight's own collectors may share: read only in a fight
    // where a debt's Bailiff has stood.
    if (bailiffUids.size > 0) sums.bailiffHp += read.lostTo(namesOf(game, r.state, bailiffUids));
    flags.velvet ||= read.velvet;
    flags.receiver ||= read.receiver;
    flags.skated ||= read.skated;
    if (t !== null && ending) {
      const cur: Turn = t;
      if (cur.seven20) sums.seven20s += 1;
      Object.assign(cur, {
        ultimates: read.ultimates.length, letGo: read.letGo, closingHit: read.closingHit, held: read.held ?? lineOf(r.state)?.held ?? cur.heldIn, heldLanded: read.heldLanded,
        grip: read.grip, wipedOut: read.wipedOut, decayed: read.decayed, lost: read.lost,
      } satisfies Partial<Turn>);
    }
    o.after?.(r.state);
    const events = flat(r.events);
    const ended = endedIn(events);
    if (ended !== null) {
      close();
      return { record: record(ended === "victory", false, r.state, ended === "victory" ? hpAfterFight(events, state.run.hp) : 0), end: r.state };
    }
    state = r.state;
  }
  close();
  return { record: record(false, true, state, 0), end: state };
}

// ---- whole runs -------------------------------------------------------------------------------------------------------

/**
 * How a run is played: the seat's player everywhere; `neutral`, each turn's end read against the matched neutral foes;
 * `unbound`, each blessing taken between fights woken and its debt dropped as it is taken (the power with no debt, Q3);
 * `deck`, the cards the run starts with in place of the content's starter (the 540 census).
 */
export type RunPlan = { readonly neutral: Seat | null; readonly difficulty: Difficulty; readonly unbound?: boolean; readonly deck?: readonly string[]; readonly plan?: string | null };

export const PLAIN_PLAN: RunPlan = { neutral: null, difficulty: "hard" };

const OFFER_FROM: ReadonlySet<DebtFrom> = new Set(["stash", "rest", "pump"]);

/** The run's starting deck with `adds` after the starter (and Hard's junk card), as the sim's runs add cards. */
export function startingDeck(game: Game, difficulty: Difficulty, adds: readonly string[]): { card: ReturnType<typeof cardId>; upgraded: boolean }[] {
  const c = game.content;
  return [...c.starterDeck, ...(difficulty === "hard" ? [c.hardJunk] : []), ...adds.map((a) => cardId(a))].map((card) => ({ card, upgraded: false }));
}

/** Drops these debts from the run's state and wakes their blessings (the power with no debt). */
function unbind(run: RunState, debts: readonly Debt[]): void {
  const r = debtRunOf(run);
  const ids = new Set(debts.map((d) => d.id));
  run.mech = { ...run.mech, [DEBT]: { ...r, owed: r.owed.filter((d) => !ids.has(d.id)), blessings: r.blessings.map((b) => (ids.has(b.debt) ? { ...b, awake: true } : b)) } satisfies DebtRun as never };
}

export type RunMeta = { readonly tag: string; readonly player: string };

/**
 * One whole run on a run seed: the content's starter (or the plan's deck), the seat's player everywhere, each debt and
 * blessing followed as it opens. `from` is the run's state to play on from (a planted one, in a check); absent, the run
 * starts new.
 */
export function playRun(seat: Seat, plan: RunPlan, runSeed: number, meta: RunMeta, from?: GameState): RunRecord {
  const { game } = seat;
  const codex = debtTuning(game).bargain === "codex";
  let state = from ?? newRun(game, { seed: seed(runSeed), difficulty: plan.difficulty, ...(plan.deck === undefined ? {} : { deck: startingDeck(game, plan.difficulty, plan.deck) }) });
  seat.bot.reset();
  const fights: FightRecord[] = [];
  const debts = new Map<number, Debt>();
  let mostBlessings = 0;
  let result: RunRecord["result"] = "capped";
  const offers: OfferRecord[] = [];
  let open: { act: number; at: string; stop: string; shown: Set<string>; taken: number } | null = null;
  const closeOffer = (): void => {
    if (open !== null) offers.push({ act: open.act, at: open.at, shown: open.shown.size, taken: open.taken });
    open = null;
  };
  /** Every debt the state shows is noted once, as it first shows. */
  const note = (s: GameState): void => {
    const g = godsOf(s);
    for (const d of g.owed) if (!debts.has(d.id)) debts.set(d.id, d);
    mostBlessings = Math.max(mostBlessings, g.blessings.length);
  };
  note(state);
  for (let i = 0; i < RUN_DECISION_CAP; i++) {
    const screen = state.screen;
    if (screen.screen === "over") {
      result = screen.result === "won" ? "won" : "lost";
      break;
    }
    if (screen.screen === "encounter") {
      closeOffer();
      const { record, end } = playFight(seat, state, { tag: meta.tag, deck: plan.plan ?? "run", player: meta.player, seed: runSeed }, { ...(plan.neutral === null ? {} : { neutral: plan.neutral }), after: note });
      fights.push(record);
      if (record.capped) {
        result = "capped";
        break;
      }
      state = end;
      continue;
    }
    const obs = observe(game, state);
    // The offer by the stop it stands at: a new stop is a new offer; what it shows is counted as it is first listed.
    const shown = shownOn(obs);
    const stop = state.run.map?.at ?? "";
    if (open !== null && open.stop !== stop) closeOffer();
    if (shown.length > 0) {
      if (open === null) open = { act: state.run.act, at: state.run.map?.stops.find((x) => x.id === stop)?.kind ?? state.screen.screen, stop, shown: new Set(), taken: 0 };
      for (const k of shown) open.shown.add(k);
    }
    const d = seat.bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, d.key) ?? fail(`${seat.bot.name} chose ${d.key}, which is not legal on ${state.screen.screen}`);
    if (open !== null && legal.key.startsWith(TAKES)) (open as { taken: number }).taken += 1;
    const before = new Set(debtRunOf(state.run).owed.map((x) => x.id));
    const r = step(game, state, legal.action);
    if (!r.ok) throw new Error(`between fights: ${legal.key} was refused`);
    state = r.state;
    if (plan.unbound === true) {
      const fresh = debtRunOf(state.run).owed.filter((x) => !before.has(x.id) && OFFER_FROM.has(x.from));
      for (const x of fresh) debts.set(x.id, x);
      if (fresh.length > 0) {
        state = cloneState(state);
        unbind(state.run, fresh);
      }
    }
    note(state);
  }
  closeOffer();
  const r = debtRunOf(state.run);
  const letGo = new Set(r.letGo);
  const owed = new Set(r.owed.map((x) => x.id));
  const handed = new Set(r.receipts.filter((x) => x.what === "handedBack").map((x) => x.debt));
  const receipt = (what: string, id: number) => r.receipts.filter((x) => x.what === what && x.debt === id).reduce((s, x) => s + x.n, 0);
  const ledger: DebtRecord[] = [...debts.values()]
    .sort((a, b) => a.id - b.id)
    .map((x) => ({ id: x.id, god: x.god, blessing: x.blessing, act: x.act, from: x.from, end: letGo.has(x.id) ? "letGo" : handed.has(x.id) ? "handedBack" : owed.has(x.id) ? "owed" : "handedBack", cut: receipt("cut", x.id), toll: receipt("toll", x.id) }));
  const deck = Object.values(state.run.deck).filter((c) => c.lifetime === "run");
  const bar = deckBar(game, deck.map((c) => ({ card: c.card as string, tier: c.tier })));
  const perRun = debtTuning(game).perRun;
  const free = r.blessings.length >= perRun && (codex ? r.blessings.every((b) => letGo.has(b.debt)) : r.blessings.every((b) => b.awake));
  return {
    tag: meta.tag, seed: runSeed, player: meta.player, offer: debtTuning(game).offer, plan: plan.plan ?? null, result, act: state.run.act,
    actsCleared: fights.filter((f) => f.tier === "boss" && f.won).length, fights,
    offers, debts: ledger,
    blessings: r.blessings.map((b) => ({ id: b.id, god: b.god, act: b.act, awake: b.awake })), mostBlessings, free,
    deck: deck.map((c) => c.card as string).sort(), deckBar: bar, lead: deckLead(bar), parts: [...(state.run.relics as readonly string[])],
    maxHp: state.run.maxHp, skated: fights.some((f) => f.skated),
  };
}

// ---- a wait (LN644) ---------------------------------------------------------------------------------------------------

/** Whether some landing listed would fell every foe standing. */
const fellsAll = (state: GameState, view: LineView | null): boolean => {
  if (state.screen.screen !== "encounter" || view === null) return false;
  const standing = state.screen.enc.enemies.filter((e) => e.hp > 0).length;
  return standing > 0 && view.lands.some((l) => l.landing.fells.length >= standing);
};

/**
 * One fight from `start` by a waiter: for its first `turns` turns it plays the seat's cards and rides on wherever riding
 * is listed (an empty line stays on), then plays as the seat does. Each waited turn records the health lost since the
 * fight began, the hit held, and whether a landing then would have felled every foe.
 */
export function playWait(seat: Seat, start: GameState, turns: number, meta: Omit<WaitRecord, "waited" | "lostBy" | "heldBy" | "fellsAllBy" | "won" | "capped" | "hpEnd" | "turns" | "heldUnpaid">): WaitRecord {
  if (start.screen.screen !== "encounter") throw new Error("playWait: the start is not a fight");
  const { game } = seat;
  const hp0 = start.run.hp;
  const lostBy: number[] = [];
  const heldBy: number[] = [];
  const fellsAllBy: boolean[] = [];
  let waited = 0;
  seat.bot.reset();
  let state = start;
  const out = (won: boolean, capped: boolean, hpEnd: number, turn: number, heldUnpaid = 0): WaitRecord => ({ ...meta, waited, lostBy, heldBy, fellsAllBy, won, capped, hpEnd, turns: turn, heldUnpaid });
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`playWait: the fight left its screen with no end (${state.screen.screen})`);
    const enc = state.screen.enc;
    if (enc.turn > TURN_CAP) return out(false, true, 0, enc.turn);
    const obs = observe(game, state);
    let legal = decided(seat, state, obs);
    const waiting = enc.turn <= turns && legal.action.t === "endTurn" && enc.pending === null;
    if (waiting) {
      const ride = obs.legal.find((l) => l.action.t === "endTurn" && l.action.payload === "ride");
      if (ride !== undefined) {
        legal = ride;
        fellsAllBy.push(fellsAll(state, lineView(obs)));
      }
    }
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`playWait: a legal action was rejected (${legal.key})`);
    const events = flat(r.events);
    const ended = endedIn(events);
    if (waiting && fellsAllBy.length > waited) {
      waited += 1;
      lostBy.push(hp0 - (ended === "loss" ? 0 : r.state.run.hp));
      heldBy.push(lineOf(r.state)?.held ?? 0);
    }
    if (ended !== null) return out(ended === "victory", false, ended === "victory" ? hpAfterFight(events, state.run.hp) : 0, enc.turn, ended === "victory" ? (lineOf(state)?.held ?? 0) : 0);
    state = r.state;
  }
  return out(false, true, 0, TURN_CAP);
}

/** The bar of a turn record as a plain record (records travel between threads as JSON). */
export const barOfTurn = (t: TurnRecord): Bar => barOf(t.bar);
