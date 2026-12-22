// Whole runs of delve for the forks that are read on whole runs (bible/forks.json: mason-blow, temper-step, light-room;
// synthesis 13.15 and 16.4). A run starts from a road's first-morning seed (content/seeds.ts), takes no reward card, is
// given the cards its plan grants after the fights it names, and forges by its plan's order, with a cap on the edges
// raised past the starter's tier where the plan sets one. The engine's searching player plays every fight and every other choice between them. The
// record is what the forks' measures read (measures.ts): the run's result and acts cleared, and for each fight its
// Works, what stood on and beside the course as each Work began, the cards laid, a card held in hand with no free
// block, the health each card took off foes, and the noise heard.
//
// Ported from yard/notes/delve-balance/drive.ts with the T3 round 6 probe's grants, cap and records (synthesis/r6/
// probe.patch), on the real module and with no switch of the probe's. The forks' chunk command plays it
// (players/forks.ts).

import type { Bot, BotSpec } from "../../../packages/sim/src/index.ts";
import type { Difficulty, Game, GameEvent, GameState, LegalAction, LogEntry, RunState } from "../../../packages/core/src/index.ts";
import { caseDef, cardUid, cloneState, createCard, createLog, encSim, gainPlace, legalAction, newRun, observe, seed, starterTier, step } from "../../../packages/core/src/index.ts";
import { flat, hpAfterFight, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { startsFire } from "../mechanics/course/forecast.ts";
import { countsOne } from "../mechanics/course/forge.ts";
import { countEdges, onBlocks } from "../mechanics/course/ops/edges.ts";
import { onCourse } from "../mechanics/course/ops/counts.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
import type { NoiseTuning, Road, Tier } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { seedDeck } from "./decks.ts";
import { blocksBind } from "./measures.ts";
import { courseData, isWall, rowFacts } from "./record.ts";

// ---- the player -------------------------------------------------------------------------------------------------------

/**
 * The game as a player that prices the ore the course is paid at `share` of the course's own value of it at the
 * search's leaf searches it: the game's `Tuning.runWorth`, which the course's `value` reads (value.ts `courseValue`;
 * LN112). Only that price changes, so the player changes and the rules do not. Fork dig-price's policies read it.
 */
export function oreAt(game: Game, share: number): Game {
  if ((game.content.tuning.runWorth ?? 1) === share) return game;
  return { ...game, content: { ...game.content, tuning: { ...game.content.tuning, runWorth: share } } };
}

/**
 * The strong player (synthesis 13.15's footing, the balance read's player that finds the owner's line, LN56): the
 * engine's searching player at a beam of 60, with ore priced at three times the leaf's price, as the content prices it
 * for every player (LN112). Its leaf is the course's own, so the road and wave terms value.ts holds are in it (the
 * planning player of 13.15).
 */
export const STRONG: BotSpec = { bot: "t2", t2: { beam: 60 } };
export const STRONG_ORE = 3;

/** Who plays a run: `game` is the rules it is stepped under, `botGame` what the player searches, `bot` built on it. */
export type RunSeat = { readonly game: Game; readonly botGame: Game; readonly bot: Bot };

/** A seat for whole runs: the strong player unless another is named, its ore priced at `oreShare` of the leaf's price. */
export function runSeat(game: Game, player: BotSpec = STRONG, oreShare = STRONG_ORE): RunSeat {
  const botGame = oreAt(game, oreShare);
  return { game, botGame, bot: makeBot(botGame, player) };
}

// ---- the plan ---------------------------------------------------------------------------------------------------------

/** A card that joins the deck once `after` fights are won, at `tier` (the starter's when absent), as a reward or Keld's bench would give it. */
export type Grant = { readonly kind: KindKey; readonly after: number; readonly tier?: Tier };

/**
 * How a run is built: its road's seed, the cards granted, the forge's order (the kinds it raises first, each kind's
 * lowest tier first; a kind not named after them, in the forge's own order), and the most edges the forge raises past the
 * starter's tier (null: no cap). No other card is taken: a reward is skipped, and the player is shown no card to take, buy or remove.
 */
export type RunPlan = { readonly road: Road; readonly grants: readonly Grant[]; readonly forge: readonly KindKey[]; readonly raisedCap: number | null };

// ---- the record -------------------------------------------------------------------------------------------------------

/** One Work: what stood as it began, the row it fired, and what the hand held. */
export type WorkRecord = {
  /** Kinds standing on the course as the Work began, with how many: on a block and not lying flat. */
  readonly stood: Readonly<Record<string, number>>;
  /** Kinds standing beside the course as the Work began (a Lampstone, Temper after their Work). */
  readonly beside: Readonly<Record<string, number>>;
  /** Walls standing on the course as the Work began: things with a wall's numbers (the Fold and drystone walls), not lying flat. */
  readonly walls: number;
  /** The row's cards by kind, left to right. */
  readonly row: readonly string[];
  /** Cards laid. */
  readonly laid: number;
  /** Edges in the row Temper counts (ops/edges.ts `countEdges`, as `temperBar` reads them; A4 r2: no card marks one). */
  readonly counted: number;
  /** Blocks a card could be laid in as the Work began, and the blocks the row took. */
  readonly free: number;
  readonly widths: number;
  /** Cards in hand the course could lay. */
  readonly layable: number;
  /** A card the course could lay was left in hand while no block was free (measures.ts `blocksBind`). */
  readonly held: boolean;
};

/** One fight of a run. */
export type RunFight = {
  /** The case, its name and its act. */
  readonly fight: string;
  readonly name: string;
  readonly act: number;
  /** The act's boss (the case's tier). */
  readonly boss: boolean;
  readonly won: boolean;
  /** Still going at `WORK_CAP` Works: the run ends there. */
  readonly stalled: boolean;
  readonly hpStart: number;
  /** Health as the fight ended, before the case's own heal; 0 for a fight lost. */
  readonly hpEnd: number;
  /** Noise heard in the fight, in noise: each ore dug and each ring, as the noise module counts them. */
  readonly noise: number;
  /** Health taken off foes, by the kind of the card whose fire took it ("other" for health a fire did not take). */
  readonly dealt: Readonly<Record<string, number>>;
  /** The deck as the fight began: kind@tier, sorted. */
  readonly deck: readonly string[];
  readonly works: readonly WorkRecord[];
};

export type RunResult = "won" | "lost" | "stalled" | "capped";

export type RunRecord = {
  readonly road: Road;
  readonly seed: number;
  readonly result: RunResult;
  /** Bosses felled: the acts cleared. */
  readonly actsCleared: number;
  readonly fights: readonly RunFight[];
  /** The plan's grants as they joined the deck: kind@tier, after which fight won. */
  readonly granted: readonly string[];
  /** The forge's raises, in order: the kind and the tier it reached. */
  readonly raised: readonly string[];
  /** Anything gained that the plan did not name, as the action's key: empty while the plan holds. */
  readonly taken: readonly string[];
};

/** A fight still going at this many Works is a stall and ends the run (drive.ts `STALL`). */
export const WORK_CAP = 60;

/** Decisions before a run is called capped, whatever its screen (a guard: no run of delve comes near it). */
const DECISION_CAP = 20_000;

/** Health taken off foes outside a card's fire. */
export const OTHER = "other";

const quiet = createLog(false);
const fail = (why: string): never => {
  throw new Error(why);
};

const KIND_OF: ReadonlyMap<string, string> = new Map((Object.keys(KINDS) as KindKey[]).map((k) => [kindId(k) as string, k]));

/** A card's kind ("drive"), or its id for a card that is no kind (Hard's Rubble). */
export const kindOf = (card: string): string => KIND_OF.get(card) ?? card;

const bump = (m: Record<string, number>, k: string, n = 1): void => {
  m[k] = (m[k] ?? 0) + n;
};

const deckList = (run: RunState): string[] =>
  Object.values(run.deck)
    .filter((c) => c.lifetime === "run")
    .map((c) => `${kindOf(c.card)}@${c.tier}`)
    .sort();

// ---- reading a step's events ------------------------------------------------------------------------------------------

type MechLine = Extract<GameEvent, { e: "mech" }>;

const names = new WeakMap<Game["content"], readonly (readonly [string, string])[]>();

/** The content's card names with their kinds, the longest first, so "Drystone Wall" is found before a shorter name inside it. */
function namesOf(game: Game): readonly (readonly [string, string])[] {
  let n = names.get(game.content);
  if (n === undefined) {
    n = Object.values(game.content.cards)
      .map((d) => [d.name, kindOf(d.id)] as const)
      .sort((a, b) => b[0].length - a[0].length);
    names.set(game.content, n);
  }
  return n;
}

/** The kind of the card a `fired` line is about: its `about.card` where the course names it, else the card name its words say. */
export function firedKind(game: Game, run: RunState, x: MechLine): string {
  const uid = x.about?.card;
  const card = uid === undefined ? undefined : run.deck[uid]?.card;
  if (card !== undefined) return kindOf(card);
  const told = x.told ?? "";
  return namesOf(game).find(([name]) => told.includes(name))?.[1] ?? OTHER;
}

/** Blocks of a step that are not the Work: health foes lose in them is no card's. */
const NOT_THE_WORK: ReadonlySet<string> = new Set(["enemyTurn", "enemyAct", "turnStart", "encounterStart", "encounterEnd"]);

/**
 * Health taken off foes in a step's events, by the kind of the card whose fire took it: each loss of a foe's health to
 * damage in the Work (the `endTurn` block) goes to the card the course last said fired; any other to `OTHER`.
 */
export function dealtIn(entries: readonly LogEntry[], fired: (x: MechLine) => string, into: Record<string, number>): void {
  let firing: string | null = null;
  const walk = (xs: readonly LogEntry[], work: boolean): void => {
    for (const x of xs) {
      if ("block" in x) {
        const inner = x.block === "endTurn" ? true : NOT_THE_WORK.has(x.block) ? false : work;
        walk(x.children, inner);
        if (inner !== work) firing = null;
      } else if (x.e === "mech" && x.by === COURSE && startsFire(x.ev)) firing = work ? fired(x) : null;
      else if (x.e === "hp" && x.unit.unit === "enemy" && x.cause === "damage") bump(into, work && firing !== null ? firing : OTHER, -x.delta);
    }
  };
  walk(entries, false);
}

/** Noise heard in these events, in noise: each ore dug and each ring the course said, as the noise module counts them. */
export function noiseIn(events: readonly GameEvent[], t: NoiseTuning): number {
  let units = 0;
  for (const x of events) {
    if (x.e !== "mech" || x.by !== COURSE) continue;
    if (x.ev === "dug") units += x.n * t.ore;
    else if (x.ev === "rang") units += x.n * t.ring;
  }
  return units / t.unit;
}

// ---- one Work and one fight ---------------------------------------------------------------------------------------

/** A Work's record from the fight as it begins and the row the player lays. */
export function workOf(game: Game, state: GameState, payload: string): WorkRecord {
  const es = encSim({ game, state, log: quiet });
  const { c, rules, free, laid, layable } = rowFacts(game, es, payload);
  const stood: Record<string, number> = {};
  const beside: Record<string, number> = {};
  let walls = 0;
  for (const b of c.built) {
    if (onCourse(b)) {
      bump(stood, kindOf(b.card));
      if (isWall(courseData(game, b.card))) walls++;
    } else if (b.at < 0) bump(beside, kindOf(b.card));
  }
  const counts = { free: free.filter(Boolean).length, widths: laid.reduce((a, l) => a + l.width, 0), layable, laid: laid.length };
  return {
    stood,
    beside,
    walls,
    row: laid.map((l) => kindOf(l.card)),
    counted: countEdges(onBlocks(c.len, laid), -1, rules.t, rules.starterTier, c.seam.metal),
    ...counts,
    held: blocksBind(counts),
  };
}

/** Plays one fight of a run from its first state to its end, recording each Work. Returns the record and the state after. */
export function fightOf(seat: RunSeat, start: GameState): { readonly fight: RunFight; readonly state: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("fightOf: the start is not a fight");
  const { game } = seat;
  const caseId = start.screen.enc.caseId;
  const def = caseDef(game.content, caseId);
  const nt = noiseTuning(game);
  const dealt: Record<string, number> = {};
  const works: WorkRecord[] = [];
  let noise = 0;
  let state = start;
  const done = (won: boolean, stalled: boolean, hpEnd: number, end: GameState) => ({
    fight: { fight: caseId, name: def.name, act: start.run.act, boss: def.tier === "boss", won, stalled, hpStart: start.run.hp, hpEnd, noise, dealt, deck: deckList(start.run), works },
    state: end,
  });
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`fightOf: the fight left its screen with no end (${state.screen.screen})`);
    if (works.length >= WORK_CAP) return done(false, true, state.run.hp, state);
    const d = seat.bot.decide(observe(seat.botGame, state), publicModel(seat.botGame, state));
    const legal = legalAction(game, state, d.key) ?? fail(`${seat.bot.name} chose ${d.key}, which is not legal`);
    if (legal.action.t === "endTurn" && state.screen.enc.pending === null) works.push(workOf(game, state, legal.action.payload));
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`fightOf: a legal action was rejected (${d.key})`);
    const run = state.run;
    dealtIn(r.events, (x) => firedKind(game, run, x), dealt);
    const events = flat(r.events);
    noise += noiseIn(events, nt);
    const ended = events.find((x): x is Extract<GameEvent, { e: "encounterEnded" }> => x.e === "encounterEnded");
    if (ended !== undefined) return done(ended.result === "victory", false, ended.result === "victory" ? hpAfterFight(events, state.run.hp) : 0, r.state);
    state = r.state;
  }
  return done(false, true, state.run.hp, state);
}

