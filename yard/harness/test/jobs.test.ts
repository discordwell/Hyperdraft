// The stages' measuring jobs (harness/jobs/<stage>.job.ts). Regression (the second game's style stage, 2026-12-08):
// `pnpm yard job T6` said "no job is defined for T6", and the maintainer ran it from a spec that had to claim "seeds:
// 31" for 31 fixed pictures to pass the spec's parser. T6 now has a job that reads the kept style from the game's
// manifest, and a spec may say it measures a fixed set.
//
//   node_modules/.bin/vitest run --config harness/test/vitest.config.ts jobs   (from yard/)

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { type JobSpec, billLines, loadSpec, parseSpec } from "../cmd/job.ts";
import { fold, styleJob } from "../jobs/T6.job.ts";
import { forksJob, t5Chunks } from "../jobs/T5.job.ts";
import { cardUse, pilotJob } from "../jobs/A2.job.ts";
import { joinJob } from "../jobs/J1.job.ts";
import { variantsJob } from "../jobs/F4.job.ts";
import { integrationJob } from "../jobs/F6.job.ts";
import { foldHead } from "../jobs/head.ts";
import { LADDER_RUNGS, foldLadder, ladderJob, rungsOf } from "../jobs/ladder.ts";
import { LIMITS } from "../targets.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const TARGETS_SEEDS = LIMITS["seeds.confirm"].value;

const YARD = resolve(import.meta.dirname, "../..");
const root = testDir("yard-jobs-");
const tmp = testDir("yard-jobs-");
afterAll(() => {
  rmSync(root, { recursive: true, force: true });
  rmSync(tmp, { recursive: true, force: true });
});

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

  it("runs the game's own chunks first, then the measures, and lets each tool take its own slots", () => {
    const own = [{ id: "door-a", cmd: ["node", "games/stub/players/forks.ts"] }, { id: "door-b", cmd: ["node", "games/stub/players/forks.ts"] }];
    const chunks = parseSpec({ ...spec, chunks: t5Chunks("stub", join(YARD, "runs"), own, ["--bot", "p4"]) }, "T5").chunks;
    expect(chunks.map((c) => c.id)).toEqual(["door-a", "door-b", "strength", "strength-tiers", "player-cause", "growth", "boss", "pool-seen", "fight-ends"]);
    expect(chunks.filter((c) => c.id.startsWith("door")).map((c) => [c.slots, c.measure])).toEqual([[undefined, true], [undefined, true]]);
    expect(chunks.filter((c) => !c.id.startsWith("door")).every((c) => c.slots === "tool" && c.measure === true)).toBe(true);
  });

  it("is defined, and says what T4 owes when the game has no forks file", async () => {
    await expect(loadSpec({ game: "four-dollars", stage: "T5", round: 1, yard: YARD }, null)).rejects.toThrow(/bible\/forks\.json does not exist: T4 writes each open fork/);
  });
});

