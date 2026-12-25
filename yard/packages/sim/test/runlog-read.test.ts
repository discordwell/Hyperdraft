// The run log reader (src/runlog-read.ts and beside it): a log is played again into the run it was written from, and what is
// said of many runs is said of those that can bear it. The four defects of 2026-12-06 were found by a look at the owner's runs.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Game } from "@yard/core";
import { gameForRun, legalActions, newRun, seed, step } from "@yard/core";
import type { LoadedLog, Task } from "../src/index.ts";
import type { RunLog } from "@yard/protocol";
import { assembleLog, parseRunLog, replayRunLog, runLogFromActions, runLogText } from "@yard/protocol";
import { BOT_DEFAULTS, NOIR, RUN_DEFAULTS, RandomBot, SearchBot, compareRun, corpusOf, decisionRows, digestOf, gameForLog, harnessRecorder, loadLogs, newStats, playMeasuredRun, readRun, runAccount, runReport, runTaskWith, turnsReport } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

/** The first 160 actions of a greedy player's run, recorded: fights, rewards and days off. */
const log: RunLog = (() => {
  const rec = harnessRecorder(noir, 1_000_003, { difficulty: "regular" }, { kind: "bot", name: "greedy" }, { commit: "test0003", runId: "r-greedy-1000003" });
  playMeasuredRun(noir, 1_000_003, new SearchBot(noir, BOT_DEFAULTS, true), newStats(), { ...RUN_DEFAULTS, cap: 160, onStep: rec.onStep });
  return assembleLog(rec.finish()!);
})();
const loaded: LoadedLog = { file: "greedy.jsonl", log, converted: false };
const read = (l: LoadedLog = loaded, game: Game = noir) => {
  const r = readRun(game, l, null);
  if (!r.ok) throw new Error(r.refusal.reason);
  return r.run;
};

describe("a run log read back", () => {
  const run = read();

  // The promise: a record read back is the run that was played.
  it("is the run that was played: its fights, every card played, every choice made", () => {
    const acc = runAccount(run);
    expect(acc.fights).toEqual(log.footer?.summary.cases);
    expect([...acc.cards.values()].reduce((a, c) => a + c.played, 0)).toBe(log.actions.filter((a) => a.key.startsWith("play:")).length);
    expect(acc.offers.filter((o) => o.kind === "card")).toHaveLength(decisionRows(run).filter((x) => x.kind === "pick").length);
    expect(compareRun(run, { makeBot: () => new SearchBot(noir, BOT_DEFAULTS, true), fightRollouts: 0, runRollouts: 0 }).filter((c) => !c.agree)).toEqual([]);
  });

  // BRIEF 5.13, the owner: "what happens on each turn".
  it("tells every action of every turn", () => {
    const text = turnsReport(run);
    expect(text.match(/^\*\*\d+\. /gm)).toHaveLength(log.actions.length);
    expect(text).toMatch(/^- Turn 2\./m);
  });

  // 2026-12-06: a cost between two choices was one playout each side, printed as a measure.
  it("gives a cost as the mean over several futures, and tells who reads one of a single future not to quote it", () => {
    const said = (futures: number) => {
      const rows = compareRun(run, { makeBot: () => new RandomBot(3), fightRollouts: 1, runRollouts: 0, futures });
      return { measured: rows.filter((x) => x.cost !== undefined), text: runReport(run, runAccount(run), { bot: "random", rows }) };
    };
    const [three, one] = [said(3), said(1)];
    expect(three.measured.length).toBeGreaterThan(0);
    for (const m of three.measured) expect([m.futures, m.range![0] <= m.cost!, m.range![1] >= m.cost!]).toEqual([3, true, true]);
    expect([three, one].map((s) => s.text.includes("do not quote it"))).toEqual([false, true]);
  });

  // The promise: a run is read in the game it was played in and in no other.
  it("is refused by a build of other content, and by the plain game where the run was played under changes of its own", () => {
    const other = readRun(noir, { ...loaded, log: { ...log, header: { ...log.header, build: { ...log.header.build, contentHash: "0123456789abcdef" } } } }, "now0001");
    expect(other).toMatchObject({ ok: false, refusal: { wants: { commit: "test0003" } } });
    const dir = testDir("yard-sim-runlog-");
    const task: Task = { game: NOIR, spec: { bot: "random" }, runlog: { dir, who: "random", commit: "test0002" }, seeds: [1_000_025], difficulty: "regular", overrides: { tuning: [{ path: ["draw"], value: 6 }], content: [], relics: ["late_hours"], cards: ["jab"] } };
    const [row] = runTaskWith(noir, task).rows;
    const its = parseRunLog(readFileSync(join(dir, readdirSync(dir).find((f) => f.endsWith(".jsonl"))!), "utf8"));
    expect([replayRunLog(gameForLog(noir, its.header.variant), its).ok, replayRunLog(noir, its).ok]).toEqual([true, false]);
    expect(its.footer!.summary).toMatchObject({ result: row!.result, act: row!.act, day: row!.day });
    expect(its.footer!.summary.cases).toHaveLength(row!.encounters);
  });

  // 2026-12-06: a log whose pieces came last first was skipped, and one torn line refused the whole run.
  it("is read in any order of its lines, and as far as it goes where one is torn, saying so; one with no start is refused in words", () => {
    const dir = testDir("yard-runlog-short-"), rows = runLogText(log).trimEnd().split("\n");
    const put = (file: string, lines: readonly string[]): void => writeFileSync(join(dir, file), `${lines.join("\n")}\n`);
    put("backwards.jsonl", [...rows].reverse());
    put("torn.jsonl", [...rows.slice(0, 30), rows[30]!.slice(0, 25), ...rows.slice(31)]);
    put("headless.jsonl", rows.slice(1));
    const { logs, skipped } = loadLogs(noir, [dir], { commit: null });
    const [backwards, torn] = ["backwards.jsonl", "torn.jsonl"].map((f) => logs.find((l) => l.file.endsWith(f))!) as [LoadedLog, LoadedLog];
    expect([backwards.log.actions.length, backwards.problems]).toEqual([log.actions.length, undefined]);
    expect(torn.log.actions).toHaveLength(29);
    const short = read(torn);
    expect(short.summary.result).toBe("unfinished");
    expect(runReport(short, runAccount(short), null)).toContain("Read short: line 31 is not JSON");
    expect(skipped.map((x) => x.reason)).toEqual([expect.stringContaining("no header line")]);
  });
});