// ---- between fights ---------------------------------------------------------------------------------------------------

/** Actions that gain or lose a card or a relic: the plan's, never the player's. */
const GAINS: ReadonlySet<string> = new Set(["takeCard", "buyCard", "takeRelic", "buyRelic", "tradeCard", "removeCard", "upgrade"]);

/** The forge's raise of a card: the uid it raises, or null for any other action. */
function raiseOf(a: LegalAction): number | null {
  if (a.action.t !== "mech" || a.action.id !== COURSE) return null;
  const m = /^raise:([1-9][0-9]*)$/.exec(a.action.payload);
  return m === null ? null : Number(m[1]);
}

/** A night at the bunk spent on the deck in the rest's place, a card raised or burned: the deck is the plan's, so no choice of the player's. */
const bunkOnDeck = (a: LegalAction): boolean => a.action.t === "mech" && a.action.id === COURSE && /^(?:sit|burn):/.test(a.action.payload);

/** Of the run's copies of a counting spike, the one the Work counts: the highest tier, then the lowest uid. */
function countedCopy(run: RunState, card: string): number | null {
  const copies = Object.values(run.deck).filter((c) => c.lifetime === "run" && c.card === card);
  copies.sort((a, b) => b.tier - a.tier || a.uid - b.uid);
  return copies[0]?.uid ?? null;
}

