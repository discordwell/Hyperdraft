// The forks' fights and runs, played through the engine's own `step` and recorded (bible/forks.json; players/forks.ts
// runs them; measures.ts reads only these records). The player decides from the observation and its public sample.
//
// What a record holds, and how it is read:
//   - a turn: Daisy's health and the train as its first decision is made (after the run), the cards played, the cards
//     laid and where its end set the lever, and, while the fight has not yet reached it, whether ending every turn from
//     here with nothing played still wins (a rollout of plain ends on a copy: LN280's second number, synthesis 13.2);
//   - a fight: won, run to the turn cap, health in and out; the foes' health taken, and how much of it cards on the train
//     took (a hit credited to a card that stood coupled); Block gained; cars a foe took off the train (a coupled card
//     moved out of the standing pile inside a foe's turn) and those laid again; the cards the Hangman's hook took;
//   - a run: its result and acts cleared, its fights, and each card reward: what was offered and what was taken;
//   - a fight in the routes measure's shape (`dummy`): the damage dealt each turn, read to the late window's end;
//   - a payback fight: the example card coupled or played the first turn it is in hand, and the value (foes' health
//     taken less Daisy's health lost) by turn from then (synthesis 13.2's first number).
//
// The run's Pick-ups are the pack's own: the chart's Pick-up stops and Buck at Act 1's first switch (content/map.ts; T5 r1
// finding 2: this runner granted four the game did not give). For fork plays-itself's second arm the runner gives a
// Berth after the first boss beaten.

import type { Action, CardId, CaseId, Difficulty, Game, GameEvent, GameState, LegalAction, LogEntry, RelicId, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, cloneState, contentHash, createCard, createLog, finishEndedEncounters, gainPlace, initialRun, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, publicModel } from "../../../packages/sim/src/index.ts";
import type { Build, Slot } from "../../../packages/discover/src/types.ts";
import { fightStart as labFightStart, playOut as labPlayOut } from "../../../packages/discover/src/lab.ts";
import type { CaseData, Lever, TrainRun, TrainState } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { parsePayload, payloadOf } from "../mechanics/train/payload.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { BerthOn, CardKey, FittingKey } from "../content/keys.ts";
import { BERTH, CARD_KEYS, card, fitting } from "../content/keys.ts";

// ---- the records ----------------------------------------------------------------------------------------------------

export type TurnRecord = {
  readonly turn: number;
  /** Daisy's health as the turn's first decision is made. */
  readonly hp: number;
  /** The foes' health standing as a share of their most, then. */
  readonly share: number;
  /** Cards coupled, flatcars, Drag and Heat then (after the turn's run). */
  readonly cars: number;
  readonly flatcars: number;
  readonly drag: number;
  readonly heat: number;
  /** Cards played this turn; cards laid, and where the end set the lever. */
  readonly played: number;
  readonly laid: readonly string[];
  readonly lever: Lever;
  /** The kinds played this turn, and the foes' health taken from the pass that opened it to the one its lever made. */
  readonly cards?: readonly string[];
  readonly dealt?: number;
  /** The damage the foes' hits brought in the foes' turn that ended it, how much of it Block took, and the Block that stood as they began. Their words that take a carriage are no hit. */
  readonly brought?: number;
  readonly blocked?: number;
  readonly stood?: number;
  /** Ending every turn from here with nothing played: "won" or "lost"; null where it was not read (the fight had reached it). */
  readonly idle: "won" | "lost" | null;
};

