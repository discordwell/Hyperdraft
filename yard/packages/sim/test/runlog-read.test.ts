// The run log reader (BRIEF 5.13): a log replays into one decision row per action, each with its options and the
// choice among them; the run's account agrees with the log's own summary; a bot compared with its own run agrees on
// every decision; a log this build cannot rebuild is refused; a folder of logs and saves reads as a corpus.

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { newRun, seed } from "@yard/core";
import type { RunLog } from "@yard/protocol";
import { assembleLog, runLogText } from "@yard/protocol";
import type { LoadedLog } from "../src/index.ts";
import { RUN_DEFAULTS, SearchBot, BOT_DEFAULTS, compareRun, corpusOf, decisionRows, digestOf, harnessRecorder, loadLogs, newStats, playMeasuredRun, readRun, runAccount, runReport } from "../src/index.ts";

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
    const dir = mkdtempSync(join(tmpdir(), "yard-runlog-read-"));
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
    const c = corpusOf(noir, digests);
    expect(c.runs).toBe(2);
    expect(Object.keys(c.byWho).sort()).toEqual(["bot:greedy", "human"]);
  });

  it("pnpm sim:runlog writes the decisions, a report per run and the summary", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-runlog-bin-"));
    writeFileSync(join(dir, "a.jsonl"), runLogText(log));
    const bin = new URL("../bin/runlog.ts", import.meta.url).pathname;
    const out = execFileSync("node", [bin, dir, "--bot", "none"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    expect(out).toContain("1 run read");
    expect(readFileSync(join(dir, "report", "decisions.jsonl"), "utf8").trim().split("\n")).toHaveLength(log.actions.length);
    expect(existsSync(join(dir, "report", `${log.header.runId}.report.md`))).toBe(true);
    expect(readFileSync(join(dir, "report", "summary.md"), "utf8")).toContain("# 1 run");
  });
});
