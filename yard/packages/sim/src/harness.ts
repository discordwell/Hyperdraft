// Plays whole runs with a bot and measures them (metrics.ts). The harness holds
// the true state; the bot sees `observe` and a PublicModel only. Every
// measurement is read from the actions taken and the events `step` returns.

import type { Action, CardFaceView, CardId, CardUid, CaseId, Difficulty, EventBlock, Game, GameEvent, GameState, RelicId, StepDef } from "@yard/core";
import { cardsForSale, cardsTaken, facesTaken, legalAction, newRun, observe, payloadsOf, progressSteps, relicsOffered, seed, step } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import { countEvents, flat, tier0Step } from "./bot.ts";
import { recordStart, recordStep } from "./coverage.ts";
import type { RunRow, Stats } from "./metrics.ts";
import { TURN_BANDS, cardStat, encounterStat, leadStat, newStats, relicStat, turnClass } from "./metrics.ts";
import { publicModel } from "./model.ts";
import { WatchedBot } from "./player-cause.ts";
import { HabitBot } from "./habits.ts";
import { PricedRoute } from "./route-price.ts";
import { runGrowthOf } from "./growth.ts";
import { watchStep } from "./step-watch.ts";

export type RunOptions = {
  readonly difficulty: Difficulty;
  /** Actions before a run counts as capped. */
  readonly cap: number;
  /** Check bot.ts's Tier 0 invariants on every step (deep: the event fold and JSON round trip too). */
  readonly tier0: "off" | "on" | "deep";
  /** Sees every step after it is taken (fork-meter.ts measures the forks this way). */
  readonly onStep?: (seen: StepSeen) => void;
  /** Relics the run holds from its start (Overrides.relics). */
  readonly relics?: readonly string[];
  /** Cards added to the starting deck (Overrides.cards). */
  readonly cards?: readonly string[];
  /** A fight still going at this many turns ends the run, a stall or capped (`endAtCap`); STALL_TURNS when absent. */
  readonly fightTurns?: number;
};

/** The turns a fight may last before the run ends there (WHY.md ask 10: a player waited 57 Works on delve). */
export const STALL_TURNS = 100;

/** The last turns of a fight at the cap that must lose no health for its end to be a stall. */
export const STALL_QUIET = 10;

/**
 * How a run cut off at a cap inside a fight ends (yard/notes/delve-why/WHY.md ask 10): "stalled" when the player lost no
 * health in the fight's last STALL_QUIET turns, the player waiting while nothing threatened it, apart from wins and
 * losses; "capped" otherwise. `hpByTurn` is the player's health at each of the fight's turn starts, the first first.
 */
export function endAtCap(hpByTurn: readonly number[], hpNow: number): "stalled" | "capped" {
  const last = [...hpByTurn.slice(-STALL_QUIET), hpNow];
  if (hpByTurn.length < STALL_QUIET) return "capped";
  return last.every((hp, i) => i === 0 || hp >= last[i - 1]!) ? "stalled" : "capped";
}

/** One step as the harness took it: the state before and after, the action, its events, and the decision behind it. */
export type StepSeen = {
  readonly before: GameState;
  readonly action: Action;
  readonly after: GameState;
  readonly events: readonly EventBlock[];
  readonly decision: Decision;
};

export const RUN_DEFAULTS: RunOptions = { difficulty: "regular", cap: 20_000, tier0: "off" };

const now = (): number => Number(process.hrtime.bigint()) / 1000;

function lastStepWay(def: StepDef): "symbols" | "kills" {
  return def.goals[0].goal === "symbols" ? "symbols" : "kills";
}

type EncounterTrack = {
  readonly caseId: CaseId;
  readonly hpStart: number;
  turns: number;
  zero: number;
  progressThisTurn: boolean;
  /** Card ids played in it, for `inLosses`. */
  readonly played: string[];
};

