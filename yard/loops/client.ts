// A game's client as the graphics loops see it (docs/yard/harness/X5-shell.md): which kind draws it (the manifest's
// `client` through core's `clientOf`), where its built page is, and where the loops keep its records. One folder a
// game, `loops/.cache/<id>/`, holds its frame facts and its resize record, which the screen checks read; a game the
// shell draws keeps its scripted frames there too, as its page gave them (`__yard.frames()`). The first game's own
// client reads its recorded frames at `loops/frames.jsonl` (packages/client/gfx/frames.ts and its unit tests), which
// stays where that frozen client reads it.
//
// And the steps `pnpm gfx` and `pnpm gfx:input` run for a game, as data, so a test reads what a loop will run: the
// first game's client by its own build, tests and runners, unchanged; a shell game by the shell's.

import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { factsSubdir, gameCache } from "../harness/checks/screen/facts.ts";
import { recordSubpath } from "../harness/checks/screen/sweep.ts";
import type { ClientPart, Manifest } from "../packages/core/node/manifest.ts";
import { needClient } from "./steps.ts";

const YARD = fileURLToPath(new URL("..", import.meta.url));

/** Where a game's graphics are, every path absolute; a folder ends in `/`. */
export type Graphics = {
  readonly id: string;
  readonly client: ClientPart;
  /** The built page. */
  readonly dist: string;
  /**
   * The frames the graphics loop draws: the first game's recorded play (`pnpm game:frames`), or a shell game's scripted
   * frames as its page gave them, written by the frames pass and the facts step.
   */
  readonly frames: string;
  /** The game's records under `loops/.cache/<id>/`. */
  readonly cache: string;
  readonly facts: string;
  readonly resize: string;
};

/** A path the manifest gives from the repository's root, as a path from yard/'s parent, absolute. */
const fromRepo = (p: string): string => join(YARD, "..", p);

export function graphicsOf(m: Manifest, client: ClientPart): Graphics {
  return {
    id: m.id,
    client,
    dist: `${fromRepo(client.dist)}/`,
    frames: client.kind === "app" ? join(YARD, "loops", "frames.jsonl") : join(YARD, gameCache(m.id), "frames.jsonl"),
    cache: `${join(YARD, gameCache(m.id))}/`,
    facts: `${join(YARD, factsSubdir(m.id))}/`,
    resize: join(YARD, recordSubpath(m.id)),
  };
}

/** The game a graphics loop draws, its client and where its records are: `--game <id>`, the first game without it. */
export function graphicsFor(argv: readonly string[], what: string, read: (argv: readonly string[]) => Manifest): Graphics {
  const m = read(argv);
  return graphicsOf(m, needClient(m, what));
}

// ---------------------------------------------------------------------------
// The steps a graphics loop runs.

/** One command, run from yard/. `gate`: when it fails, the steps after it in its lane do not run. */
export type LoopStep = { readonly label: string; readonly cmd: string; readonly args: readonly string[]; readonly env?: Readonly<Record<string, string>>; readonly quiet?: boolean; readonly gate?: boolean };

/**
 * What a graphics loop runs: `first`, one after another; then each lane side by side, its steps one after another.
 * `keeps`: tracked files a step rewrites as a side effect, absolute; the loop puts each back as it found it, so a loop
 * leaves no file changed (a stage's end refuses a lane that holds one).
 */
export type LoopPlan = { readonly first: readonly LoopStep[]; readonly lanes: readonly (readonly LoopStep[])[]; readonly keeps?: readonly string[] };

/**
 * What the first game's client build rewrites besides its output: before every build its audio tool (`music.ts
 * --ensure`) rebuilds each music bed missing from `public/audio/` (git ignores the beds, so a fresh worktree, such as a
 * stage's lane, has none) and then writes the credits and the generated manifest again, a bed fetched afresh with the
 * day's date as the day its licence was read. Found at the second game's style stage's end, 2026-12-08. The cause is in
 * the client's audio tool (`--ensure` rewrites both whenever it rebuilds a bed), which the graphics lane owns; the loop
 * puts the two files back.
 */
function buildRewrites(dir: string): string[] {
  return [join(YARD, dir, "public/audio/CREDITS.md"), join(YARD, dir, "src/audio/manifest.gen.ts")];
}