export type FightRecord = {
  /** What the record was played for (the population's part): "run", "spread-full", "stack" and the like. */
  readonly tag: string;
  readonly fight: string;
  readonly act: number;
  readonly tier: "normal" | "elite" | "boss";
  readonly trouble: string | null;
  readonly deck: string;
  readonly player: string;
  readonly seed: number;
  readonly flatcars: number;
  readonly won: boolean;
  /** Not over by `TURN_CAP` turns: counted lost. */
  readonly capped: boolean;
  readonly hpStart: number;
  /** Health as the fight ended, before the case's own heal; 0 for a fight lost. */
  readonly hpEnd: number;
  /** Foes' health taken, and of it what cards standing on the train took. */
  readonly dealt: number;
  readonly carDealt: number;
  /** Block Daisy gained. */
  readonly block: number;
  /** The moves the foes made. */
  readonly acts: number;
  /** Cars a foe took off the train (`TAKEN`), and how many of those cards were laid again. */
  readonly lost: number;
  readonly relaid: number;
  /** The kinds the Hangman's hook took, in order. */
  readonly hooked: readonly string[];
  readonly turns: readonly TurnRecord[];
};

export type Offer = { readonly offered: readonly string[]; readonly taken: string | null };

export type RunRecord = {
  readonly tag: string;
  readonly seed: number;
  readonly deck: string;
  readonly player: string;
  /** Fittings bolted on from the run's start. */
  readonly loadout: readonly string[];
  readonly result: "won" | "lost" | "capped";
  /** Bosses beaten. */
  readonly actsCleared: number;
  readonly fights: readonly FightRecord[];
  readonly offers: readonly Offer[];
  /** The Berths given (fork plays-itself's second arm): each card's kind. */
  readonly berths: readonly string[];
};

/** A fight in the routes measure's shape: damage dealt each turn (index 0 is turn 1), read to the late window's end. */
export type DummyRecord = {
  readonly tag: string;
  readonly deck: string;
  /** The cards added to the deck for this read (a filler hand), by kind. */
  readonly hand: readonly string[];
  readonly player: string;
  readonly seed: number;
  readonly fight: string;
  readonly dealt: readonly number[];
  readonly turns: number;
};

export type PaybackRecord = {
  readonly card: string;
  readonly arm: "couple" | "play";
  readonly seed: number;
  readonly fight: string;
  /** The turn the card was first in hand and coupled or played; null when it never came or could not be. */
  readonly from: number | null;
  /** Foes' health taken less Daisy's health lost, summed from that turn, by turn from it (index 0 is that turn). */
  readonly cum: readonly number[];
};

// ---- reading the engine ---------------------------------------------------------------------------------------------

/** A fight not over by this turn counts as lost and run to the cap (the T3 simulation's cap; LN154 reads none reach it). */
export const TURN_CAP = 40;

/** Decisions before a fight is called capped whatever its turn: a guard against a card that loops. */
const DECISION_CAP = TURN_CAP * 80;

/** Decisions before a run is called capped, whatever its screen. */
const RUN_DECISION_CAP = 40_000;

const fail = (why: string): never => {
  throw new Error(why);
};

/** The train's state in a fight, or null outside one or before the module keeps it. */
export function trainOf(state: GameState): TrainState | null {
  if (state.screen.screen !== "encounter") return null;
  return (state.screen.enc.mech?.[TRAIN] as TrainState | undefined) ?? null;
}

/** The train's state in the run. */
export function trainRunOf(run: RunState): TrainRun | null {
  return (run.mech?.[TRAIN] as TrainRun | undefined) ?? null;
}

/** A card's kind: its id, which is its key (content/keys.ts `card`). */
export const kindOf = (run: RunState, uid: number): string => (run.deck[uid as keyof RunState["deck"]]?.card as string | undefined) ?? "?";

const isStarter = (key: string): boolean => (KINDS as Readonly<Record<string, { readonly rarity: string } | undefined>>)[key]?.rarity === "starter";

/** The events inside the blocks of these kinds, in order. */
export function eventsIn(entries: readonly LogEntry[], blocks: ReadonlySet<string>, inside = false): GameEvent[] {
  const out: GameEvent[] = [];
  for (const x of entries) {
    if ("block" in x) out.push(...eventsIn(x.children, blocks, inside || blocks.has(x.block)));
    else if (inside) out.push(x);
  }
  return out;
}

/** What the train says as a car leaves by a foe's doing: knocked loose or saved to the hand, hooked, pulled, tipped, sawn off, kicked off. */
const TAKEN: ReadonlySet<string> = new Set(["loose", "saved", "hook", "pull", "tip", "cut", "kick"]);
/** The foes' turn: a car the train says left in one is a car a foe took. */
const FOES_TURN: ReadonlySet<string> = new Set(["enemyTurn", "enemyAct"]);

