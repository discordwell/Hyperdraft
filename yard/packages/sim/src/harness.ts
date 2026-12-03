// Plays whole runs with a bot and measures them (metrics.ts). The harness holds
// the true state; the bot sees `observe` and a PublicModel only. Every
// measurement is read from the actions taken and the events `step` returns.

import type { Action, CardUid, CaseId, Difficulty, EventBlock, Game, GameEvent, GameState, StepDef } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import { countEvents, flat, tier0Step } from "./bot.ts";
import { recordStart, recordStep } from "./coverage.ts";
import type { RunRow, Stats } from "./metrics.ts";
import { TURN_BANDS, cardStat, encounterStat, leadStat, newStats, relicStat, turnClass } from "./metrics.ts";
import { publicModel } from "./model.ts";

export type RunOptions = {
  readonly difficulty: Difficulty;
  /** Actions before a run counts as capped. */
  readonly cap: number;
  /** Check bot.ts's Tier 0 invariants on every step (deep: the event fold and JSON round trip too). */
  readonly tier0: "off" | "on" | "deep";
  /** Sees every step after it is taken (fork-meter.ts measures the forks this way). */
  readonly onStep?: (seen: StepSeen) => void;
};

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

function lastStepWay(def: StepDef): "symbols" | "kills" | "survive" {
  const g = def.goals[0];
  return g.goal === "symbols" ? "symbols" : g.goal === "defeat" ? "kills" : "survive";
}

type EncounterTrack = {
  readonly caseId: CaseId;
  readonly hpStart: number;
  turns: number;
  zero: number;
  progressThisTurn: boolean;
  /** Rule 51: enemy turns from the Heat turn on. */
  heat: number;
  /** Card ids played in it, for `inLosses`. */
  readonly played: string[];
};