const node = (label: string, script: string, args: readonly string[], more: Partial<LoopStep> = {}): LoopStep => ({ label, cmd: "node", args: [script, ...args], ...more });
const bin = (name: string): string => `${YARD}node_modules/.bin/${name}`;

/**
 * The frames a loop draws, recorded first when the record is not there (git ignores it, so a fresh worktree, such as a
 * stage's lane, never has it): the first game's `pnpm game:frames`. A shell game's frames come from its page.
 */
function recordFirst(g: Graphics, exists: (path: string) => boolean): LoopStep[] {
  if (g.client.kind !== "app" || exists(g.frames)) return [];
  return [node(`record the frames (no ${g.frames.slice(YARD.length)}: pnpm game:frames --game ${g.id})`, "loops/frames.ts", ["--game", g.id], { gate: true })];
}

/** The arguments of a frames pass the facts step takes too: which frames, from which file, on how many pages. */
function factsArgs(argv: readonly string[]): string[] {
  return argv.flatMap((a, i) => (["--tag", "--id", "--frames", "--workers"].includes(a) && argv[i + 1] !== undefined ? [a, argv[i + 1]!] : []));
}

/**
 * `pnpm gfx` on a game. `argv` is the loop's own (`--game` taken out); with a `--tag` or an `--id` it builds and draws
 * only. The first game: the client's typecheck, its unit tests beside its build, frames pass, facts and drawn suite.
 * A shell game: the shell's typecheck, its unit tests beside the game's build, the shell's frames pass and the facts.
 */
