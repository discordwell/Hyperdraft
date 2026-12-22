// The STAND-IN bench (src/bench.ts; act1-rulings, "The build that leaves Act 1"; game2-players, 2026-12-04): ten harder
// fights made from Act 1's cases, which score the build a run leaves Act 1 with until Acts 2 and 3 exist.

import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { caseDef } from "@yard/core";
import { testDir } from "../../tmp/src/test.ts";
import { noir } from "./fixtures/first-game.ts";
import type { BenchBuild } from "../src/index.ts";
import { BENCH, BENCH_EARLIER, BENCH_SCALE, BOT_DEFAULTS, SearchBot, benchBuild, benchGame, benchMean } from "../src/index.ts";

const bench = benchGame(noir);

describe("the bench's fights", () => {
  it("are Act 1's own cases made harder: more HP, harder hits, more symbols, waves a turn earlier", () => {
    for (const f of BENCH) {
      const was = caseDef(noir.content, f.case as never);
      const is = caseDef(bench.content, f.case as never);
      was.beats.forEach((b, i) =>
        b.steps.forEach((s, j) =>
          s.goals.forEach((g, k) => {
            const h = is.beats[i]!.steps[j]!.goals[k]!;
            if (g.goal === "symbols" && h.goal === "symbols") expect(h.count, `${f.key} ${s.key}`).toBe(g.count + f.extra);
          }),
        ),
      );
      was.waves.forEach((w, i) => {
        const turn = is.waves[i]!.turn;
        if (typeof w.turn === "number") expect(turn).toBe(Math.max(2, w.turn - BENCH_EARLIER));
        else if (w.turn !== null) expect(turn).toEqual([Math.max(2, w.turn[0] - BENCH_EARLIER), Math.max(3, w.turn[1] - BENCH_EARLIER)]);
      });
    }
    // A Goon (a regular) and Big Sal (an elite): HP and each punch times their scale, rounded up.
    expect(bench.content.enemies["goon" as never]!.hp).toBe(Math.ceil(18 * BENCH_SCALE.regular.hp));
    expect(bench.content.enemies["big_sal" as never]!.hp).toBe(Math.ceil(72 * BENCH_SCALE.elite.hp));
    const punch = bench.content.enemies["goon" as never]!.pattern.actions.find((a) => a.id === "punch")!.effect[0]!;
    expect(punch.op === "attack" ? punch.amount : null).toBe(Math.ceil(7 * BENCH_SCALE.regular.hits));
  });

  it("separates builds: the starter deck scores below the same deck with every card upgraded", () => {
    const g1 = new SearchBot(bench, BOT_DEFAULTS, true);
    const starter: BenchBuild = { deck: noir.content.starterDeck.map((c) => [c, false] as const), relics: [] };
    const upgraded: BenchBuild = { deck: noir.content.starterDeck.map((c) => [c, true] as const), relics: [] };
    const value = (b: BenchBuild) => (benchMean(benchBuild(bench, b, g1, 0)) + benchMean(benchBuild(bench, b, g1, 1))) / 2;
    expect(value(upgraded)).toBeGreaterThan(value(starter) + 5);
  }, 120_000);
});

describe("pnpm sim:bench", () => {
  it("says it is a stand-in on every heading it prints", () => {
    const bin = fileURLToPath(new URL("../bin/sim-bench.ts", import.meta.url));
    // A lock folder of its own: on a busy machine the command waited past this test's time for one of the machine's slots.
    const { YARD_LOCK_COVER: _cover, ...rest } = process.env;
    const env = { ...rest, YARD_LOCK_DIR: testDir("yard-bench-lock-") };
    const out = execFileSync("node", [bin, "--starter", "--workers", "1", "--bench-samples", "1", "--bench-skill", "greedy", "--out", "/dev/null"], { encoding: "utf8", env });
    const headings = out.split("\n").filter((l) => l.length > 0 && !l.startsWith("  ") && !l.startsWith("builds") && !l.startsWith("JSON"));
    expect(headings.length).toBeGreaterThan(2);
    for (const h of headings) expect(h).toContain("STAND-IN BENCH");
  }, 120_000);
});
