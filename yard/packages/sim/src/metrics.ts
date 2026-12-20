// The measurements (bible part 3 section 4 Tier 1; auto-balance recs 3, 4, 8):
// per run, per encounter, per card, per relic, per lead, per turn, each
// mechanic's counter, and the cost of deciding. Every table is plain JSON and
// adds up across tasks with `mergeStats`, so a worker returns compact stats
// and the pool sums them.

import type { Counters } from "./bot.ts";
import { addCounters, newCounters } from "./bot.ts";
import type { Coverage } from "./coverage.ts";
import { mergeCoverage, newCoverage } from "./coverage.ts";
import type { GrowthUse } from "./growth.ts";
import type { WatchRead } from "./player-cause.ts";

export type RunRow = {
  readonly seed: number;
  /** "stalled": cut off inside a fight in which the player lost no health in its last turns (harness.ts endAtCap); "capped": cut off otherwise. Neither is a win or a loss. */
  readonly result: "won" | "lost" | "capped" | "stalled";
  readonly act: number;
  readonly day: number;
  readonly encounters: number;
  /** HP after each encounter once its case has closed (rule 96's heal and rule 101's included), the start first. */
  readonly hpCurve: readonly number[];
  /** HP the moment each encounter ended, before any heal; 0 for a loss. */
  readonly fightHp: readonly number[];
  /** HP as the act's boss case starts, or null when the run never reached it. */
  readonly bossHp: number | null;
  /** The deck's size as each boss case started, in order (the doubled pool's measure (c) reads a line arm's offers by it). */
  readonly bossDecks?: readonly number[];
  /** Seconds the bot spent deciding over the run, and in all (with stepping and metrics). */
  readonly botSeconds: number;
  readonly seconds: number;
  /** With a watched player (BotSpec.watch): the turns read again by the wider search, and those it beat. */
  readonly watch?: WatchRead;
  /** Its acts of growth between fights, by kind (growth.ts): rewards taken and skipped, buys, removals, upgrades, a module's acts. */
  readonly growth?: GrowthUse;
};

export type EncounterStat = {
  played: number;
  deaths: number;
  hpLost: number;
  /** HP lost in each encounter played, for the 90th percentile. */
  hpLostAll: number[];
  noDamage: number;
  turns: number;
  /** How the won encounters closed: the last step by symbols, by kills or by surviving. */
  closedBySymbols: number;
  closedByKills: number;
  closedOther: number;
  /** Player turns in which the case took nothing (no symbol placed, no step filled, no enemy defeated). */
  zeroProgressTurns: number;
};

export type CardStat = {
  offered: number;
  picked: number;
  bought: number;
  drawn: number;
  played: number;
  /** In the hand when a turn ended. */
  held: number;
  spent: number;
  /** Plays of this card in encounters that ended in a loss. */
  inLosses: number;
};

/**
 * What the relic table can know. `offered` and `taken` are relic choices (a
 * reward screen's), `stocked` and `bought` the Fence's shelf at each visit.
 * Per run: `held` counts runs that held the relic as at least one encounter
 * started, `passed` runs that were offered it (at a choice or on the shelf)
 * with an encounter still to come and never held it as one started; `wonHeld`
 * and `wonPassed` are the won ones. A relic got only after the run's last
 * fight (a boss relic while Act 1 is the last act) is in neither.
 */
export type RelicStat = { offered: number; taken: number; stocked: number; bought: number; held: number; wonHeld: number; passed: number; wonPassed: number };

/**
 * What became of each lead offered: `offered` counts its arrivals (a soured
 * lead is the same lead again, rule 118, so not a new one), `followed` the
 * times it was followed, soured or not, and `cold` the times it left unfollowed
 * for good (went cold without souring, a soured version going cold, or pushed
 * out, rule 116). A lead whose case closed through another lead (rule 122) is
 * in neither.
 */
export type LeadStat = { offered: number; followed: number; cold: number };

export type TurnStat = {
  /** Searches at the start of a player turn. */
  turns: number;
  plans: number;
  maxPlans: number;
  forced: number;
  clear: number;
  close: number;
  trap: number;
  capHits: number;
  /** Sum of the normalised gap between the best and second-best plan, over turns that had a second. */
  deltaSum: number;
  deltaN: number;
  /** Each turn's gap between the best and second-best distinct plan (turns with a second), and best minus G1's value. */
  gaps: number[];
  greedyGaps: number[];
};

export type CostStat = {
  decisions: number;
  /** Decisions that ran a search. */
  searches: number;
  steps: number;
  /** Microseconds the bot spent, over all decisions and over searches only. */
  micros: number;
  searchMicros: number;
  maxSearchMicros: number;
};

