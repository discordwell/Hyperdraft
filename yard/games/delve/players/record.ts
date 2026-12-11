// The forks' fights, played and recorded turn by turn (bible/forks.json; players/forks.ts runs them). A fight starts
// from a run built for it: the deck at its tiers, Wren's health, and the modules' run state carried from the fight
// before in an act. The reference player plays it through the engine's own `step`, from the observation and its
// public sample only. The record reads what the player cannot: the course's state at each turn's start, a dry run of
// the turn's end on a copy of the true state (the engine is deterministic, so it is the step's own Work and foes'
// turn), and the leaf's value of other rows on the player's own sample. measures.ts reads only these records.
//
// Every count here is sim.ts's (docs/yard/delve/mechanic/synthesis/sim.ts `playTurn`, `probeOrder`), ported:
//   - a turn a sequenced budget turn could stand in for: nothing stands on the course at its start (a flat wall not
//     counted as standing), the row builds nothing, no block is under rime, and no digging card is laid on the face;
//   - order: the same cards in the same starting blocks in every order that fits, each valued by the leaf, against the
//     chosen row's value (the mean over the orders is an order taken at random);
//   - the blocks bind (every free block filled, cards left) or the hand runs short (a free block empty, no card left).

import type { CardId, CaseId, Difficulty, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, RunState } from "../../../packages/core/src/index.ts";
import {
  SCHEMA, cardUid, caseDef, cloneState, contentHash, createCard, createLog, encSim, endTurnThroughEnemyTurn, finishEndedEncounters, initRunMech, initialRun, legalAction, observe, payloadsOf, seed, startEncounter, starterTier, step,
} from "../../../packages/core/src/index.ts";
import type { Bot, EvalWeights, LeafContext, PublicModel, T2Params } from "../../../packages/sim/src/index.ts";
import { evaluate, flat, hpAfterFight, leafValue, publicModel, rootContext, simOf } from "../../../packages/sim/src/index.ts";
import type { CourseCardData, CourseState, CourseTuning, Laid, Place, WorkRules } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { oreCount } from "../mechanics/course/forge.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { faceOf, freeBlocks } from "../mechanics/course/work.ts";
import { payloadOf, rowOf } from "../mechanics/course/row.ts";

// ---- the records --------------------------------------------------------------------------------------------------

/** The leaf's value of the chosen row and of every order of its cards, in points of Wren's health. */
export type OrderProbe = { readonly chosen: number; readonly mean: number; readonly orders: number };

/** The leaf's value of the chosen row and of the best row a beam four times as wide finds, in points of Wren's health. */
export type BeamProbe = { readonly chosen: number; readonly wide: number };

export type TurnRecord = {
  readonly turn: number;
  /** The course's blocks at the turn's start. */
  readonly len: number;
  /** Blocks a card may be laid in at the turn's start (work.ts `freeBlocks`). */
  readonly free: number;
  /** Cards in hand at the turn's start: the turn's draw. */
  readonly drawn: number;
  /** Cards in hand the course can lay: with course data and not in the tuning's `dead`. */
  readonly layable: number;
  readonly laid: number;
  /** Blocks the row takes (a spike its `spikeWidth`). */
  readonly widths: number;
  /** Something stands on the course at the turn's start, a flat wall not counted as standing. */
  readonly standing: boolean;
  /** A wall (a card with wall data) stands at the turn's start and is not flat. */
  readonly wallStands: boolean;
  /** Blocks are under rime this turn. */
  readonly rime: boolean;
  /** The row lays a card that stands (a built thing or a spike). */
  readonly builds: boolean;
  /** The row lays a digging card whose last block is the face. */
  readonly faceDig: boolean;
  /** The row lays a light (a card whose ops hold `light`). */
  readonly lightLaid: boolean;
  /** The row lays a wall. */
  readonly wallLaid: boolean;
  /** Seam ore the turn's Work dug. */
  readonly dug: number;
  /** The turn's Work won the fight. */
  readonly won: boolean;
  /** Health lost in the turn's foes' turn to arrivals the noise brought. */
  readonly toArrivals: number;
  readonly order: OrderProbe | null;
  readonly beam: BeamProbe | null;
};

