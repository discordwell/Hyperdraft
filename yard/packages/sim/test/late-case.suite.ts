// R2's property (story v2 BUILD R2; Her Mark stage 4, wave b): with Act 2's late case on day 11, the act's deadlines come
// a day earlier (rules 107, 120, 132). Over dev seeds, on Regular and Hard, the expert's choices and the deferrer's
// (deferrer.ts: each lead the rules force is followed on its last day) must show no board day with two leads that must
// be followed, and every run that reaches Act 2's day 11 must have played the act's midpoint before it, and meet the
// late case there.
//
// Two drivers. `won`: every fight is won the moment it starts (the case closes as the engine closes a won case), and
// every other choice is the expert's run policy, or the deferrer's; so every seed reaches Act 2's day 11 and the board's
// rules meet every roll of the act's leads and elites. `fought`: the expert's own fights (T2), on fewer seeds, since a
// run of them costs seconds and most runs end before Act 2.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { ActionKey, Difficulty, Game, GameState, Observation } from "@yard/core";
import { actDef, caseIsPlayable, cloneState, encSim, createLog, finishEndedEncounters, firstEliteBy, isForcedElite, isMidpoint, lastFreeDay, leadDef, newRun, observe, seed, step } from "@yard/core";
import { DeferrerBot, RUN_POLICY, deferredChoice, makeBot, newStats, parseFlags, playMeasuredRun, runChoice, seedsOf, splitFlags } from "../src/index.ts";

const game: Game = noir;

/** What one run showed: board days with two leads due, and Act 2's day 11 as it started (null when the run never reached it). */
export type LateCaseSeen = {
  readonly twoDue: readonly string[];
  readonly day11: { readonly midpointPlayed: boolean; readonly caseId: string | null; readonly late: string | undefined } | null;
};

/** The leads on a board that must be followed today (rules 120, 132), each with a route still playable. */
function dueToday(state: GameState): string[] {
  const run = state.run;
  return run.leads
    .filter((l) => (isMidpoint(game, run, l.lead) && run.day >= lastFreeDay(game, run)) || (isForcedElite(game, run, l.lead) && run.day >= firstEliteBy(game, run)))
    .filter((l) => {
      const t = leadDef(game.content, l.lead).target;
      return (t.kind === "case" ? [t.case] : t.routes.map((r) => r.case)).some((c) => caseIsPlayable(game, run, c));
    })
    .map((l) => l.lead as string);
}

/** Reads one state of a run into what it showed. */
function watcher(tag: string): { see: (s: GameState) => void; seen: () => LateCaseSeen } {
  const twoDue: string[] = [];
  let day11: LateCaseSeen["day11"] = null;
  return {
    see: (s) => {
      const run = s.run;
      if (s.screen.screen === "board") {
        const due = dueToday(s);
        if (due.length > 1) twoDue.push(`${tag} act ${run.act} day ${run.day}: ${due.join(", ")}`);
      }
      if (run.act === 2 && run.day === 11 && day11 === null) {
        const mid = leadDef(game.content, actDef(game, run).midpoint).target;
        const cases = mid.kind === "case" ? [mid.case] : mid.routes.map((r) => r.case);
        day11 = { midpointPlayed: cases.some((c) => run.closed.includes(c)), caseId: s.screen.screen === "encounter" ? s.screen.enc.caseId : null, late: actDef(game, run).lateCase };
      }
    },
    seen: () => ({ twoDue, day11 }),
  };
}

/** The deferrer's or the expert's run choice on a screen that is not a fight (the expert's is its run policy's best). */
function chooser(policy: "expert" | "deferrer"): (obs: Observation) => ActionKey {
  return (obs) => (policy === "deferrer" ? deferredChoice(game, obs) : null) ?? runChoice(game, obs, RUN_POLICY)[0]!.legal.key;
}

/** A run whose every fight is won as it starts, the rest chosen by the policy. */
export function wonRun(sd: number, difficulty: Difficulty, policy: "expert" | "deferrer"): LateCaseSeen {
  const w = watcher(`${policy} ${difficulty} ${sd}`);
  const choose = chooser(policy);
  let state = newRun(game, { seed: seed(sd), difficulty });
  for (let i = 0; i < 5_000 && state.screen.screen !== "over"; i++) {
    w.see(state);
    if (state.screen.screen === "encounter") {
      const sim = { game, state: cloneState(state), log: createLog(false) };
      encSim(sim).enc.outcome = "victory";
      finishEndedEncounters(sim);
      state = sim.state;
      continue;
    }
    const obs = observe(game, state);
    const key = choose(obs);
    const legal = obs.legal.find((l) => l.key === key)!;
    const r = step(game, state, legal.action);
    if (!r.ok) throw new Error(`refused ${key}`);
    state = r.state;
  }
  if (state.screen.screen !== "over") throw new Error(`${policy} ${difficulty} ${sd}: no end in 5,000 actions`);
  return w.seen();
}

/** A run of the expert's own fights, its run choices the expert's or the deferrer's. */
export function foughtRun(sd: number, difficulty: Difficulty, policy: "expert" | "deferrer"): LateCaseSeen {
  const w = watcher(`fought ${policy} ${difficulty} ${sd}`);
  const expert = makeBot(game, parseFlags(splitFlags("--bot t2")).spec);
  const bot = policy === "expert" ? expert : new DeferrerBot(game, expert);
  playMeasuredRun(game, sd, bot, newStats(), { difficulty, cap: 20_000, tier0: "off", onStep: (s) => w.see(s.after) });
  return w.seen();
}

/** R2's checks over the runs `play` gives on `seeds`, on Regular and Hard, for the expert and the deferrer. */
export function lateCaseSuite(title: string, seeds: readonly number[], play: typeof wonRun, everyReaches: boolean, timeout: number): void {
  describe(title, () => {
    for (const difficulty of ["regular", "hard"] as const) {
      for (const policy of ["expert", "deferrer"] as const) {
        it(`${difficulty}, ${policy}: no day with two leads that must be followed, and the midpoint played before Act 2's day 11, which is the Last Rally`, () => {
          const runs = seeds.map((sd) => play(sd, difficulty, policy));
          expect(runs.flatMap((r) => r.twoDue)).toEqual([]);
          const reached = runs.flatMap((r) => (r.day11 === null ? [] : [r.day11]));
          if (everyReaches) expect(reached).toHaveLength(seeds.length);
          expect(reached.filter((d) => !d.midpointPlayed)).toEqual([]);
          // Each run is dealt its own late case (core run/deal.ts), and that is the one it meets.
          expect(reached.filter((d) => d.late === undefined || d.caseId !== d.late)).toEqual([]);
        }, timeout);
      }
    }
  });
}

export const devSeeds = (n: number): number[] => seedsOf("dev", n);