/**
 * The raise the plan takes among those offered, or null: the plan's order (its kinds first, in order, each kind's lowest
 * tier first, then the lowest uid; a kind not named after them, in the order offered), and no edge raised past the
 * starter's tier once the deck holds `raisedCap` edges raised past it. Of a spike that reads a count it raises only the copy
 * that counts, as a person would: 2026-12-12, A2 (ask T5-forge-fold; LN90, LN111): the forks' mason with a second Fold
 * raised the two in turn (204 of 890 raises to the Fold that does not count).
 */
export function forgeChoice(game: Game, run: RunState, plan: RunPlan, offered: readonly LegalAction[]): LegalAction | null {
  const base = starterTier(game);
  const edge = (card: string): boolean => courseData(game, card)?.kind === "edge";
  const raised = Object.values(run.deck).filter((c) => c.lifetime === "run" && edge(c.card) && c.tier > base).length;
  const raises = offered.flatMap((a, i) => {
    const uid = raiseOf(a);
    const inst = uid === null ? undefined : run.deck[cardUid(uid)];
    if (uid === null || inst === undefined) return [];
    if (countsOne(game, inst.card) && countedCopy(run, inst.card) !== uid) return [];
    if (plan.raisedCap !== null && edge(inst.card) && inst.tier <= base && raised >= plan.raisedCap) return [];
    const at = plan.forge.indexOf(kindOf(inst.card) as KindKey);
    return [{ a, rank: [at === -1 ? 1000 + i : at, inst.tier, uid] as const }];
  });
  raises.sort((x, y) => x.rank[0] - y.rank[0] || x.rank[1] - y.rank[1] || x.rank[2] - y.rank[2]);
  return raises[0]?.a ?? null;
}

