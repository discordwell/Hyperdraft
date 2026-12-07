// A label races its options (fit.ts raceOptions, tune-fit 2026-12-05): every option plays the first samples, a rival
// plainly worse than the leader stops, and the close contenders play on to the cap. The fit and its reports read labels
// whose options played different counts.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { FitLabel } from "../src/index.ts";
import { BOT_DEFAULTS, PRIOR_WEIGHTS, RUN_POLICY, SearchBot, agreement, boardVerdicts, decisionsOf, chooseLambda, paired, publicModel, raceOptions } from "../src/index.ts";
import { rand } from "../../protocol/test/truth/helpers.ts";

/** Option i's value on sample k: its true value plus noise shared by sample (as common shuffles give) and its own. */
function world(truth: readonly number[], seed: number, sd = 16) {
  const r = rand(seed);
  const normal = () => {
    let s = 0;
    for (let i = 0; i < 12; i++) s += r.next();
    return s - 6;
  };
  const shared: number[] = [];
  const own = new Map<string, number>();
  const calls: [number, number][] = [];
  const value = (i: number, k: number) => {
    calls.push([i, k]);
    shared[k] ??= normal() * sd;
    const key = `${i}/${k}`;
    if (!own.has(key)) own.set(key, normal() * sd * 0.8);
    return truth[i]! + shared[k]! + own.get(key)!;
  };
  return { value, calls };
}

const RACE = { cap: 12, z: 1.5, floor: 8 };
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const best = (v: readonly (readonly number[])[]) => v.reduce((bi, x, i) => (mean(x) > mean(v[bi]!) ? i : bi), 0);

describe("a label races its options", () => {
  it("with no race every option plays the first samples and no more, in option then sample order", () => {
    const w = world([0, -5, -50], 1);
    const r = raceOptions(3, 4, null, w.value);
    expect(r.values.map((v) => v.length)).toEqual([4, 4, 4]);
    expect(r.at[2]).toEqual([0, 1, 2, 3]);
    expect(w.calls.slice(0, 4)).toEqual([[0, 0], [0, 1], [0, 2], [0, 3]]);
  });

  it("races two halves on their own samples: the second half never reads the first's", () => {
    const w = world([0, -3, -40], 2);
    const r = raceOptions(3, 3, RACE, w.value);
    for (const at of r.at) {
      const first = at.filter((k) => k < RACE.cap);
      const second = at.filter((k) => k >= RACE.cap);
      expect(first.slice(0, 3)).toEqual([0, 1, 2]);
      expect(second.slice(0, 3)).toEqual([12, 13, 14]);
      expect(Math.max(...first)).toBeLessThan(RACE.cap);
      expect(Math.max(...second)).toBeLessThan(2 * RACE.cap);
    }
  });

  it("stops an option plainly worse than the leader and plays the close ones on toward the cap", () => {
    let far = 0;
    let close = 0;
    for (let s = 0; s < 40; s++) {
      const r = raceOptions(3, 2, RACE, world([0, -2, -60], 100 + s).value);
      far += r.values[2]!.length;
      close += Math.min(r.values[0]!.length, r.values[1]!.length);
      for (const at of r.at) expect(at.filter((k) => k < RACE.cap).length).toBeLessThanOrEqual(RACE.cap);
    }
    // Two halves: the far option plays its first 2 in each and stops; the close ones play on.
    expect(far / 40).toBeLessThan(6);
    expect(close / 40).toBeGreaterThan(12);
  });

  it("plays every option alike only the first samples of each half: a choice with no consequence", () => {
    const r = raceOptions(3, 2, RACE, () => -10);
    expect(r.values.map((v) => v.length)).toEqual([4, 4, 4]);
  });

  it("finds the best of five more often than every option on four samples, at no more rollouts", () => {
    // One option 6 HP better than four alike: the decisions a label must get right. One half of a race (cap 5) against
    // every option on four.
    const truth = [-6, -6, 0, -6, -6];
    let raced = 0;
    let fixed = 0;
    let rollouts = 0;
    const n = 300;
    for (let s = 0; s < n; s++) {
      const a = raceOptions(5, 2, { cap: 5, z: 1, floor: 8 }, world(truth, 1000 + s).value);
      const b = raceOptions(5, 4, null, world(truth, 1000 + s).value);
      const firstHalf = a.values.map((v, i) => v.filter((_, j) => a.at[i]![j]! < 5));
      if (best(firstHalf) === 2) raced++;
      if (best(b.values) === 2) fixed++;
      rollouts += firstHalf.reduce((p, v) => p + v.length, 0);
    }
    expect(rollouts / n).toBeLessThanOrEqual(20);
    expect(raced).toBeGreaterThan(fixed);
  });
});

