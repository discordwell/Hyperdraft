// What a measured run or fight keeps (unit forks; bible/forks.json; players/forks.ts plays them and measures.ts reads only
// these records). Everything is played through the engine's own `step`; the player decides from the observation and its
// public sample.
//
// What a record holds:
//   - a turn: how it ended (land, ride, or nothing to land), the line's tricks then, what the landing dealt and its half
//     turns, the debts owed as it ended, whether she was Winded that turn, the health she lost to the foes' turn after
//     it, Hold spent and bails in that span, and, where read, how the same turn ends against the matched neutral foes;
//   - a fight: its act, tier and party, won, run to the turn cap, health in and out, the gifts working and free as it
//     started, 720s landed, debts let go, opened and paid, Bailiffs who came in and the health they took;
//   - a run: its result, its fights, each offer (its act and place, the gifts shown and taken, and the gifts the menu's
//     own order would take: the weighing's answer), each gift that became a debt between fights, the most half turns the
//     deck held, its routes at the end, and the plain fights played again with a freed gift dealt dead (LN349);
//   - a fight in the routes measure's shape (`dummy`): the damage dealt each turn, read to the late window's end.

import type { Action, CaseId, Difficulty, EnemyDef, Game, GameEvent, GameState, LegalAction, LogEntry, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, cardId, cloneState, contentHash, createLog, finishEndedEncounters, initialRun, legalAction, newRun, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, publicModel } from "../../../packages/sim/src/index.ts";
import { playOut as labPlayOut } from "../../../packages/discover/src/lab.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";
import type { Debt, DebtFrom, DebtRun, DebtState, Gift, LineState } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, LINE, LINE_EV, parsePayload } from "../mechanics/types.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { bailiffOf } from "../mechanics/debt/fight.ts";
import { deckHalves, routesOf } from "./decks.ts";

// ---- the records ----------------------------------------------------------------------------------------------------

/** How a turn ended: a landing, a ride, or an empty line. */
export type TurnEnd = "land" | "ride" | "none";

export type TurnRecord = {
  readonly turn: number;
  readonly end: TurnEnd;
  /** Tricks in the line as the turn ended. */
  readonly tricks: number;
  /** What the landing dealt before any Block (the line's `landed`), and the half turns it held (`spun`); 0 for none. */
  readonly dealt: number;
  readonly half: number;
  /** Debts owed as the turn ended. */
  readonly owed: number;
  /** She drew a card fewer this turn (the debt's Winded). */
  readonly winded: boolean;
  /** A Bailiff stood as the turn ended. */
  readonly bailiff: boolean;
  /** Health she lost from the turn's end to her next turn. */
  readonly lost: number;
  /** Hold spent and bails from the turn's end to her next turn. */
  readonly held: number;
  readonly bailed: number;
  /** The same turn's end against the matched neutral foes (synthesis 15.5); null where it was not read. */
  readonly neutral: TurnEnd | null;
};

export type Tier = "normal" | "elite" | "boss";

export type FightRecord = {
  /** What the record was played for (the population's part): "run", "dead", "starter-act1", "grown" and the like. */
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
  /** Gifts working as the fight started (held, their Bailiff not standing), and those a 720 let off (hers for good). */
  readonly gifts: readonly Gift[];
  readonly free: readonly Gift[];
  /** Debts owed as it started. */
  readonly owedStart: number;
  /** Landings at the owner's 720 or past it (`LineTuning.seven20` half turns). */
  readonly seven20s: number;
  /** Debts let go (the debt's `letOff`), opened in the fight (`owed`), and paid (a Bailiff beaten: `paid`). */
  readonly letOffs: number;
  readonly opened: number;
  readonly paid: number;
  /** Bailiffs who came in, and the health their hits took from her. */
  readonly bailiffs: number;
  readonly bailiffHp: number;
  readonly turns: readonly TurnRecord[];
};

/** One offer of the gods between fights. */
export type OfferRecord = {
  readonly act: number;
  readonly at: "stash" | "rest";
  readonly shown: readonly Gift[];
  readonly taken: readonly Gift[];
  /** Gifts the menu's own order takes (the run policy's play: the first listed until none): the weighing's answer under `weighed`. */
  readonly menu: number;
};

/** A gift that became a debt between fights: taken at an offer, or given unasked. */
export type GiftRecord = { readonly act: number; readonly gift: Gift; readonly from: DebtFrom };

