// Triage over a batch of runs: results come from replays, each observation
// sits beside the screen the player chose from, a claim on a run that does
// not replay is quarantined, and an invalid report is named.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { observe } from "@yard/core";
import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { renderObservation } from "@yard/protocol";
import { FILES, applyBatch, createStore, newSession, offLimitPaths, record, triage } from "../src/index.ts";
import { quietPlay } from "./helpers.ts";
import { testDir } from "../../tmp/src/test.ts";

/** A run folder holding a quiet play then "end turn"; returns the state between them. */
function playedRun(root: string, name: string, player: object | null): GameState {
  const dir = join(root, name);
  const { meta, state } = newSession(noir, "noir", 3, "regular");
  createStore(dir, meta, state);
  const first = applyBatch(noir, state, [quietPlay(state).name], 1);
  const second = applyBatch(noir, first.state, ["end turn"], 2);
  record(dir, [...first.lines, ...second.lines], second.state);
  if (player !== null) writeFileSync(join(dir, FILES.player), JSON.stringify(player));
  return first.state;
}

const decision = { line: 1, decision: "which card first", why: "the intent" };
const report = (observations: object[]) => ({ result: { outcome: "unfinished", summary: "Stopped early." }, observations, hardest: [decision, decision, decision], picks: [] });

describe("triage", () => {
  const root = testDir("yard-triage-");
  const codex = { runner: "codex", model: "gpt-6.2-sol", brief: "newcomer" };
  const betweenA = playedRun(root, "a", codex);
  writeFileSync(join(root, "a", FILES.report), JSON.stringify(report([{ kind: "wording", line: 2, expected: "the turn to end", happened: "it ended" }])));
  playedRun(root, "batch/b", null);
  writeFileSync(join(root, "batch/b", FILES.report), JSON.stringify({ result: { outcome: "won" } }));
  playedRun(root, "c", codex);
  writeFileSync(join(root, "c", FILES.report), JSON.stringify(report([{ kind: "suspected bug", line: 1, expected: "x", happened: "y" }])));
  // Run c's log no longer matches its seed.
  writeFileSync(join(root, "c", FILES.meta), JSON.stringify({ ...newSession(noir, "noir", 3, "regular").meta, seed: 4 }));
  mkdirSync(join(root, "empty-folder"));

  const result = triage(noir, root);

  it("finds every run folder, nested ones included, and groups them by the runner's player file", () => {
    expect(result.runs.map((r) => r.run)).toEqual(["a", "batch/b", "c"]);
    expect(result.runs.map((r) => r.tier)).toEqual(["newcomer, codex gpt-6.2-sol", "unknown player", "newcomer, codex gpt-6.2-sol"]);
    expect(result.markdown).toContain("## Results: newcomer, codex gpt-6.2-sol");
    expect(result.markdown).toContain("## Results: unknown player");
  });

  // Promise: what a player says of a run stands beside the screen it chose from (2026-12-03).
  it("sets each observation beside the screen before its line, the action and what the game said", () => {
    const o = result.runs[0]!.observations[0]!;
    expect(o.cited?.action).toBe("end turn");
    expect(o.cited?.happened).toContain("Turn 2.");
    expect(o.cited?.screen).toBe(renderObservation(observe(noir, betweenA), { compactSpends: true }));
    expect(result.markdown).toContain("### wording (1)");
    expect(result.markdown).toContain("#### a, line 2");
  });

  // Promise: what is said of a run that does not replay is set apart (2026-12-03).
  it("quarantines claims on a run that does not replay, and names invalid reports", () => {
    const c = result.runs[2]!;
    expect(c.replay).toMatch(/hash/);
    expect(c.observations[0]!.cited).toBeNull();
    expect(result.markdown).toContain("Quarantined");
    expect(result.runs[1]!.reportErrors.length).toBeGreaterThan(0);
    expect(result.markdown).toContain("batch/b: report:");
  });
});

describe("off-limits paths in a Codex transcript", () => {
  const cmd = (command: string) => JSON.stringify({ type: "item.completed", item: { type: "command_execution", command } });

  // Promise: a player that read more than a person at the page can see is told (2026-12-03).
  it("allows the run folder, the batch's manual, the briefs and system tools, and flags the rest", () => {
    const transcript = [
      cmd("/bin/zsh -lc 'cat /y/yard/packages/players/briefs/newcomer.md'"),
      cmd("/bin/zsh -lc 'cat ../manual.md notes.md /b/batch/run1/log.jsonl'"),
      cmd("/bin/zsh -lc './session act \"play Jab #2 -> Ragpicker 1\"'"),
      cmd("/bin/zsh -lc 'rg Ragpicker /y/yard/packages/content-noir/src'"),
      cmd("/bin/zsh -lc 'cat ../run2/report.json'"),
      cmd("/bin/zsh -lc \"rg -n '^# ' ../manual.md | awk '/^([0-9]+):# / { print }'\""),
      JSON.stringify({ type: "item.completed", item: { type: "agent_message", text: "cat /y/yard/DESIGN.md" } }),
    ].join("\n");
    expect(offLimitPaths(transcript, "/b/batch/run1")).toEqual(["/b/batch/run2/report.json", "/y/yard/packages/content-noir/src"]);
  });
});
