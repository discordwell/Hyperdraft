// The exam run whole (bin/exam.ts) on made-up runs of the made-up game of the map, on this checkout's last commit:
// about a minute. It reads the runs, plays what it asks for, stops when its time is up, goes on from there, and plays the
// same on another machine that has the bare folder alone, which has no more of the person's than seeds.

import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import type { KitRow } from "../src/kit-row.ts";
import { readRows } from "../src/kit-row.ts";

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
    const line = /\(the person (\d) of (\d), "--bot greedy" (\d+) of (\d+)\)/.exec(page)!;
    expect(Number(line[3]) / Number(line[4])).toBeCloseTo(Number(line[1]) / Number(line[2]));
    const rows = join(dir, "out/play/rows");
    const texts = (): string[] => readdirSync(rows).sort().map((f) => readFileSync(join(rows, f), "utf8"));
    const before = texts();
    expect(before.length).toBeGreaterThan(0);
    exam(...asked(), "--only", ".bot-greedy");
    expect(texts()).toEqual(before);
  }, 240_000);

  it("holds a player to the kind of deck that won the most where the kinds were tried, on seeds the exam has nowhere else", () => {
    const kinds = join(dir, "kinds.json");
    writeFileSync(kinds, JSON.stringify({ "stub-map": [{ id: "a", name: "The Blows", cards: ["scaffold_strike", "scaffold_heavy", "scaffold_look"] }, { id: "b", name: "The Walls", cards: ["scaffold_guard", "scaffold_brace", "scaffold_look", "a_card_of_later"] }] }));
    const r = exam("--runs", join(dir, "person"), "--out", join(dir, "kinds"), "--player", "strongest", "--player", "kind", "--kinds", kinds, "--deck-runs", "6", "--only", ".kind", "--only", ".plain|");
    expect(r.code, r.err).toBe(0);
    const rows = (arm: string): KitRow[] => readdirSync(join(dir, "kinds/play/rows")).filter((f) => f.endsWith(`.${arm}.jsonl`)).flatMap((f) => readRows(readFileSync(join(dir, "kinds/play/rows", f), "utf8")));
    const [tried, held] = [rows("kinds"), rows("kind")];
    const seeds = new Set(rows("plain").map((x) => x.seed));
    expect(tried).toHaveLength(40);
    expect(tried.some((x) => seeds.has(x.seed))).toBe(false);
    expect(new Set(held.map((x) => x.seed))).toEqual(seeds);
    const won = (file: string): number => tried.filter((x) => x.player.includes(createHash("sha256").update(text(file)).digest("hex").slice(0, 8)) && x.result === "won").length;
    const lists = readdirSync(join(dir, "kinds/play/cards"));
    const text = (f: string): string => readFileSync(join(dir, "kinds/play/cards", f), "utf8");
    const best = lists.find((f) => f.startsWith("c-") && text(f) === text(lists.find((k) => k.startsWith("k-"))!))!;
    expect(won(best)).toBe(Math.max(...lists.filter((f) => f.startsWith("c-")).map(won)));
    expect(text(best)).not.toContain("a_card_of_later");
    expect(readFileSync(join(dir, "kinds/more.md"), "utf8")).toMatch(/kinds of deck, each tried on seeds of its own: The Blows \d+ of 20.*, The Walls \d+ of 20/);
  }, 240_000);

  it("is played from the bare folder alone, which holds no run of a person, no card of theirs, and of a start its seed and difficulty", () => {
    const bare = join(dir, "out/bare");
    const files = readdirSync(bare, { recursive: true, encoding: "utf8" });
    expect(files.filter((f) => f.startsWith("cards/"))).toEqual([]);
    expect(readFileSync(join(bare, "jobs.json"), "utf8")).not.toContain(".set");
    const starts = files.filter((f) => f.endsWith(".jsonl")).map((f) => JSON.parse(readFileSync(join(bare, f), "utf8")) as { readonly setup: object });
    expect(starts.length).toBeGreaterThan(0);
    for (const s of starts) expect(Object.keys(s.setup).sort()).toEqual(["difficulty", "seed"]);

    cpSync(bare, join(dir, "bare"), { recursive: true });
    expect(exam("--play", join(dir, "bare"), "--only", ".bot-greedy").out).toMatch(/^(\d+) of \1 runs are played\n$/);
    const plain = (at: string): string[] => readFileSync(join(dir, at, "rows", readdirSync(join(dir, at, "rows"))[0]!), "utf8").trim().split("\n").map((l) => l.replace(/"seconds":[\d.]+/, "")).sort();
    expect(plain("bare")).toEqual(plain("out/play"));
  }, 240_000);

  it("says at once that another exam is running in the same folder, and leaves that one alone", async () => {
    const first = spawn(process.execPath, ["packages/sim/bin/exam.ts", "--workers", "1", ...asked()], { cwd: YARD, stdio: "ignore", env });
    const ended = new Promise((done) => first.on("close", done));
    try {
      await expect.poll(() => existsSync(join(dir, "out/exam.lock")), { timeout: 60_000 }).toBe(true);
      const second = exam(...asked(), "--minutes", "0");
      expect([second.code, second.err]).toEqual([1, expect.stringContaining(`another exam is running in ${join(dir, "out")} (process ${first.pid!})`)]);
      expect(first.exitCode).toBeNull();
    } finally {
      first.kill("SIGTERM");
      await ended;
    }
    expect(exam(...asked(), "--minutes", "0").code).toBe(0);
  }, 240_000);
});