/** Foes' health taken in these events. */
export const dealtIn = (events: readonly GameEvent[]): number => events.reduce((n, e) => n + (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0 && e.cause !== "heal" ? -e.delta : 0), 0);

/** Block Daisy gains in these events. */
export const blockIn = (events: readonly GameEvent[]): number => events.reduce((n, e) => n + (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? e.delta : 0), 0);

/** The hits on Daisy and her train in these events: the damage they brought, and what her Block took of it. */
export function metIn(events: readonly GameEvent[]): { readonly brought: number; readonly blocked: number } {
  const hits = events.flatMap((e) => (e.e === "hit" && e.target.unit === "player" && e.attack ? [e] : []));
  return { brought: hits.reduce((n, e) => n + e.amount, 0), blocked: hits.reduce((n, e) => n + e.absorbed, 0) };
}

/** The Block Daisy has as the first foe moves in this step, from what she had before it; null where none moves. */
export function stoodIn(entries: readonly LogEntry[], had: number): number | null {
  const all = eventsIn(entries, FOES_TURN);
  if (all.length === 0) return null;
  const first = flat(entries).indexOf(all[0]!);
  return flat(entries).slice(0, first).reduce((n, e) => (e.e === "block" && e.unit.unit === "player" ? e.after : n), had);
}

const trainSaid = (e: GameEvent, ev: string): e is Extract<GameEvent, { e: "mech" }> => e.e === "mech" && e.by === TRAIN && e.ev === ev;

/** What one step's log says the fight did, read from core's events and the train's own (`fire` with the health a car's fire took; `TAKEN` with the card). */
export type StepRead = {
  readonly dealt: number;
  readonly carDealt: number;
  readonly block: number;
  /** Cards a foe took off the train in its turn, and the cards the hook took (anywhere). */
  readonly lost: readonly number[];
  readonly hooked: readonly number[];
};

export function readStep(entries: readonly LogEntry[]): StepRead {
  const events = flat(entries);
  const carDealt = events.reduce((n, e) => n + (trainSaid(e, "fire") ? e.n : 0), 0);
  const lost = eventsIn(entries, FOES_TURN).flatMap((e) => (e.e === "mech" && e.by === TRAIN && TAKEN.has(e.ev) && e.about?.card !== undefined ? [e.about.card as number] : []));
  const hooked = events.flatMap((e) => (trainSaid(e, "hook") && e.about?.card !== undefined ? [e.about.card as number] : []));
  return { dealt: dealtIn(events), carDealt, block: blockIn(events), lost, hooked };
}

/** The foes' health standing as a share of their most. */
export function foesShare(state: GameState): number {
  if (state.screen.screen !== "encounter") return 0;
  const standing = state.screen.enc.enemies.filter((e) => e.hp > 0);
  const most = standing.reduce((n, e) => n + e.maxHp, 0);
  return most === 0 ? 0 : standing.reduce((n, e) => n + e.hp, 0) / most;
}

const carsOf = (s: TrainState | null): Set<number> => new Set(s === null ? [] : Object.values(s.cars));

function endedIn(events: readonly GameEvent[]): "victory" | "loss" | null {
  const e = events.find((x): x is Extract<GameEvent, { e: "encounterEnded" }> => x.e === "encounterEnded");
  return e === undefined ? null : e.result;
}

/** The plain end of the turn: nothing laid, no highball. */
const PLAIN_END: Action = { t: "endTurn", payload: "" };

/**
 * Ending every turn from `state` with nothing played: whether the fight is won, on a copy (13.2's reading; the T3
 * simulation's `passiveWins`). A choice the engine opens is answered by its first offer.
 */
