// What the graphics loops run for a game (loops/client.ts), read as data: the first game's own client as before the
// shell, a game the shell draws by the shell's parts, each game's records in its own folder.

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WAITS_ENV, waitedMs } from "../packages/lock/src/waits.ts";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { clientOf, readManifest } from "../packages/core/node/manifest.ts";
import { PLAY_PLAN_ENV, derivePlan } from "../packages/shell/gfx/input/plan.ts";
import type { LoopPlan } from "./client.ts";
import { FRAMES_BUDGET_MS, gfxInputPlan, gfxPlan, graphicsOf, phoneOf, planLines, runPlan, tsProjects } from "./client.ts";
import { testDir } from "../packages/tmp/src/test.ts";

const YARD = fileURLToPath(new URL("..", import.meta.url));
const first = readManifest("four-dollars");
const firstG = graphicsOf(first, clientOf(first)!);
/** A game the shell draws: the probe's manifest with a client module, as T7's recipe names one. */
const shellGame: Manifest = { ...readManifest("probe"), client: "yard/games/probe/client/index.ts" };
const shellG = graphicsOf(shellGame, clientOf(shellGame)!);

const labels = (p: LoopPlan): string[] => [...p.first.map((s) => s.label), ...p.lanes.flatMap((l, i) => l.map((s) => `${i + 1}:${s.label}`))];
const commands = (p: LoopPlan): string[] => planLines(p).map((l) => l.replace(/^\[lane \d\] /, ""));

describe("where a game's graphics are", () => {
  it("keeps each game's facts and resize record in its own folder, and the first game's frames where its client reads them", () => {
    expect(firstG.facts).toBe(`${YARD}loops/.cache/four-dollars/facts/`);
    expect(firstG.resize).toBe(`${YARD}loops/.cache/four-dollars/resize/record.json`);
    expect(firstG.frames).toBe(`${YARD}loops/frames.jsonl`);
    expect(firstG.dist).toBe(`${YARD}packages/client/dist/`);
    expect(shellG.facts).toBe(`${YARD}loops/.cache/probe/facts/`);
    expect(shellG.frames).toBe(`${YARD}loops/.cache/probe/frames.jsonl`);
    expect(shellG.dist).toBe(`${YARD}packages/shell/dist/probe/`);
  });
});

