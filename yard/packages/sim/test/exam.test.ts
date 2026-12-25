// The exam (src/exam.ts, src/exam-plan.ts, bin/exam.ts): how often a player wins the starts a person played, on made-up runs.

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { KitRow } from "../src/kit-row.ts";
import type { PersonRun } from "../src/exam.ts";
import { winsOf } from "../src/exam.ts";
import type { Sat } from "../src/exam-plan.ts";
import { planOf, startId, toSend } from "../src/exam-plan.ts";
import { page } from "../src/exam-page.ts";
import { testDir } from "../../tmp/src/test.ts";

type Offer = KitRow["cards"][number];
const offer = (offered: readonly string[], took: string | null): Offer => ({ act: 1, from: "reward", offered, took });
const row = (start: string, won: boolean, salt = 0): KitRow => ({
  v: 1, game: "made-up", commit: "c".repeat(40), player: "strongest", seed: 1, difficulty: "hard", salt, start, result: won ? "won" : "lost", act: 1, day: 1, seconds: 1, end: null, fights: [], cards: [], rests: [], forks: [], gifts: [], deck: [], relics: [], plays: "", kit: "",
});
const person = (start: string, won: boolean): PersonRun => ({ start, game: "made-up", commit: "c".repeat(40), difficulty: "hard", actions: 100, won, left: false, cards: [], plays: [] });
const many = <T>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i));

describe("does it win at least as often", () => {
  const starts = many(12, (i) => `s${i}`);

  // 2026-12-22: the number a lead is told of a player, on the starts both have played.
  it("passes a player that wins far oftener from the same starts, fails one that wins far less, and says too few of two runs", () => {
    const their = starts.map((s, i) => person(s, i < 6));
    const wins = (won: boolean) => winsOf(their, starts.flatMap((s) => many(3, (salt) => row(s, won, salt)))).verdict;
    expect([wins(true), wins(false)]).toEqual(["passed", "failed"]);
    expect(winsOf([person("s0", false), person("s1", false)], many(40, (salt) => row(`s${salt % 2}`, true, salt))).verdict).toBe("too few");
  });

  // 2026-12-22: a start played nine times weighed nine times, and starts the player had not played yet stood for the person alone.
  it("counts each start the player has played once, and no other", () => {
    const w = winsOf(starts.map((s, i) => person(s, i < 6)), [...many(9, (salt) => row("s0", false, salt)), ...many(5, (i) => row(`s${i + 1}`, true)), row("elsewhere", true)]);
    expect(w).toMatchObject({ person: { won: 6, runs: 6 }, player: { won: 5, runs: 14, starts: 6 }, unplayed: 6 });
    expect(w.player.rate).toBeCloseTo(5 / 6);
  });
});

describe("what an exam plays", () => {
  const sat = (seed: number, won: boolean, more: Partial<Sat> = {}): Sat => {
    const at = { game: "made-up", commit: "a".repeat(40), seed, difficulty: "hard", ...more };
    return { ...person(startId(at), won), opening: null, tuning: null, content: "Made Up", acts: 3, cards: [offer(["big", "x"], "big")], plays: [{ big: seed }], ...at };
  };

  // 2026-12-22: arms on other rolls were set beside each other as if the cards had made the difference.
  it("gives every way of choosing cards the same starts and rolls", () => {
    const plan = planOf([sat(11, true), sat(12, false), sat(13, true)], { players: ["strongest", "told"], deckRuns: 40 });
    /** Every start and roll of an arm but the fresh seeds, each once: a job may play again part of what another does. */
    const rolls = (arm: string) => [...new Set(plan.jobs.filter((j) => j.rows.endsWith(arm) && !j.starts.endsWith(".fresh")).flatMap((j) => plan.starts[j.starts]!.flatMap((s) => many(j.salts, (salt) => `${s.runId}/${salt}`))))].sort();
    expect(rolls(".plain")).toHaveLength(40);
    for (const arm of [".random", ".told", ".set"]) expect(rolls(arm), arm).toEqual(rolls(".plain"));
  });

  // 2026-12-22: a build whose player won all and one whose player lost all were added up to "as often as the person".
  it("judges builds that had another strongest player apart", () => {
    const [a, b] = ["a", "b"].map((c) => c.repeat(40));
    const both = [a!, b!].flatMap((commit) => many(8, (i) => sat(i, i < 4, { commit })));
    const plan = planOf(both, { players: ["strongest"], deckRuns: 40 });
    const told = (plays: (commit: string) => string): string => {
      const rows = new Map(plan.jobs.map((j) => [`${j.rows}|${j.starts}`, plan.starts[j.starts]!.flatMap((s) => many(j.salts, (salt) => ({ ...row(s.runId, j.commit === a, salt), plays: plays(j.commit) })))]));
      return page({ sat: both, short: [], none: 0, unread: { runs: 0, won: 0 }, titles: {}, names: {}, players: ["strongest"], plan, rows, tried: {}, cannot: {}, lost: {}, done: { played: 1, of: 1 } }).short;
    };
    expect(told((commit) => (commit === a ? "--new" : "--old"))).toMatch(/on aaaaaaaa: PASSED[^]*on bbbbbbbb: FAILED/);
    expect(told(() => "--same")).not.toMatch(/: (PASSED|FAILED)/);
  });

  // A person's play is private: another machine gets seeds, and a checkout, which is public, gets nothing.
  it("sends another machine no card of a person's deck and no word of how a run went", () => {
    const theirs = [sat(11, true), sat(12, false, { opening: "chosen" }), sat(13, true, { tuning: "loose" }), sat(14, false)];
    const kinds = { [`made-up|${"a".repeat(40)}`]: [{ id: "a", name: "The Wide", cards: ["kind_a"] }, { id: "b", name: "The Tall", cards: ["kind_b"] }] };
    const whole = (runs: readonly Sat[]) => planOf(runs, { players: ["strongest", "told", "kind"], deckRuns: 40, kinds });
    const sent = toSend(whole(theirs));
    expect(JSON.stringify(whole(theirs))).toContain("big");
    expect(JSON.stringify(sent)).not.toMatch(/big|chosen|loose|won|lost|person|actions|profile/i);
    for (const s of Object.values(sent.starts).flat()) expect(Object.keys(s.setup).sort()).toEqual(["difficulty", "seed"]);
    // A person who lost where this one won and won where this one lost is asked for the same of the same starts.
    const own = (p: ReturnType<typeof planOf>) => p.jobs.filter((j) => j.rows.endsWith(".plain")).map((j) => [j, p.starts[j.starts]]);
    expect(own(toSend(whole(theirs.map((r) => ({ ...r, won: !r.won })))))).toEqual(own(sent));
  });

  it("keeps a person's play out of a checkout", () => {
    const yard = join(import.meta.dirname, "../../.."), dir = testDir("yard-exam-");
    for (const [runs, out] of [[dir, join(yard, "exam-out")], [yard, join(dir, "out")]] as const) {
      const r = spawnSync(process.execPath, ["packages/sim/bin/exam.ts", "--runs", runs, "--out", out], { cwd: yard, encoding: "utf8" });
      expect([r.status, r.stderr]).toEqual([1, expect.stringContaining("is inside a git checkout")]);
    }
  });
});