/** newRun's deck with RunOptions.cards after the starter cards (and Hard's Junk, rule 135), or nothing to keep its default. */
function startingDeck(game: Game, o: RunOptions): { deck?: { card: CardId; upgraded: boolean }[] } {
  if (o.cards === undefined || o.cards.length === 0) return {};
  const { content } = game;
  const cards = [...content.starterDeck, ...(o.difficulty === "hard" ? [content.hardJunk] : []), ...(o.cards as readonly CardId[])];
  return { deck: cards.map((card) => ({ card, upgraded: false })) };
}

/**
 * Plays one run to its end and adds it to `stats`. Encounters are booked by
 * their `encounterStarted` and `encounterEnded` events, never by the screen:
 * one step can end a case and start the next (a soured day-11 case pays no
 * card, so its close runs the day's end and starts the boss, rules 118, 96
 * and 106), and an encounter can end as it starts.
 */
export function playMeasuredRun(game: Game, runSeed: number, bot: Bot, stats: Stats, o: RunOptions = RUN_DEFAULTS): RunRow {
  const t0 = now();
  let botMicros = 0;
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty: o.difficulty, relics: (o.relics ?? []) as readonly RelicId[], ...startingDeck(game, o) });
  bot.reset();
  const hpCurve: number[] = [state.run.hp];
  const fightHp: number[] = [];
  let encounters = 0;
  let enc: EncounterTrack | null = null;
  let bossHp: number | null = null;
  // The deck's size as each boss case starts (the doubled pool's measure (c): a line arm starved of offers shows here).
  const bossDecks: number[] = [];
  const deckSize = (s: GameState) => Object.values(s.run.deck).filter((c) => c.lifetime === "run").length;
  // The relic table (metrics.ts RelicStat): relics held as some encounter
  // started; relics offered since the last start; relics offered with an
  // encounter still to come.
  const held = new Set<string>();
  const offeredSince = new Set<string>();
  const offeredAhead = new Set<string>();
  const open = (caseId: CaseId, hp: number, relics: Iterable<string>, deck: number): EncounterTrack => {
    if (game.content.cases[caseId]?.tier === "boss" && bossHp === null) bossHp = hp;
    if (game.content.cases[caseId]?.tier === "boss") bossDecks.push(deck);
    encounters++;
    for (const r of relics) held.add(r);
    for (const r of offeredSince) offeredAhead.add(r);
    offeredSince.clear();
    return { caseId, hpStart: hp, turns: 0, zero: 0, progressThisTurn: false, played: [] };
  };
  if (state.screen.screen === "encounter") enc = open(state.screen.enc.caseId, state.run.hp, state.run.relics, deckSize(state));
  // The player's health at each of this fight's turn starts, for a run cut off inside a fight (endAtCap).
  let hpByTurn: number[] = [state.run.hp];
  // The keys of the actions taken between fights, for the run's growth (growth.ts).
  const between: string[] = [];
  const fightTurns = o.fightTurns ?? STALL_TURNS;
  recordStart(stats.coverage, state);
  const cardOf = (s: GameState, uid: CardUid): string => s.run.deck[uid]?.card ?? "?";
  let result: RunRow["result"] = "capped";

  for (let i = 0; ; i++) {
    if (state.screen.screen === "over") {
      result = state.screen.result;
      break;
    }
    if (i >= o.cap || (state.screen.screen === "encounter" && state.screen.enc.turn > fightTurns)) {
      result = state.screen.screen === "encounter" ? endAtCap(hpByTurn, state.run.hp) : "capped";
      break;
    }
    const obs = observe(game, state);
    const model = publicModel(game, state);
    const d0 = now();
    const decision = bot.decide(obs, model);
    const micros = now() - d0;
    watchStep(`run ${runSeed}`, i, state, micros / 1000);
    botMicros += micros;
    stats.cost.decisions++;
    stats.cost.steps += decision.steps;
    stats.cost.micros += micros;
    if (decision.search !== null) {
      stats.cost.searches++;
      stats.cost.searchMicros += micros;
      stats.cost.maxSearchMicros = Math.max(stats.cost.maxSearchMicros, micros);
      const s = decision.search;
      if (s.turnStart) {
        const t = stats.turns;
        t.turns++;
        t.plans += s.plans;
        t.maxPlans = Math.max(t.maxPlans, s.plans);
        if (s.capHit) t.capHits++;
        t[turnClass(s.best, s.second, s.greedy)]++;
        if (s.second !== null) {
          t.deltaSum += (s.best - s.second) / TURN_BANDS.scale;
          t.deltaN++;
          t.gaps.push(Math.round((s.best - s.second) * 1000) / 1000);
        }
        t.greedyGaps.push(Math.round((s.best - s.greedy) * 1000) / 1000);
      }
    }
    const legal = legalAction(game, state, decision.key);
    if (legal === null) throw new Error(`${bot.name} chose ${decision.key}, which is not legal`);
    if (state.screen.screen !== "encounter") between.push(legal.key);
    const action: Action = legal.action;
    const before = state;

    // Choices seen before the step, once each: as the step answers it (a module's act taken on a reward screen answers
    // no choice, and the same offer is seen again after it).
    const answers = action.t === "takeCard" || action.t === "skipCard" || action.t === "takeRelic" || action.t === "leaveRelic" || action.t === "takeThing";
    if (obs.screen.view === "reward" && answers) {
      if (obs.screen.choice.choice === "card") {
        for (const o2 of obs.screen.choice.options) for (const c of cardsTaken<CardFaceView>(o2)) cardStat(stats, c.card).offered++;
      } else {
        for (const r of relicsOffered(obs.screen.choice)) {
          relicStat(stats, r.relic).offered++;
          offeredSince.add(r.relic);
        }
      }
    }
    if (obs.screen.view === "fence" && before.screen.screen === "fence") {
      // Stocked once per visit: the visit's first decision has nothing sold or removed yet, on either shelf (core
      // `cardsForSale`; LN538): a buy from the second shelf alone counted the visit's relics again.
      const fresh = cardsForSale(obs.screen).every((c) => !c.slot.sold) && obs.screen.relics.every((r) => !r.sold) && !obs.screen.removalUsed;
      if (fresh) {
        for (const r of obs.screen.relics) {
          relicStat(stats, r.relic).stocked++;
          offeredSince.add(r.relic);
        }
      }
    }
    if (action.t === "takeCard") for (const c of facesTaken(obs, action.card)) cardStat(stats, c.card).picked++;
    if (action.t === "buyCard" || action.t === "tradeCard") cardStat(stats, action.card).bought++;
    if ((action.t === "buyCard" || action.t === "buyRelic") && obs.screen.view === "fence") {
      const beside = action.t === "buyCard" ? cardsForSale(obs.screen).find((c) => c.slot.card.card === action.card)?.slot.with : obs.screen.relics.find((r) => r.relic === action.relic)?.with;
      if (beside !== undefined) cardStat(stats, beside.card).bought++;
    }
    if (action.t === "takeRelic") relicStat(stats, action.relic).taken++;
    if (action.t === "buyRelic") relicStat(stats, action.relic).bought++;
    if (action.t === "play" && before.screen.screen === "encounter") {
      const id = cardOf(before, action.card);
      cardStat(stats, id).played++;
      enc?.played.push(id);
    }
    if (action.t === "endTurn" && before.screen.screen === "encounter") {
      for (const h of before.screen.enc.piles.hand) cardStat(stats, cardOf(before, h.uid)).held++;
      for (const uid of payloadsOf(game).cards(action.payload)) cardStat(stats, cardOf(before, uid)).spent++;
    }

    const res = o.tier0 === "off" ? step(game, state, action, { events: true }) : { ok: true as const, ...tier0Step(game, state, legal, o.tier0 === "deep") };
    if (!res.ok) throw new Error(`legal action ${decision.key} was rejected`);
    state = res.state;
    o.onStep?.({ before, action, after: state, events: res.events, decision });
    recordStep(stats.coverage, game, before, action, state, res.events);
    countEvents(stats.counters, res.events);
    const events: GameEvent[] = flat(res.events);
    // The counters bot.ts's checkedStep keeps outside countEvents.
    const k = stats.counters;
    k.actions++;
    if (state.screen.screen === "encounter") k.maxWindow = Math.max(k.maxWindow, state.screen.enc.piles.window.length);
    if (action.t === "endTurn" && before.screen.screen === "encounter") {
      k.bothSpent += before.screen.enc.turnState.bothPlayed.length;
      const end = res.events.find((b) => b.block === "endTurn");
      if (end !== undefined && state.screen.screen === "encounter") {
        const left = flat(end.children).filter((e) => e.e === "cardMoved" && e.from === "hand").length;
        k.pocketKept += before.screen.enc.piles.hand.length - left;
      }
    }
    for (const e of events) if (e.e === "cardGained" && game.content.cards[e.def]?.type === "junk") k.junkAdded++;

    // The step's events in order: the player's HP and relics as they stand at
    // each event, and each encounter's own events since it started.
    let hp = before.run.hp;
    const relics = new Set<string>(before.run.relics);
    let segment: GameEvent[] = [];
    /** An encounter ended in this step, and its point on the HP curve waits for its case's close (the heals). */
    let curvePending = false;
    for (const e of events) {
      segment.push(e);
      switch (e.e) {
        case "hp":
          if (e.unit.unit === "player") hp = e.after;
          break;
        case "relic":
          relics.add(e.relic);
          break;
        case "encounterStarted":
          if (curvePending) hpCurve.push(hp);
          curvePending = false;
          enc = open(e.case, hp, relics, deckSize(state));
          hpByTurn = [hp];
          segment = [];
          break;
        case "encounterEnded":
          if (enc !== null) fightHp.push(bookEncounter(stats, enc, e.result, hp, closingWay(before, enc.caseId, segment)));
          enc = null;
          curvePending = true;
          break;
        case "cardMoved":
          if (e.to === "hand" && (e.from === "window" || e.from === "unseen")) {
            const id = cardOf(state, e.card);
            cardStat(stats, id === "?" ? cardOf(before, e.card) : id).drawn++;
          }
          break;
        case "placed":
        case "defeated":
          if (enc !== null) enc.progressThisTurn = true;
          break;
        case "stepFilled":
          if (enc !== null && !e.optional) enc.progressThisTurn = true;
          break;
        case "turnStarted":
          if (e.turn > 1) hpByTurn.push(hp);
          if (enc !== null) {
            if (e.turn > 1) {
              enc.turns++;
              if (!enc.progressThisTurn) enc.zero++;
            }
            enc.progressThisTurn = false;
          }
          break;
        // R10: a lead is offered once and ends once. Souring (rule 118) puts the same lead back on the board, so its
        // soured arrival is no new offer and its souring no end; it ends when it is followed, pushed out or lost cold.
        case "leadArrived":
          if (!e.soured) leadStat(stats, e.lead).offered++;
          break;
        case "leadGone":
          if (e.why === "followed") leadStat(stats, e.lead).followed++;
          else if (e.why !== "closedRoute" && e.why !== "sour") leadStat(stats, e.lead).cold++;
          break;
        default:
          break;
      }
    }
    if (curvePending) hpCurve.push(state.run.hp);
  }

  const seconds = (now() - t0) / 1e6;
  let under = bot;
  while (under instanceof HabitBot || under instanceof PricedRoute) under = under.inner;
  const watched = under instanceof WatchedBot ? { watch: under.watch() } : {};
  const row: RunRow = { seed: runSeed, result, act: state.run.act, day: state.run.day, encounters, hpCurve, fightHp, bossHp, bossDecks, botSeconds: botMicros / 1e6, seconds, growth: runGrowthOf(between), ...watched };
  addRun(stats, row, held, offeredAhead);
  return row;
}