export type Stats = {
  runs: number;
  won: number;
  lost: number;
  capped: number;
  /** Runs cut off inside a fight the player waited out, losing no health (harness.ts endAtCap): neither won nor lost. */
  stalled: number;
  /** Runs ending in each act (1-based), and their days, summed. */
  actReached: Record<string, number>;
  daySum: number;
  /** Sum of HP after encounter i, and how many runs reached it, for the mean health curve. */
  hpCurveSum: number[];
  hpCurveN: number[];
  /** The same for the HP as encounter i ended, before any heal. */
  fightHpSum: number[];
  fightHpN: number[];
  /** Runs that reached a boss case, and their HP as it started, summed. */
  bossReached: number;
  bossHpSum: number;
  /** The deck's size as the i-th boss case of a run started, summed, and the runs that reached it. */
  bossDeckSum: number[];
  bossDeckN: number[];
  encounters: Record<string, EncounterStat>;
  cards: Record<string, CardStat>;
  relics: Record<string, RelicStat>;
  leads: Record<string, LeadStat>;
  turns: TurnStat;
  cost: CostStat;
  counters: Counters;
  /** What fired (coverage.ts). */
  coverage: Coverage;
  seconds: number;
  botSeconds: number;
};

export function newStats(): Stats {
  return {
    runs: 0,
    won: 0,
    lost: 0,
    capped: 0,
    stalled: 0,
    actReached: {},
    daySum: 0,
    hpCurveSum: [],
    hpCurveN: [],
    fightHpSum: [],
    fightHpN: [],
    bossReached: 0,
    bossHpSum: 0,
    bossDeckSum: [],
    bossDeckN: [],
    encounters: {},
    cards: {},
    relics: {},
    leads: {},
    turns: { turns: 0, plans: 0, maxPlans: 0, forced: 0, clear: 0, close: 0, trap: 0, capHits: 0, deltaSum: 0, deltaN: 0, gaps: [], greedyGaps: [] },
    cost: { decisions: 0, searches: 0, steps: 0, micros: 0, searchMicros: 0, maxSearchMicros: 0 },
    counters: newCounters(),
    coverage: newCoverage(),
    seconds: 0,
    botSeconds: 0,
  };
}

export function encounterStat(s: Stats, id: string): EncounterStat {
  return (s.encounters[id] ??= {
    played: 0, deaths: 0, hpLost: 0, hpLostAll: [], noDamage: 0, turns: 0,
    closedBySymbols: 0, closedByKills: 0, closedOther: 0, zeroProgressTurns: 0,
  });
}
export function cardStat(s: Stats, id: string): CardStat {
  return (s.cards[id] ??= { offered: 0, picked: 0, bought: 0, drawn: 0, played: 0, held: 0, spent: 0, inLosses: 0 });
}
export function relicStat(s: Stats, id: string): RelicStat {
  return (s.relics[id] ??= { offered: 0, taken: 0, stocked: 0, bought: 0, held: 0, wonHeld: 0, passed: 0, wonPassed: 0 });
}
export function leadStat(s: Stats, id: string): LeadStat {
  return (s.leads[id] ??= { offered: 0, followed: 0, cold: 0 });
}

function addNumbers<T extends Record<string, number | number[]>>(into: T, from: T): void {
  for (const k of Object.keys(from) as (keyof T)[]) {
    const v = from[k];
    if (Array.isArray(v)) (into[k] as number[]).push(...v);
    else (into[k] as number) = (into[k] as number) + (v as number);
  }
}

function mergeTable<T extends Record<string, number | number[]>>(into: Record<string, T>, from: Record<string, T>, make: (id: string) => T): void {
  for (const [id, v] of Object.entries(from)) addNumbers(into[id] ?? make(id), v);
}

/** Adds `from` into `into`. */
export function mergeStats(into: Stats, from: Stats): void {
  into.runs += from.runs;
  into.won += from.won;
  into.lost += from.lost;
  into.capped += from.capped;
  into.stalled += from.stalled ?? 0;
  for (const [k, v] of Object.entries(from.actReached)) into.actReached[k] = (into.actReached[k] ?? 0) + v;
  into.daySum += from.daySum;
  into.bossReached += from.bossReached;
  into.bossHpSum += from.bossHpSum;
  (from.bossDeckSum ?? []).forEach((v, i) => (into.bossDeckSum[i] = (into.bossDeckSum[i] ?? 0) + v));
  (from.bossDeckN ?? []).forEach((v, i) => (into.bossDeckN[i] = (into.bossDeckN[i] ?? 0) + v));
  from.hpCurveSum.forEach((v, i) => (into.hpCurveSum[i] = (into.hpCurveSum[i] ?? 0) + v));
  from.hpCurveN.forEach((v, i) => (into.hpCurveN[i] = (into.hpCurveN[i] ?? 0) + v));
  from.fightHpSum.forEach((v, i) => (into.fightHpSum[i] = (into.fightHpSum[i] ?? 0) + v));
  from.fightHpN.forEach((v, i) => (into.fightHpN[i] = (into.fightHpN[i] ?? 0) + v));
  mergeTable(into.encounters, from.encounters, (id) => encounterStat(into, id));
  mergeTable(into.cards, from.cards, (id) => cardStat(into, id));
  mergeTable(into.relics, from.relics, (id) => relicStat(into, id));
  mergeTable(into.leads, from.leads, (id) => leadStat(into, id));
  const t = into.turns;
  const f = from.turns;
  const maxPlans = Math.max(t.maxPlans, f.maxPlans);
  addNumbers(t, f);
  t.maxPlans = maxPlans;
  const c = into.cost;
  const maxS = Math.max(c.maxSearchMicros, from.cost.maxSearchMicros);
  addNumbers(c, from.cost);
  c.maxSearchMicros = maxS;
  addCounters(into.counters, from.counters);
  mergeCoverage(into.coverage, from.coverage);
  into.seconds += from.seconds;
  into.botSeconds += from.botSeconds;
}

