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
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { factsSubdir, gameCache } from "../harness/checks/screen/facts.ts";
import { recordSubpath } from "../harness/checks/screen/sweep.ts";
import type { ClientPart, Manifest } from "../packages/core/node/manifest.ts";
import { noteWait } from "../packages/lock/src/waits.ts";
import { PLAY_PLAN_ENV } from "../packages/shell/gfx/input/plan.ts";
import { aloneArgs, isVitest, needClient, timedOutOnly } from "./steps.ts";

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

/**
 * One command, run from yard/. `gate`: when it fails, the steps after it in its lane do not run. `own`: a step whose time
 * is not the loop's, held to a budget of its own (the frames record); `needsFrames`: a step that reads what it records.
 */
export type LoopStep = {
  readonly label: string;
  readonly cmd: string;
  readonly args: readonly string[];
  readonly env?: Readonly<Record<string, string>>;
  readonly quiet?: boolean;
  readonly gate?: boolean;
  readonly own?: { readonly budgetMs: number };
  readonly needsFrames?: boolean;
  /** A vitest step's files that timed out, run again alone: never run again a second time. */
  readonly alone?: boolean;
};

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
 * the client's audio tool, inside the frozen client folder: `--ensure` writes both whenever it rebuilt a bed, and a lane's
 * downloads cache (`node_modules/.cache/yard-audio`) starts empty, so it fetches the bed afresh and dates it today. The
 * one-line fix there (harness HC, 2026-12-08, not made: the folder is frozen) is in `tools/audio/music.ts` `main`,
 * `if (changed) {` made `if (changed && !ensure) {`: a build then restores only the beds git ignores, and only
 * `pnpm client:music` writes the two tracked files. Until then the loop puts them back.
 */
function buildRewrites(dir: string): string[] {
  return [join(YARD, dir, "public/audio/CREDITS.md"), join(YARD, dir, "src/audio/manifest.gen.ts")];
}

const node = (label: string, script: string, args: readonly string[], more: Partial<LoopStep> = {}): LoopStep => ({ label, cmd: "node", args: [script, ...args], ...more });
const bin = (name: string): string => `${YARD}node_modules/.bin/${name}`;

/**
 * The frames record's own budget. Its time is not the loop's: a stage's end runs the loop under the loop's budget, and
 * forgives what the loop notes as waiting (packages/lock/src/waits.ts, at most an hour), so the record is noted as
 * waiting and held to this instead. The first game's record waits on the machine's worker lock and plays for minutes on
 * a loaded machine (HB's check, 2026-12-08: 6 minutes waiting, 7 recording, unfinished), more than a loop's budget. Past
 * it the record stops with its rounds kept (loops/frames.ts), the next loop resumes it, and this loop runs everything
 * that does not read the frames and fails for nothing it could not have had. `YARD_FRAMES_BUDGET_S` moves it.
 */
export const FRAMES_BUDGET_MS = Number(process.env["YARD_FRAMES_BUDGET_S"] ?? 2400) * 1000;

/**
 * The frames a loop draws, recorded first when the record is not there (git ignores it, so a fresh worktree, such as a
 * stage's lane, never has it): the first game's `pnpm game:frames`, under its own budget. A shell game's frames come
 * from its page.
 */
function recordFirst(g: Graphics, exists: (path: string) => boolean): LoopStep[] {
  if (g.client.kind !== "app" || exists(g.frames)) return [];
  return [node(`record the frames (no ${g.frames.slice(YARD.length)}: pnpm game:frames --game ${g.id})`, "loops/frames.ts", ["--game", g.id], { gate: true, own: { budgetMs: FRAMES_BUDGET_MS } })];
}

/** The arguments of a frames pass the facts step takes too: which frames, from which file, on how many pages. */
function factsArgs(argv: readonly string[]): string[] {
  return argv.flatMap((a, i) => (["--tag", "--id", "--frames", "--workers"].includes(a) && argv[i + 1] !== undefined ? [a, argv[i + 1]!] : []));
}