export function idleWins(game: Game, state: GameState): boolean {
  let s = cloneState(state);
  for (let i = 0; i < DECISION_CAP; i++) {
    if (s.screen.screen !== "encounter") return s.run.lastEncounter?.result === "victory";
    if (s.screen.enc.turn > TURN_CAP) return false;
    const action = s.screen.enc.pending === null ? PLAIN_END : (observe(game, s).legal[0]?.action ?? fail("idleWins: a choice with no answer"));
    const r = step(game, s, action);
    if (!r.ok) return false;
    s = r.state;
  }
  return false;
}

// ---- a fight's start ------------------------------------------------------------------------------------------------

export type DeckEntry = { readonly card: CardId; readonly tier: number };

export type FightSetup = {
  readonly caseId: CaseId;
  readonly deck: readonly DeckEntry[];
  readonly hp: number;
  readonly maxHp: number;
  /** The train's flatcars this fight (the run's, as `run.mech.train` holds them). */
  readonly flatcars: number;
  /** Fittings bolted on, and the cards that start the fight coupled as the Berth's does, by carriage (a run has one, a job may ask for more): each is the deck's first of that kind. */
  readonly relics?: readonly RelicId[];
  readonly berths?: Readonly<Partial<Record<BerthOn, CardKey>>>;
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

/** A fight's first state with the deck at its tiers, the train's flatcars and Berths set in the run's train. */
export function fightStart(game: Game, f: FightSetup): GameState {
  const run = initialRun(game, {
    seed: seed(f.seed), difficulty: f.difficulty ?? "hard", forced: {}, deck: f.deck.map((c) => ({ card: c.card, upgraded: false, tier: c.tier })),
    hp: f.hp, gold: 0, relics: [...(f.relics ?? [])], flags: [],
  });
  const def = caseDef(game.content, f.caseId);
  run.act = def.act;
  run.maxHp = f.maxHp;
  run.hp = f.hp;
  const train = trainRunOf(run) ?? fail("fightStart: the game keeps no train in the run (run.mech.train)");
  const berths: Record<string, number> = { ...train.berths };
  for (const [on, key] of Object.entries(f.berths ?? {}) as [BerthOn, CardKey][]) {
    const uid = Object.values(run.deck).find((c) => c.card === key && !Object.values(berths).includes(c.uid as number))?.uid ?? fail(`fightStart: no ${key} in the deck for ${on}`);
    berths[on] = uid as number;
    if (!run.relics.includes(fitting(BERTH))) run.relics.push(fitting(BERTH));
  }
  run.mech = { ...run.mech, [TRAIN]: { ...train, flatcars: f.flatcars, berths } satisfies TrainRun };
  const state: GameState = { schema: SCHEMA, contentHash: hashOf(game), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: f.caseId, soured: false, street: def.street ? { act: run.act, day: 2 } : null });
  finishEndedEncounters(sim);
  return state;
}

/** A run between fights with these put on its train and into its deck: fittings, and cards ("ram+" is the upgraded one). */
export function given(game: Game, state: GameState, things: readonly string[]): GameState {
  const s = cloneState(state);
  for (const k of things) {
    if (k in game.content.relics) s.run.relics = [...new Set([...s.run.relics, k as RelicId])];
    else if (k.replace("+", "") in KINDS) createCard(s.run, card(k.replace("+", "") as CardKey), k.endsWith("+") ? 1 : 0, "run", gainPlace(s));
    else fail(`no fitting and no card is called ${k}`);
  }
  return s;
}

/**
 * A fight of a run kept between fights, as it starts: its train, deck, riders and debts, with this health. The cards named
 * in `coupled` start it coupled, on the second carriage and those behind it, as the First-Class Berth's does.
 */
