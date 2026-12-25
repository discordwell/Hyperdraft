import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { ownLock } from "./own-lock.ts";
import { COMMITTED } from "./committed.ts";

ownLock();

// 22 December 2026: a run that was in the file twice was counted twice, and scores made in two ways were read together.
it.skipIf(!COMMITTED)("decks are told apart by each run once, and by scores of one making", () => {
  type Row = Readonly<Record<string, unknown>>;
  const root = testDir("yard-deck-scores-");
  const ran = (seed: number, result = "lost"): Row => ({ way: "a", commit: "c", plays: "a", seed, result, act: 1, day: 3, seconds: 1, deck: [], starts: [] });
  const scored = (seed: number, through: number, more: Row = {}): Row => ({ way: "a", seed, commit: "c", plays: "p", pilot: "cheap", act: 1, hp: 50, maxHp: 70, samples: 1, through, throughFull: through, asks: 60, fights: [], ...more });
  const read = (name: string, runs: readonly Row[], scores: readonly Row[]) => {
    const dir = join(root, name);
    mkdirSync(dir);
    for (const [file, rows] of [["a.runs.jsonl", runs], ["a.cheap.jsonl", scores]] as const) writeFileSync(join(dir, file), rows.map((r) => `${JSON.stringify(r)}\n`).join(""));
    const r = spawnSync(process.execPath, ["packages/sim/bin/deck-scores.ts", "read", "--dir", dir], { cwd: join(import.meta.dirname, "../../.."), encoding: "utf8" });
    return { code: r.status, said: `${r.stdout}${r.stderr}` };
  };
  const [runs, scores] = [[ran(1, "won"), ran(2), ran(3)], [scored(1, 0.9), scored(2, 0.1), scored(3, 0.2)]];
  expect(read("twice", [...runs, ...runs], [...scores, ...scores])).toMatchObject({ code: 0, said: expect.stringContaining("a: 1 of 3 (33%)") });
  expect(read("mixed", runs, [scored(1, 0.9), scored(2, 0.1, { plays: "other" })])).toMatchObject({ code: 1, said: expect.stringContaining("plays") });
});