/** What `phoneOf` reads a client's forms with: the forms and the files the client was loaded from. */
type FormsRead = (m: Manifest) => Promise<{ readonly forms: readonly string[]; readonly files: readonly string[] }>;

/**
 * A shell game's forms kept between loops (`loops/.cache/<id>/forms.json`): the checkout's root they were read under
 * (the manifest's), the client module the manifest names, and the size and time of every file the client was loaded
 * from, by its place under that root; any of which changed or gone reads the client again. Version 1 kept each file by
 * its absolute path, so a checkout copied with its ignored cache went on checking the original's files (the kit
 * verifier, round 3, 2026-12-19: a game made phone-form in the copy got no phone run); it is no cache now.
 */
type KeptForms = { readonly v: 2; readonly root: string; readonly module: string; readonly forms: readonly string[]; readonly files: Readonly<Record<string, readonly [size: number, mtime: number]>> };

const stampOf = (f: string): readonly [number, number] | null => {
  try {
    const s = statSync(f);
    return [s.size, s.mtimeMs];
  } catch {
    return null;
  }
};

/** A file's place under the checkout's root, or null for a file outside it. */
function under(root: string, f: string): string | null {
  const rel = relative(root, f);
  return rel === "" || rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel) ? null : rel;
}

/** The kept forms, where they were kept for this root and module and every file they were read from is as it was; else null. */
function keptForms(file: string, root: string, module: string): readonly string[] | null {
  let k: KeptForms;
  try {
    k = JSON.parse(readFileSync(file, "utf8")) as KeptForms;
  } catch {
    return null;
  }
  if (k.v !== 2 || k.root !== root || k.module !== module || Object.keys(k.files).length === 0) return null;
  for (const [f, [size, mtime]] of Object.entries(k.files)) {
    const at = join(root, f);
    if (under(root, at) !== f) return null;
    const now = stampOf(at);
    if (now === null || now[0] !== size || now[1] !== mtime) return null;
  }
  return k.forms;
}

/**
 * Whether a shell game's client is drawn in the phone form, read off its module in Node (packages/shell/node/load.ts
 * `formsRead`: vite loads the client's whole module graph, a second or more) and kept in `cache` (null keeps nothing)
 * until a file the client was loaded from changes, so a loop, a dry run above all, reads it in a few milliseconds. The
 * files are kept by their place under the checkout's root (`m.root`, which holds yard/ and the art a client may load
 * from beside it); a cache kept under another root, or a client loaded from a file outside its root, keeps nothing. A
 * client that does not load in Node is planned with the phone run and said so in `note` (the error's first line): the
 * loop goes on to the typecheck and the build, which say why, and the page itself says the form it draws; a game is
 * never planned out of its phone run because its module would not load.
 */
export async function phoneOf(m: Manifest, load: FormsRead = async (x) => (await import("../packages/shell/node/load.ts")).formsRead(x), cache: string | null = join(YARD, gameCache(m.id), "forms.json")): Promise<{ readonly phone: boolean; readonly note: string | null }> {
  const module = JSON.stringify(m.client ?? null);
  const kept = cache === null ? null : keptForms(cache, m.root, module);
  if (kept !== null) return { phone: kept.includes("phone"), note: null };
  let got: Awaited<ReturnType<FormsRead>>;
  try {
    got = await load(m);
  } catch (e) {
    const why = (e instanceof Error ? e.message : String(e)).trim().split("\n")[0] ?? "";
    return { phone: true, note: `${m.id}'s client did not load in Node to say its forms (${why.length > 200 ? `${why.slice(0, 200)}...` : why}): the phone run is planned, and the steps before it say why` };
  }
  // A file outside the checkout's root would be another checkout's in a copy: nothing is kept, and each loop reads again.
  const places = got.files.map((f) => under(m.root, f));
  if (cache !== null && places.every((p) => p !== null)) {
    const files: Record<string, readonly [number, number]> = {};
    got.files.forEach((f, i) => {
      const s = stampOf(f);
      if (s !== null) files[places[i]!] = s;
    });
    const keep: KeptForms = { v: 2, root: m.root, module, forms: got.forms, files };
    const part = `${cache}.${process.pid}`;
    try {
      mkdirSync(dirname(cache), { recursive: true });
      writeFileSync(part, `${JSON.stringify(keep)}\n`);
      renameSync(part, cache);
    } catch {
      // Not kept: the next loop reads the client again.
    }
  }
  return { phone: got.forms.includes("phone"), note: null };
}