export function fightOfRun(game: Game, kept: GameState, f: { readonly fight: CaseId; readonly hp: number; readonly seed: number; readonly coupled?: readonly string[] }): GameState {
  const state: GameState = { ...cloneState(kept), schema: SCHEMA, contentHash: hashOf(game), screen: { screen: "board" } };
  const { run } = state;
  const def = caseDef(game.content, f.fight);
  Object.assign(run, { seed: seed(f.seed), act: def.act, hp: f.hp });
  const riding = Object.fromEntries((f.coupled ?? []).map((k, i): [BerthOn, number] => [`berth_${i + 2}` as BerthOn, Object.values(run.deck).findLast((c) => c.card === card(k.replace("+", "") as CardKey))!.uid as number]));
  if (f.coupled !== undefined && f.coupled.length > 0) {
    run.relics = [...new Set([...run.relics, fitting(BERTH)])];
    run.mech = { ...run.mech, [TRAIN]: { ...trainRunOf(run)!, berths: { ...trainRunOf(run)!.berths, ...riding } } satisfies TrainRun };
  }
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: f.fight, soured: false, street: def.street ? { act: run.act, day: run.day } : null });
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

export type FightMeta = { readonly tag: string; readonly deck: string; readonly player: string; readonly seed: number };

/** The moves foes made in what a step told: a foe's turn that tells nothing was none. */
const actsIn = (xs: readonly LogEntry[]): number => xs.reduce((n, x) => n + ("block" in x ? (x.block === "enemyAct" && x.children.length > 0 ? 1 : actsIn(x.children)) : 0), 0);

/** One fight's track while it is played. */
type Track = {
  turn: number;
  hp: number;
  share: number;
  cars: number;
  flatcars: number;
  drag: number;
  heat: number;
  played: number;
  idle: "won" | "lost" | null;
  reached: boolean;
  cards: string[];
  turnDealt: number;
  met: { brought: number; blocked: number; stood: number };
  dealt: number;
  carDealt: number;
  block: number;
  acts: number;
  lost: number;
  relaid: number;
  readonly lostCards: Set<number>;
  readonly hooked: string[];
  readonly turns: TurnRecord[];
};

export type FightOptions = {
  /** Read whether ending every turn with nothing played wins, each turn until it first does (default true). */
  readonly probe?: boolean;
  /** The last turn played (default `TURN_CAP`). */
  readonly cap?: number;
};

/**
 * Plays one fight from `start` to its end with the seat's player, recording each turn; returns the record and the state
 * after. A fight not over by the cap is counted lost and capped.
 */