export type FightRecord = {
  /** The case. */
  readonly fight: string;
  readonly place: Place;
  readonly deck: string;
  /** The population's control this fight was played under ("as-it-is" when none). */
  readonly control: string;
  readonly seed: number;
  readonly won: boolean;
  /** Not won by the turn cap: a stall, counted as lost. */
  readonly capped: boolean;
  readonly hpStart: number;
  /** Health as the fight ended, before the case's own heal; 0 for a fight lost. */
  readonly hpEnd: number;
  /** The seam's ore at the fight's start. */
  readonly seamStart: number;
  /** Arrivals the noise brought in. */
  readonly arrivals: number;
  /** The deck's tiers summed at the fight's start. */
  readonly deckTiers: number;
  /** The pack's ore at the fight's start, and after the fight closed with what it paid, every metal. */
  readonly oreStart: number;
  readonly oreEnd: number;
  /** The forge after the fight, in an act that forges: the tiers it raised and the ore it spent; null where none ran. */
  readonly forge: ForgeRecord | null;
  readonly turns: readonly TurnRecord[];
};

export type ForgeRecord = { readonly tiers: number; readonly ore: number };

export type ActRecord = {
  readonly place: Place;
  readonly deck: string;
  readonly control: string;
  readonly seed: number;
  /** Every fight of the act won, in order. */
  readonly cleared: boolean;
  readonly fights: readonly FightRecord[];
};

// ---- the course's data, read from content ----------------------------------------------------------------------

/** A card's course data (`mech.course` on its definition), or undefined for a card the course does not lay (junk). */
export function courseData(game: Game, card: string): CourseCardData | undefined {
  const def = game.content.cards[card as CardId];
  return def?.type === "junk" ? undefined : def?.mech?.["course"] as CourseCardData | undefined;
}

/** A card's width on the course: its face's cost, a spike the tuning's `spikeWidth`. */
export function widthOn(game: Game, t: CourseTuning, card: string): number {
  const def = game.content.cards[card as CardId];
  if (courseData(game, card)?.kind === "spike") return t.spikeWidth;
  return def !== undefined && def.type !== "junk" && def.type !== "habit" ? def.base.cost : 1;
}

/** The card's ops hold a light (Lampstone, Light the Room). */
export const holdsLight = (d: CourseCardData | undefined): boolean => d?.ops.some((o) => o.op === "light") === true;
/** The card is a wall (Drystone Wall, Raise the Fold). */
export const isWall = (d: CourseCardData | undefined): boolean => d?.wall !== undefined;

/** The work rules of the course in this game and place (types.ts `WorkRules`), for work.ts's readers: the starter's tier is core's (Temper's worked edge is above it). */
export function workRules(game: Game, place: Place): WorkRules {
  return {
    place,
    t: courseTuning(game),
    data: (card) => {
      const d = courseData(game, card);
      if (d === undefined) throw new Error(`card ${card} has no course data`);
      return d;
    },
    starterTier: starterTier(game),
  };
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
  /**
   * The run's difficulty, Regular when absent. Hard adds its junk to the deck (rule 135) and sizes elites and bosses up:
   * the owner plays the Fell on Hard first, and the first minute was measured on Regular alone (T5 r3 looker-rules R3).
   */
  readonly difficulty?: Difficulty;
};

const hashes = new WeakMap<Game["content"], string>();
const hashOf = (game: Game): string => {
  let h = hashes.get(game.content);
  if (h === undefined) hashes.set(game.content, (h = contentHash(game.content)));
  return h;
};

/**
 * A fight's first state, as the sim's `encounterState` makes it, with the deck at its own tiers (no core verb makes a
 * card at a tier: `createCard` does, as `initialRun` calls it), the run's act set to the case's, and the modules' run
 * state carried in. Regular difficulty unless the setup names Hard; on Hard the deck takes Hard's junk after its cards,
 * as a new run's does.
 */