/** Books one encounter that ended with `result` at `hp` (before any heal); returns the HP it ended on, 0 for a loss. */
function bookEncounter(stats: Stats, t: EncounterTrack, result: "victory" | "loss", hp: number, way: ClosingWay): number {
  const es = encounterStat(stats, t.caseId);
  es.played++;
  const end = result === "loss" ? 0 : hp;
  const lost = Math.max(0, t.hpStart - end);
  es.hpLost += lost;
  es.hpLostAll.push(lost);
  if (lost === 0) es.noDamage++;
  // The turn the encounter ended on counts as played.
  t.turns++;
  if (!t.progressThisTurn && result !== "victory") t.zero++;
  es.turns += t.turns;
  es.zeroProgressTurns += t.zero;
  if (result === "loss") {
    es.deaths++;
    for (const id of t.played) cardStat(stats, id).inLosses++;
  } else if (way === "symbols") es.closedBySymbols++;
  else if (way === "kills") es.closedByKills++;
  else es.closedOther++;
  return end;
}

/** HP the moment the fight ended, before the case's heal (rule 96): the last `hp` event before `encounterEnded`. */
export function hpAfterFight(events: readonly GameEvent[], hpBefore: number): number {
  let hp = hpBefore;
  for (const e of events) {
    if (e.e === "encounterEnded") break;
    if (e.e === "hp" && e.unit.unit === "player") hp = e.after;
  }
  return hp;
}