export function gfxPlan(g: Graphics, argv: readonly string[], exists: (path: string) => boolean): LoopPlan {
  const only = argv.some((a) => a === "--tag" || a === "--id");
  const facts = node("facts", "loops/facts.ts", ["--game", g.id, ...factsArgs(argv)]);
  if (g.client.kind === "app") {
    const dir = g.client.dir.replace(/^yard\//, "");
    return {
      keeps: buildRewrites(dir),
      first: [...recordFirst(g, exists), ...(only ? [] : [{ label: "client typecheck", cmd: bin("tsc"), args: ["-p", dir] }])],
      lanes: [
        ...(only ? [] : [[{ label: "client unit tests", cmd: bin("vitest"), args: ["run", "--project", "client", "--exclude", "**/*.soak.test.ts"], quiet: true }]]),
        [
          { label: "client build", cmd: "pnpm", args: ["client:build"], quiet: true, gate: true },
          node("frames", `${dir}/gfx/run.ts`, argv),
          // Frame facts: one JSON file a frame at each size of the grid, held to the live checks. After the frames pass,
          // not beside it: both serve on YARD_GFX_PORT, and the frames pass refreshes the client frames facts reads.
          facts,
          // The states a hook draws with no save behind them: the card and lead galleries, the symbol sheet, the screens.
          ...(only ? [] : [{ label: "drawn", cmd: "pnpm", args: ["--filter", "@yard/client", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project", "drawn"] }]),
        ],
      ],
    };
  }
  // The game's client folder's own TypeScript project, where it has one (the client template's tsconfig.json, copied
  // with it): the build does not typecheck, so a game's views are checked here.
  const folder = g.client.module.replace(/^yard\//, "").split("/").slice(0, -1).join("/");
  const own = exists(join(YARD, folder, "tsconfig.json")) ? [{ label: `${g.id} client typecheck`, cmd: bin("tsc"), args: ["-p", folder] }] : [];
  return {
    first: only ? [] : [{ label: "shell typecheck", cmd: bin("tsc"), args: ["-p", "packages/shell"] }, ...own],
    lanes: [
      ...(only ? [] : [[{ label: "shell unit tests", cmd: bin("vitest"), args: ["run", "--config", "packages/shell/vitest.config.ts"], quiet: true }]]),
      [node(`${g.id} build`, "packages/shell/bin/build.ts", ["--game", g.id], { quiet: true, gate: true }), node("frames", "packages/shell/gfx/run.ts", ["--game", g.id, ...argv]), facts],
    ],
  };
}

/**
 * `pnpm gfx:input` on a game: the build, the resize sweep (which writes the game's record the check reads), then the
 * input specs, with `argv` (a spec's name, `-g "a title"`) passed to Playwright.
 */
export function gfxInputPlan(g: Graphics, argv: readonly string[], exists: (path: string) => boolean): LoopPlan {
  const sweep = node("resize sweep", "loops/resize.ts", ["--game", g.id]);
  if (g.client.kind === "app")
    return {
      keeps: buildRewrites(g.client.dir.replace(/^yard\//, "")),
      first: [
        ...recordFirst(g, exists),
        { label: "client build", cmd: "pnpm", args: ["client:build"], quiet: true, gate: true },
        // The frames the tests open (gfx/input/frames.ts): the gameplay loop's file and the client's own.
        node("client frames", `${g.client.dir.replace(/^yard\//, "")}/gfx/client-frames.ts`, [], { quiet: true, gate: true }),
        { ...sweep, gate: true },
        { label: "input", cmd: "pnpm", args: ["--filter", "@yard/client", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project=input", ...argv], gate: true },
      ],
      lanes: [],
    };
  return {
    first: [
      node(`${g.id} build`, "packages/shell/bin/build.ts", ["--game", g.id], { quiet: true, gate: true }),
      { ...sweep, gate: true },
      { label: "input", cmd: "pnpm", args: ["--filter", "@yard/shell", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project=input", ...argv], env: { YARD_GAME: g.id }, gate: true },
    ],
    lanes: [],
  };
}

/** A plan as the lines `--dry-run` prints: each step's command, lanes side by side marked. */
export function planLines(p: LoopPlan): string[] {
  const line = (s: LoopStep) => `${Object.entries(s.env ?? {}).map(([k, v]) => `${k}=${v} `).join("")}${s.cmd.startsWith(YARD) ? s.cmd.slice(YARD.length) : s.cmd} ${s.args.join(" ")}${s.gate === true ? "  (stops its lane when it fails)" : ""}`;
  return [...p.first.map(line), ...p.lanes.flatMap((lane, i) => lane.map((s) => `[lane ${i + 1}] ${line(s)}`))];
}

// ---------------------------------------------------------------------------
// Running a plan.

/** Runs a step to its end from yard/; a quiet one prints its output only when it fails. Whether it passed. */
export function runLoopStep(loop: string, s: LoopStep): Promise<boolean> {
  const t0 = performance.now();
  return new Promise((resolve) => {
    const child = spawn(s.cmd, s.args, { cwd: YARD, stdio: s.quiet === true ? "pipe" : "inherit", env: { ...process.env, ...s.env } });
    let out = "";
    child.stdout?.on("data", (d: Buffer) => void (out += d.toString()));
    child.stderr?.on("data", (d: Buffer) => void (out += d.toString()));
    child.on("close", (code) => {
      if (code !== 0 && s.quiet === true) process.stderr.write(out);
      console.log(`${loop}: ${s.label} ${code === 0 ? "" : "FAILED "}${((performance.now() - t0) / 1000).toFixed(1)} s`);
      resolve(code === 0);
    });
    child.on("error", (e) => {
      console.log(`${loop}: ${s.label} FAILED: ${e.message}`);
      resolve(false);
    });
  });
}

/** Runs a lane's steps one after another; a gate that fails stops the lane. Whether every step it ran passed, and whether it stopped. */
async function runLane(loop: string, steps: readonly LoopStep[]): Promise<{ readonly ok: boolean; readonly stopped: boolean }> {
  let ok = true;
  for (const s of steps) {
    const passed = await runLoopStep(loop, s);
    ok &&= passed;
    if (!passed && s.gate === true) return { ok: false, stopped: true };
  }
  return { ok, stopped: false };
}

/**
 * Runs a plan: `first` one after another, then the lanes side by side. Every part runs to its end, so a failing unit
 * test never hides a failing frame's id; only a gate that fails stops what comes after it. Whether all passed.
 */
export async function runPlan(loop: string, p: LoopPlan): Promise<boolean> {
  const kept = (p.keeps ?? []).flatMap((f) => (existsSync(f) ? [[f, readFileSync(f)] as const] : []));
  try {
    const first = await runLane(loop, p.first);
    if (first.stopped) return false;
    const lanes = await Promise.all(p.lanes.map((l) => runLane(loop, l)));
    return first.ok && lanes.every((l) => l.ok);
  } finally {
    for (const [f, bytes] of kept)
      if (!existsSync(f) || !readFileSync(f).equals(bytes)) {
        writeFileSync(f, bytes);
        console.log(`${loop}: put back ${relative(YARD, f)}, which a step rewrote`);
      }
  }
}