// ---------------------------------------------------------------------------
// Turn classes (auto-balance rec 8). Values are in the evaluation's HP units.

export type TurnClassBands = {
  /** A gap above this between the best plan and the best plan that starts differently is forced. */
  readonly forced: number;
  /** Above this, clear; at or below, close. */
  readonly clear: number;
  /** G1's plan this far below the best is a trap. */
  readonly trap: number;
  /** The gap is normalised by this (one normalised unit = this many HP-equivalents). */
  readonly scale: number;
};

/**
 * Set 2026-12-03 from the gaps of 9,337 T2 turns (dev[0..300), plans told
 * apart up to symmetry, turn-search.ts): 11% have no distinct second plan, a
 * body runs from 0 to about 12 HP-equivalents (median 1.2), a valley follows
 * ([12, 30) holds 1.5%), and 18% sit in a cluster from 30 up (winning the
 * fight now or not). Forced is past the valley (20). Close is a second plan
 * within one HP-equivalent: the leaf value of a plan without a draw is the
 * same on every sample (no sampling noise to set it by), so the eval's unit is
 * its resolution. A trap is G1's line losing a forced-sized amount (20).
 */
export const TURN_BANDS: TurnClassBands = { forced: 20, clear: 1, trap: 20, scale: 10 };

export type TurnClass = "forced" | "clear" | "close" | "trap";

export function turnClass(best: number, second: number | null, greedy: number, b: TurnClassBands = TURN_BANDS): TurnClass {
  if (second === null) return "forced";
  if (best - greedy > b.trap) return "trap";
  const gap = best - second;
  if (gap > b.forced) return "forced";
  if (gap > b.clear) return "clear";
  return "close";
}

// ---------------------------------------------------------------------------
// Readable tables

function pct(n: number, d: number): string {
  return d === 0 ? "   -" : `${((100 * n) / d).toFixed(0).padStart(3)}%`;
}

function p90(xs: readonly number[]): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(0.9 * s.length))]!;
}