describe("many runs", () => {
  // 2026-12-06: a run somebody left was counted as a loss, of each card in it and of its deck.
  it("win rates count only runs that ended", () => {
    const acc = runAccount(read()), d = digestOf(read(), acc, null);
    const card = acc.offers.find((o) => o.kind === "card" && o.taken.length > 0)!.taken[0]!;
    const [c] = corpusOf(noir, [{ ...d, runId: "r-won", result: "won" }, { ...d, runId: "r-left", result: "abandoned" }, { ...d, runId: "r-open", result: "unfinished" }]);
    expect(c!.picks.find((p) => p.card === card)).toMatchObject({ runsTaken: 1, wonTaken: 1 });
    expect(c!.builds[0]).toMatchObject({ runs: 3, ended: 1, won: 1 });
  });

  // 2026-12-07: picks and win rates of two tunings, whose cards differ, were counted together.
  it("each tuning's runs are counted by themselves", () => {
    const tuned: Game = { ...noir, tunings: { base: noir.content, list: [{ name: "base", title: "Base", about: "", sets: {} }, { name: "step", title: "Step", about: "", sets: { "cards.jab.base.effect.0.amount": 7 } }] } };
    const start = newRun(tuned, { seed: seed(5), difficulty: "regular", tuning: "step" }), game = gameForRun(tuned, start.run);
    const keys: { readonly key: string }[] = [];
    for (let s = start; keys.length < 12; ) {
      const { key, action } = legalActions(game, s)[0]!;
      keys.push({ key });
      const r = step(game, s, action);
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    const built = runLogFromActions(tuned, { runId: "run-tuned-5", playerId: "player-test-0001", who: { kind: "bot", name: "random" }, commit: "test0003", startedAt: null, setup: { seed: 5, difficulty: "regular", coldOpen: start.run.coldOpen, tuning: "step" } }, "live", keys);
    if (!built.ok) throw new Error(built.reason);
    const runs = [loaded, { file: "tuned.jsonl", log: built.log, converted: false }].map((l) => read(l, tuned));
    expect(corpusOf(tuned, runs.map((x) => digestOf(x, runAccount(x), null))).map((c) => [c.tuning, c.runs])).toEqual([["base", 1], ["step", 1]]);
  });
});