/**
 * A step of specs that play the game's play plan (packages/shell/gfx/input/plan.ts `derivePlan`), after the step that
 * derives it once into the game's cache folder (loops/play-plan.ts --out), and told that file by PLAY_PLAN_ENV. The
 * plan reads the game's client module in Node, not its build, so it needs no build before it; it is a gate, so a plan
 * that fails stops the specs. Pelagic's T7, 2026-12-20, ask T7-plan-timeout: each spec derived the plan inside its own
 * test, about 10 minutes on that game, so the phone run's step aside (a 300 s test) timed out at the title, and a phone
 * run derived it four times (two tests in each of two projects).
 */
function withPlan(g: Graphics, specs: LoopStep): LoopStep[] {
  const file = join(gameCache(g.id), "play-plan.json");
  return [node("play plan", "loops/play-plan.ts", ["--game", g.id, "--out", file], { gate: true }), { ...specs, env: { ...specs.env, [PLAY_PLAN_ENV]: file } }];
}

/**
 * The phone run (the YARD kit, DESIGN 1.1; LN472): a shell game whose client has the phone form, played from its title
 * by a finger alone at the first phone size in Chromium and in WebKit, and its frame record on the phone stand-in
 * (packages/shell/gfx/input/phone-*.touch.spec.ts, in the shell's touch projects), after its play plan. `pnpm gfx` runs
 * it after the facts, which read the same game's pages on a phone; `pnpm full` after the whole-game test. Playwright
 * matches a file filter against each spec's whole path, so the filter names the specs' folder: `phone-` alone ran every
 * touch spec in a checkout whose path holds it.
 */