export function fightStart(game: Game, f: FightSetup): GameState {
  const difficulty = f.difficulty ?? "regular";
  const run = initialRun(game, { seed: seed(f.seed), difficulty, forced: {}, deck: [], hp: f.hp, gold: 0, relics: [], flags: [] });
  for (const c of f.deck) createCard(run, c.card, c.tier, "run", "start");
  if (difficulty === "hard") createCard(run, game.content.hardJunk, 0, "run", "start");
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

// ---- the arrivals the noise brought ------------------------------------------------------------------------------

/**
 * The enemies that arrived inside a turn's start in these events: the noise's arrivals. Nothing else brings an enemy
 * in at a turn's start (a call comes in the foes' turn, a wave at its end, a case's enemies at its start).
 */
export function arrivalsIn(entries: readonly LogEntry[], inTurnStart = false): number[] {
  const out: number[] = [];
  for (const x of entries) {
    if ("block" in x) out.push(...arrivalsIn(x.children, inTurnStart || x.block === "turnStart"));
    else if (inTurnStart && x.e === "arrived") out.push(x.enemy);
  }
  return out;
}

/** Whether these events close the encounter, and how. */
function endedIn(events: readonly EventBlock[]): "victory" | "loss" | null {
  const e = flat(events).find((x): x is Extract<GameEvent, { e: "encounterEnded" }> => x.e === "encounterEnded");
  return e === undefined ? null : e.result;
}

// ---- the order of a row's cards --------------------------------------------------------------------------------------

/** A laid card as the order probe reads it: its uid and first block, and its key (the same card at the same tier is one). */
export type OrderCard = Laid & { readonly key: string; readonly width: number };

/**
 * Every distinct order of the row's cards laid left to right into the row's own starting blocks (sim.ts `probeOrder`):
 * each card in turn takes the next starting block it fits (inside the course, on free blocks not yet taken), skipping
 * blocks it does not fit; an order that cannot place every card is left out. Rows of one card, or of more than seven,
 * have none.
 */
export function ordersOf(cards: readonly OrderCard[], len: number, free: readonly boolean[]): Laid[][] {
  if (cards.length < 2 || cards.length > 7) return [];
  const blocks = cards.map((c) => c.at).sort((a, b) => a - b);
  const out: Laid[][] = [];
  const seen = new Set<string>();
  const perm = (rest: readonly OrderCard[], acc: readonly OrderCard[]): void => {
    if (rest.length === 0) {
      const key = acc.map((c) => c.key).join(",");
      if (seen.has(key)) return;
      seen.add(key);
      const used = Array<boolean>(len).fill(false);
      const row: Laid[] = [];
      let at = 0;
      for (const c of acc) {
        const fits = (b: number): boolean => {
          if (b + c.width > len) return false;
          for (let i = b; i < b + c.width; i++) if (used[i] || free[i] !== true) return false;
          return true;
        };
        while (at < blocks.length && !fits(blocks[at]!)) at++;
        if (at >= blocks.length) return;
        const b = blocks[at]!;
        for (let i = b; i < b + c.width; i++) used[i] = true;
        row.push({ uid: c.uid, at: b });
        at++;
      }
      out.push(row);
      return;
    }
    rest.forEach((c, i) => perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, c]));
  };
  perm(cards, []);
  return out;
}

// ---- the seat: a player and what is recorded ------------------------------------------------------------------------

export type Probes = { readonly order: boolean; readonly beam: boolean };

/**
 * Who plays and on what: `game` is the rules the fight is stepped under; `botGame` is what the player searches (the
 * same game, or fork fell-light's with its search filtered); `bot` is built on `botGame`.
 */
export type Seat = {
  readonly game: Game;
  readonly botGame: Game;
  readonly bot: Bot;
  /** The reference player's search numbers and weights (sim task.ts `botOptions(spec).t2`): the leaf the probes read. */
  readonly params: T2Params;
  readonly probes: Probes;
};

/** A fight not won by this turn counts as lost: a stall (sim.ts `TURN_CAP`). */
export const TURN_CAP = 30;

/** Decisions before a fight is called a stall, whatever its turn (a guard: every decision of delve's fight is a turn's end). */
const DECISION_CAP = 2000;

const quiet = createLog(false);

/** The course's state in this fight; throws for a fight with none. */
export const courseOf = (es: EncSim): CourseState => {
  const c = es.enc.mech?.[COURSE];
  if (c === undefined || c === null) throw new Error("the fight has no course state: is the defining module the course?");
  return c as unknown as CourseState;
};