export function playFight(seat: Seat, start: GameState, meta: FightMeta, o: FightOptions = {}): { readonly record: FightRecord; readonly end: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("playFight: the start is not a fight");
  const { game } = seat;
  const caseId = start.screen.enc.caseId;
  const def = caseDef(game.content, caseId);
  const trouble = ((def as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[TRAIN] as CaseData | undefined)?.trouble ?? null;
  const probe = o.probe ?? true;
  const cap = o.cap ?? TURN_CAP;
  const t: Track = { turn: 0, hp: 0, share: 0, cars: 0, flatcars: 0, drag: 0, heat: 0, played: 0, idle: null, reached: false, cards: [], turnDealt: 0, met: { brought: 0, blocked: 0, stood: 0 }, dealt: 0, carDealt: 0, block: 0, acts: 0, lost: 0, relaid: 0, lostCards: new Set(), hooked: [], turns: [] };
  const record = (won: boolean, capped: boolean, hpEnd: number): FightRecord => ({
    tag: meta.tag, fight: caseId as string, act: def.act, tier: def.tier as FightRecord["tier"], trouble, deck: meta.deck, player: meta.player, seed: meta.seed,
    flatcars: trainOf(start)?.flatcars ?? 0, won, capped, hpStart: start.run.hp, hpEnd, dealt: t.dealt, carDealt: t.carDealt, block: t.block, acts: t.acts, lost: t.lost, relaid: t.relaid, hooked: t.hooked, turns: t.turns,
  });
  seat.bot.reset();
  let state = start;
  let laid: string[] = [];
  let lever: Lever = "end";
  const close = (): void => {
    if (t.turn > 0) t.turns.push({ turn: t.turn, hp: t.hp, share: t.share, cars: t.cars, flatcars: t.flatcars, drag: t.drag, heat: t.heat, played: t.played, laid, lever, cards: t.cards, dealt: t.turnDealt, ...t.met, idle: t.idle });
  };
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`playFight: the fight left its screen with no end (${state.screen.screen})`);
    const enc = state.screen.enc;
    if (enc.turn > cap) {
      close();
      return { record: record(false, true, 0), end: state };
    }
    // A new turn's first decision: its start is noted, and the plain ends read until the fight first reaches them.
    if (enc.turn !== t.turn && enc.pending === null) {
      close();
      const s = trainOf(state);
      Object.assign(t, { turn: enc.turn, hp: state.run.hp, share: foesShare(state), cars: carsOf(s).size, flatcars: s?.flatcars ?? 0, drag: s?.drag ?? 0, heat: s?.heat ?? 0, played: 0, cards: [], met: { brought: 0, blocked: 0, stood: 0 }, idle: null });
      laid = [];
      lever = "end";
      if (probe && !t.reached) {
        t.idle = idleWins(game, state) ? "won" : "lost";
        t.reached = t.idle === "won";
      }
    }
    const legal = decided(seat, state);
    const a = legal.action;
    if (a.t === "play") {
      t.played++;
      t.cards.push(kindOf(state.run, a.card));
    }
    if (a.t === "endTurn" && enc.pending === null) {
      const w = parsePayload(a.payload);
      laid = (w?.lays ?? []).map((l) => kindOf(state.run, l.card));
      lever = w?.lever ?? "end";
      for (const l of w?.lays ?? []) if (t.lostCards.has(l.card)) t.relaid++;
    }
    const r = step(game, state, a, { events: true });
    if (!r.ok) throw new Error(`playFight: a legal action was rejected (${legal.key})`);
    const events = flat(r.events);
    const read = readStep(r.events);
    t.dealt += read.dealt;
    t.carDealt += read.carDealt;
    t.block += read.block;
    t.acts += actsIn(r.events);
    for (const uid of read.lost) {
      t.lost++;
      t.lostCards.add(uid);
    }
    for (const uid of read.hooked) t.hooked.push(kindOf(state.run, uid));
    const ended = endedIn(events);
    // What a step does after the next turn has begun is that turn's: its pass.
    const next = events.findIndex((e) => e.e === "turnStarted");
    const mine = next === -1 ? events : events.slice(0, next);
    t.turnDealt += dealtIn(mine);
    const { brought, blocked } = metIn(mine);
    t.met = { brought: t.met.brought + brought, blocked: t.met.blocked + blocked, stood: stoodIn(r.events, enc.player.block) ?? t.met.stood };
    if (ended !== null) {
      close();
      return { record: record(ended === "victory", false, ended === "victory" ? hpAfterFight(events, state.run.hp) : 0), end: r.state };
    }
    if (next !== -1) {
      close();
      t.turn = 0;
      t.turnDealt = dealtIn(events.slice(next));
    }
    state = r.state;
  }
  close();
  return { record: record(false, true, 0), end: state };
}

// ---- whole runs -------------------------------------------------------------------------------------------------------

/**
 * How a run differs from the pack's own: the Berth after the first boss beaten (fork plays-itself's second arm); the fittings
 * bolted on from the start (fork flying-switch); the run stopped after Act `acts` (fork hook: Act 1 with health
 * carried). Its Pick-ups are the chart's, on the route its player takes.
 */
export type RunPlan = {
  readonly berthABoss: boolean;
  readonly loadout: readonly FittingKey[];
  readonly acts: number;
};

export const PLAIN_PLAN: RunPlan = { berthABoss: false, loadout: [], acts: 3 };

/** Of the deck, the card a Berth takes: the best non-starter, non-junk card by tier, then rarity, then kind (the T3 simulation's choice). */
export function bestCar(run: RunState, taken: ReadonlySet<number>): number | null {
  const rank: Readonly<Record<string, number>> = { rare: 3, uncommon: 2, common: 1 };
  const kinds = new Set<string>(CARD_KEYS);
  const cands = Object.values(run.deck).filter((c) => c.lifetime === "run" && kinds.has(c.card as string) && !isStarter(c.card as string) && !taken.has(c.uid as number));
  cands.sort((a, b) => b.tier - a.tier || (rank[KINDS[b.card as CardKey].rarity] ?? 0) - (rank[KINDS[a.card as CardKey].rarity] ?? 0) || (a.card as string).localeCompare(b.card as string) || (a.uid as number) - (b.uid as number));
  return (cands[0]?.uid as number | undefined) ?? null;
}