// The referee of the stage texts (ask 1, 2026-12-08): `pnpm yard job` for the pilot, the two getting-good stages, the
// join, the variants and the integration printed "no job is defined" and exited 2, so each of those stages' first or last
// part could not launch. Each has a job now, read from the game's own data; a part no tool makes yet is refused by name.
describe("every stage with a job has its job file", () => {
  it("defines a job for each stage whose work holds one, and each prints its bill", async () => {
    const { STAGES } = await import("../graph.ts");
    const { existsSync } = await import("node:fs");
    const withJob = STAGES.filter((g) => g.work.includes("job")).map((g) => g.id);
    expect(withJob).toEqual(["T6", "T5", "A2", "A5", "J1", "F2", "F4", "F6"]);
    for (const id of withJob) expect(existsSync(join(YARD, "harness", "jobs", `${id}.job.ts`)), id).toBe(true);
    // The first game has a client and the sim's own run policy: each job's bill prints. It has one tuning since the
    // owner's ruling (2026-12-08, BRIEF 5.19: "we shouldn't have two selectors"), so F4, the stage that writes a game's
    // variants, refuses it by name (its bill on a game with variants is held below, in the jobs at one head).
    for (const id of ["A2", "A5", "J1", "F2", "F6"]) {
      const sp = await loadSpec({ game: "four-dollars", stage: id, round: 1, yard: YARD }, null);
      expect(sp, id).not.toBeNull();
      expect(billLines(id, 1, sp!, [])[0], id).toMatch(new RegExp(`^job ${id}, round 1: `));
    }
    await expect(loadSpec({ game: "four-dollars", stage: "F4", round: 1, yard: YARD }, null)).rejects.toThrow(/four-dollars's pack lists no variant in its `tunings`/);
  });
});

describe("the ladder (A5, F2)", () => {
  const manifest = (root: string, id = "toy") => ({ id, root }) as unknown as Manifest;

  it("plays the reference's rungs on the game's fitted run policy, and refuses them by name when it has none", () => {
    const root = join(tmp, "ladder");
    const none = rungsOf(manifest(root));
    expect(none.rungs.map((r) => r.id)).toEqual(["random", "greedy", "search"]);
    expect(none.lacks[0]!.tool).toContain("yard/games/toy/players/run-policy.json");
    mkdirSync(join(root, "yard/games/toy/players"), { recursive: true });
    writeFileSync(join(root, "yard/games/toy/players/run-policy.json"), "{}");
    const fitted = rungsOf(manifest(root));
    expect(fitted.rungs.map((r) => r.id)).toEqual(["random", "greedy", "search", "reference", "rollouts"]);
    // The ladder's gate reads a ladder whole by this list.
    expect(fitted.rungs.map((r) => r.id)).toEqual([...LADDER_RUNGS]);
    expect(fitted.rungs[3]!.flags).toEqual(["--bot", "t2", "--policy", "games/toy/players/run-policy.json"]);
    expect(fitted.lacks).toEqual([]);
    // The sim's own first game plays its default table.
    expect(rungsOf(manifest(join(tmp, "none"), "four-dollars")).rungs[3]!.flags).toEqual(["--bot", "t2"]);
  });

  // The HT check (2026-12-11): the measures read a game by the ladder's reference rung, which on the second game wins 18
  // of 200 bare Hard runs where the lane's own player wins 91, so every growth and boss number of that game was
  // held untrusted. HT-a's run search won 95; the measures now play by it.
  it("measures by the run search over a module's acts and the two probes, at the beam the game states", async () => {
    const { RUN_SEARCH, measuringRung } = await import("../jobs/ladder.ts");
    const { parseFlags } = await import("../../packages/sim/src/cli.ts");
    const root = join(tmp, "measure");
    mkdirSync(join(root, "yard/games/toy/players"), { recursive: true });
    writeFileSync(join(root, "yard/games/toy/players/run-policy.json"), "{}");
    const m = manifest(root);
    const r = measuringRung(m)!;
    expect(r.flags).toEqual(["--bot", "p4", "--policy", "games/toy/players/run-policy.json", ...RUN_SEARCH]);
    const spec = parseFlags([...r.flags]).spec;
    expect(spec.bot).toBe("p4");
    expect(spec.lookahead?.kinds).toEqual(["hub"]);
    expect(spec.t2?.probes).toBe(true);
    // One line of each outcome in the beam (ask beast T5-search-order): the measuring player is the switch's reader.
    expect(spec.t2?.distinct).toBe(true);
    // A game without a fitted run policy is measured on the search rung, played so.
    expect(measuringRung(manifest(join(tmp, "bare")))!.flags.slice(0, 4)).toEqual(["--bot", "p4", "--policy", "prior"]);
    // The beam is the game's own, found where `pnpm sim:cause` reads the player trusted.
    writeFileSync(join(root, "yard/games/toy/players/search.json"), JSON.stringify({ beam: 60 }));
    expect(parseFlags([...measuringRung(m)!.flags]).spec.t2?.beam).toBe(60);
    writeFileSync(join(root, "yard/games/toy/players/search.json"), JSON.stringify({ beam: "wide" }));
    expect(() => measuringRung(m)).toThrow(/yard\/games\/toy\/players\/search\.json must be \{ "beam": N \}/);
  });

  it("measures by what its strongest player was measured to win more by, and as before elsewhere", async () => {
    const { measuringRung } = await import("../jobs/ladder.ts");
    const root = join(tmp, "measured");
    const players = join(root, "yard/packages/sim/players");
    mkdirSync(players, { recursive: true });
    const flags = (id = "toy", measured = true) => measuringRung(manifest(root, id), undefined, measured)!.flags;
    const own = flags();
    const entry = { player: "strongest", build: "abc", wins: { won: 1, of: 2 } };
    const write = (toy: object) => writeFileSync(join(players, "strongest.json"), JSON.stringify({ games: { toy } }));
    write(entry);
    expect(flags()).toEqual(own);
    write({ ...entry, flags: "--bot t2 --boss-c3 4,6,4", route: { name: "rests", numbers: "route/toy.json" } });
    expect(flags()).toEqual([...own, "--bot", "t2", "--boss-c3", "4,6,4", "--route", "rests", "--route-numbers", "packages/sim/players/route/toy.json"]);
    expect(flags("toy", false)).toEqual(own);
    expect(flags("another")).not.toContain("--boss-c3");
  });

  it("plays a game whose modules list no act between fights and grow no row as its rung plays it", async () => {
    const { RUN_SEARCH } = await import("../jobs/ladder.ts");
    const { parseFlags } = await import("../../packages/sim/src/cli.ts");
    const { runTask } = await import("../../packages/sim/src/task.ts");
    const game = { module: resolve(YARD, "harness/scaffold/content/index.ts"), export: "game" };
    const play = (flags: readonly string[]) => runTask({ game, spec: parseFlags([...flags]).spec, seeds: [1, 2, 3], difficulty: "hard", overrides: { tuning: [], content: [] } });
    const rung = await play(["--bot", "t2", "--policy", "prior", "--distinct", "1"]);
    const measuring = await play(["--bot", "p4", "--policy", "prior", ...RUN_SEARCH]);
    const played = (rows: readonly { readonly seconds: number; readonly botSeconds: number }[]) => rows.map(({ seconds: _s, botSeconds: _b, ...row }) => row);
    expect(played(measuring.rows)).toEqual(played(rung.rows));
  });

  it("is the confirm seeds on the hard setting, every rung on the same seeds", () => {
    const sp = parseSpec(ladderJob(manifest(join(tmp, "ladder")), { what: "w" }), "A5");
    expect("seeds" in sp && sp.seeds).toBe(TARGETS_SEEDS);
    for (const c of sp.chunks) expect(c.cmd!.join(" ")).toMatch(/--hard --seeds confirm --from \d+ --runs \d+ --workers \{workers\} --out \{out\}$/);
    const random = sp.chunks.filter((c) => c.id.startsWith("random-")).map((c) => [c.from, c.to]);
    expect(sp.chunks.filter((c) => c.id.startsWith("rollouts-")).map((c) => [c.from, c.to])).toEqual(random);
  });

  it("folds each rung's wins with their interval, each rung against the one below by seed, and where the top rung dies", () => {
    const rungs = [
      { id: "low", what: "low", flags: [], runSeconds: 1 },
      { id: "high", what: "high", flags: [], runSeconds: 1 },
    ];
    const chunks = [{ id: "low-0" }, { id: "high-0" }];
    const row = (seed: number, won: boolean, act = 1) => ({ seed, result: won ? "won" : "lost", act, bossHp: null });
    const low = { rows: Array.from({ length: 40 }, (_, i) => row(i, i % 4 === 0)), stats: { encounters: { a: { played: 40, deaths: 30 } } } };
    const high = { rows: Array.from({ length: 40 }, (_, i) => row(i, i % 4 !== 3, i % 4 === 3 ? 2 : 1)), stats: { encounters: { boss: { played: 35, deaths: 6 }, b: { played: 40, deaths: 4 }, c: { played: 40, deaths: 0 } } } };
    const f = foldLadder(rungs, chunks, [low, high]);
    expect(f.rungs.map((r) => [r.rung, r.runs, r.won, r.winRate])).toEqual([["low", 40, 10, 25], ["high", 40, 30, 75]]);
    expect(f.rungs[1]!.interval[0]).toBeLessThan(75);
    expect(f.steps).toEqual([expect.objectContaining({ upper: "high", lower: "low", diff: 50, pairs: 40, beats: true })]);
    expect(f.top!.dies.map((d) => d.encounter)).toEqual(["boss", "b"]);
    expect(f.top!.diedInAct).toEqual({ "act 2": 10 });
  });

  // Block world's A5 (2026-12-20): 30 chunks were measured and the fold refused them, "row 16 has no 'result' of won,
  // lost or capped": the sim had cut two of 300 runs off as "stalled", a result of its own since 2026-12-11.
  it("folds a run the sim cut off as stalled: it never ended, and is no win, no loss and no death", () => {
    const rungs = [{ id: "only", what: "only", flags: [], runSeconds: 1 }];
    const rows = [
      { seed: 1, result: "won", act: 2, bossHp: null },
      { seed: 2, result: "lost", act: 1, bossHp: null },
      { seed: 3, result: "stalled", act: 2, bossHp: 70 },
      { seed: 4, result: "capped", act: 1, bossHp: null },
    ];
    const f = foldLadder(rungs, [{ id: "only-0" }], [{ rows, stats: { encounters: { a: { played: 4, deaths: 1 } } } }]);
    expect(f.rungs.map((r) => [r.runs, r.won, r.winRate, r.capped, r.stalled])).toEqual([[4, 1, 25, 2, 1]]);
    expect(f.top!.diedInAct).toEqual({ "act 1": 1 });
    expect(() => foldLadder(rungs, [{ id: "only-0" }], [{ rows: [{ seed: 1, result: "left", act: 1, bossHp: null }], stats: { encounters: {} } }])).toThrow(/row 1 has no 'result' of won, lost, capped or stalled/);
  });
});

describe("the jobs at one head (J1, F4, F6)", () => {
  const game = (client: boolean | "app", variants: readonly string[] = []) => ({ m: { id: "toy", root: tmp, ...(client === true ? { client: "yard/games/toy/client/index.tsx" } : client === "app" ? { client: "yard/packages/toy-client" } : {}) } as unknown as Manifest, client: client !== false, variants });
  const ids = (sp: JobSpec) => sp.chunks.map((c) => c.id);

  it("runs each lane's loop, the build and the browser once at one head, and refuses the parts no tool makes", () => {
    const j1 = parseSpec(joinJob(game(true, ["base", "bold-1"])), "J1");
    // The art top-up writes pictures into the tree: it runs before the head is read, so every step measures what it leaves.
    expect(ids(j1)).toEqual(["art", "head", "game", "gfx", "gfx-input", "build", "pilot", "full", "runs-base-random-regular", "runs-bold-1-random-regular", "head-after"]);
    // The join holds the whole game to the acts it holds built (graph.ts heldActs): pnpm full is told the stage.
    expect(j1.chunks.find((c) => c.id === "full")!.cmd!.slice(-6)).toEqual(["pnpm", "full", "--game", "toy", "--stage", "J1"]);
    expect(j1.chunks.find((c) => c.id === "runs-bold-1-random-regular")!.cmd!.join(" ")).toContain("--variant bold-1 --bot random");
    // The art top-up and the model pilot are steps now; a client with a build of its own has no pilot, refused by name.
    expect(j1.chunks.find((c) => c.id === "art")!.cmd!.join(" ")).toContain("pnpm yard art-topup --game toy --paint");
    expect(j1.chunks.find((c) => c.id === "pilot")!.cmd!.join(" ")).toContain("pnpm pilot --game toy --minutes 20");
    expect(j1.lacks).toBeUndefined();
    const app = parseSpec(joinJob(game("app")), "J1");
    expect(ids(app)).toEqual(["art", "head", "game", "gfx", "gfx-input", "build", "full", "head-after"]);
    expect(app.lacks!.map((l) => l.part)).toEqual([expect.stringMatching(/^one model pilot/)]);
    // A game with no client has no graphics loop to run.
    expect(ids(parseSpec(joinJob(game(false)), "J1"))).toEqual(["art", "head", "game", "head-after"]);
  });

  it("the integration runs every gating check into the run's own folder", () => {
    const f6 = parseSpec(integrationJob(game(true), "/runs"), "F6");
    expect(f6.chunks.find((c) => c.id === "checks")!.cmd!.join(" ")).toContain("harness/bin/yard.ts check --all --game toy --runs /runs");
    expect(f6.chunks.find((c) => c.id === "full")!.cmd!.slice(-2)).toEqual(["--stage", "F6"]);
    // The scorecard is built (yard status --for final): it runs as a step, and only the model players are refused.
    expect(f6.chunks.find((c) => c.id === "scorecard")!.cmd!.join(" ")).toContain("harness/bin/yard.ts status --for final --game toy --runs /runs");
    expect(f6.lacks!.map((l) => l.tool)).toEqual([expect.stringContaining("model players")]);
  });

  it("the variants' job plays every variant the pack lists, and refuses a pack with none", () => {
    const f4 = parseSpec(variantsJob(game(true, ["base", "bold-1"])), "F4");
    expect(ids(f4).filter((i) => i.startsWith("soak-"))).toEqual(["soak-base", "soak-bold-1"]);
    expect(ids(f4).filter((i) => i.startsWith("runs-"))).toHaveLength(8);
    // The graphics loop's facts pass on each variant of a shell game; a client with a build of its own draws none.
    expect(ids(f4).filter((i) => i.startsWith("gfx-"))).toEqual(["gfx-base", "gfx-bold-1"]);
    expect(f4.chunks.find((c) => c.id === "gfx-bold-1")!.cmd!.join(" ")).toContain("pnpm gfx:facts --game toy --variant bold-1");
    const own = parseSpec(variantsJob(game("app", ["base"])), "F4");
    expect(ids(own).filter((i) => i.startsWith("gfx-") || i === "saves")).toEqual([]);
    expect(f4.lacks!.map((l) => l.part)).toEqual([expect.stringMatching(/input specs and resize record on each variant/), expect.stringMatching(/breakers/)]);
    // The HE check, 2026-12-09: for a client with a build of its own the job ran no graphics pass on a variant, nor the
    // save rule, and did not say so. Each is refused by name.
    expect(own.lacks!.map((l) => l.part)).toEqual([expect.stringMatching(/input specs/), expect.stringMatching(/breakers/), expect.stringMatching(/facts pass on each variant/), expect.stringMatching(/save rule on each variant/)]);
    expect(() => variantsJob(game(true))).toThrow(/lists no variant in its `tunings`/);
  });

  it("folds the steps: green, the one head, and a red step's tail", () => {
    const steps = [{ id: "game", what: "g", cmd: ["x"], seconds: 1 }, { id: "gfx", what: "f", cmd: ["x"], seconds: 1 }];
    const chunks = [{ id: "head" }, { id: "game" }, { id: "gfx" }, { id: "head-after" }];
    const r = (code: number, tail: string[] = []) => ({ cmd: ["x"], code, ms: 1000, failed: [], tail });
    const ok = foldHead(steps, [], chunks, [r(0, ["abc t1"]), r(0), r(0), r(0, ["abc t1"])]);
    expect([ok.head, ok.tree, ok.oneHead, ok.green]).toEqual(["abc", "t1", true, true]);
    const moved = foldHead(steps, [], chunks, [r(0, ["abc t1"]), r(0), r(1, ["FAIL a"]), r(0, ["def t1"])]);
    expect([moved.oneHead, moved.green, moved.steps[1]!.tail]).toEqual([false, false, ["FAIL a"]]);
    // The same head, and the files the steps read changed while they ran (a step that wrote into the tree).
    const wrote = foldHead(steps, [], chunks, [r(0, ["abc t1"]), r(0), r(0), r(0, ["abc t2"])]);
    expect([wrote.oneHead, wrote.treeAfter]).toEqual([false, "t2"]);
    // A head step from before the tree was read: no tree, so not one head.
    expect(foldHead(steps, [], chunks, [r(0, ["abc"]), r(0), r(0), r(0, ["abc"])]).oneHead).toBe(false);
  });

  it("a step records how its command ended and exits 0, with the home folder hidden", () => {
    const out = join(tmp, "step.json");
    const r = spawnSync(process.execPath, ["harness/jobs/step.ts", "--out", out, "--", process.execPath, "-e", `console.log("FAIL the loop at ${homedir()}/x"); process.exit(3)`], { cwd: YARD, encoding: "utf8" });
    expect(r.status).toBe(0);
    const s = JSON.parse(readFileSync(out, "utf8")) as { code: number; failed: string[] };
    expect(s.code).toBe(3);
    expect(s.failed).toEqual(["FAIL the loop at ~/x"]);
  });
});

describe("the pilot's job (A2)", () => {
  it("plays the pilot as it stands and refuses the per-action count by the tool it lacks", () => {
    const sp = parseSpec(pilotJob({ id: "toy", root: tmp } as unknown as Manifest), "A2");
    expect(sp.chunks[0]!.cmd!.join(" ")).toContain("--game toy --bot t2 --policy prior --seeds dev");
    expect(sp.lacks![0]!.tool).toMatch(/a choice log from the turn search/);
    expect(cardUse([{ stats: { cards: { a: { drawn: 10, played: 9 }, b: { drawn: 10, played: 1 }, c: { drawn: 0, played: 0 } } } }]).map((c) => [c.card, c.playedShare])).toEqual([["b", 10], ["a", 90]]);
  });

  // Regression (the second game's pilot stage, 2026-12-12): its cards are laid through the turn's end, which the sim
  // counts as spent, and the job read the pilot as playing none of 7,000 draws while it laid half of them.
  it("counts a card the turn's end takes as played, and not as held", () => {
    const use = cardUse([{ stats: { cards: { wall: { drawn: 716, played: 0, held: 716, spent: 655 }, pick: { drawn: 100, played: 10, held: 60, spent: 30 } } } }]);
    expect(use.map((c) => [c.card, c.played, c.held, c.playedShare])).toEqual([["pick", 40, 30, 40], ["wall", 655, 61, 91.5]]);
  });
});

// HC check (2026-12-08): a chunk whose result lacked a field the fold reads was read as no runs, a run that did not win,
// or no card used, and the job ended green with a rung that played nothing.
describe("a job's chunk whose result lacks a field the fold reads", () => {
  const row = (seed: number) => ({ seed, result: "won", act: 1, bossHp: null });
  const whole = { rows: [row(1), row(2)], stats: { encounters: { a: { played: 2, deaths: 0 } }, cards: { strike: { drawn: 4, played: 3 } } } };
  const rungs = [{ id: "low", what: "low", flags: [], runSeconds: 1 }];
  const chunks = [{ id: "low-0" }];
  const plants: readonly (readonly [string, unknown, RegExp])[] = [
    ["no result at all", undefined, /chunk low-0: its result is not a JSON object/],
    ["no rows", { stats: whole.stats }, /chunk low-0: its result has no 'rows'/],
    ["a row with no result", { ...whole, rows: [row(1), { seed: 2, act: 1 }] }, /chunk low-0: row 2 has no 'result'/],
    ["a row with no seed", { ...whole, rows: [{ result: "lost", act: 1 }] }, /chunk low-0: row 1 has no 'seed'/],
    ["no encounters", { rows: whole.rows, stats: { cards: whole.stats.cards } }, /chunk low-0: its result has no 'stats\.encounters'/],
  ];
  it("is refused by the ladder's fold, naming the chunk and the field", () => {
    expect(foldLadder(rungs, chunks, [whole]).rungs[0]).toMatchObject({ runs: 2, won: 2 });
    for (const [what, raw, said] of plants) expect(() => foldLadder(rungs, chunks, [raw]), what).toThrow(said);
  });
  it("is refused by the pilot's fold, which reads the cards too", () => {
    const sp = parseSpec(pilotJob({ id: "toy", root: tmp } as unknown as Manifest), "A2");
    const two = (r: unknown) => [whole, r];
    expect((sp.combine!(two(whole)) as { cards: unknown[] }).cards).toHaveLength(1);
    expect(() => sp.combine!(two({ rows: whole.rows, stats: { encounters: {} } }))).toThrow(/chunk pilot-50: its result has no 'stats\.cards'/);
    for (const [what, raw] of plants.slice(1)) expect(() => sp.combine!(two(raw)), what).toThrow(/chunk pilot-50: /);
  });
});