/** A card of the row as the recorders read it: its block, its card and instance tier, its key (card@tier), its course data and width. */
export type RowCard = OrderCard & { readonly card: string; readonly tier: number; readonly data: CourseCardData };

/**
 * A turn's row against the course as the turn starts: the course, its rules, the blocks a card may be laid in, the row's
 * cards, the cards in hand and those of them the course can lay (with course data and not in the tuning's `dead`).
 * Both recorders read a row through this, so a fork's turn and a whole run's Work count alike.
 */
export function rowFacts(game: Game, es: EncSim, payload: string): {
  readonly c: CourseState;
  readonly rules: WorkRules;
  readonly free: boolean[];
  readonly laid: readonly RowCard[];
  readonly drawn: number;
  readonly layable: number;
} {
  const c = courseOf(es);
  const rules = workRules(game, c.place);
  const row = rowOf(payload);
  if (row === null) throw new Error(`the player's row "${payload}" does not parse`);
  const laid = row.map((l): RowCard => {
    const inst = es.run.deck[cardUid(l.uid)];
    if (inst === undefined) throw new Error(`the row lays card ${l.uid}, which is not in the deck`);
    const data = courseData(game, inst.card);
    if (data === undefined) throw new Error(`the row lays ${inst.card}, which has no course data`);
    return { ...l, card: inst.card, tier: inst.tier, key: `${inst.card}@${inst.tier}`, data, width: widthOn(game, rules.t, inst.card) };
  });
  const dead = new Set(rules.t.dead);
  const hand = es.enc.piles.hand;
  return {
    c,
    rules,
    free: freeBlocks(c, es.enc.turn, rules),
    laid,
    drawn: hand.length,
    layable: hand.filter((h) => {
      const card = es.run.deck[h.uid]?.card;
      return card !== undefined && !dead.has(card) && courseData(game, card) !== undefined;
    }).length,
  };
}

/**
 * What stands on the course at a turn's start: something stands in a block (a flat wall does not: it lies in its
 * block, LN23 (1)'s stricter count; nor does a Lampstone beside the course, which holds no block: the measure reads
 * "nothing standing on the course", T5 r2 looker-rules F1); a wall stands; blocks are under rime this turn (the
 * rightmost `rime.n` free blocks, through turn `rime.until`).
 */
export function courseFacts(c: CourseState, turn: number, data: (card: string) => CourseCardData | undefined): { readonly standing: boolean; readonly wallStands: boolean; readonly rime: boolean } {
  const onCourse = c.built.filter((b) => b.at >= 0 && !b.flat);
  return {
    standing: onCourse.length > 0,
    wallStands: onCourse.some((b) => isWall(data(b.card))),
    rime: c.rime.n > 0 && turn <= c.rime.until,
  };
}

/** One turn's record: the course at its start, the turn's end dry-run on a copy of the true state, the probes on the player's sample. */
function recordTurn(seat: Seat, state: GameState, model: PublicModel, payload: string, arrivals: ReadonlySet<number>): TurnRecord {
  const { game } = seat;
  const es = encSim({ game, state, log: quiet });
  const { c, free, laid, drawn, layable } = rowFacts(game, es, payload);
  const face = faceOf(c);

  // The turn's end on a copy of the true state: the step's own Work and foes' turn, with each foe's hits counted.
  const dry = encSim({ game, state: cloneState(state), log: quiet });
  const lost = new Map<number, number>();
  let before = 0;
  endTurnThroughEnemyTurn(dry, payload, (x, actor, at) => {
    if (actor.actor !== "enemy") return;
    if (at === "runs") before = x.run.hp;
    if (at === "ran") lost.set(actor.uid, (lost.get(actor.uid) ?? 0) + Math.max(0, before - x.run.hp));
  });
  const after = courseOf(dry);

  return {
    turn: es.enc.turn,
    len: c.len,
    free: free.filter(Boolean).length,
    drawn,
    layable,
    laid: laid.length,
    widths: laid.reduce((a, l) => a + l.width, 0),
    ...courseFacts(c, es.enc.turn, (card) => courseData(game, card)),
    builds: laid.some((l) => l.data.kind === "stands" || l.data.kind === "spike"),
    faceDig: face !== null && laid.some((l) => (l.data.digs ?? 0) > 0 && l.at + l.width - 1 === face),
    lightLaid: laid.some((l) => holdsLight(l.data)),
    wallLaid: laid.some((l) => isWall(l.data)),
    dug: Math.max(0, c.seam.ore - after.seam.ore),
    won: dry.enc.outcome === "victory",
    toArrivals: [...lost].reduce((a, [uid, n]) => a + (arrivals.has(uid) ? n : 0), 0),
    ...probes(seat, model, payload, laid, c.len, free),
  };
}

