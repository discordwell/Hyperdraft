// The sim's bots write the run log's format (BRIEF 5.13: "Human, bot and model runs share the format"): whole runs by
// the expert, Regular and Hard, and one under overrides (a relic held, a card added, a tuning change), each replays
// through the reader to its final state, with its summary.

import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { parseRunLog, refusalText, replayRunLog } from "@yard/protocol";
import { NOIR, gameForLog, runTaskWith } from "../src/index.ts";
import type { Task } from "../src/index.ts";

describe("the sim's runs as run logs", () => {
  it("whole expert runs, Regular, Hard and under overrides, replay to their recorded end", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-sim-runlog-"));
    const base: Omit<Task, "seeds" | "difficulty" | "overrides"> = { game: NOIR, spec: { bot: "t2" }, runlog: { dir, who: "expert", commit: "test0002" } };
    const rows = [
      ...runTaskWith(noir, { ...base, seeds: [1_000_003], difficulty: "regular", overrides: { tuning: [], content: [] } }).rows,
      ...runTaskWith(noir, { ...base, seeds: [1_000_017], difficulty: "hard", overrides: { tuning: [], content: [] } }).rows,
      ...runTaskWith(noir, { ...base, seeds: [1_000_024], difficulty: "regular", overrides: { tuning: [{ path: ["draw"], value: 6 }], content: [], relics: ["late_hours"], cards: ["jab"] } }).rows,
    ];
    const files = readdirSync(dir).filter((f) => f.endsWith(".jsonl"));
    expect(files).toHaveLength(rows.length);
    const seen = new Set<number>();
    for (const f of files) {
      const log = parseRunLog(readFileSync(join(dir, f), "utf8"));
      expect(log.header.who).toEqual({ kind: "bot", name: "expert" });
      const r = replayRunLog(gameForLog(noir, log.header.variant), log);
      if (!r.ok) throw new Error(`${f}: ${refusalText(r.refusal)}`);
      const row = rows.find((x) => x.seed === log.header.setup.seed)!;
      seen.add(row.seed);
      expect(log.footer?.summary.result).toBe(row.result === "capped" ? "abandoned" : row.result);
      expect(log.footer?.summary.act).toBe(row.act);
      expect(log.footer?.summary.day).toBe(row.day);
      expect(log.footer?.summary.cases.length).toBe(row.encounters);
    }
    expect(seen.size).toBe(rows.length);
    // The overridden run names its overrides, and the plain game refuses it.
    const over = files.map((f) => parseRunLog(readFileSync(join(dir, f), "utf8"))).find((l) => l.header.variant !== undefined)!;
    expect(over.header.setup.relics).toEqual(["late_hours"]);
    expect(replayRunLog(noir, over).ok).toBe(false);
  }, 600_000);
});
