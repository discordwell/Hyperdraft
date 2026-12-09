// The newcomer (blind spot 5, 2026-12-04): calibrated to the model players'
// record (players/pilot-1.json, read from their logs by
// bin/players-record.ts). The record is checked against the logs as written;
// the newcomer's run policy against the players' own choices on their own
// screens; the run spread against its sampling rule.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { legalAction, newRun, observe, parseSpendPayload, seed, step } from "@yard/core";
import type { GameState, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { PlayerRecord } from "../src/index.ts";
import { BOT_DEFAULTS, FightLog, SearchBot, boardRows, botOptions, namedEnemies, newStats, parseFlags, pickFit, pickRows, playMeasuredRun, profileOf, publicModel, runChoice, runDecision, seedsOf } from "../src/index.ts";

const record = JSON.parse(readFileSync(new URL("../players/pilot-1.json", import.meta.url), "utf8")) as PlayerRecord;
const counted = record.runs.filter((r) => r.counted);
const logOf = (run: string) =>
  readFileSync(new URL(`../../../playtests/${record.batch}/${run}/log.jsonl`, import.meta.url), "utf8")
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l) as { key: string; happened: string[] });

describe("the players' record", () => {
  it("is the players' logs: every take and skip, every off-duty day, every case closed and every result as the log wrote it", () => {
    for (const r of record.runs) {
      const log = logOf(r.run);
      const picks = log.filter((l) => l.key.startsWith("takeCard:") || l.key === "skipCard").map((l) => (l.key === "skipCard" ? null : l.key.slice("takeCard:".length)));
      expect(r.picks.map((p) => (p.pick === null ? null : p.options[p.pick]![0])), r.run).toEqual(picks);
      for (const what of ["rest", "study", "fence"] as const) expect(r.offDuty[what], `${r.run} ${what}`).toBe(log.filter((l) => l.key === `offDuty:${what}`).length);
      const closed = log.flatMap((l) => l.happened.flatMap((h) => /^Case closed on turn (\d+)\.$/.exec(h)?.[1] ?? []).map(Number));
      expect(r.fights.filter((f) => f.result === "won").map((f) => f.turns), r.run).toEqual(closed);
      const state = JSON.parse(readFileSync(new URL(`../../../playtests/${record.batch}/${r.run}/state.json`, import.meta.url), "utf8")) as { screen: { result: string } };
      expect(r.result, r.run).toBe(state.screen.result);
    }
  });

  it("counts the 14 runs the batch counted, with the act as the sim diagnosis read it: 12 won, both deaths at an elite", () => {
    expect(counted.length).toBe(14);
    const p = profileOf(counted, namedEnemies(noir));
    expect(p.won.mean * 14).toBe(12);
    expect(p.deaths).toEqual({ big_sals_back_office: 1, twelve_dollars_and_a_watch: 1 });
    expect([p.hpLost["normal"]!.n, p.hpLost["big_sals_back_office"]!.n, p.hpLost["twelve_dollars_and_a_watch"]!.n, p.hpLost["sorkins_vault"]!.n]).toEqual([93, 14, 8, 12]);
    expect(p.hpLost["big_sals_back_office"]!.mean).toBeCloseTo(24.64, 2);
    expect([p.study.mean * 14, p.fence.mean * 14, p.rest.mean * 14]).toEqual([14, 11, 7]);
  });
});

describe("a bot's runs in the record's shape", () => {
  it("books each card reward with the offer the screen showed and the pick taken, and each fight's plays and spends", () => {
    const log = new FightLog(noir);
    const seen: { options: string[]; pick: number | null }[] = [];
    let plays = 0;
    let spent = 0;
    log.begin();
    // A run that lives the act: the greedy bot dies at Big Sal on the first of these seeds since encounter v2 (it
    // never talks terms), with 3 rewards; the second wins with 8.
    const row = playMeasuredRun(noir, seedsOf("dev", 2, 7)[1]!, new SearchBot(noir, BOT_DEFAULTS, true), newStats(), {
      difficulty: "regular",
      cap: 20_000,
      tier0: "off",
      onStep: (s) => {
        log.onStep(s);
        const sc = s.before.screen;
        if (sc.screen === "reward" && sc.queue[0]?.choice === "card" && (s.action.t === "takeCard" || s.action.t === "skipCard")) {
          const options = sc.queue[0].options.map((o) => o.card as string);
          seen.push({ options, pick: s.action.t === "skipCard" ? null : options.indexOf(s.action.card) });
        }
        if (s.action.t === "play") plays++;
        if (s.action.t === "endTurn") spent += parseSpendPayload(s.action.payload)!.spend.length;
      },
    });
    const r = log.finish(row);
    expect(seen.length).toBeGreaterThan(3);
    expect(r.picks.map((p) => ({ options: p.options.map(([c]) => c), pick: p.pick }))).toEqual(seen);
    expect(r.fights.reduce((a, f) => a + f.play.plays, 0)).toBe(plays);
    expect(r.fights.reduce((a, f) => a + f.play.spent, 0)).toBeLessThanOrEqual(spent);
    expect(r.fights.reduce((a, f) => a + f.play.spent, 0)).toBeGreaterThan(0);
  });
});