/** The order and beam probes on the player's own sample (the one its search played on), in points of Wren's health. */
function probes(seat: Seat, model: PublicModel, payload: string, laid: readonly OrderCard[], len: number, free: readonly boolean[]): { order: OrderProbe | null; beam: BeamProbe | null } {
  if (!seat.probes.order && !seat.probes.beam) return { order: null, beam: null };
  const { game, params } = seat;
  const w: EvalWeights = params.weights;
  const sample = model.sample(0);
  const counter = { steps: 0 };
  const ctx: LeafContext = rootContext(game, sample, params, counter);
  const value = (p: string): number => {
    const leaf = simOf(game, sample);
    endTurnThroughEnemyTurn(leaf, p);
    return evaluate(leaf, w, ctx) / w.hp;
  };
  const chosen = value(payload);
  let order: OrderProbe | null = null;
  if (seat.probes.order) {
    const problem = payloadsOf(game).problem;
    const es = simOf(game, sample);
    const values = ordersOf(laid, len, free)
      .map((row) => payloadOf(row))
      .filter((p) => problem(es, p) === null)
      .map(value);
    order = values.length === 0 ? null : { chosen, mean: values.reduce((a, v) => a + v, 0) / values.length, orders: values.length };
  }
  const beam = seat.probes.beam ? { chosen, wide: leafValue(game, sample, w, counter, false, ctx, 4 * params.beam).value / w.hp } : null;
  return { order, beam };
}

export type FightMeta = { readonly place: Place; readonly deck: string; readonly control: string; readonly seed: number };

/** Plays one fight from `start` to its end with the seat's player, recording each turn. Returns the record and the state after. */
export function playFight(seat: Seat, start: GameState, meta: FightMeta): { readonly record: FightRecord; readonly end: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("playFight: the start is not a fight");
  const fight = start.screen.enc.caseId;
  const seamStart = courseOf(encSim({ game: seat.game, state: start, log: quiet })).seam.start;
  const deckTiers = Object.values(start.run.deck).reduce((a, c) => a + (c.lifetime === "run" ? c.tier : 0), 0);
  const oreStart = oreCount(start.run.mech?.[COURSE] ?? null);
  const arrivals = new Set<number>();
  const turns: TurnRecord[] = [];
  seat.bot.reset();
  let state = start;
  const done = (won: boolean, capped: boolean, hpEnd: number, end: GameState) => ({
    record: { fight, ...meta, won, capped, hpStart: start.run.hp, hpEnd, seamStart, arrivals: arrivals.size, deckTiers, oreStart, oreEnd: oreCount(end.run.mech?.[COURSE] ?? null), forge: null, turns },
    end,
  });
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`playFight: the fight left its screen with no end (${state.screen.screen})`);
    const enc = state.screen.enc;
    if (enc.turn > TURN_CAP) return done(false, true, 0, state);
    const model = publicModel(seat.botGame, state);
    const d = seat.bot.decide(observe(seat.botGame, state), model);
    const legal = legalAction(seat.game, state, d.key);
    if (legal === null) throw new Error(`${seat.bot.name} chose ${d.key}, which is not legal`);
    if (legal.action.t === "endTurn" && enc.pending === null) turns.push(recordTurn(seat, state, model, legal.action.payload, arrivals));
    const r = step(seat.game, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`playFight: a legal action was rejected (${d.key})`);
    for (const uid of arrivalsIn(r.events)) arrivals.add(uid);
    const ended = endedIn(r.events);
    if (ended !== null) return done(ended === "victory", false, ended === "victory" ? hpAfterFight(flat(r.events), state.run.hp) : 0, r.state);
    state = r.state;
  }
  return done(false, true, 0, state);
}