describe("the fit reads raced labels", () => {
  it("pairs options by the sample each played, and splits a raced label by its two races", () => {
    const obs = observe(noir, firstBoard());
    const keys = obs.legal.map((l) => l.key);
    expect(keys.length).toBeGreaterThanOrEqual(2);
    // Option 0 played samples 0-3 and 8-9, the rest 0-1 and 8-9. The first race finds option 0 best, the second (samples
    // 8 and 9: -11 against -10.6) another: the halves disagree. Split by count instead (option 0's first three and last
    // three), both halves would pick option 0.
    const label: FitLabel = {
      seed: 1, act: 1, day: obs.run.day, kind: "board", obs, half: 8,
      options: keys.map((key, i) => (i === 0 ? { key, values: [-10, -12, -11, -9, -10, -12], at: [0, 1, 2, 3, 8, 9], deaths: 0 } : { key, values: [-30, -28, -10.6 - i / 100, -10.6 - i / 100], at: [0, 1, 8, 9], deaths: 0 })),
    };
    const a = agreement(decisionsOf(noir, [label], RUN_POLICY), PRIOR_WEIGHTS);
    expect([a.lost, a.tied, a.splitHalf, a.r2].every(Number.isFinite)).toBe(true);
    expect(a.splitHalf).toBe(0);
    // Paired by sample: 0, 1, 8 and 9.
    expect(paired(label.options[0]!, label.options[1]!)).toEqual([[-10, -12, -10, -12], [-30, -28, -10.61, -10.61]]);
    for (const b of boardVerdicts([label])) expect(Number.isFinite(b.lessBestLead) && Number.isFinite(b.se)).toBe(true);
  });
});

/** The first board with two options or more of greedy's run on a dev seed. */
function firstBoard(): GameState {
  const bot = new SearchBot(noir, BOT_DEFAULTS, true);
  let state = newRun(noir, { seed: seed(5000), difficulty: "regular" });
  for (let i = 0; i < 5000; i++) {
    const obs = observe(noir, state);
    if (obs.screen.view === "board" && obs.legal.length >= 2) return state;
    const d = bot.decide(obs, publicModel(noir, state));
    const r = step(noir, state, legalAction(noir, state, d.key)!.action);
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  throw new Error("no board");
}

describe("the fit's lambda", () => {
  it("keeps a larger lambda only while it is within one paired standard error of the best on the same decisions", () => {
    // Lambda 1000 loses 1 more than 10 on every held-out decision: never within the paired error, though the decisions'
    // own spread (0 or 10 to lose) puts its mean inside one unpaired SE of 10's.
    const a = [0, 10, 0, 10, 0, 10];
    expect(chooseLambda([{ lambda: 10, losses: a }, { lambda: 1000, losses: a.map((x) => x + 1) }])).toBe(10);
    // Worse on some decisions and better on others by as much: within, so the larger is kept.
    expect(chooseLambda([{ lambda: 10, losses: a }, { lambda: 1000, losses: [1, 9, 1, 9, 0, 11] }])).toBe(1000);
  });
});