/** The stats as a text report: run outcomes, cost, turns, encounters, cards, relics, leads and counters. */
export function formatStats(s: Stats, label: string): string {
  const out: string[] = [];
  const line = (x = "") => out.push(x);
  line(`== ${label}: ${s.runs} runs, ${s.won} won (${pct(s.won, s.runs).trim()}), ${s.lost} lost, ${s.capped} capped${s.stalled > 0 ? `, ${s.stalled} stalled` : ""}`);
  const acts = Object.entries(s.actReached).sort().map(([a, n]) => `act ${a}: ${n}`).join(", ");
  line(`   ended in ${acts}; mean day ${(s.daySum / Math.max(1, s.runs)).toFixed(1)}`);
  const curve = s.hpCurveSum.map((v, i) => (v / Math.max(1, s.hpCurveN[i] ?? 1)).toFixed(0)).slice(0, 16);
  line(`   mean HP after each encounter (its case's heals done; the start first): ${curve.join(" ")}`);
  const fight = s.fightHpSum.map((v, i) => (v / Math.max(1, s.fightHpN[i] ?? 1)).toFixed(0)).slice(0, 15);
  line(`   mean HP as each encounter ended (before any heal; 0 for a loss): ${fight.join(" ")}`);
  line(`   reached the boss: ${s.bossReached} (${pct(s.bossReached, s.runs).trim()}), mean HP as it started ${(s.bossHpSum / Math.max(1, s.bossReached)).toFixed(1)}`);
  const decks = (s.bossDeckSum ?? []).map((v, i) => `${(v / Math.max(1, s.bossDeckN[i] ?? 1)).toFixed(1)} (${s.bossDeckN[i] ?? 0} runs)`);
  if (decks.length > 0) line(`   mean deck size as each boss starts: ${decks.join(", ")}`);
  const c = s.cost;
  line(
    `   cost: ${(s.seconds / Math.max(1, s.runs)).toFixed(3)} s per run (bot ${(s.botSeconds / Math.max(1, s.runs)).toFixed(3)} s), ` +
      `${c.decisions} decisions, ${c.searches} searches, ${(c.steps / Math.max(1, c.searches)).toFixed(0)} step calls per search, ` +
      `${(c.steps / Math.max(1, c.decisions)).toFixed(1)} per decision, ${(c.micros / Math.max(1, c.decisions)).toFixed(0)} µs per decision, ` +
      `${(c.searchMicros / Math.max(1, c.searches)).toFixed(0)} µs per search (max ${(c.maxSearchMicros / 1000).toFixed(0)} ms)`,
  );
  const t = s.turns;
  if (t.turns > 0) {
    line(
      `   turns: ${t.turns}, ${(t.plans / t.turns).toFixed(1)} plans each (max ${t.maxPlans}); forced ${pct(t.forced, t.turns)}, clear ${pct(t.clear, t.turns)}, ` +
        `close ${pct(t.close, t.turns)}, trap ${pct(t.trap, t.turns)}; mean gap ${(t.deltaSum / Math.max(1, t.deltaN)).toFixed(2)}; cap hit ${pct(t.capHits, t.turns)}`,
    );
  }
  line();
  line("   encounter                            played  death  HP lost (mean p90)  no-dmg  turns  by symbols/kills  zero-progress turns");
  for (const [id, e] of Object.entries(s.encounters).sort((a, b) => a[0].localeCompare(b[0]))) {
    line(
      `   ${id.padEnd(36)} ${String(e.played).padStart(6)}  ${pct(e.deaths, e.played)}  ${(e.hpLost / Math.max(1, e.played)).toFixed(1).padStart(6)} ${String(p90(e.hpLostAll)).padStart(4)}` +
        `        ${pct(e.noDamage, e.played)}  ${(e.turns / Math.max(1, e.played)).toFixed(1).padStart(5)}  ` +
        `${String(e.closedBySymbols).padStart(5)}/${e.closedByKills}${e.closedOther > 0 ? `/${e.closedOther}?` : ""}`.padEnd(26) +
        `  ${pct(e.zeroProgressTurns, e.turns)}`,
    );
  }
  line();
  line("   card                        offered picked  bought  drawn  played/drawn  spent/held  played:spent");
  for (const [id, k] of Object.entries(s.cards).sort((a, b) => a[0].localeCompare(b[0]))) {
    line(
      `   ${id.padEnd(28)} ${String(k.offered).padStart(6)} ${pct(k.picked, k.offered)}  ${String(k.bought).padStart(6)} ${String(k.drawn).padStart(6)}  ${pct(k.played, k.drawn).padStart(12)}  ${pct(k.spent, k.held).padStart(10)}  ${pct(k.played, k.played + k.spent).padStart(12)}`,
    );
  }
  if (Object.keys(s.relics).length > 0) {
    line();
    line("   Relics. Offered and taken: at a relic choice. Stocked and bought: on the Fence's shelf. Held: runs that held it as an encounter");
    line("   started. Passed up: runs offered it with an encounter still to come that never held it as one started. A relic got only after");
    line("   the last fight (a boss relic while Act 1 is the last act) is in neither. The run policy scores a relic by what it does (policy.ts");
    line("   relicFeatures), so 'taken' and 'bought' read its judgement; two relics that score alike go by a hash of the offer.");
    line("   relic                       offered  taken  stocked  bought   held  won when held   passed up  won when passed up");
    for (const [id, r] of Object.entries(s.relics).sort((a, b) => a[0].localeCompare(b[0]))) {
      line(
        `   ${id.padEnd(28)} ${String(r.offered).padStart(6)}  ${pct(r.taken, r.offered).padStart(5)}  ${String(r.stocked).padStart(7)}  ${String(r.bought).padStart(6)}` +
          `  ${String(r.held).padStart(5)}  ${pct(r.wonHeld, r.held).padStart(13)}  ${String(r.passed).padStart(10)}  ${pct(r.wonPassed, r.passed).padStart(18)}`,
      );
    }
  }
  if (Object.keys(s.leads).length > 0) {
    line();
    line("   lead                        offered followed  cold");
    for (const [id, l] of Object.entries(s.leads).sort((a, b) => a[0].localeCompare(b[0]))) {
      line(`   ${id.padEnd(28)} ${String(l.offered).padStart(6)}  ${pct(l.followed, l.offered).padStart(7)}  ${pct(l.cold, l.offered)}`);
    }
  }
  line();
  line(`   counters: ${Object.entries(s.counters).map(([k, v]) => `${k} ${v}`).join(", ")}`);
  return out.join("\n");
}