export function phoneRun(g: Graphics): LoopStep[] {
  return withPlan(g, { label: "phone run", cmd: "pnpm", args: ["--filter", "@yard/shell", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project=touch-chromium", "--project=touch-webkit", "gfx/input/phone-"], env: { YARD_GAME: g.id } });
}

/**
 * `pnpm gfx` on a game. `argv` is the loop's own (`--game` taken out); with a `--tag` or an `--id` it builds and draws
 * only. The first game: the client's typecheck, its unit tests beside its build, frames pass, facts and drawn suite.
 * A shell game: the shell's typecheck and the game client folder's projects (`projects`, by default every tsconfig.json
 * found in it), the shell's unit tests and the client's own beside the game's build, the shell's frames pass and the
 * facts; and, for a client drawn in the phone form (`phone`, packages/shell/node/load.ts `formsOf`), the phone run.
 */
export function gfxPlan(g: Graphics, argv: readonly string[], exists: (path: string) => boolean, projects: (dir: string) => readonly string[] = tsProjects, phone = false): LoopPlan {
  const only = argv.some((a) => a === "--tag" || a === "--id");
  const facts = node("facts", "loops/facts.ts", ["--game", g.id, ...factsArgs(argv)]);
  if (g.client.kind === "app") {
    const dir = g.client.dir.replace(/^yard\//, "");
    return {
      keeps: buildRewrites(dir),
      first: [...recordFirst(g, exists), ...(only ? [] : [{ label: "client typecheck", cmd: bin("tsc"), args: ["-p", dir] }])],
      lanes: [
        // The client's unit tests read the recorded frames (its test/shared/frames.ts).
        ...(only ? [] : [[{ label: "client unit tests", cmd: bin("vitest"), args: ["run", "--project", "client", "--exclude", "**/*.soak.test.ts"], quiet: true, needsFrames: true }]]),
        [
          { label: "client build", cmd: "pnpm", args: ["client:build"], quiet: true, gate: true },
          node("frames", `${dir}/gfx/run.ts`, argv, { needsFrames: true }),
          // Frame facts: one JSON file a frame at each size of the grid, held to the live checks. After the frames pass,
          // not beside it: both serve on YARD_GFX_PORT, and the frames pass refreshes the client frames facts reads.
          { ...facts, needsFrames: true },
          // The states a hook draws with no save behind them: the card and lead galleries, the symbol sheet, the screens.
          ...(only ? [] : [{ label: "drawn", cmd: "pnpm", args: ["--filter", "@yard/client", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project", "drawn"] }]),
        ],
      ],
    };
  }
  // The game's client folder's own, found by rule and never by a list of games (the second game's slice, 2026-12-09: its
  // client's regression tests and their project ran in no loop): every TypeScript project in the folder, its own (the
  // client template's tsconfig.json, copied with it) and any below it, such as its tests' (the build does not
  // typecheck, so a game's views are checked here); and its tests, where the folder has a vitest.config.ts.
  const folder = g.client.module.replace(/^yard\//, "").split("/").slice(0, -1).join("/");
  const own = projects(folder).map((p) => ({ label: `${g.id} client typecheck${p === folder ? "" : ` (${p.slice(folder.length + 1)})`}`, cmd: bin("tsc"), args: ["-p", p] }));
  const tests = exists(join(YARD, folder, "vitest.config.ts")) ? [[{ label: `${g.id} client tests`, cmd: bin("vitest"), args: ["run", "--config", `${folder}/vitest.config.ts`], quiet: true }]] : [];
  return {
    first: only ? [] : [{ label: "shell typecheck", cmd: bin("tsc"), args: ["-p", "packages/shell"] }, ...own],
    lanes: [
      ...(only ? [] : [[{ label: "shell unit tests", cmd: bin("vitest"), args: ["run", "--config", "packages/shell/vitest.config.ts"], quiet: true }], ...tests]),
      [node(`${g.id} build`, "packages/shell/bin/build.ts", ["--game", g.id], { quiet: true, gate: true }), node("frames", "packages/shell/gfx/run.ts", ["--game", g.id, ...argv]), facts, ...(phone && !only ? phoneRun(g) : [])],
    ],
  };
}

/** Every folder under `dir` (from yard/, itself included) that holds a tsconfig.json, outside node_modules and builds. */
export function tsProjects(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string): void => {
    const abs = join(YARD, d);
    if (!existsSync(abs)) return;
    if (existsSync(join(abs, "tsconfig.json"))) out.push(d);
    for (const e of readdirSync(abs, { withFileTypes: true })) if (e.isDirectory() && !["node_modules", "dist", "out"].includes(e.name) && !e.name.startsWith(".")) walk(`${d}/${e.name}`);
  };
  walk(dir);
  return out.sort();
}

/**
 * `pnpm gfx:input` on a game: the build, the resize sweep (which writes the game's record the check reads), then the
 * input specs, with `argv` (a spec's name, `-g "a title"`) passed to Playwright; a shell game's after the play plan its
 * play spec plays.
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
        { ...sweep, gate: true, needsFrames: true },
        { label: "input", cmd: "pnpm", args: ["--filter", "@yard/client", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project=input", ...argv], gate: true, needsFrames: true },
      ],
      lanes: [],
    };
  return {
    first: [
      node(`${g.id} build`, "packages/shell/bin/build.ts", ["--game", g.id], { quiet: true, gate: true }),
      { ...sweep, gate: true },
      ...withPlan(g, { label: "input", cmd: "pnpm", args: ["--filter", "@yard/shell", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project=input", ...argv], env: { YARD_GAME: g.id }, gate: true }),
    ],
    lanes: [],
  };
}

/**
 * The steps that make a game's records again, one plan for each, as a gate runs them (harness/run/records.ts): the
 * build, which every record is read against; the frame facts, as `pnpm gfx`'s facts step writes them (without the
 * walker's plants, which are the loop's proof and not a record); the resize sweep, as `pnpm gfx:input` writes it, its
 * plants among it (the check reads them); and the whole-game record, as `pnpm full` writes it (a shell game's only:
 * the first game's own client writes none). `stage` holds the whole-game record to the stage's acts.
 */
export function recordPlans(g: Graphics, exists: (path: string) => boolean, stage: string | null = null): { readonly build: LoopPlan; readonly facts: LoopPlan; readonly resize: LoopPlan; readonly whole: LoopPlan } {
  const facts = node("facts", "loops/facts.ts", ["--game", g.id, "--no-plants"], { quiet: true });
  const sweep = node("resize sweep", "loops/resize.ts", ["--game", g.id], { quiet: true });
  if (g.client.kind === "app") {
    const dir = g.client.dir.replace(/^yard\//, "");
    return {
      build: { keeps: buildRewrites(dir), first: [{ label: "client build", cmd: "pnpm", args: ["client:build"], quiet: true, gate: true }], lanes: [] },
      facts: { first: [...recordFirst(g, exists), { ...facts, needsFrames: true }], lanes: [] },
      resize: { first: [...recordFirst(g, exists), node("client frames", `${dir}/gfx/client-frames.ts`, [], { quiet: true, gate: true }), { ...sweep, needsFrames: true }], lanes: [] },
      whole: { first: [], lanes: [] },
    };
  }
  return {
    build: { first: [node(`${g.id} build`, "packages/shell/bin/build.ts", ["--game", g.id], { quiet: true, gate: true })], lanes: [] },
    facts: { first: [facts], lanes: [] },
    resize: { first: [sweep], lanes: [] },
    whole: { first: [node("whole-game test", "loops/whole.ts", ["--game", g.id, ...(stage === null ? [] : ["--stage", stage])], { quiet: true })], lanes: [] },
  };
}

/** A plan as the lines `--dry-run` prints: each step's command, lanes side by side marked. */
export function planLines(p: LoopPlan): string[] {
  const line = (s: LoopStep) => `${Object.entries(s.env ?? {}).map(([k, v]) => `${k}=${v} `).join("")}${s.cmd.startsWith(YARD) ? s.cmd.slice(YARD.length) : s.cmd} ${s.args.join(" ")}${s.gate === true ? "  (stops its lane when it fails)" : ""}`;
  return [...p.first.map(line), ...p.lanes.flatMap((lane, i) => lane.map((s) => `[lane ${i + 1}] ${line(s)}`))];
}

// ---------------------------------------------------------------------------
// Running a plan.

/** How a step ended: it passed, it failed, or it ran past its own budget and was stopped. */
export type StepEnd = "passed" | "failed" | "stopped";

/** Given a quiet step's output when it ends, passed or failed (a gate reads what its screens tool said: run/records.ts). */
export type StepSaid = (out: string) => void;

/**
 * Runs a step to its end from yard/; a quiet one prints its output only when it fails. A step with a budget of its own
 * is noted as the loop's waiting while it runs (a stage's end does not count it), and is stopped past its budget.
 */
export function runLoopStep(loop: string, s: LoopStep, said?: StepSaid): Promise<StepEnd> {
  const t0 = performance.now();
  return new Promise((resolve) => {
    const child = spawn(s.cmd, s.args, { cwd: YARD, stdio: s.quiet === true ? "pipe" : "inherit", env: { ...process.env, ...s.env } });
    let out = "";
    let over = false;
    if (s.own !== undefined) noteWait("+");
    const timer =
      s.own === undefined
        ? null
        : setTimeout(() => {
            over = true;
            child.kill("SIGTERM");
            setTimeout(() => child.kill("SIGKILL"), 5000).unref();
          }, s.own.budgetMs);
    child.stdout?.on("data", (d: Buffer) => void (out += d.toString()));
    child.stderr?.on("data", (d: Buffer) => void (out += d.toString()));
    child.on("close", (code) => {
      if (timer !== null) clearTimeout(timer);
      if (s.own !== undefined) noteWait("-");
      const end: StepEnd = over ? "stopped" : code === 0 ? "passed" : "failed";
      // A test that timed out is run again alone before the step is called failed (steps.ts rerunTimeouts).
      const late = end === "failed" && s.quiet === true && s.alone !== true && isVitest(s.cmd) ? timedOutOnly(out) : null;
      if (late !== null) {
        console.log(`${loop}: ${s.label}: ${late.join(", ")} timed out after ${((performance.now() - t0) / 1000).toFixed(1)} s; run again alone`);
        resolve(runLoopStep(loop, { ...s, label: `${s.label} (${late.join(", ")} alone)`, args: aloneArgs(s.args, late, out), alone: true }, said));
        return;
      }
      if (s.quiet === true) said?.(out);
      if (end === "failed" && s.quiet === true) process.stderr.write(out);
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      console.log(`${loop}: ${s.label} ${end === "passed" ? "" : end === "failed" ? "FAILED " : `stopped at its own budget of ${Math.round(s.own!.budgetMs / 1000)} s after `}${secs} s`);
      resolve(end);
    });
    child.on("error", (e) => {
      if (timer !== null) clearTimeout(timer);
      if (s.own !== undefined) noteWait("-");
      console.log(`${loop}: ${s.label} FAILED: ${e.message}`);
      resolve("failed");
    });
  });
}

/** What a plan's run shares across its lanes: whether the frames are short (their record was stopped). */
type Run = { short: boolean };

/**
 * Runs a lane's steps one after another; a gate that fails stops the lane. A step that reads the frames is not run once
 * their record was stopped at its own budget. Whether every step it ran passed, and whether it stopped.
 */
async function runLane(loop: string, steps: readonly LoopStep[], run: Run, said?: StepSaid): Promise<{ readonly ok: boolean; readonly stopped: boolean }> {
  let ok = true;
  for (const s of steps) {
    if (s.needsFrames === true && run.short) {
      console.log(`${loop}: not run ${s.label}: the frames record did not finish within its own budget (its rounds are kept, and the next loop resumes it)`);
      continue;
    }
    const end = await runLoopStep(loop, s, said);
    if (end === "stopped") {
      run.short = true;
      continue;
    }
    ok &&= end === "passed";
    if (end === "failed" && s.gate === true) return { ok: false, stopped: true };
  }
  return { ok, stopped: false };
}

/**
 * Runs a plan: `first` one after another, then the lanes side by side. Every part runs to its end, so a failing unit
 * test never hides a failing frame's id; only a gate that fails stops what comes after it. Whether all passed. `said`
 * is given each quiet step's output.
 */
export async function runPlan(loop: string, p: LoopPlan, said?: StepSaid): Promise<boolean> {
  const kept = (p.keeps ?? []).flatMap((f) => (existsSync(f) ? [[f, readFileSync(f)] as const] : []));
  try {
    const run: Run = { short: false };
    const first = await runLane(loop, p.first, run, said);
    if (first.stopped) return false;
    const lanes = await Promise.all(p.lanes.map((l) => runLane(loop, l, run, said)));
    if (run.short) console.log(`${loop}: what reads the recorded frames was not run: the record resumes on the next loop`);
    return first.ok && lanes.every((l) => l.ok);
  } finally {
    for (const [f, bytes] of kept)
      if (!existsSync(f) || !readFileSync(f).equals(bytes)) {
        writeFileSync(f, bytes);
        console.log(`${loop}: put back ${relative(YARD, f)}, which a step rewrote`);
      }
  }
}
