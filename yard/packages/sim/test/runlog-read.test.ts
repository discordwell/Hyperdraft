// The run log reader (BRIEF 5.13): a log replays into one decision row per action, each with its options and the
// choice among them; the run's account agrees with the log's own summary; a bot compared with its own run agrees on
// every decision; a log this build cannot rebuild is refused; a folder of logs and saves reads as a corpus.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Game, NamedTuning } from "@yard/core";
import { gameForRun, legalActions, newRun, seed, step } from "@yard/core";
import type { RecorderStart, RunLog } from "@yard/protocol";
import { assembleLog, runLogFromActions, runLogText } from "@yard/protocol";
import type { Corpus, LoadedLog } from "../src/index.ts";
import { RUN_DEFAULTS, SearchBot, BOT_DEFAULTS, compareRun, corpusOf, corpusReport, decisionRows, digestOf, harnessRecorder, loadLogs, newStats, playMeasuredRun, readRun, runAccount, runReport, turnsReport } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

/** A greedy bot's run, recorded: G1 is fast and plays to the Fence, rewards and days off. */
function greedyLog(runSeed: number, cap: number): RunLog {
  const rec = harnessRecorder(noir, runSeed, { difficulty: "regular" }, { kind: "bot", name: "greedy" }, { commit: "test0003", runId: `r-greedy-${runSeed}`.padEnd(8, "0") });
  playMeasuredRun(noir, runSeed, new SearchBot(noir, BOT_DEFAULTS, true), newStats(), { ...RUN_DEFAULTS, cap, onStep: rec.onStep });
  return assembleLog(rec.finish()!);
}

const log = greedyLog(1_000_003, 260);
const loaded: LoadedLog = { file: "greedy.jsonl", log, converted: false };

describe("reading a run log", () => {
  const r = readRun(noir, loaded, null);
  if (!r.ok) throw new Error(r.refusal.reason);
  const run = r.run;

  it("one decision row per action, each choice among its options", () => {
    const rows = decisionRows(run);
    expect(rows).toHaveLength(log.actions.length);
    const kinds = new Set(rows.map((x) => x.kind));
    for (const k of ["play", "spend", "pick", "day"]) expect(kinds.has(k as never)).toBe(true);
    for (const row of rows) {
      if (row.kind === "scry") expect(row.scry).toBeDefined();
      else expect(row.options.map((o) => o.key)).toContain(row.choice);
      expect(row.state["hp"]).toBeTypeOf("number");
    }
  });

  it("the run's account agrees with its summary: its fights, its plays", () => {
    const acc = runAccount(run);
    expect(acc.fights).toEqual(log.footer?.summary.cases);
    const plays = log.actions.filter((a) => a.key.startsWith("play:")).length;
    expect([...acc.cards.values()].reduce((a, c) => a + c.played, 0)).toBe(plays);
    expect(acc.offers.filter((o) => o.kind === "card").length).toBe(rows().filter((x) => x.kind === "pick").length);
    const text = runReport(run, acc, null);
    expect(text).toContain("## Fights");
    expect(text).toContain(log.footer!.summary.cases[0]!.name);
  });

  // The owner, 2026-12-06 (BRIEF 5.13): "what happens on each turn"; the ux look found nothing printed it.
  it("the turn-by-turn account names every action and tells what each did, by day and case", () => {
    const text = turnsReport(run);
    expect(text.match(/^\*\*\d+\. /gm)).toHaveLength(log.actions.length);
    expect(text).toContain(`## 1.1 · ${log.footer!.summary.cases[0]!.name}`);
    expect(text).toMatch(/^- Turn 2\./m);
    expect(text).toMatch(/HP \d+ → \d+/);
  });

  it("a bot compared with its own run agrees on every decision", () => {
    const cmp = compareRun(run, { makeBot: () => new SearchBot(noir, BOT_DEFAULTS, true), fightRollouts: 0, runRollouts: 0 });
    expect(cmp.filter((c) => !c.agree)).toEqual([]);
  });

  it("a disagreement is measured by a rollout of each side", () => {
    // The random bot disagrees often; two rollouts of its choices against the greedy run's.
    const cmp = compareRun(run, { makeBot: () => new SearchBot(noir, { ...BOT_DEFAULTS, fallible: { epsilon: 30, salt: 3 } }), fightRollouts: 2, runRollouts: 0 });
    const measured = cmp.filter((c) => c.cost !== undefined);
    expect(measured.length).toBeGreaterThan(0);
    for (const m of measured) expect(m.rollout?.player.fight).toBe(true);
  });

  function rows() {
    return decisionRows(run);
  }
});