type ClosingWay = "symbols" | "kills" | "other";

/**
 * How the encounter `caseId` closed, from its own events in the step that
 * closed it: its last step filled by symbols placed on it, or by kills. `before` gives the case's steps when the step began inside it;
 * an encounter that started and ended within one step reads "other".
 */
function closingWay(before: GameState, caseId: CaseId, events: readonly GameEvent[]): ClosingWay {
  if (before.screen.screen !== "encounter" || before.screen.enc.caseId !== caseId) return "other";
  const steps = progressSteps(before.screen.enc.progress);
  const last = steps[steps.length - 1];
  if (last === undefined) return "other";
  if (events.some((e) => e.e === "placed" && e.step === last.key && !e.optional)) return "symbols";
  if (events.some((e) => e.e === "defeated")) return "kills";
  return lastStepWay(last.def);
}

function addRun(stats: Stats, row: RunRow, held: ReadonlySet<string>, offeredAhead: ReadonlySet<string>): void {
  stats.runs++;
  const won = row.result === "won" ? 1 : 0;
  if (row.result === "won") stats.won++;
  else if (row.result === "lost") stats.lost++;
  else if (row.result === "stalled") stats.stalled++;
  else stats.capped++;
  stats.actReached[String(row.act)] = (stats.actReached[String(row.act)] ?? 0) + 1;
  stats.daySum += row.day;
  if (row.bossHp !== null) {
    stats.bossReached++;
    stats.bossHpSum += row.bossHp;
  }
  (row.bossDecks ?? []).forEach((n, i) => {
    stats.bossDeckSum[i] = (stats.bossDeckSum[i] ?? 0) + n;
    stats.bossDeckN[i] = (stats.bossDeckN[i] ?? 0) + 1;
  });
  row.hpCurve.forEach((hp, i) => {
    stats.hpCurveSum[i] = (stats.hpCurveSum[i] ?? 0) + hp;
    stats.hpCurveN[i] = (stats.hpCurveN[i] ?? 0) + 1;
  });
  row.fightHp.forEach((hp, i) => {
    stats.fightHpSum[i] = (stats.fightHpSum[i] ?? 0) + hp;
    stats.fightHpN[i] = (stats.fightHpN[i] ?? 0) + 1;
  });
  for (const r of held) {
    const rs = relicStat(stats, r);
    rs.held++;
    rs.wonHeld += won;
  }
  for (const r of offeredAhead) {
    if (held.has(r)) continue;
    const rs = relicStat(stats, r);
    rs.passed++;
    rs.wonPassed += won;
  }
  stats.seconds += row.seconds;
  stats.botSeconds += row.botSeconds;
}

export function emptyStats(): Stats {
  return newStats();
}