/** The plan's grants after the `won`th fight won, on a copy of the state: each card joins the deck at its tier. */
function granted(game: Game, state: GameState, plan: RunPlan, won: number, log: string[]): GameState {
  const due = plan.grants.filter((g) => g.after === won);
  if (due.length === 0) return state;
  const next = cloneState(state);
  for (const g of due) {
    const tier = g.tier ?? starterTier(game);
    createCard(next.run, kindId(g.kind), tier, "run", gainPlace(next));
    log.push(`${g.kind}@${tier} after ${won}`);
  }
  return next;
}

/**
 * The ways on a plan's run takes on the run's map (content/map.ts): a fight wherever one is a way on, as every day of the
 * lead board was a fight, so the roads are read on the fights and the ore they meet, and the plan's grants stand in for
 * Keld's bench. With no fight a way on (the bunk's row, the boss), every way on. Every other action is kept.
 */
export function fightsFirst(game: Game, state: GameState, legal: readonly LegalAction[]): LegalAction[] {
  const map = state.run.map;
  const rules = game.content.map;
  const kindOfStop = (a: LegalAction): string | undefined => (a.action.t === "travel" ? map?.stops.find((x) => x.id === (a.action as { readonly stop: string }).stop)?.kind : undefined);
  const fight = (a: LegalAction): boolean => {
    const kind = kindOfStop(a);
    return kind !== undefined && rules?.kinds[kind]?.does.does === "fight";
  };
  return legal.some(fight) ? legal.filter((a) => a.action.t !== "travel" || fight(a)) : [...legal];
}