/** Plays one run to its end and adds it to `stats`. */
export function playMeasuredRun(game: Game, runSeed: number, bot: Bot, stats: Stats, o: RunOptions = RUN_DEFAULTS): RunRow {
  const t0 = now();
  let botMicros = 0;
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty: o.difficulty });
  bot.reset();
  const hpCurve: number[] = [state.run.hp];
  let encounters = 0;
  let enc: EncounterTrack | null = null;
  let bossHp: number | null = null;
  const startEncounter = (s: GameState) => {
    if (s.screen.screen !== "encounter") return;
    if (s.screen.enc.tier === "boss" && bossHp === null) bossHp = s.run.hp;
    encounters++;
    enc = { caseId: s.screen.enc.caseId, hpStart: s.run.hp, turns: 0, zero: 0, progressThisTurn: false, heat: 0, played: [] };
  };
  startEncounter(state);
  recordStart(stats.coverage, state);
  const cardOf = (s: GameState, uid: CardUid): string => s.run.deck[uid]?.card ?? "?";
  let result: RunRow["result"] = "capped";

  for (let i = 0; i < o.cap; i++) {
    if (state.screen.screen === "over") {
      result = state.screen.result;
      break;
    }
    const obs = observe(game, state);
    const model = publicModel(game, state);
    const d0 = now();
    const decision = bot.decide(obs, model);
    const micros = now() - d0;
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
    const legal = obs.legal.find((l) => l.key === decision.key);
    if (legal === undefined) throw new Error(`${bot.name} chose ${decision.key}, which is not legal`);
    const action: Action = legal.action;
    const before = state;

    // Choices seen before the step.
    if (obs.screen.view === "reward") {
      if (obs.screen.choice.choice === "card") {
        for (const o2 of obs.screen.choice.options) cardStat(stats, o2.card).offered++;
      } else {
        for (const r of obs.screen.choice.options) relicStat(stats, r.relic).offered++;
      }
    }
    if (obs.screen.view === "fence" && before.screen.screen === "fence") {
      // Offered once per visit: the visit's first decision has nothing sold or removed yet.
      const fresh = obs.screen.cards.every((c) => !c.sold) && obs.screen.relics.every((r) => !r.sold) && !obs.screen.removalUsed;
      if (fresh) for (const r of obs.screen.relics) relicStat(stats, r.relic).offered++;
    }
    if (action.t === "takeCard") cardStat(stats, action.card).picked++;
    if (action.t === "buyCard") cardStat(stats, action.card).bought++;
    if (action.t === "takeRelic") relicStat(stats, action.relic).picked++;
    if (action.t === "buyRelic") relicStat(stats, action.relic).bought++;
    if (action.t === "play" && before.screen.screen === "encounter") {
      const id = cardOf(before, action.card);
      cardStat(stats, id).played++;
      (enc as EncounterTrack | null)?.played.push(id);
    }
    if (action.t === "endTurn" && before.screen.screen === "encounter") {
      for (const h of before.screen.enc.piles.hand) cardStat(stats, cardOf(before, h.uid)).held++;
      for (const uid of action.spend) cardStat(stats, cardOf(before, uid)).spent++;
    }

    const res = o.tier0 === "off" ? step(game, state, action, { events: true }) : { ok: true as const, ...tier0Step(game, state, legal, o.tier0 === "deep") };
    if (!res.ok) throw new Error(`legal action ${decision.key} was rejected`);
    state = res.state;
    o.onStep?.({ before, action, after: state, events: res.events, decision });
    recordStep(stats.coverage, before, action, state, res.events);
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
    const cur = enc as EncounterTrack | null;
    for (const e of events) {
      switch (e.e) {
        case "cardMoved":
          if (e.to === "hand" && (e.from === "window" || e.from === "unseen")) {
            const id = cardOf(state, e.card);
            cardStat(stats, id === "?" ? cardOf(before, e.card) : id).drawn++;
          }
          break;
        case "placed":
        case "survived":
        case "defeated":
          if (cur !== null) cur.progressThisTurn = true;
          break;
        case "stepFilled":
          if (cur !== null && !e.optional) cur.progressThisTurn = true;
          break;
        case "turnStarted":
          if (cur !== null) {
            if (e.turn > 1) {
              cur.turns++;
              if (!cur.progressThisTurn) cur.zero++;
            }
            cur.progressThisTurn = false;
          }
          break;
        case "heat":
          if (cur !== null) cur.heat++;
          break;
        case "leadArrived":
          leadStat(stats, e.lead).offered++;
          break;
        case "leadGone":
          if (e.why === "followed") leadStat(stats, e.lead).followed++;
          else if (e.why !== "closedRoute") leadStat(stats, e.lead).cold++;
          break;
        default:
          break;
      }
    }

    // An encounter that ended in this step.
    if (cur !== null && before.screen.screen === "encounter" && state.screen.screen !== "encounter") {
      const ended = state.run.lastEncounter;
      const es = encounterStat(stats, cur.caseId);
      es.played++;
      const lost = Math.max(0, cur.hpStart - (ended?.result === "loss" ? 0 : hpAfterFight(events, before.run.hp)));
      es.hpLost += lost;
      es.hpLostAll.push(lost);
      if (lost === 0) es.noDamage++;
      // The turn the encounter ended on counts as played.
      cur.turns++;
      if (!cur.progressThisTurn && ended?.result !== "victory") cur.zero++;
      es.turns += cur.turns;
      es.zeroProgressTurns += cur.zero;
      es.heatTurnsAll.push(cur.heat);
      if (ended?.result === "loss") {
        es.deaths++;
        for (const id of cur.played) cardStat(stats, id).inLosses++;
      } else {
        const way = closingWay(before, events);
        if (way === "symbols") es.closedBySymbols++;
        else if (way === "kills") es.closedByKills++;
        else if (way === "survive") es.closedBySurvive++;
        else es.closedOther++;
      }
      hpCurve.push(state.run.hp);
      enc = null;
    }
    if (state.screen.screen === "encounter" && (before.screen.screen !== "encounter" || cur === null)) startEncounter(state);
  }

  if (state.screen.screen === "over") result = state.screen.result;
  const seconds = (now() - t0) / 1e6;
  const row: RunRow = { seed: runSeed, result, act: state.run.act, day: state.run.day, encounters, hpCurve, bossHp, botSeconds: botMicros / 1e6, seconds };
  addRun(stats, row, state);
  return row;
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

/** How the last step filled: by symbols placed on it, by kills, or by a turn survived. */
function closingWay(before: GameState, events: readonly GameEvent[]): "symbols" | "kills" | "survive" | "other" {
  if (before.screen.screen !== "encounter") return "other";
  const steps = before.screen.enc.progress.steps;
  const last = steps[steps.length - 1];
  if (last === undefined) return "other";
  if (events.some((e) => e.e === "placed" && e.step === last.key && !e.optional)) return "symbols";
  if (events.some((e) => e.e === "survived" && e.step === last.key)) return "survive";
  if (events.some((e) => e.e === "defeated")) return "kills";
  return lastStepWay(last.def);
}

function addRun(stats: Stats, row: RunRow, final: GameState): void {
  stats.runs++;
  if (row.result === "won") stats.won++;
  else if (row.result === "lost") stats.lost++;
  else stats.capped++;
  stats.actReached[String(row.act)] = (stats.actReached[String(row.act)] ?? 0) + 1;
  stats.daySum += row.day;
  if (row.bossHp !== null) {
    stats.bossReached++;
    stats.bossHpSum += row.bossHp;
  }
  row.hpCurve.forEach((hp, i) => {
    stats.hpCurveSum[i] = (stats.hpCurveSum[i] ?? 0) + hp;
    stats.hpCurveN[i] = (stats.hpCurveN[i] ?? 0) + 1;
  });
  for (const r of final.run.relics) {
    const rs = relicStat(stats, r);
    rs.runs++;
    if (row.result === "won") rs.won++;
  }
  stats.seconds += row.seconds;
  stats.botSeconds += row.botSeconds;
}

export function emptyStats(): Stats {
  return newStats();
}