/** The run after a fight won: the plan's Berth after its first boss, its card on carriage 1. On a copy. */
function grown(state: GameState, plan: RunPlan, boss: boolean, berths: string[]): GameState {
  if (!plan.berthABoss || !boss || state.run.relics.includes(fitting(BERTH))) return state;
  const next = cloneState(state);
  const r: TrainRun = trainRunOf(next.run) ?? fail("a run with no train");
  const uid = bestCar(next.run, new Set(Object.values(r.berths)));
  if (uid === null) return state;
  next.run.relics.push(fitting(BERTH));
  berths.push(kindOf(next.run, uid));
  next.run.mech = { ...next.run.mech, [TRAIN]: { ...r, berths: { berth_1: uid } satisfies Partial<Record<BerthOn, number>> } };
  return next;
}

/** A card reward's offer as the player saw it, and what it took. */
function offerOf(obs: ReturnType<typeof observe>, key: string): Offer | null {
  if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") return null;
  const offered = obs.legal.flatMap((l) => (l.action.t === "takeCard" ? [l.action.card as string] : []));
  if (offered.length === 0) return null;
  const took = obs.legal.find((l) => l.key === key)?.action;
  return { offered, taken: took?.t === "takeCard" ? (took.card as string) : null };
}

export type RunMeta = { readonly tag: string; readonly deck: string; readonly player: string };

/** One whole run on a run seed, Hard: the content's starter, the plan's growth, the seat's player everywhere. */
export function playRun(seat: Seat, plan: RunPlan, runSeed: number, meta: RunMeta, difficulty: Difficulty = "hard"): RunRecord {
  const { game } = seat;
  let state = newRun(game, { seed: seed(runSeed), difficulty, relics: plan.loadout.map(fitting) });
  seat.bot.reset();
  const fights: FightRecord[] = [];
  const offers: Offer[] = [];
  const berths: string[] = [];
  let result: RunRecord["result"] = "capped";
  for (let i = 0; i < RUN_DECISION_CAP; i++) {
    const screen = state.screen;
    if (screen.screen === "over") {
      result = screen.result === "won" ? "won" : "lost";
      break;
    }
    if (screen.screen === "encounter") {
      const act = state.run.act;
      const { record, end } = playFight(seat, state, { ...meta, seed: runSeed });
      fights.push(record);
      if (record.capped) {
        result = "capped";
        break;
      }
      if (!record.won) {
        state = end;
        continue;
      }
      state = grown(end, plan, record.tier === "boss", berths);
      if (record.tier === "boss" && act >= plan.acts) {
        result = "won";
        break;
      }
      continue;
    }
    const obs = observe(game, state);
    const d = seat.bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, d.key) ?? fail(`${seat.bot.name} chose ${d.key}, which is not legal on ${state.screen.screen}`);
    const offer = offerOf(obs, legal.key);
    if (offer !== null) offers.push(offer);
    const r = step(game, state, legal.action);
    if (!r.ok) throw new Error(`between fights: ${legal.key} was refused`);
    state = r.state;
  }
  return {
    ...meta, seed: runSeed, loadout: [...plan.loadout], result, actsCleared: fights.filter((f) => f.tier === "boss" && f.won).length, fights, offers, berths,
  };
}

// ---- the routes measure's shape ---------------------------------------------------------------------------------------

/**
 * One fight in the routes measure's shape (discover's ROUTE_SHAPE: every foe's health and Daisy's times its stress, read
 * to the late window's end; `pnpm discover:routes`), on `game` already shaped by discover's `shaped`.
 */
