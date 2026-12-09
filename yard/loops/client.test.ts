// What the graphics loops run for a game (loops/client.ts), read as data: the first game's own client as before the
// shell, a game the shell draws by the shell's parts, each game's records in its own folder.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { clientOf, readManifest } from "../packages/core/node/manifest.ts";
import type { LoopPlan } from "./client.ts";
import { gfxInputPlan, gfxPlan, graphicsOf, planLines, runPlan } from "./client.ts";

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
    expect(p.first[0]).toMatchObject({ cmd: "node", args: ["loops/frames.ts", "--game", "four-dollars"], gate: true });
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
    const withOwn = commands(gfxPlan(shellG, [], (p) => p === `${YARD}${folder}/tsconfig.json`));
    expect(withOwn.slice(0, 2)).toEqual(["node_modules/.bin/tsc -p packages/shell", `node_modules/.bin/tsc -p ${folder}`]);
  });

  it("runs a game the shell draws through the shell: its typecheck and tests, the game's build, its frames pass and facts", () => {
    expect(commands(gfxPlan(shellG, [], () => false))).toEqual([
      "node_modules/.bin/tsc -p packages/shell",
      "node_modules/.bin/vitest run --config packages/shell/vitest.config.ts",
      "node packages/shell/bin/build.ts --game probe  (stops its lane when it fails)",
      "node packages/shell/gfx/run.ts --game probe",
      "node loops/facts.ts --game probe",
    ]);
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
    const dir = mkdtempSync(join(tmpdir(), "yard-keeps-"));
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

describe("pnpm gfx:input", () => {
  it("sweeps the game's own screens into its record, for either kind of client", () => {
    expect(labels(gfxInputPlan(firstG, [], () => false))).toEqual(["record the frames (no loops/frames.jsonl: pnpm game:frames --game four-dollars)", "client build", "client frames", "resize sweep", "input"]);
    expect(commands(gfxInputPlan(shellG, ["-g", "drag"], () => true))).toEqual([
      "node packages/shell/bin/build.ts --game probe  (stops its lane when it fails)",
      "node loops/resize.ts --game probe  (stops its lane when it fails)",
      "YARD_GAME=probe pnpm --filter @yard/shell exec playwright test -c gfx/playwright.config.ts --project=input -g drag  (stops its lane when it fails)",
    ]);
  });
});

describe("the loops on a game", () => {
  it("prints what pnpm gfx would run with --dry-run, and runs nothing", () => {
    const r = spawnSync(process.execPath, ["loops/gfx.ts", "--game", "four-dollars", "--dry-run"], { cwd: YARD, encoding: "utf8" });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("node loops/facts.ts --game four-dollars");
  });
});