/**
 * One choice between fights: the plan's raise at the forge while it takes one; on a reward, no card; on the map, a
 * fight where one is a way on (`fightsFirst`); otherwise the player's choice among what gains nothing and raises nothing
 * (the forge is the plan's).
 */
function between(seat: RunSeat, plan: RunPlan, state: GameState, raised: string[], taken: string[]): GameState {
  const obs = observe(seat.botGame, state);
  const raise = forgeChoice(seat.game, state.run, plan, obs.legal);
  let key: string;
  if (raise !== null) {
    const inst = state.run.deck[cardUid(raiseOf(raise)!)]!;
    raised.push(`${kindOf(inst.card)}@${inst.tier + 1}`);
    key = raise.key;
  } else {
    const kept = fightsFirst(seat.game, state, obs.legal.filter((a) => !GAINS.has(a.action.t) && raiseOf(a) === null && !bunkOnDeck(a)));
    const skip = kept.find((a) => a.action.t === "skipCard");
    if (skip !== undefined) key = skip.key;
    else if (kept.length > 0) key = seat.bot.decide({ ...obs, legal: kept }, publicModel(seat.botGame, state)).key;
    else {
      key = seat.bot.decide(obs, publicModel(seat.botGame, state)).key;
      // A3 r1 (the integrator, 2026-12-12): a keepsake a harder fight or a boss offers with no way to leave it (ask
      // G2-keepsake-leave) is no choice of the plan's, so it is not counted as taken.
      const t = obs.legal.find((a) => a.key === key)?.action.t ?? "";
      if (GAINS.has(t) && !(t === "takeRelic" && obs.legal.every((a) => a.action.t === "takeRelic"))) taken.push(key);
    }
  }
  const legal = legalAction(seat.game, state, key) ?? fail(`${key} is not legal on ${state.screen.screen}`);
  const r = step(seat.game, state, legal.action);
  if (!r.ok) throw new Error(`between fights: ${key} was refused`);
  return r.state;
}

// ---- a run ------------------------------------------------------------------------------------------------------------

/** One whole run of the plan on a run seed, Hard unless named: the starter and the road's seed, the plan's grants and forge, the seat's player. */
export function playRun(seat: RunSeat, plan: RunPlan, runSeed: number, difficulty: Difficulty = "hard"): RunRecord {
  const { game } = seat;
  const deck = [
    ...seedDeck(plan.road, starterTier(game)).map((c) => ({ card: kindId(c.key), upgraded: false, tier: c.tier })),
    // Rule 135: a deck given whole leaves Hard's junk out, so it is added here as a new run adds it.
    ...(difficulty === "hard" ? [{ card: game.content.hardJunk, upgraded: false }] : []),
  ];
  let state = newRun(game, { seed: seed(runSeed), difficulty, deck });
  seat.bot.reset();
  const fights: RunFight[] = [];
  const grants: string[] = [];
  const raised: string[] = [];
  const taken: string[] = [];
  let result: RunResult = "capped";
  for (let i = 0; i < DECISION_CAP; i++) {
    const screen = state.screen;
    if (screen.screen === "over") {
      result = screen.result;
      break;
    }
    if (screen.screen === "encounter") {
      const f = fightOf(seat, state);
      fights.push(f.fight);
      if (f.fight.stalled) {
        result = "stalled";
        break;
      }
      state = f.fight.won ? granted(game, f.state, plan, fights.filter((x) => x.won).length, grants) : f.state;
      continue;
    }
    state = between(seat, plan, state, raised, taken);
  }
  return { road: plan.road, seed: runSeed, result, actsCleared: fights.filter((f) => f.boss && f.won).length, fights, granted: grants, raised, taken };
}
