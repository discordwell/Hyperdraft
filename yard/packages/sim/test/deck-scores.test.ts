// The command that scores decks (bin/deck-scores.ts), run whole on a fixture game: a run is played, scored and counted
// once, however often a command is stopped, started again or started twice; rows made in two ways never stand in one
// reading; and a folder with nothing in it is an error.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { newRun, seed } from "@yard/core";
import { packState } from "../src/deck-score.ts";
import { testDir } from "../../tmp/src/test.ts";
import { game as stub } from "../../../games/stub-map/content/index.ts";
import { ownLock } from "./own-lock.ts";
import { COMMITTED } from "./committed.ts";

ownLock();

const YARD = join(import.meta.dirname, "../../..");
const root = testDir("yard-deck-scores-");
const PLAYER = ["--game", "stub-map", "--bot", "greedy", "--workers", "0"];

const command = (...args: string[]): { readonly code: number | null; readonly said: string } => {
  const r = spawnSync(process.execPath, ["packages/sim/bin/deck-scores.ts", ...args], { cwd: YARD, encoding: "utf8" });
  return { code: r.status, said: `${r.stdout}${r.stderr}` };
};
type Row = Readonly<Record<string, unknown>>;
const rowsOf = (dir: string, file: string): Row[] => readFileSync(join(dir, file), "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Row);
const write = (dir: string, file: string, rows: readonly Row[]): void => writeFileSync(join(dir, file), rows.map((r) => `${JSON.stringify(r)}\n`).join(""));
const folder = (name: string): string => {
  mkdirSync(join(root, name));
  return join(root, name);
};
/** A run of way `way` with the state it began in kept, as if an act had started there. */
const ran = (way: string, s: number, result = "lost"): Row => ({
  way, commit: "c", plays: way, seed: s, result, act: 1, day: 3, seconds: 1, deck: [],
  starts: [{ act: 1, hp: 50, deck: [], relics: [], state: packState(newRun(stub, { seed: seed(s), difficulty: "regular" })) }],
});
const scored = (way: string, s: number, through: number, more: Row = {}): Row => ({ way, seed: s, commit: "c", plays: "p", pilot: "cheap", act: 1, hp: 50, maxHp: 70, samples: 1, through, throughFull: through, asks: 60, fights: [], ...more });

describe.skipIf(!COMMITTED)("deck-scores play", () => {
  const play = (dir: string, ...more: string[]) => command("play", "--dir", dir, "--way", "a", ...PLAYER, "--runs", "3", ...more);

  it("plays each run once, plays again one cut short, and refuses another player's runs and a file another command writes", () => {
    const dir = join(root, "play");
    expect(play(dir)).toMatchObject({ code: 0 });
    const whole = rowsOf(dir, "a.runs.jsonl").map(({ seconds: _, ...r }) => r);
    expect(whole).toHaveLength(3);
    const lines = readFileSync(join(dir, "a.runs.jsonl"), "utf8").split("\n");
    writeFileSync(join(dir, "a.runs.jsonl"), `${lines[0]}\n${lines[1]!.slice(0, 40)}`);
    expect(play(dir).said).toContain("2 of 2 rows asked for were made");
    const text = readFileSync(join(dir, "a.runs.jsonl"), "utf8");
    const again = text.split("\n").flatMap((l) => { try { const { seconds: _, ...r } = JSON.parse(l) as Row; return [r]; } catch { return []; } });
    expect(again).toEqual(whole);

    expect(play(dir, "--omit", "none_such")).toMatchObject({ code: 1, said: expect.stringContaining("give another folder") });
    writeFileSync(join(dir, "a.runs.jsonl.lock"), String(process.pid));
    expect(play(dir, "--from", "3")).toMatchObject({ code: 1, said: expect.stringContaining("is being written by another command") });
    expect(readFileSync(join(dir, "a.runs.jsonl"), "utf8")).toBe(text);
  });

  it("ends when its minutes are up, and says how much of what was asked was made", () => {
    const r = play(join(root, "short"), "--runs", "5000", "--workers", "1", "--minutes", "0.02");
    expect(r.code).toBe(0);
    expect(r.said).toMatch(/\d+ of 5000 rows asked for were made: the time was up/);
    expect(existsSync(join(root, "short/a.runs.jsonl.lock"))).toBe(false);
  });
});

describe.skipIf(!COMMITTED)("deck-scores score", () => {
  const score = (dir: string, ...more: string[]) => command("score", "--dir", dir, "--pilot", "cheap", "--k", "1", ...PLAYER, ...more);

  it("scores a kept state once where its run is in the file twice, and once only", () => {
    const dir = folder("score");
    write(dir, "a.runs.jsonl", [ran("a", 1), ran("a", 2), ran("a", 1)]);
    expect(score(dir)).toMatchObject({ code: 0 });
    expect(rowsOf(dir, "a.cheap.jsonl").map((r) => r["seed"])).toEqual([1, 2]);
    expect(score(dir).said).toContain("0 states to score");
    expect(rowsOf(dir, "a.cheap.jsonl")).toHaveLength(2);
  });

  it("refuses scores of other flags, of the same way and of another", () => {
    const dir = folder("flags");
    write(dir, "a.runs.jsonl", [ran("a", 1)]);
    write(dir, "b.runs.jsonl", [ran("b", 1)]);
    const only = (way: string, ...more: string[]) => score(dir, "--ways", way, ...more);
    expect(only("a")).toMatchObject({ code: 0 });
    // A run played since: its state would be scored by the other flags.
    write(dir, "a.runs.jsonl", [ran("a", 1), ran("a", 2)]);
    for (const way of ["a", "b"]) expect(only(way, "--max-steps", "200")).toMatchObject({ code: 1, said: expect.stringContaining("give another folder") });
    expect(rowsOf(dir, "a.cheap.jsonl")).toHaveLength(1);
    expect(existsSync(join(dir, "b.cheap.jsonl"))).toBe(false);
  });
});

describe.skipIf(!COMMITTED)("deck-scores read", () => {
  const read = (dir: string, ...more: string[]) => command("read", "--dir", dir, ...more);

  // Stays: a run in the file twice was counted twice, 22 December 2026.
  it("counts a run and a score once, however often they are in the file", () => {
    const dir = folder("read");
    const runs = [ran("a", 1, "won"), ran("a", 2), ran("a", 3)];
    const scores = [scored("a", 1, 0.9), scored("a", 2, 0.1), scored("a", 3, 0.2)];
    write(dir, "a.runs.jsonl", runs);
    write(dir, "a.cheap.jsonl", scores);
    const once = read(dir);
    expect(once).toMatchObject({ code: 0, said: expect.stringContaining("a: 1 of 3 (33%)") });
    write(dir, "a.runs.jsonl", [...runs, ...runs]);
    write(dir, "a.cheap.jsonl", [...scores, ...scores]);
    expect(read(dir)).toEqual(once);
  });

  // Stays: rows of two makings were read as one, 22 December 2026.
  it("refuses scores made in two ways, in one file or in two", () => {
    const dir = folder("mixed");
    write(dir, "a.runs.jsonl", [ran("a", 1), ran("a", 2)]);
    write(dir, "b.runs.jsonl", [ran("b", 1)]);
    write(dir, "a.cheap.jsonl", [scored("a", 1, 0.5), scored("a", 2, 0.5, { plays: "other" })]);
    expect(read(dir)).toMatchObject({ code: 1, said: expect.stringContaining("plays") });
    write(dir, "a.cheap.jsonl", [scored("a", 1, 0.5)]);
    write(dir, "b.cheap.jsonl", [scored("b", 1, 0.5, { samples: 4 })]);
    expect(read(dir)).toMatchObject({ code: 1, said: expect.stringContaining("samples") });
  });

  it("says so where there are no runs of what was asked, and leaves no folder behind", () => {
    const none = join(root, "no-such-folder");
    expect(read(none)).toMatchObject({ code: 1, said: expect.stringContaining("no runs") });
    expect(existsSync(none)).toBe(false);
    const dir = folder("one-way");
    write(dir, "a.runs.jsonl", [ran("a", 1)]);
    expect(command("score", "--dir", dir, "--pilot", "cheap", "--ways", "a,nosuch", ...PLAYER)).toMatchObject({ code: 1, said: expect.stringContaining("no runs of nosuch") });
    expect(command("price", "--dir", dir, "--way", "nosuch", "--pilot", "cheap", "--acts", "2", "--decks", "1", ...PLAYER)).toMatchObject({ code: 1, said: expect.stringContaining("no runs of nosuch") });
  });
});