describe("the newcomer's run policy", () => {
  // Mean log-likelihood of a choice when each option is taken with probability proportional to exp(score / T).
  const read = (flags: string) => {
    const spec = parseFlags(flags.split(" ")).spec;
    const p = botOptions(spec).run;
    const temp = spec.spread?.temp ?? 4;
    return { cards: pickFit(pickRows(noir, counted, p.rates), p.weights, temp), board: pickFit(boardRows(noir, counted, p), p.weights, temp) };
  };

  it("picks cards and spends board days as the players did on their own screens, better than the expert's policy", () => {
    const newcomer = read("--skill newcomer");
    const expert = read("--skill expert");
    // The fit's own held-out readings are -1.105 (cards) and -1.413 (board; refit on encounter v2's case data, 2026-12-04, from -1.401); uniform -1.386 and -1.791.
    // The card rework (tune-cards, 2026-12-06) changed 25 of the 100 reward cards after pilot-1 was played: the players
    // picked from the old texts and the features are read from the new ones, so their card picks fit worse (refit on all
    // -1.271, held-out -1.352; newcomer.json refit then). The newcomer still reads them better than the expert does.
    // The one tuning (2026-12-08) put extra loose's numbers in the content as written: about 50 card faces, and the elite
    // and boss cases the board weighs by their HP grown x1.45. Fitted on the old ones, the fit reads -1.306 (cards, was
    // over -1.3) and -1.478 (board, was over -1.41); the expert's -9.4 and -41.7.
    expect(newcomer.cards.logLik).toBeGreaterThan(-1.31);
    expect(newcomer.board.logLik).toBeGreaterThan(-1.48);
    expect(newcomer.cards.logLik - expert.cards.logLik).toBeGreaterThan(0.15);
    expect(newcomer.board.logLik - expert.board.logLik).toBeGreaterThan(0.5);
  });
});

describe("the run spread (--run-temp)", () => {
  const firstReward = (): GameState => {
    const bot = new SearchBot(noir, BOT_DEFAULTS, true);
    let state: GameState = newRun(noir, { seed: seed(seedsOf("dev", 1)[0]!), difficulty: "regular" });
    while (state.screen.screen !== "reward") {
      const obs = observe(noir, state);
      const r = step(noir, state, legalAction(noir, state, bot.decide(obs, publicModel(noir, state)).key)!.action, { events: false });
      if (!r.ok) throw new Error("rejected");
      state = r.state;
    }
    return state;
  };

  it("takes a card reward's options as often as exp(score / T) says, and without it always the best", () => {
    const state = firstReward();
    const obs: Observation = observe(noir, state);
    const key = publicModel(noir, state).key;
    const ranked = runChoice(noir, obs, BOT_DEFAULTS.run);
    const temp = 4;
    const top = ranked[0]!.score;
    const z = ranked.reduce((a, s) => a + Math.exp((s.score - top) / temp), 0);
    const counts = new Map<string, number>();
    const n = 4000;
    for (let salt = 0; salt < n; salt++) {
      const k = runDecision(noir, obs, { ...BOT_DEFAULTS, spread: { temp, salt } }, key).key;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    for (const s of ranked) {
      const p = Math.exp((s.score - top) / temp) / z;
      expect(Math.abs((counts.get(s.legal.key) ?? 0) / n - p), s.legal.key).toBeLessThan(4 * Math.sqrt((p * (1 - p)) / n) + 0.002);
    }
    for (let salt = 0; salt < 50; salt++) expect(runDecision(noir, obs, BOT_DEFAULTS, key ^ salt).key).toBe(ranked[0]!.legal.key);
  });
});
