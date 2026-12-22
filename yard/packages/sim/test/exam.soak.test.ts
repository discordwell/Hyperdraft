// The exam run whole (bin/exam.ts) on made-up runs of the made-up game of the map, on this checkout's last commit:
// about a minute. It reads the runs, plays what it asks for, stops when its time is up, goes on from there, and plays the
// same on another machine that has the bare folder alone.

import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-exam-");
const { YARD_LOCK_COVER: _cover, YARD_LOCK_KIND: _kind, ...rest } = process.env;
const env = { ...rest, YARD_LOCK_DIR: join(dir, "lock"), YARD_BUILDS: join(dir, "builds") };

const exam = (...flags: string[]): { readonly code: number | null; readonly out: string; readonly err: string } => {
  const r = spawnSync(process.execPath, ["packages/sim/bin/exam.ts", "--workers", "2", ...flags], { cwd: YARD, encoding: "utf8", env });
  return { code: r.status, out: r.stdout, err: r.stderr };
};

/** Runs of the sim's greedy player, their logs written as a person's on the last commit. */
beforeAll(() => {
  const commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: YARD, encoding: "utf8" }).trim();
  mkdirSync(join(dir, "person"));
  execFileSync(process.execPath, ["packages/sim/bin/sim-runs.ts", "--game", "stub-map", "--bot", "greedy", "--hard", "--runs", "6", "--workers", "0", "--out", join(dir, "sim.json"), "--runlog", join(dir, "logs")], { cwd: YARD, stdio: "ignore", env });
  for (const f of readdirSync(join(dir, "logs")).filter((f) => f.endsWith(".jsonl"))) {
    const [head, ...lines] = readFileSync(join(dir, "logs", f), "utf8").split("\n");
    const h = JSON.parse(head!) as { readonly build: object };
    writeFileSync(join(dir, "person", f), [JSON.stringify({ ...h, game: "stub-map", build: { ...h.build, commit }, who: { kind: "human" }, startedAt: "2026-01-02T03:04:05.000Z" }), ...lines].join("\n"));
  }
}, 60_000);

const asked = (): string[] => ["--runs", join(dir, "person"), "--out", join(dir, "out"), "--player=--bot greedy", "--deck-runs", "10"];

describe("the exam", () => {
  it("keeps a person's play out of a checkout", () => {
    for (const [runs, out] of [[join(dir, "person"), join(YARD, "exam-out")], [YARD, join(dir, "out")]] as const) {
      const r = exam("--runs", runs, "--out", out);
      expect([r.code, r.err]).toEqual([1, expect.stringContaining("is inside a git checkout")]);
    }
  });

  it("says how much of it there is when its time is up, and goes on from its rows", () => {
    const none = exam(...asked(), "--minutes", "0");
    expect([none.code, none.err]).toEqual([0, ""]);
    expect(none.out).toMatch(/\n0 of \d+ runs are played; the same command goes on from there/);
    expect(none.out).toContain("Not played yet: ");

    // The player examined is the one whose runs these are: from the same starts it does what the person did.
    const all = exam(...asked(), "--only", ".bot-greedy");
    expect(all.code).toBe(0);
    const page = readFileSync(join(dir, "out/EXAM.md"), "utf8");
    const line = /The person won (\d) of (\d) .*; "--bot greedy" won (\d+) of (\d+)/.exec(page)!;
    expect(Number(line[3]) / Number(line[4])).toBeCloseTo(Number(line[1]) / Number(line[2]));
    const rows = join(dir, "out/bare/rows");
    const texts = (): string[] => readdirSync(rows).sort().map((f) => readFileSync(join(rows, f), "utf8"));
    const before = texts();
    expect(before.length).toBeGreaterThan(0);
    exam(...asked(), "--only", ".bot-greedy");
    expect(texts()).toEqual(before);
  }, 240_000);

  it("is played from the bare folder alone, which holds no run of a person", () => {
    cpSync(join(dir, "out/bare"), join(dir, "bare"), { recursive: true, filter: (f) => !f.endsWith("rows") });
    mkdirSync(join(dir, "bare/rows"));
    expect(exam("--play", join(dir, "bare"), "--only", ".bot-greedy").out).toMatch(/^(\d+) of \1 runs are played\n$/);
    const plain = (at: string): string[] => readFileSync(join(dir, at, "rows", readdirSync(join(dir, at, "rows"))[0]!), "utf8").trim().split("\n").map((l) => l.replace(/"seconds":[\d.]+/, "")).sort();
    expect(plain("bare")).toEqual(plain("out/bare"));
  }, 240_000);
});