describe("refusals and inputs", () => {
  it("a log from another build is refused, naming its commit", () => {
    const other: LoadedLog = { ...loaded, log: { ...log, header: { ...log.header, build: { ...log.header.build, contentHash: "0123456789abcdef" } } } };
    const r = readRun(noir, other, "now0001");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusal.wants.commit).toBe("test0003");
  });

  it("a folder of a log, a save and a stray file: two runs read, the stray skipped, a corpus over them", () => {
    const dir = testDir("yard-runlog-read-");
    writeFileSync(join(dir, "a.jsonl"), runLogText(log));
    // A save as the browser keeps it: the state after the journal's actions.
    const state = newRun(noir, { seed: seed(1_000_003), difficulty: "regular" });
    writeFileSync(join(dir, "run-owner.json"), JSON.stringify({ v: 1, schema: state.schema, contentHash: state.contentHash, state, journal: [], profile: {} }));
    writeFileSync(join(dir, "notes.json"), JSON.stringify({ hello: 1 }));
    const { logs, skipped } = loadLogs(noir, [dir], { commit: "17a6f39b" });
    expect(logs.map((l) => l.converted).sort()).toEqual([false, true]);
    expect(skipped.map((s) => s.reason)).toEqual(["not a save (no state and journal)"]);
    const digests = logs.map((l) => {
      const r = readRun(noir, l, null);
      if (!r.ok) throw new Error(r.refusal.reason);
      return digestOf(r.run, runAccount(r.run), null);
    });
    const [c, ...more] = corpusOf(noir, digests);
    expect(more).toEqual([]);
    expect(c!.runs).toBe(2);
    expect(Object.keys(c!.byWho).sort()).toEqual(["bot:greedy", "human"]);
  });

  // Trunk check B, defect 4: a run's report did not name its tuning, and summary.md pooled loose's and extra loose's
  // picks and win rates, whose cards differ in numbers and rarity. The first game has one tuning since 2026-12-08 (BRIEF
  // 5.19), so this is held on a test game: noir's content with a test tuning beside it.
  it("names each run's tuning in its report, and keeps each tuning's runs in a corpus of their own", () => {
    const STEP: NamedTuning = { name: "step", title: "Step", about: "A test tuning.", sets: { "cards.jab.base.effect.0.amount": 7 } };
    const tuned: Game = { ...noir, tunings: { base: noir.content, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }, STEP] } };
    const state = newRun(tuned, { seed: seed(5), difficulty: "regular", tuning: "step" });
    const game = gameForRun(tuned, state.run);
    const keys: string[] = [];
    for (let s = state, i = 0; i < 12 && s.screen.screen !== "over"; i++) {
      const a = legalActions(game, s)[0]!;
      keys.push(a.key);
      const r = step(game, s, a.action);
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    const init: RecorderStart = { runId: "run-tuned-5", playerId: "player-test-0001", who: { kind: "bot", name: "random" }, commit: "test0003", startedAt: null, setup: { seed: 5, difficulty: "regular", coldOpen: state.run.coldOpen, tuning: "step" } };
    const built = runLogFromActions(tuned, init, "live", keys.map((key) => ({ key })));
    if (!built.ok) throw new Error(built.reason);
    const runs = [loaded, { file: "tuned.jsonl", log: built.log, converted: false }].map((l) => {
      const r = readRun(tuned, l, null);
      if (!r.ok) throw new Error(r.refusal.reason);
      return r.run;
    });
    const [plain, stepped] = runs.map((x) => runReport(x, runAccount(x), null).split("\n").find((l) => l.startsWith("Run "))!);
    expect(plain).toContain("· regular · tuning base · seed 1000003");
    expect(stepped).toContain("· regular · tuning step · seed 5");
    const corpora = corpusOf(tuned, runs.map((x) => digestOf(x, runAccount(x), null)));
    expect(corpora.map((c) => [c.tuning, c.runs])).toEqual([["base", 1], ["step", 1]]);
    expect(corpusReport(tuned, corpora[1]!, null)).toMatch(/^# 1 run · tuning step\n/);
  });

  // Regression (ux look, 2026-12-06, defects 2 and 4): a log whose chunks arrived last first was skipped as "not a run
  // log" (the header past its first 4,000 characters), and one torn line refused the whole run.
  it("a log in any order reads; a torn or cut one reads as far as it goes and says why; one with no start is refused, saying so", () => {
    const dir = testDir("yard-runlog-short-");
    const rows = runLogText(log).trimEnd().split("\n");
    writeFileSync(join(dir, "backwards.jsonl"), [...rows].reverse().join("\n") + "\n");
    writeFileSync(join(dir, "torn.jsonl"), [...rows.slice(0, 30), rows[30]!.slice(0, 25), ...rows.slice(31)].join("\n") + "\n");
    writeFileSync(join(dir, "headless.jsonl"), rows.slice(1).join("\n") + "\n");
    writeFileSync(join(dir, "other.jsonl"), '{"hello":1}\n');
    const { logs, skipped } = loadLogs(noir, [dir], { commit: null });
    const byName = new Map(logs.map((l) => [l.file.replace(/^.*\//, ""), l]));
    expect(byName.get("backwards.jsonl")?.log.actions).toHaveLength(log.actions.length);
    expect(byName.get("backwards.jsonl")?.problems).toBeUndefined();
    const torn = byName.get("torn.jsonl")!;
    expect(torn.log.actions).toHaveLength(29);
    expect(torn.problems?.join(" ")).toMatch(/line 31 is not JSON .* action 30 is missing/);
    const r = readRun(noir, torn, null);
    expect(r.ok && r.run.summary.result).toBe("unfinished");
    expect(r.ok && runReport(r.run, runAccount(r.run), null)).toContain("Read short: line 31 is not JSON");
    expect(skipped.map((x) => [x.file.replace(/^.*\//, ""), x.reason])).toEqual([
      ["headless.jsonl", expect.stringMatching(/^no header line, though it holds \d+ actions: its first chunk never arrived$/)],
      ["other.jsonl", "not a run log (no line of one)"],
    ]);
  });

  // Regression (ux look, 2026-12-06, defect 7): an abandoned run counted as a loss in the pick and build win rates.
  it("win rates count only runs that ended", () => {
    const r = readRun(noir, loaded, null);
    if (!r.ok) throw new Error(r.refusal.reason);
    const acc = runAccount(r.run);
    const d = digestOf(r.run, acc, null);
    const card = acc.offers.find((o) => o.kind === "card" && o.taken.length > 0)!.taken[0]!;
    const [c] = corpusOf(noir, [
      { ...d, runId: "r-won", result: "won" },
      { ...d, runId: "r-left", result: "abandoned" },
      { ...d, runId: "r-open", result: "unfinished" },
    ]) as [Corpus];
    const pick = c.picks.find((p) => p.card === card)!;
    expect([pick.runsTaken, pick.wonTaken]).toEqual([1, 1]);
    expect(c.builds[0]).toMatchObject({ runs: 3, ended: 1, won: 1 });
    expect(c.byWho[d.who]).toMatchObject({ runs: 3, won: 1, abandoned: 1, unfinished: 1 });
    expect(c.ends.map((e) => e.abandoned)).toEqual([1]);
  });

  // Regression (ux look, 2026-12-06, defect 5): a cost between fights was one playout each side, printed as a measure.
  it("a measured disagreement is the mean over several futures, and the report says how many", () => {
    const r = readRun(noir, loaded, null);
    if (!r.ok) throw new Error(r.refusal.reason);
    const cmp = compareRun(r.run, { makeBot: () => new SearchBot(noir, { ...BOT_DEFAULTS, fallible: { epsilon: 30, salt: 3 } }), fightRollouts: 2, runRollouts: 0, futures: 3 });
    const measured = cmp.filter((x) => x.cost !== undefined);
    expect(measured.length).toBeGreaterThan(0);
    for (const m of measured) {
      expect(m.futures).toBe(3);
      expect(m.range![0]).toBeLessThanOrEqual(m.cost!);
      expect(m.range![1]).toBeGreaterThanOrEqual(m.cost!);
    }
    const text = runReport(r.run, runAccount(r.run), { bot: "fallible", rows: cmp });
    expect(text).toContain("the mean over 3 futures");
    const one = compareRun(r.run, { makeBot: () => new SearchBot(noir, { ...BOT_DEFAULTS, fallible: { epsilon: 30, salt: 3 } }), fightRollouts: 1, runRollouts: 0 });
    expect(runReport(r.run, runAccount(r.run), { bot: "fallible", rows: one })).toContain("do not quote it");
    // Four searches a decision over a whole run: 75 s with the machine full, past the suite's 60 s (2026-12-21).
  }, 300_000);

  it("pnpm sim:runlog writes the decisions, a report per run and the summary", () => {
    const dir = testDir("yard-runlog-bin-");
    writeFileSync(join(dir, "a.jsonl"), runLogText(log));
    const bin = new URL("../bin/runlog.ts", import.meta.url).pathname;
    const out = execFileSync("node", [bin, dir, "--bot", "none"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    expect(out).toContain("1 run read");
    expect(readFileSync(join(dir, "report", "decisions.jsonl"), "utf8").trim().split("\n")).toHaveLength(log.actions.length);
    expect(existsSync(join(dir, "report", `${log.header.runId}.report.md`))).toBe(true);
    expect(readFileSync(join(dir, "report", "summary.md"), "utf8")).toContain("# 1 run");
    expect(existsSync(join(dir, "report", `${log.header.runId}.turns.md`))).toBe(true);
  });
});
