// The stages' measuring jobs (harness/jobs/<stage>.job.ts). Regression (the second game's style stage, 2026-12-08):
// `pnpm yard job T6` said "no job is defined for T6", and the maintainer ran it from a spec that had to claim "seeds:
// 31" for 31 fixed pictures to pass the spec's parser. T6 now has a job that reads the kept style from the game's
// manifest, and a spec may say it measures a fixed set.
//
//   node_modules/.bin/vitest run --config harness/test/vitest.config.ts jobs   (from yard/)

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { billLines, loadSpec, parseSpec } from "../cmd/job.ts";
import { fold, styleJob } from "../jobs/T6.job.ts";
import { forksJob } from "../jobs/T5.job.ts";

const YARD = resolve(import.meta.dirname, "../..");
const root = mkdtempSync(join(tmpdir(), "yard-jobs-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const base = { what: "w", arms: 1, chunks: [{ id: "a" }], cmd: ["x"], chunkThreadSeconds: 1, workers: 1, wallBudget: 1 };

describe("a spec that measures a fixed set", () => {
  it("says so with 'fixed' and 'of', claims no seeds, and its bill says it is no sample", () => {
    const sp = parseSpec({ ...base, fixed: 31, of: "pictures of the kept style" }, "s");
    expect(sp).toMatchObject({ fixed: 31, of: "pictures of the kept style" });
    expect("seeds" in sp).toBe(false);
    expect(billLines("T6", 1, sp, [])[1]).toBe("  the bill: 1 arm x 31 pictures of the kept style, a fixed set measured whole: no sample, no interval; 1 chunk on 1 worker each");
  });

  it("is refused with seeds beside it, without 'of', or with no sample at all", () => {
    expect(() => parseSpec({ ...base, fixed: 31, of: "p", seeds: 31, interval: "i" }, "s")).toThrow(/not both/);
    expect(() => parseSpec({ ...base, fixed: 31 }, "s")).toThrow(/'of'/);
    expect(() => parseSpec({ ...base }, "s")).toThrow(/'interval'|'seeds'/);
    expect(() => parseSpec({ ...base, seeds: 0, interval: "i" }, "s")).toThrow(/'seeds'/);
  });
});

describe("T6's job", () => {
  const art = { run: "art-runs/yard-toy", style: "print", references: "docs/yard/toy/style/references.json", table: "content" as const };

  it("measures the kept style the manifest names, every picture once, on the gate's three parts", () => {
    const dir = join(root, "art-runs/yard-toy/final/print");
    mkdirSync(dir, { recursive: true });
    for (const f of ["char.a.idle.png", "char.a.idle.webp", "bg.x.ground.png", "card.b.png"]) writeFileSync(join(dir, f), "");
    const sp = parseSpec(styleJob({ id: "toy", root, art }, YARD), "T6.job.ts");
    expect(sp).toMatchObject({ fixed: 3, of: "pictures of the kept style", arms: 1, cwd: YARD });
    const cmd = sp.cmd!.join(" ");
    expect(cmd).toContain("harness/bin/yard.ts art check ../art-runs/yard-toy/final/print --game toy --parts hue,vibrancy,busyness");
    // The game's references come from its manifest: the job names none of its own.
    expect(cmd).not.toContain("--refs");
    // A failing batch is still a measurement: the gate decides.
    expect(sp.cmd).toContain("--measure");
  });

  it("says what is missing when the game has no kept style yet", () => {
    expect(() => styleJob({ id: "toy", root }, YARD)).toThrow(/names no art run and kept style/);
    expect(() => styleJob({ id: "toy", root, art: { ...art, style: "gone" } }, YARD)).toThrow(/not on disk at art-runs\/yard-toy\/final\/gone/);
  });

  it("keeps the art check's readings in the result and no folder's absolute path", () => {
    const report = { batch: "print", dir: "/somewhere/print", verdict: "pass", pictures: 3, refs: "references: x", unnamed: [], unreadable: [], stale: null, cast: null, parts: { hue: { state: "pass", examined: 2, value: 0.01, line: "hue: pass", printed: ["p"], faults: [] } } };
    const out = JSON.stringify(fold([[report]]));
    expect(out).not.toContain("/somewhere");
    expect(fold([[report]])).toEqual([{ batch: "print", verdict: "pass", pictures: 3, refs: "references: x", unnamed: [], parts: { hue: { state: "pass", examined: 2, value: 0.01, line: "hue: pass" } } }]);
  });

  // Regression (the HA2 check, 2026-12-08): the job passes `--measure`, and nothing held the art check to it. Without
  // it a failing batch exits 1, the chunk fails, and the gate never reads what the job measured.
  it("its command exits 0 on a batch that fails, and the same command without --measure exits 1", () => {
    const empty = join(root, "empty-batch");
    mkdirSync(empty, { recursive: true });
    const run = (...more: string[]) => spawnSync(process.execPath, ["harness/bin/yard.ts", "art", "check", empty, "--parts", "hue", ...more], { cwd: YARD, encoding: "utf8" });
    const measured = run("--measure");
    expect(measured.stdout).toMatch(/FAIL/);
    expect(measured.status).toBe(0);
    expect(run().status).toBe(1);
  });

  it("is defined: the stage's job file is found by its name", async () => {
    // The first game's manifest names an art run; whether its pictures are on disk here, a job is defined.
    const got = await loadSpec({ game: "four-dollars", stage: "T6", round: 1, yard: YARD }, null).then(
      (s) => (s === null ? "none" : "fixed" in s ? "fixed" : "seeds"),
      (e: Error) => (/not on disk/.test(e.message) ? "fixed" : e.message),
    );
    expect(got).toBe("fixed");
  });
});

// T5 named a job ("a job, then play") that no file defined (HA2's look ahead): its forks and their measures are the
// game's, written by T4 before anything is measured.
describe("T5's job", () => {
  const spec = { what: "each fork's measure on paired seeds", arms: 2, seeds: 200, interval: "about 7 points either way", chunks: [{ id: "a" }], cmd: ["x"], chunkThreadSeconds: 60, workers: 2, wallBudget: 3600 };

  it("runs the game's own spec, named by its forks", () => {
    const { forks, job } = forksJob({ forks: [{ id: "slots-start", measure: "fights won by the greedy bot", direction: "more is better" }], job: spec }, "forks.json");
    expect(forks.map((f) => f.id)).toEqual(["slots-start"]);
    expect(parseSpec(job, "forks.json")).toMatchObject({ seeds: 200, what: "each fork's measure on paired seeds: slots-start" });
  });

  it("refuses a fork with no measure or direction written before it is measured, and a file with no job", () => {
    expect(() => forksJob({ forks: [{ id: "a", measure: "m" }], job: spec }, "forks.json")).toThrow(/fork a: 'direction' is written before anything is measured/);
    expect(() => forksJob({ forks: [], job: spec }, "forks.json")).toThrow(/'forks' lists the forks/);
    expect(() => forksJob({ forks: [{ id: "a", measure: "m", direction: "d" }] }, "forks.json")).toThrow(/'job' is the spec/);
  });

  it("is defined, and says what T4 owes when the game has no forks file", async () => {
    await expect(loadSpec({ game: "four-dollars", stage: "T5", round: 1, yard: YARD }, null)).rejects.toThrow(/bible\/forks\.json does not exist: T4 writes each open fork/);
  });
});