export function playDummy(game: Game, bot: Bot, cards: readonly string[], fight: string, hp: number, turns: number, runSeed: number, meta: Omit<DummyRecord, "dealt" | "turns" | "fight">): DummyRecord {
  const build: Build = { deck: cards.map((c): Slot => [c, false]), relics: [] };
  const out = labPlayOut(game, labFightStart(game, build, { case: fight, difficulty: "hard", hp, turns }, runSeed), bot, turns);
  return { ...meta, fight, dealt: out.dealt, turns: out.turns };
}

// ---- payback (LN280's first number) -----------------------------------------------------------------------------------

/**
 * A payback read: the card coupled or played the first turn it is in hand, against the same fight with the other; the
 * cars it needs to show its worth stand on the train from the start as Berths do (`berths`), and it is laid on `slot`.
 * Every other turn the reference player plays, and pulls the lever where it would, but lays nothing, in both arms (the T3
 * simulation's `payback`, whose dummy laid no Drag: here a foe Ahead does, and the highball is the answer to it).
 */
export type PaybackSetup = {
  readonly card: CardKey;
  readonly arm: "couple" | "play";
  readonly slot: number;
  readonly start: GameState;
  readonly turns: number;
  readonly seed: number;
};

/** The payback fight played: the value (foes' health taken less Daisy's lost) of each turn from the forced one. */
export function playPayback(seat: Seat, p: PaybackSetup): PaybackRecord {
  const { game } = seat;
  if (p.start.screen.screen !== "encounter") throw new Error("playPayback: the start is not a fight");
  const fight = p.start.screen.enc.caseId as string;
  seat.bot.reset();
  let state = p.start;
  let from: number | null = null;
  let turn = 0;
  let value = 0;
  const byTurn: number[] = [];
  const done = (): PaybackRecord => {
    if (from !== null && turn >= from) byTurn.push(value);
    const cum: number[] = [];
    byTurn.slice(0, p.turns).forEach((v, i) => cum.push((cum[i - 1] ?? 0) + v));
    return { card: p.card, arm: p.arm, seed: p.seed, fight, from, cum };
  };
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") return done();
    const enc = state.screen.enc;
    if (enc.pending === null && enc.turn !== turn) {
      if (from !== null && turn >= from) byTurn.push(value);
      turn = enc.turn;
      value = 0;
      if (from !== null && byTurn.length >= p.turns) return done();
      if (turn > TURN_CAP) return done();
    }
    let action: Action;
    const mine = enc.pending === null && from === null ? enc.piles.hand.find((h) => kindOf(state.run, h.uid as number) === p.card) : undefined;
    if (mine !== undefined) {
      from = turn;
      if (p.arm === "couple") {
        const lay = legalAction(game, state, `endTurn:${payloadOf({ lays: [{ card: mine.uid as number, flatcar: p.slot }], lever: "end" })}`);
        if (lay === null) return { card: p.card, arm: p.arm, seed: p.seed, fight, from: null, cum: [] };
        action = lay.action;
      } else {
        const play = observe(game, state).legal.find((l) => l.action.t === "play" && (l.action.card as number) === (mine.uid as number));
        if (play === undefined) return { card: p.card, arm: p.arm, seed: p.seed, fight, from: null, cum: [] };
        action = play.action;
      }
    } else if (from === turn && enc.pending === null && p.arm === "play") action = PLAIN_END;
    else {
      const a = decided(seat, state).action;
      const lever = a.t === "endTurn" && enc.pending === null ? (parsePayload(a.payload)?.lever ?? "end") : "end";
      const pulled = lever === "end" ? null : legalAction(game, state, `endTurn:${payloadOf({ lays: [], lever })}`);
      action = a.t !== "endTurn" || enc.pending !== null ? a : (pulled?.action ?? PLAIN_END);
    }
    const before = state.run.hp;
    const r = step(game, state, action, { events: true });
    if (!r.ok) throw new Error(`playPayback: ${JSON.stringify(action)} was refused`);
    const events = flat(r.events);
    const lost = r.state.screen.screen === "encounter" ? before - r.state.run.hp : before - hpAfterFight(events, before);
    value += dealtIn(events) - Math.max(0, lost);
    state = r.state;
  }
  return done();
}