export type RunRecord = {
  readonly tag: string;
  readonly seed: number;
  readonly player: string;
  /** The offer's arm the run was played under (`DebtTuning.offer`). */
  readonly offer: string;
  readonly result: "won" | "lost" | "capped";
  /** The act the run ended in, and the bosses beaten. */
  readonly act: number;
  readonly actsCleared: number;
  readonly fights: readonly FightRecord[];
  readonly offers: readonly OfferRecord[];
  readonly gifts: readonly GiftRecord[];
  /** The most half turns the deck held at any fight's start (decks.ts `deckHalves`). */
  readonly halvesMost: number;
  /** The routes the deck held as the run ended (decks.ts `routesOf`). */
  readonly routes: readonly string[];
  /** The deck's cards as the run ended, by kind. */
  readonly deck: readonly string[];
  /** Gifts hers for good as the run ended. */
  readonly free: readonly Gift[];
  /** Plain fights after a let-off played again from the same stop with the freed gifts dealt dead (LN349). */
  readonly dead: readonly FightRecord[];
};

/** A fight in the routes measure's shape: damage dealt each turn (index 0 is turn 1), read to the late window's end. */
export type DummyRecord = {
  readonly tag: string;
  readonly deck: string;
  /** Cards added to the deck for this read (a random hand), by kind. */
  readonly hand: readonly string[];
  /** The hand's number, or -1 for a named deck. */
  readonly handNo: number;
  readonly pool: string;
  readonly player: string;
  readonly seed: number;
  readonly fight: string;
  readonly dealt: readonly number[];
  readonly turns: number;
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
export const debtRunOf = (run: RunState): DebtRun => (run.mech?.[DEBT] as unknown as DebtRun | undefined) ?? { owed: [], free: [], letOff: 0, nextId: 1, offer: null, offers: [] };

/** A card's kind: its id, which is its key (content/keys.ts `card`). */
export const kindOf = (run: RunState, uid: number): string => (run.deck[uid as keyof RunState["deck"]]?.card as string | undefined) ?? "?";

const deckKinds = (run: RunState): string[] => Object.values(run.deck).filter((c) => c.lifetime === "run").map((c) => c.card as string);

const said = (e: GameEvent, by: string, ev: string): e is Extract<GameEvent, { e: "mech" }> => e.e === "mech" && e.by === by && e.ev === ev;
const countSaid = (events: readonly GameEvent[], by: string, ev: string): number => events.filter((e) => said(e, by, ev)).length;

/** Health she lost in these events (hits and bleeding; never a heal). */
export const lostIn = (events: readonly GameEvent[]): number => events.reduce((n, e) => n + (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 && e.cause !== "heal" ? -e.delta : 0), 0);

/** What one step's log says the modules did. */
export type StepRead = {
  readonly dealt: number;
  readonly half: number;
  readonly seven20s: number;
  readonly held: number;
  readonly bailed: number;
  readonly letOffs: number;
  readonly opened: number;
  readonly paid: number;
  /** Bailiffs who came in, by uid. */
  readonly bailiffs: readonly number[];
  readonly lost: number;
  /**
   * Health taken from her by the hits of foes of this name: the hits in each of their acts (core's `enemyAct` block,
   * labelled by the foe's name). T5 r3 (looker-rules finding 6): it read the `hp` event's `by`, which a foe's hit never
   * carries, so the forks job's debt cost read 0 health a Bailiff where the drafted sample's Bailiffs took 10.7.
   */
  readonly lostTo: (name: string) => number;
};

export function readStep(entries: readonly LogEntry[], seven20: number): StepRead {
  const events = flat(entries);
  const landed = events.filter((e) => said(e, LINE, LINE_EV.landed));
  const spun = events.filter((e): e is Extract<GameEvent, { e: "mech" }> => said(e, LINE, LINE_EV.spun));
  return {
    dealt: landed.reduce((n, e) => n + (e as Extract<GameEvent, { e: "mech" }>).n, 0),
    half: spun.reduce((n, e) => Math.max(n, e.n), 0),
    seven20s: spun.filter((e) => e.n >= seven20).length,
    held: countSaid(events, LINE, LINE_EV.held),
    bailed: countSaid(events, LINE, LINE_EV.bailed),
    letOffs: countSaid(events, DEBT, DEBT_EV.letOff),
    opened: countSaid(events, DEBT, DEBT_EV.owed),
    paid: countSaid(events, DEBT, DEBT_EV.paid),
    bailiffs: events.flatMap((e) => (said(e, DEBT, DEBT_EV.bailiff) && e.about?.foe !== undefined ? [e.about.foe as number] : [])),
    lost: lostIn(events),
    lostTo: (name) => lostInActs(entries, name),
  };
}

/** The health she lost to hits inside the acts of foes named `name`, wherever those acts stand in the log. */
function lostInActs(entries: readonly LogEntry[], name: string): number {
  let n = 0;
  for (const x of entries) {
    if (!("block" in x)) continue;
    if (x.block === "enemyAct" && x.label === name) n += flat(x.children).reduce((k, e) => k + (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 && e.cause === "damage" ? -e.delta : 0), 0);
    else n += lostInActs(x.children, name);
  }
  return n;
}

function endedIn(events: readonly GameEvent[]): "victory" | "loss" | null {
  const e = events.find((x): x is Extract<GameEvent, { e: "encounterEnded" }> => x.e === "encounterEnded");
  return e === undefined ? null : e.result;
}

/** The gifts that work as a fight starts (held, their Bailiff not standing), and those she holds for good. */
function giftsAt(state: GameState): { readonly working: Gift[]; readonly free: Gift[]; readonly owed: number } {
  const d = debtOf(state);
  const r = d ?? debtRunOf(state.run);
  const off = new Set((d?.standing ?? []).map((b) => b.debt));
  const owed = r.owed.flatMap((x) => (x.gift === null || off.has(x.id) ? [] : [x.gift]));
  return { working: [...owed, ...r.free], free: [...r.free], owed: r.owed.length };
}

/** The Bailiffs the debt holds standing in a state's fight, by uid. */
const standingIn = (state: GameState): number[] => (debtOf(state)?.standing ?? []).map((b) => b.uid);

const endOf = (payload: string): TurnEnd => {
  const p = parsePayload(payload);
  return p === null || p.t === "none" ? "none" : p.t;
};

// ---- a fight's start --------------------------------------------------------------------------------------------------

export type FightSetup = {
  readonly caseId: CaseId;
  readonly deck: readonly CardKey[];
  readonly hp: number;
  readonly maxHp: number;
  /** Board parts held. */
  readonly parts?: readonly PartKey[];
  /** Gifts owed as the fight starts, each its own debt (the Bargain's three). */
  readonly gifts?: readonly Gift[];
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

/** A fight's first state: the deck at tier 0, the parts held, the gifts owed, as a run's stops would leave them. */
export function fightStart(game: Game, f: FightSetup): GameState {
  const run = initialRun(game, {
    seed: seed(f.seed), difficulty: f.difficulty ?? "hard", forced: {}, deck: f.deck.map((c) => ({ card: cardId(c), upgraded: false, tier: 0 })),
    hp: f.hp, gold: 0, relics: (f.parts ?? []).map((p) => relicId(p)), flags: [],
  });
  const def = caseDef(game.content, f.caseId);
  run.act = def.act;
  run.maxHp = f.maxHp;
  run.hp = f.hp;
  const gifts = f.gifts ?? [];
  if (gifts.length > 0) {
    const r = debtRunOf(run);
    const owed: Debt[] = gifts.map((gift, i) => ({ id: r.nextId + i, gift, from: "stash" }));
    run.mech = { ...run.mech, [DEBT]: { ...r, owed: [...r.owed, ...owed], nextId: r.nextId + owed.length } satisfies DebtRun as never };
  }
  const state: GameState = { schema: SCHEMA, contentHash: hashOf(game), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: f.caseId, soured: false, street: null });
  finishEndedEncounters(sim);
  return state;
}

// ---- the seat ---------------------------------------------------------------------------------------------------------

/** Who plays and on what: `game` is the rules the fight is stepped under, `bot` the player. */
export type Seat = { readonly game: Game; readonly bot: Bot };

/** A player's decision on the true state, made from the observation and the public sample; refused when not legal. */
function decided(seat: Seat, state: GameState): LegalAction {
  const d = seat.bot.decide(observe(seat.game, state), publicModel(seat.game, state));
  return legalAction(seat.game, state, d.key) ?? fail(`${seat.bot.name} chose ${d.key}, which is not legal`);
}

// ---- the matched neutral foe (synthesis 15.5) ---------------------------------------------------------------------------

const hitOf = (amount: unknown): number => (typeof amount === "number" ? amount : typeof amount === "object" && amount !== null && typeof (amount as { base?: unknown }).base === "number" ? (amount as { base: number }).base : 0);

/** A foe whose every act is one plain hit of its acts' average (a growing hit at its base), with no reaction and no trait. */
export function neutralFoe(e: EnemyDef): EnemyDef {
  const hits = e.pattern.actions.map((a) => a.effect.reduce((n, op) => n + (op.op === "attack" ? hitOf(op.amount) * (typeof op.times === "number" ? op.times : hitOf(op.times)) : 0), 0));
  const avg = Math.round(hits.reduce((a, b) => a + b, 0) / hits.length);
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

/** The state with her marks of the parties gone, the spot open and every foe's Block off: what a neutral foe leaves. */
export function neutralState(state: GameState): GameState {
  const s = cloneState(state);
  if (s.screen.screen !== "encounter") return s;
  const line = s.screen.enc.mech?.[LINE] as unknown as LineState | undefined;
  if (line !== undefined) {
    line.grabbedBy = null;
    line.roped = false;
    line.whistled = false;
    line.sand = 0;
    line.spot = { ...line.spot, open: true, ropedBy: null };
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
      if (legal.action.t === "endTurn" && s.screen.enc.pending === null) return endOf(legal.action.payload);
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

/** One turn's track while it is played. */
type Turn = {
  turn: number;
  end: TurnEnd;
  tricks: number;
  owed: number;
  winded: boolean;
  bailiff: boolean;
  dealt: number;
  half: number;
  lost: number;
  held: number;
  bailed: number;
  neutral: TurnEnd | null;
};

/**
 * Plays one fight from `start` to its end with the seat's player, recording each turn; returns the record and the state
 * after. A fight not over by `TURN_CAP` is counted lost and capped.
 */
export function playFight(seat: Seat, start: GameState, meta: FightMeta, o: FightOptions = {}): { readonly record: FightRecord; readonly end: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("playFight: the start is not a fight");
  const { game } = seat;
  const caseId = start.screen.enc.caseId as string;
  const def = caseDef(game.content, caseId as CaseId);
  const seven20 = lineTuning(game).seven20;
  const at = giftsAt(start);
  const sums = { seven20s: 0, letOffs: 0, opened: 0, paid: 0, bailiffHp: 0 };
  // Every Bailiff seen in the fight: those standing as it starts (a boss's first come in as the fight opens), each the
  // debt says came in, and each the debt's state holds after a step.
  const bailiffUids = new Set<number>(standingIn(start));
  const bailiffId = bailiffOf(game);
  const bailiffName = bailiffId === null ? null : (game.content.enemies[bailiffId]?.name ?? null);
  const turns: TurnRecord[] = [];
  let t: Turn | null = null;
  const close = (): void => {
    if (t !== null) turns.push({ ...t });
    t = null;
  };
  const record = (won: boolean, capped: boolean, hpEnd: number): FightRecord => ({
    tag: meta.tag, fight: caseId, act: def.act, tier: tierOf(game, caseId), party: fightSpecOf(caseId)?.party ?? "?", deck: meta.deck, player: meta.player, seed: meta.seed,
    won, capped, hpStart: start.run.hp, hpEnd, gifts: at.working, free: at.free, owedStart: at.owed, ...sums, bailiffs: bailiffUids.size, turns,
  });
  seat.bot.reset();
  let state = start;
  let turnNo = 0;
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`playFight: the fight left its screen with no end (${state.screen.screen})`);
    const enc = state.screen.enc;
    if (enc.turn > TURN_CAP) {
      close();
      return { record: record(false, true, 0), end: state };
    }
    // A new turn's first decision.
    if (enc.turn !== turnNo && enc.pending === null) {
      close();
      turnNo = enc.turn;
      const d = debtOf(state);
      t = { turn: turnNo, end: "none", tricks: 0, owed: 0, winded: d?.winded ?? false, bailiff: false, dealt: 0, half: 0, lost: 0, held: 0, bailed: 0, neutral: o.neutral === undefined ? null : neutralEnd(o.neutral, state) };
    }
    const legal = decided(seat, state);
    const a: Action = legal.action;
    const ending = a.t === "endTurn" && enc.pending === null;
    if (ending && t !== null) {
      const line = lineOf(state);
      const d = debtOf(state);
      const on = new Set(enc.enemies.map((e) => e.uid as number));
      Object.assign(t, { end: endOf(a.payload), tricks: line?.tricks.length ?? 0, owed: d?.owed.length ?? 0, bailiff: (d?.standing ?? []).some((b) => on.has(b.uid)) });
    }
    const r = step(game, state, a, { events: true });
    if (!r.ok) throw new Error(`playFight: a legal action was rejected (${legal.key})`);
    const read = readStep(r.events, seven20);
    for (const uid of [...read.bailiffs, ...standingIn(r.state)]) bailiffUids.add(uid);
    sums.seven20s += read.seven20s;
    sums.letOffs += read.letOffs;
    sums.opened += read.opened;
    sums.paid += read.paid;
    // A Bailiff's acts are labelled by his name, which the content's own Bailiffs (The Bailiffs, a3-early) share: read
    // only in a fight where a debt's Bailiff has stood.
    if (bailiffUids.size > 0 && bailiffName !== null) sums.bailiffHp += read.lostTo(bailiffName);
    if (t !== null) {
      const cur: Turn = t;
      cur.dealt += read.dealt;
      cur.half = Math.max(cur.half, read.half);
      if (ending) {
        cur.lost += read.lost;
        cur.held += read.held;
        cur.bailed += read.bailed;
      }
    }
    const events = flat(r.events);
    const ended = endedIn(events);
    if (ended !== null) {
      close();
      return { record: record(ended === "victory", false, ended === "victory" ? hpAfterFight(events, state.run.hp) : 0), end: r.state };
    }
    state = r.state;
  }
  close();
  return { record: record(false, true, 0), end: state };
}

// ---- whole runs -------------------------------------------------------------------------------------------------------

/** How a run is played: the seat's player everywhere; `dead`, each plain fight after a let-off played again with the freed gifts dealt dead (LN349); `neutral`, each turn's end read against the matched neutral foes. */
export type RunPlan = { readonly dead: boolean; readonly neutral: Seat | null; readonly difficulty: Difficulty };

export const PLAIN_PLAN: RunPlan = { dead: false, neutral: null, difficulty: "hard" };

const isDebtAct = (a: Action): boolean => a.t === "mech" && a.id === DEBT;
const owedIds = (run: RunState): Set<number> => new Set(debtRunOf(run).owed.map((d) => d.id));
const newDebts = (before: ReadonlySet<number>, run: RunState): Debt[] => debtRunOf(run).owed.filter((d) => !before.has(d.id));

/**
 * The offer as it is first listed: each listed act stepped on a copy, so the gifts shown are named by the debt each
 * opens (the debt's own words are not read); and the menu's own order played on a copy, the first listed until none.
 */
function offerOpened(game: Game, state: GameState): { shown: Gift[]; at: "stash" | "rest"; menu: number } {
  const acts = observe(game, state).legal.filter((l) => isDebtAct(l.action));
  const before = owedIds(state.run);
  const shown: Gift[] = [];
  let at: "stash" | "rest" = "rest";
  for (const l of acts) {
    const r = step(game, state, l.action);
    if (!r.ok) continue;
    for (const d of newDebts(before, r.state.run)) {
      if (d.gift !== null) shown.push(d.gift);
      if (d.from === "stash") at = "stash";
    }
  }
  let s = state;
  for (let i = 0; i < 2 * acts.length + 2; i++) {
    const first = observe(game, s).legal.find((l) => isDebtAct(l.action));
    if (first === undefined) break;
    const r = step(game, s, first.action);
    if (!r.ok) break;
    s = r.state;
  }
  return { shown, at, menu: newDebts(before, s.run).filter((d) => d.gift !== null).length };
}

export type RunMeta = { readonly tag: string; readonly player: string };

/**
 * One whole run on a run seed: the content's starter, the seat's player everywhere, each offer and gift recorded. `from`
 * is the run's state to play on from (a planted one, in a check); absent, the run starts new.
 */
export function playRun(seat: Seat, plan: RunPlan, runSeed: number, meta: RunMeta, from?: GameState): RunRecord {
  const { game } = seat;
  const halvesFor = debtTuning(game).weigh.halvesFor;
  let state = from ?? newRun(game, { seed: seed(runSeed), difficulty: plan.difficulty });
  seat.bot.reset();
  const fights: FightRecord[] = [];
  const dead: FightRecord[] = [];
  const offers: OfferRecord[] = [];
  const gifts: GiftRecord[] = [];
  let open: { act: number; at: "stash" | "rest"; shown: Gift[]; taken: Gift[]; menu: number } | null = null;
  let halvesMost = 0;
  let result: RunRecord["result"] = "capped";
  const noteGifts = (before: ReadonlySet<number>, after: RunState, act: number): Gift[] => {
    const got: Gift[] = [];
    for (const d of newDebts(before, after))
      if (d.gift !== null && (d.from === "stash" || d.from === "rest" || d.from === "unasked")) {
        gifts.push({ act, gift: d.gift, from: d.from });
        got.push(d.gift);
      }
    return got;
  };
  const closeOffer = (): void => {
    if (open !== null) offers.push({ ...open });
    open = null;
  };
  for (let i = 0; i < RUN_DECISION_CAP; i++) {
    const screen = state.screen;
    if (screen.screen === "over") {
      result = screen.result === "won" ? "won" : "lost";
      break;
    }
    if (screen.screen === "encounter") {
      closeOffer();
      const act = state.run.act;
      halvesMost = Math.max(halvesMost, deckHalves(deckKinds(state.run), state.run.relics as readonly string[]));
      const before = owedIds(state.run);
      const { record, end } = playFight(seat, state, { tag: meta.tag, deck: "run", player: meta.player, seed: runSeed }, plan.neutral === null ? {} : { neutral: plan.neutral });
      fights.push(record);
      noteGifts(before, end.run, act);
      if (record.capped) {
        result = "capped";
        break;
      }
      state = end;
      if (record.won && record.tier === "boss" && act >= 3) {
        result = "won";
        break;
      }
      continue;
    }
    const obs = observe(game, state);
    const listed = obs.legal.some((l) => isDebtAct(l.action));
    if (!listed) closeOffer();
    else if (open === null) open = { act: state.run.act, taken: [], ...offerOpened(game, state) };
    const d = seat.bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, d.key) ?? fail(`${seat.bot.name} chose ${d.key}, which is not legal on ${state.screen.screen}`);
    const before = owedIds(state.run);
    const r = step(game, state, legal.action);
    if (!r.ok) throw new Error(`between fights: ${legal.key} was refused`);
    const got = noteGifts(before, r.state.run, state.run.act);
    if (open !== null && isDebtAct(legal.action)) (open as { taken: Gift[] }).taken.push(...got);
    // A plain fight met while she holds a freed gift: the same stop again with the freed gifts dealt dead (LN349).
    if (plan.dead && r.state.screen.screen === "encounter" && debtRunOf(state.run).free.length > 0 && tierOf(game, r.state.screen.enc.caseId as string) === "normal") {
      const copy = cloneState(state);
      copy.run.mech = { ...copy.run.mech, [DEBT]: { ...debtRunOf(copy.run), free: [] } satisfies DebtRun as never };
      const again = step(game, copy, legal.action);
      if (again.ok && again.state.screen.screen === "encounter") dead.push(playFight(seat, again.state, { tag: "dead", deck: "run", player: meta.player, seed: runSeed }).record);
    }
    state = r.state;
  }
  closeOffer();
  const cards = deckKinds(state.run);
  const r = debtRunOf(state.run);
  return {
    tag: meta.tag, seed: runSeed, player: meta.player, offer: debtTuning(game).offer, result, act: state.run.act,
    actsCleared: fights.filter((f) => f.tier === "boss" && f.won).length, fights, offers, gifts, halvesMost,
    routes: routesOf(cards, state.run.relics as readonly string[], gifts.length, halvesFor), deck: cards.sort(), free: [...r.free], dead,
  };
}

// ---- the routes measure's shape ---------------------------------------------------------------------------------------

/**
 * One fight in the routes measure's shape (discover's ROUTE_SHAPE: every foe's health and hers times its stress, read to
 * the late window's end; `pnpm discover:routes`), on `seat.game` already shaped by discover's `shaped`.
 */
export function playDummy(seat: Seat, setup: FightSetup, turns: number, meta: Omit<DummyRecord, "dealt" | "turns">): DummyRecord {
  const out = labPlayOut(seat.game, fightStart(seat.game, setup), seat.bot, turns);
  return { ...meta, dealt: out.dealt, turns: out.turns };
}