describe("pnpm gfx", () => {
  // Regression (2026-12-08): a stage was refused at `stage end` because its lane's `pnpm gfx` stopped on a missing
  // loops/frames.jsonl, which git ignores, so a fresh worktree never has it. The loop records the frames first.
  it("records the first game's frames first when the record is not there, and stops if that fails", () => {
    const p = gfxPlan(firstG, [], () => false);
    expect(p.first[0]).toMatchObject({ cmd: "node", args: ["loops/frames.ts", "--game", "four-dollars"], gate: true, own: { budgetMs: FRAMES_BUDGET_MS } });
    expect(p.first[0]!.label).toBe("record the frames (no loops/frames.jsonl: pnpm game:frames --game four-dollars)");
    expect(labels(gfxPlan(firstG, [], () => true))).not.toContain(p.first[0]!.label);
  });

  it("runs the first game's client as before the shell, its facts step told the game", () => {
    expect(labels(gfxPlan(firstG, [], () => true))).toEqual(["client typecheck", "1:client unit tests", "2:client build", "2:frames", "2:facts", "2:drawn"]);
    const lines = commands(gfxPlan(firstG, ["--tag", "case:wine_cellar"], () => true));
    expect(lines).toEqual([
      "pnpm client:build  (stops its lane when it fails)",
      "node packages/client/gfx/run.ts --tag case:wine_cellar",
      "node loops/facts.ts --game four-dollars --tag case:wine_cellar",
    ]);
  });

  it("typechecks a shell game's client folder when it has its own TypeScript project (the template's, copied)", () => {
    const folder = shellG.client.kind === "shell" ? shellG.client.module.replace(/^yard\//, "").split("/").slice(0, -1).join("/") : "";
    const withOwn = commands(gfxPlan(shellG, [], () => false, () => [folder]));
    expect(withOwn.slice(0, 2)).toEqual(["node_modules/.bin/tsc -p packages/shell", `node_modules/.bin/tsc -p ${folder}`]);
  });

  // Regression (the second game's slice, 2026-12-09): its client's regression tests (with their own vitest config) and
  // their TypeScript project ran in no loop, so a client defect held by a test failed nothing the gate reads.
  it("runs a shell game's client tests and typechecks every project in its client folder, found by rule", () => {
    const folder = "games/probe/client";
    const p = gfxPlan(shellG, [], (f) => f === `${YARD}${folder}/vitest.config.ts`, (d) => (d === folder ? [folder, `${folder}/test`] : []));
    expect(commands(p).slice(0, 4)).toEqual(["node_modules/.bin/tsc -p packages/shell", `node_modules/.bin/tsc -p ${folder}`, `node_modules/.bin/tsc -p ${folder}/test`, "node_modules/.bin/vitest run --config packages/shell/vitest.config.ts"]);
    expect(labels(p)).toContain("2:probe client tests");
    expect(commands(p)).toContain(`node_modules/.bin/vitest run --config ${folder}/vitest.config.ts`);
    // Only a tag or an id: build and draw, as before.
    expect(commands(gfxPlan(shellG, ["--tag", "x"], () => true, () => [folder]))).not.toContain(`node_modules/.bin/vitest run --config ${folder}/vitest.config.ts`);
  });

  it("finds the projects of a folder at any depth, outside node_modules", () => {
    // The client template's tests are a project of their own since the HS check (eec22df0b), one folder down.
    expect(tsProjects("harness/scaffold")).toEqual(["harness/scaffold/client", "harness/scaffold/client/test"]);
    expect(tsProjects("games/no-such-game/client")).toEqual([]);
  });

  it("runs a game the shell draws through the shell: its typecheck and tests, the game's build, its frames pass and facts", () => {
    expect(commands(gfxPlan(shellG, [], () => false, () => []))).toEqual([
      "node_modules/.bin/tsc -p packages/shell",
      "node_modules/.bin/vitest run --config packages/shell/vitest.config.ts",
      "node packages/shell/bin/build.ts --game probe  (stops its lane when it fails)",
      "node packages/shell/gfx/run.ts --game probe",
      "node loops/facts.ts --game probe",
    ]);
  });

  // The YARD kit (DESIGN 1.1): a client drawn in the phone form is played by a finger on a phone after its facts; a
  // desk-only client's steps are the ones above, and a loop that draws some frames alone plays nothing.
  it("plays a phone-form game on a phone after its facts and its play plan, in Chromium and WebKit, and a desk game as before", () => {
    const phone = "YARD_GAME=probe YARD_PLAY_PLAN=loops/.cache/probe/play-plan.json pnpm --filter @yard/shell exec playwright test -c gfx/playwright.config.ts --project=touch-chromium --project=touch-webkit gfx/input/phone-";
    expect(commands(gfxPlan(shellG, [], () => false, () => [], true)).slice(-3)).toEqual(["node loops/facts.ts --game probe", "node loops/play-plan.ts --game probe --out loops/.cache/probe/play-plan.json  (stops its lane when it fails)", phone]);
    expect(commands(gfxPlan(shellG, [], () => false, () => [], false))).toEqual(commands(gfxPlan(shellG, [], () => false, () => [])));
    expect(commands(gfxPlan(shellG, ["--tag", "page:fight"], () => false, () => [], true))).not.toContain(phone);
  });

  // The kit verifier's fault (round 2, 2026-12-19): Playwright matches a file filter against each spec's whole path, and
  // the phone run's filter was `phone-`, so in a checkout whose path holds "phone-" (this unit's own worktree,
  // .../harness-phone/...) the phone run ran every touch spec. Its filter names the specs' folder too.
  it("plays the phone specs alone, wherever the checkout stands", () => {
    const filter = new RegExp(gfxPlan(shellG, [], () => false, () => [], true).lanes.flat().at(-1)!.args.at(-1)!);
    const specs = readdirSync(join(YARD, "packages/shell/gfx/input")).filter((f) => f.endsWith(".touch.spec.ts"));
    for (const root of ["/w/yard", "/w/harness-phone/yard", "/w/phone-lab/yard"]) {
      const ran = specs.filter((f) => filter.test(`${root}/packages/shell/gfx/input/${f}`));
      expect(ran.sort(), root).toEqual(specs.filter((f) => f.startsWith("phone-")).sort());
    }
    expect(specs.filter((f) => f.startsWith("phone-")).length).toBeGreaterThan(0);
  });

  // The verifier's fault, 2026-12-19: `pnpm gfx` and `pnpm full` read a client's forms off its module in Node before any
  // step, and a client that would not load there (its art folder missing) killed the loop with a stack trace before the
  // typecheck or the build could say why. Now it is said in a line and the phone run is planned.
  it("plans the phone run for a client whose module will not load in Node, and says why in one line", async () => {
    const broken = { ...shellGame, client: "yard/games/probe/client/no-such-module.ts" };
    const got = await phoneOf(broken, undefined, null);
    expect(got.phone).toBe(true);
    expect(got.note).toMatch(/^probe's client did not load in Node to say its forms \(.+\): the phone run is planned, and the steps before it say why$/);
    expect(got.note).not.toMatch(/\n/);
    expect(await phoneOf(shellGame, async () => ({ forms: ["desk"], files: [] }), null)).toEqual({ phone: false, note: null });
    expect(await phoneOf(shellGame, async () => ({ forms: ["desk", "phone"], files: [] }), null)).toEqual({ phone: true, note: null });
  });

  // The kit verifier's fault (round 2, 2026-12-19): reading the forms loaded the client's whole module graph through vite
  // on every `pnpm gfx` and `pnpm full`, dry runs included: a dry run went from 0.12 s to 0.9-2 s (7 s under load). The
  // forms are kept beside the game's caches with the size and time of every file the client was loaded from, and read
  // again only when one of those changed.
  it("keeps a client's forms between loops, and reads them again when a file the client was loaded from changes", async () => {
    const dir = testDir("yard-forms-");
    // The checkout's root is the manifest's: the files the client was loaded from are kept by their place under it.
    const game: Manifest = { ...shellGame, root: dir };
    try {
      const view = join(dir, "view.tsx");
      writeFileSync(view, "export const forms = ['desk', 'phone'];\n");
      const cache = join(dir, "cache", "forms.json");
      let loads = 0;
      const load = async () => {
        loads++;
        return { forms: readFileSync(view, "utf8").includes("phone") ? ["desk", "phone"] : ["desk"], files: [view] };
      };
      expect(await phoneOf(game, load, cache)).toEqual({ phone: true, note: null });
      expect(await phoneOf(game, load, cache)).toEqual({ phone: true, note: null });
      expect(loads, "the second loop reads the kept forms").toBe(1);
      writeFileSync(view, "export const forms = ['desk'];\n");
      expect(await phoneOf(game, load, cache)).toEqual({ phone: false, note: null });
      expect(loads, "a changed file reads the client again").toBe(2);
      expect(await phoneOf({ ...game, client: "yard/games/probe/client/other.ts" }, load, cache)).toEqual({ phone: false, note: null });
      expect(loads, "another client module reads it again").toBe(3);
      await phoneOf(game, load, cache);
      expect(loads).toBe(4);
      rmSync(view);
      let again = 0;
      await phoneOf(game, async () => (again++, { forms: ["desk"], files: [] }), cache);
      expect(again, "a file gone reads it again").toBe(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // The kit verifier's nit (round 3, 2026-12-19): the forms were kept by each file's absolute path, so a checkout copied
  // with its ignored cache went on checking the original's files; a game made phone-form in the copy got no phone run,
  // and pnpm gfx went green without it. The files are kept by their place under the checkout's root (the manifest's),
  // and a cache kept for another root, or naming a file outside the root, is no cache.
  it("reads a copied checkout's own files, both ways, and keeps nothing of a file outside the checkout", async () => {
    const top = testDir("yard-forms-copy-");
    try {
      const view = (root: string) => join(root, "games", "probe", "client", "view.tsx");
      const cache = (root: string) => join(root, "yard", "loops", ".cache", "probe", "forms.json");
      let loads = 0;
      const load = async (m: Manifest) => {
        loads++;
        return { forms: readFileSync(view(m.root), "utf8").includes("phone") ? ["desk", "phone"] : ["desk"], files: [view(m.root)] };
      };
      const at = (root: string): Manifest => ({ ...shellGame, root });
      for (const [from, to] of [
        ["desk", "phone"],
        ["phone", "desk"],
      ] as const) {
        const a = join(top, `${from}-a`);
        const b = join(top, `${from}-b`);
        mkdirSync(dirname(view(a)), { recursive: true });
        writeFileSync(view(a), from === "phone" ? "export const forms = ['desk', 'phone'];\n" : "export const forms = ['desk'];\n");
        expect(await phoneOf(at(a), load, cache(a))).toEqual({ phone: from === "phone", note: null });
        const was = loads;
        expect(await phoneOf(at(a), load, cache(a))).toEqual({ phone: from === "phone", note: null });
        expect(loads, "the original keeps its forms").toBe(was);
        // The checkout copied with its cache, every time kept; the copy's client turned the other way.
        cpSync(a, b, { recursive: true, preserveTimestamps: true });
        writeFileSync(view(b), to === "phone" ? "export const forms = ['desk', 'phone'];\n" : "export const forms = ['desk'];\n");
        expect(await phoneOf(at(b), load, cache(b)), `a copy turned ${to}`).toEqual({ phone: to === "phone", note: null });
        expect(loads, "the copy reads its own client").toBe(was + 1);
        expect(await phoneOf(at(a), load, cache(a)), "the original as it was").toEqual({ phone: from === "phone", note: null });
      }
      // A file the client was loaded from outside the checkout's root: nothing is kept, so it is read every time.
      const root = join(top, "outside");
      mkdirSync(dirname(view(root)), { recursive: true });
      writeFileSync(view(root), "export const forms = ['desk', 'phone'];\n");
      const elsewhere = join(top, "elsewhere.tsx");
      writeFileSync(elsewhere, "export {};\n");
      let outside = 0;
      const loadOutside = async (m: Manifest) => (outside++, { forms: ["desk", "phone"], files: [view(m.root), elsewhere] });
      await phoneOf(at(root), loadOutside, cache(root));
      await phoneOf(at(root), loadOutside, cache(root));
      expect(outside, "a file outside the root keeps nothing").toBe(2);
    } finally {
      rmSync(top, { recursive: true, force: true });
    }
  });
});

// Regression (HB, 2026-12-08): the first game's client build rewrote its audio credits and generated manifest in a fresh
// lane (its audio tool rebuilds the beds git ignores and writes both again), so a stage's end left them changed.
describe("what a graphics loop leaves", () => {
  it("names the files the first game's client build rewrites, and the shell's build none", () => {
    const keeps = [`${YARD}packages/client/public/audio/CREDITS.md`, `${YARD}packages/client/src/audio/manifest.gen.ts`];
    expect(gfxPlan(firstG, [], () => true).keeps).toEqual(keeps);
    expect(gfxInputPlan(firstG, [], () => true).keeps).toEqual(keeps);
    expect(gfxPlan(shellG, [], () => true).keeps).toBeUndefined();
  });

  it("puts each kept file back as it found it, whether its steps pass or fail", async () => {
    const dir = testDir("yard-keeps-");
    try {
      const kept = join(dir, "CREDITS.md");
      writeFileSync(kept, "as committed\n");
      const rewrite = (code: number) => ({ label: "build", cmd: process.execPath, args: ["-e", `require("node:fs").writeFileSync(${JSON.stringify(kept)}, "rewritten\\n"); process.exit(${code})`], quiet: true });
      expect(await runPlan("test loop", { first: [rewrite(0)], lanes: [], keeps: [kept] })).toBe(true);
      expect(readFileSync(kept, "utf8")).toBe("as committed\n");
      expect(await runPlan("test loop", { first: [], lanes: [[rewrite(1)]], keeps: [kept] })).toBe(false);
      expect(readFileSync(kept, "utf8")).toBe("as committed\n");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

// Regression (HB's check, 2026-12-08): the first game's frames record ran inside the loop's budget at a stage's end, on a
// loaded machine longer than that budget, and the end failed every time for frames it could not have had.
describe("the frames record's own budget", () => {
  const waits = process.env[WAITS_ENV];
  afterEach(() => {
    if (waits === undefined) delete process.env[WAITS_ENV];
    else process.env[WAITS_ENV] = waits;
  });

  it("names which steps read the recorded frames, on both graphics loops", () => {
    const reads = (p: LoopPlan) => [...p.first, ...p.lanes.flat()].filter((s) => s.needsFrames === true).map((s) => s.label);
    expect(reads(gfxPlan(firstG, [], () => false))).toEqual(["client unit tests", "frames", "facts"]);
    expect(reads(gfxInputPlan(firstG, [], () => false))).toEqual(["resize sweep", "input"]);
  });

  it("notes the record's time as the loop's waiting, stops it past its own budget, and runs all but what reads the frames", async () => {
    const dir = testDir("yard-own-");
    try {
      const file = join(dir, "waits");
      process.env[WAITS_ENV] = file;
      const ran = join(dir, "ran");
      const mark = (label: string, more: Partial<LoopPlan["first"][number]> = {}) => ({ label, cmd: process.execPath, args: ["-e", `require("node:fs").appendFileSync(${JSON.stringify(ran)}, ${JSON.stringify(`${label}\n`)})`], ...more });
      const record = { label: "record", cmd: process.execPath, args: ["-e", "setTimeout(() => {}, 60000)"], gate: true, own: { budgetMs: 400 } };
      const t0 = Date.now();
      const ok = await runPlan("test loop", { first: [record, mark("typecheck")], lanes: [[mark("build"), mark("frames", { needsFrames: true })], [mark("unit tests", { needsFrames: true })]] });
      expect(ok).toBe(true);
      expect(readFileSync(ran, "utf8").split("\n").filter((l) => l !== "").sort()).toEqual(["build", "typecheck"]);
      // The record's whole time is waiting, which a stage's end does not count.
      expect(waitedMs(readFileSync(file, "utf8"), Date.now())).toBeGreaterThanOrEqual(400);
      expect(Date.now() - t0).toBeLessThan(20_000);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("still stops the lane when the record fails, rather than running out of budget", async () => {
    const fails = { label: "record", cmd: process.execPath, args: ["-e", "process.exit(1)"], gate: true, own: { budgetMs: 60_000 } };
    expect(await runPlan("test loop", { first: [fails], lanes: [] })).toBe(false);
  });
});

describe("pnpm gfx:input", () => {
  it("sweeps the game's own screens into its record, for either kind of client", () => {
    expect(labels(gfxInputPlan(firstG, [], () => false))).toEqual(["record the frames (no loops/frames.jsonl: pnpm game:frames --game four-dollars)", "client build", "client frames", "resize sweep", "input"]);
    expect(commands(gfxInputPlan(shellG, ["-g", "drag"], () => true))).toEqual([
      "node packages/shell/bin/build.ts --game probe  (stops its lane when it fails)",
      "node loops/resize.ts --game probe  (stops its lane when it fails)",
      "node loops/play-plan.ts --game probe --out loops/.cache/probe/play-plan.json  (stops its lane when it fails)",
      "YARD_GAME=probe YARD_PLAY_PLAN=loops/.cache/probe/play-plan.json pnpm --filter @yard/shell exec playwright test -c gfx/playwright.config.ts --project=input -g drag  (stops its lane when it fails)",
    ]);
  });
});

// Pelagic's T7, 2026-12-20, ask T7-plan-timeout: the run specs each derived the play plan inside their own test, about
// 10 minutes on that game, so the phone run's step aside (a 300 s test) timed out at the title, and a phone run derived
// it four times. The loop derives it once, a gate before the specs that play it, and names its file to them.
describe("the play plan the run specs play", () => {
  const was = process.env[PLAY_PLAN_ENV];
  afterEach(() => {
    if (was === undefined) delete process.env[PLAY_PLAN_ENV];
    else process.env[PLAY_PLAN_ENV] = was;
  });

  it("is derived once, by a gate just before the specs, into the file their environment names", () => {
    const phone = gfxPlan(shellG, [], () => false, () => [], true).lanes.at(-1)!;
    const input = gfxInputPlan(shellG, [], () => true).first;
    for (const steps of [phone, input]) {
      const at = steps.findIndex((s) => s.label === "play plan");
      expect(at, steps.map((s) => s.label).join(", ")).toBe(steps.length - 2);
      expect(steps[at]!.gate).toBe(true);
      expect(steps[at + 1]!.env?.[PLAY_PLAN_ENV]).toBe(steps[at]!.args.at(-1));
    }
    // What plays no plan derives none: a desk game's gfx, a loop that draws some frames alone, the first game's client.
    const all = (p: LoopPlan) => [...p.first, ...p.lanes.flat()].map((s) => s.label);
    expect(all(gfxPlan(shellG, [], () => false, () => []))).not.toContain("play plan");
    expect(all(gfxPlan(shellG, ["--tag", "x"], () => false, () => [], true))).not.toContain("play plan");
    expect(all(gfxInputPlan(firstG, [], () => true))).not.toContain("play plan");
  });

  it("is read from that file without deriving it again, printed the same; and derived when the file is not the game's", () => {
    const dir = testDir("yard-plan-");
    const logs = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      const file = join(dir, "play-plan.json");
      const plan = { game: "no-such-game", player: "a stub", rule: "the loop's rule", tried: [{ seed: 3, firstFight: "won", result: "lost", actions: 40 }], runs: [{ seed: 3, firstFight: "won", result: "lost", actions: 40, keys: ["k"] }] };
      writeFileSync(file, JSON.stringify(plan));
      // As the loop names it, a path from yard/. No game has that id, so deriving its plan fails: a plan back is the file's.
      process.env[PLAY_PLAN_ENV] = relative(YARD, file);
      expect(derivePlan("no-such-game")).toEqual(plan);
      expect(logs.mock.calls.map((c) => c[0])).toEqual(["play: the loop's rule", "play: tried 3 (first fight won, lost in 40)", "play: listed seed 3 (40 actions)"]);
      writeFileSync(file, JSON.stringify({ ...plan, game: "another-game" }));
      expect(() => derivePlan("no-such-game")).toThrow(/^the play plan of no-such-game failed/);
      writeFileSync(file, "{ half a plan");
      expect(() => derivePlan("no-such-game")).toThrow(/^the play plan of no-such-game failed/);
      process.env[PLAY_PLAN_ENV] = join(dir, "gone.json");
      expect(() => derivePlan("no-such-game")).toThrow(/^the play plan of no-such-game failed/);
    } finally {
      logs.mockRestore();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("the loops on a game", () => {
  it("prints what pnpm gfx would run with --dry-run, and runs nothing", () => {
    const r = spawnSync(process.execPath, ["loops/gfx.ts", "--game", "four-dollars", "--dry-run"], { cwd: YARD, encoding: "utf8" });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("node loops/facts.ts --game four-dollars");
  });
});
