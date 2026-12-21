// The stub session of the dry run. It does what the coordinating session does and nothing more: run `advance`,
// launch each printed line, record the launch, revive a stopped stage, leave a stop as the owner's `go` would, and
// answer a halt. It keeps nothing between steps: everything it acts on comes from `advance`'s output and the run
// folder, so a new one picks up where a killed one stopped.
//
// A launched workflow is a stub: it writes the record and the journal Claude Code writes when a run ends, at the
// same paths under a scratch folder, with the result the scenario scripts. No agent and no model call runs. Its
// agents' work is one file in the stage's lane, found as a brief says (`yard stage where`): every stage runs in a
// real lane of a scratch repository with a bare remote, and its end merges and pushes the trunk (N6). What a landed
// commit's reading finds is read in the same step (read-here.ts).
//
// At every step the session also runs `advance` a second time with the same clock and no new input, and holds that
// the run folder is byte for byte the same and the output the same.

import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { type AdvanceOptions, type AdvanceOut, type Launch, advance } from "../../cmd/advance.ts";
import { STAGES, type StageId } from "../../graph.ts";
import { appendDecisions } from "../../run/decisions.ts";
import { appendJournal, type JournalRow, readJournal } from "../../run/journal.ts";
import { type RunState, type StopNo, Tx, initRun, leaveStop, readState, writeState } from "../../run/state.ts";
import { readLateNotes } from "../../brief/late-notes.ts";
import { whereStage } from "../../run/stage.ts";
import { type ScratchData, brokenFile, brokenText, rig, snapshot } from "../stage/scratch.ts";
import { Worker } from "node:worker_threads";
import { type LaneRepo, laneData, laneRepo, workInLane } from "../lanes-run/repo.ts";
import { readHere } from "./read-here.ts";
import { type ExtraCheck, scriptedHarness } from "./registry.ts";

/**
 * One scripted verdict. `needs`: a file the check reads in the folder it runs in (a lane's yard/), standing for the code
 * the check runs: without it the verdict is a fail, as a check the trunk has fixed fails on a lane's old copy.
 * `writes`: files it writes there, by path from that folder, each with the round after its text, standing for a record
 * a check makes in a tracked path (a game's composed screens). `exit`: the check's process exits with
 * that code before it gives a verdict, as a `yard check` killed by a signal or that could not run (2) writes no file.
 */
export type VerdictSpec = { readonly state: "pass" | "fail" | "blind" | "undecided" | "untrusted"; readonly value?: number; readonly interval?: readonly [number, number]; readonly evidence?: string; readonly sleepMs?: number; readonly needs?: string; /** Variables the check's process must have, at these values, or it fails. */ readonly env?: Readonly<Record<string, string>>; readonly examined?: number; readonly code?: string; readonly writes?: Readonly<Record<string, string>>; readonly exit?: number };

/** What one part of one round returns, and how long it takes on the clock. */
export type WorkSpec = {
  readonly hours?: number;
  readonly agentHours?: number;
  readonly modelRuns?: number;
  readonly stopped?: readonly { readonly label: string; readonly why: string }[];
  readonly open?: readonly { readonly what: string; readonly worst: number; readonly ask?: readonly string[]; readonly band?: string }[];
  readonly redo?: { readonly keys: readonly string[]; readonly batch: number; readonly drawn?: readonly string[]; readonly missing?: readonly string[] };
  readonly stepBack?: { readonly to: StageId; readonly why: string };
  /** The workflow has not returned at the first look: the session waits this many hours first. */
  readonly slow?: number;
  /** The workflow stays out, step after step, until the scenario lets it return (`DryRun.release`). */
  readonly held?: boolean;
  /** What a person cannot get past in the game once its work is in (scratch.ts `brokenFile`); none mends what was there. */
  readonly breaks?: readonly { readonly kind: string; readonly where: string }[];
  /** Files its agents write in the stage's lane besides their own, by path from the repository root; null deletes. */
  readonly lane?: Readonly<Record<string, string | null>>;
  /** Late-note rows its agents take. Every other row in the file when they read it (at launch) is `not mine`. */
  readonly takes?: readonly string[];
  /** false: its agents never read the late-notes file, as no brief allows, and list no row. */
  readonly reads?: boolean;
  /** Its agents' own results, as a shape returns them (`agents`): a referee's findings (run/referee.ts). */
  readonly agents?: readonly Record<string, unknown>[];
  /** A several round that took its referee's findings of the gate (shapes/several.js). */
  readonly gateTaken?: boolean;
  /** Files its agents shrank by more than half, with why, as a result's `shrinks` says (brief/common.js). */
  readonly shrinks?: readonly { readonly path: string; readonly why: string }[];
};

export type Script = {
  readonly name: string;
  readonly stops: StopNo[];
  /** By check id, then by its stage's round, "*" for every other round. */
  readonly verdicts: Readonly<Record<string, Readonly<Record<string, VerdictSpec>>>>;
  /** By "S:round:part", "S:round" or "S:*". */
  readonly work: Readonly<Record<string, WorkSpec>>;
  /** What the owner says at each halt, in order. */
  readonly resume?: readonly string[];
};

const START = Date.parse("2026-12-07T00:00:00.000Z");

/** One scenario's folders: the runs, the harness, the workflow records, the script file. */
export class DryRun {
  readonly root = mkdtempSync(join(tmpdir(), "yard-dryrun-"));
  readonly runs = join(this.root, "runs");
  readonly claude = join(this.root, "claude");
  readonly harness: ReturnType<typeof scriptedHarness>;
  /** The repository the stages run in: its trunk, the game's lanes as its stages make them, its bare remote. */
  /** Sparse, as `yard new` makes lanes: the yard in each, the game's art run in the graphics lane alone. */
  readonly lanes: LaneRepo = laneRepo({ sparse: "probe" });
  readonly game = "probe";
  readonly dir = join(this.runs, this.game);
  readonly scriptFile = join(this.root, "script.json");
  hours = 0;
  launches = 0;
  halts = 0;
  outs: AdvanceOut[] = [];
  /** STATUS.md as the session saw it while a slow workflow was out. */
  seen: string[] = [];
  /** Messages the session sent to the owner. */
  sent: string[] = [];
  /** Every step where two stages held one lane at once (DESIGN 2.3), and how many steps held a stage for its lane. */
  laneClashes: string[] = [];
  laneWaits = 0;
  /** Workflows a scenario holds out (`WorkSpec.held`), by stage: each returns when `release` lets it. */
  heldBack: { readonly stage: StageId; readonly back: () => void }[] = [];

  /** Lets the held workflows of `stage` return, as their end would. Returns how many. */
  release(stage: StageId): number {
    const go = this.heldBack.filter((h) => h.stage === stage);
    this.heldBack = this.heldBack.filter((h) => h.stage !== stage);
    for (const h of go) h.back();
    return go.length;
  }

  readonly script: Script;

  /** Whether each step also holds that a second advance leaves the lanes, the refs and the remote as they were. */
  readonly laneTwice: boolean;

  constructor(script: Script, without: readonly string[] = [], opts: { readonly laneTwice?: boolean; readonly checks?: readonly ExtraCheck[] } = {}) {
    this.script = script;
    this.laneTwice = opts.laneTwice ?? false;
    this.harness = scriptedHarness(without, opts.checks ?? []);
    writeFileSync(this.scriptFile, JSON.stringify(script.verdicts));
    initRun(this.dir, { game: this.game, theme: `a dry run: ${script.name}`, stops: script.stops, created: this.now() });
  }

  now(): string {
    return new Date(START + this.hours * 3_600_000).toISOString();
  }

  /** The environment a scripted check reads. Set before each advance, so scenarios in one process do not mix. */
  env(): Record<string, string> {
    return { YARD_DRYRUN_STATE: join(this.dir, "state.json"), YARD_DRYRUN_SCRIPT: this.scriptFile };
  }

  options(extra: Partial<AdvanceOptions> = {}): AdvanceOptions {
    // The blind builds go in the scenario's own folder, never this machine's cache.
    return { game: this.game, runs: this.runs, repo: this.lanes.repo, harness: this.harness.dir, claude: this.claude, now: this.now(), workers: 1, launched: [], resume: null, sent: [], blindDir: join(this.root, "blind"), read: readHere, ...extra };
  }

  async advance(extra: Partial<AdvanceOptions> = {}): Promise<AdvanceOut> {
    Object.assign(process.env, this.env());
    const out = await advance(this.options(extra));
    this.outs.push(out);
    return out;
  }

  state(): RunState {
    return readState(this.dir);
  }

  journal(): readonly JournalRow[] {
    return readJournal(this.dir);
  }

  remove(): void {
    this.harness.remove();
    this.lanes.remove();
    rmSync(this.root, { recursive: true, force: true });
  }

  /** The dry run as plain data, for a worker that walked it to hand back (`walkApart`). */
  data(): DryRunData {
    const { root, hours, launches, halts, outs, seen, sent, laneClashes, laneWaits, script, laneTwice } = this;
    return { root, harness: this.harness.dir, lanes: laneData(this.lanes), hours, launches, halts, outs, seen, sent, laneClashes, laneWaits, script, laneTwice };
  }

  /** A dry run another thread walked, read back from its data: the same folders, counts and outputs. */
  static adopt(d: DryRunData): DryRun {
    const run = Object.create(DryRun.prototype) as DryRun;
    const runs = join(d.root, "runs");
    const harness = { dir: d.harness, write: (path: string, text: string) => writeFileSync(join(d.harness, path), text), remove: () => rmSync(d.harness, { recursive: true, force: true }) };
    return Object.assign(run, { ...d, runs, claude: join(d.root, "claude"), harness, lanes: rig(d.lanes), game: "probe", dir: join(runs, "probe"), scriptFile: join(d.root, "script.json") });
  }
}

export type DryRunData = {
  readonly root: string;
  readonly harness: string;
  readonly lanes: ScratchData;
  readonly hours: number;
  readonly launches: number;
  readonly halts: number;
  readonly outs: AdvanceOut[];
  readonly seen: string[];
  readonly sent: string[];
  readonly laneClashes: string[];
  readonly laneWaits: number;
  readonly script: Script;
  readonly laneTwice: boolean;
};

/**
 * Walks a scenario on a thread of its own (`walk.ts`) and reads it back. A thread has its own `process.env`, which
 * the scripted checks read, so scenarios walk side by side: through real lanes each costs minutes of git.
 */
export function walkApart(script: Script, haltAt: boolean): Promise<{ readonly run: DryRun; readonly fails: string[] }> {
  return new Promise((done, fail) => {
    const w = new Worker(new URL("./walk.ts", import.meta.url), { workerData: { script, haltAt } });
    w.once("message", (m: { data: DryRunData; fails: string[] }) => done({ run: DryRun.adopt(m.data), fails: m.fails }));
    w.once("error", fail);
    w.once("exit", (code) => (code === 0 ? undefined : fail(new Error(`the walk of ${script.name} ended with ${code}`))));
  });
}

/** The lanes two or more stages hold at once (ready, running or gating). A lane runs one stage at a time (2.3). */
export function sharedLanes(s: RunState): string[] {
  const busy = STAGES.filter((g) => ["ready", "running", "gating"].includes(s.stages[g.id]!.status));
  const out: string[] = [];
  for (const lane of new Set(busy.flatMap((g) => g.lanes))) {
    const holders = busy.filter((g) => g.lanes.includes(lane)).map((g) => g.id);
    if (holders.length > 1) out.push(`${lane}: ${holders.join(", ")}`);
  }
  return out;
}

/** Every file of the run folder, hashed with its path. */
export function digest(dir: string): string {
  const h = createHash("sha256");
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else h.update(relative(dir, p)).update("\0").update(readFileSync(p)).update("\0");
    }
  };
  walk(dir);
  return h.digest("hex");
}

function specOf(script: Script, l: { stage: StageId; round: number; part: number }): WorkSpec {
  return script.work[`${l.stage}:${l.round}:${l.part}`] ?? script.work[`${l.stage}:${l.round}`] ?? script.work[`${l.stage}:*`] ?? {};
}

/** The record and journal Claude Code writes when a workflow run ends. */
const runId = (run: DryRun, l: { stage: StageId; round: number; part: number }): string => `wf_${l.stage}-r${l.round}-p${l.part}-${++run.launches}`;

/** What the stub's agents do in the stage's lane: their own file, and the files the script gives them. */
function workOf(run: DryRun, l: Launch, spec: WorkSpec): void {
  // An art batch paints into the game's art run: once the trunk holds it, every later stage of the graphics lane, and
  // of several lanes, commits under it, which only the graphics lane's sparse checkout holds.
  workInLane(run.lanes.repo, run.game, l.stage, l.round, l.part, undefined, l.work === "art-batch");
  const files = { ...spec.lane, ...(spec.breaks === undefined ? {} : { [brokenFile(run.game)]: brokenText(run.game, spec.breaks) }) };
  if (Object.keys(files).length === 0) return;
  const folder = whereStage({ repo: run.lanes.repo, game: run.game, stage: l.stage });
  for (const [path, text] of Object.entries<string | null>(files)) {
    if (text === null) rmSync(join(folder, path), { force: true });
    else {
      mkdirSync(join(folder, path, ".."), { recursive: true });
      writeFileSync(join(folder, path), text);
    }
  }
}

function writeWorkflow(run: DryRun, l: Launch, spec: WorkSpec, revived: boolean, id: string, seen: readonly string[]): void {
  workOf(run, l, spec);
  const session = join(run.claude, "-dry-project", "dry-session");
  const stopped = revived ? [] : (spec.stopped ?? []);
  const read = spec.reads === false ? [] : seen;
  const late_notes = read.map((row) => ({ id: row, status: spec.takes?.includes(row) ? "taken" : "not mine" }));
  const result = { report: `results/${l.stage}/r${l.round}/report.md`, agentHours: spec.agentHours ?? 1, ...(spec.modelRuns ? { modelRuns: spec.modelRuns } : {}), ...(spec.open ? { open: spec.open } : {}), ...(spec.redo ? { redo: spec.redo } : {}), ...(spec.stepBack ? { stepBack: spec.stepBack } : {}), ...(spec.shrinks ? { shrinks: spec.shrinks } : {}), ...(spec.agents ? { agents: spec.agents } : {}), ...(spec.gateTaken ? { gateTaken: true } : {}), ...(read.length ? { late_notes } : {}), stopped };
  mkdirSync(join(session, "workflows"), { recursive: true });
  mkdirSync(join(session, "subagents", "workflows", id), { recursive: true });
  const rows = [{ type: "launched" }, { type: "started", agentId: `a-${id}`, label: `${l.work}:${l.stage}` }, stopped.length ? { type: "failed", agentId: `a-${id}` } : { type: "result", agentId: `a-${id}`, result: "{}" }];
  writeFileSync(join(session, "subagents", "workflows", id, "journal.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  writeFileSync(join(session, "workflows", `${id}.json`), JSON.stringify({ runId: id, status: "completed", result, durationMs: 3_600_000 * (spec.hours ?? 1), agentCount: 3 }));
}

function writeFileResult(run: DryRun, l: Launch, spec: WorkSpec): void {
  if (l.work === "job") workOf(run, l, spec);
  const file = join(run.dir, "results", l.stage, `r${l.round}`, `p${l.part}.json`);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...(spec.agentHours ? { agentHours: spec.agentHours } : {}), ...(spec.stepBack ? { stepBack: spec.stepBack } : {}) }));
}

export type StepLog = { readonly out: AdvanceOut; readonly launched: readonly string[] };

/**
 * One step of the session: advance, hold that a second advance changes nothing, then act on what it said, unless
 * `stopAt` says this is where the scenario ends.
 */
export async function step(run: DryRun, check: (cond: boolean, what: string) => void, stopAt: (out: AdvanceOut) => boolean = () => false): Promise<StepLog> {
  const out = await run.advance();
  const held = run.state();
  const shared = sharedLanes(held);
  if (shared.length > 0) run.laneClashes.push(`${run.now()} (${out.standing}): ${shared.join("; ")}`);
  if (Object.values(held.stages).some((st) => st.hold?.startsWith("lane ") === true)) run.laneWaits += 1;
  const before = digest(run.dir);
  const lanes = run.laneTwice ? snapshot(run.lanes) : "";
  const again = await run.advance();
  check(digest(run.dir) === before, `advance run twice changed the run folder (${run.script.name}, ${run.now()}, ${out.standing})`);
  if (run.laneTwice) check(snapshot(run.lanes) === lanes, `advance run twice changed a lane, a ref or the remote (${run.script.name}, ${run.now()}, ${out.standing})`);
  check(JSON.stringify(again) === JSON.stringify(out), `advance run twice printed something else (${run.script.name}, ${run.now()})`);
  const launched: string[] = [];
  if (stopAt(out)) return { out, launched };
  if (out.messages.length > 0) {
    // The session sends each message to the owner, then says so.
    run.sent.push(...out.messages.map((m) => m.message));
    await run.advance({ sent: out.messages.map((m) => m.key) });
  }

  if (out.standing === "halted") {
    const said = run.script.resume?.[run.halts] ?? "carry on";
    run.halts += 1;
    await run.advance({ resume: said });
    return { out, launched };
  }
  if (out.standing === "at a stop") {
    // What N5's `yard go` does: the owner has played and read the page.
    const s = run.state();
    const n = ([1, 2, 3] as const).find((k) => s.stops[`${k}`].reached !== null && s.stops[`${k}`].left === null)!;
    const t = new Tx(run.now());
    leaveStop(s, t, n);
    appendJournal(run.dir, t.rows);
    appendDecisions(run.dir, t.decisions);
    writeState(run.dir, s);
    return { out, launched };
  }
  // Launch every line and record it, let the clock run while the work happens, then let the work return. The agents
  // read the late-notes file as they start, and not again.
  const seen = readLateNotes(run.dir).map((r) => r.id);
  const pairs: [StageId, string][] = [];
  const returns: (() => void)[] = [];
  for (const r of out.revive) {
    const s = run.state().stages[r.stage]!;
    const l: Launch = { stage: r.stage, round: s.round, part: s.part, work: s.work[s.part]!, role: s.role, line: null, then: "" };
    const id = runId(run, l);
    pairs.push([r.stage, id]);
    returns.push(() => writeWorkflow(run, l, specOf(run.script, l), true, id, seen));
    launched.push(`${r.stage} revived`);
  }
  let hours = 1;
  let slow = 0;
  for (const l of out.launches) {
    const spec = specOf(run.script, l);
    hours = Math.max(hours, spec.hours ?? 1);
    slow = Math.max(slow, spec.slow ?? 0);
    if (l.work === "job" || l.work === "session") {
      if (l.work === "job") pairs.push([l.stage, "job"]);
      returns.push(() => writeFileResult(run, l, spec));
    } else {
      const id = runId(run, l);
      pairs.push([l.stage, id]);
      if (spec.held) run.heldBack.push({ stage: l.stage, back: () => writeWorkflow(run, l, spec, false, id, seen) });
      else returns.push(() => writeWorkflow(run, l, spec, false, id, seen));
    }
    launched.push(`${l.stage} r${l.round} p${l.part}`);
  }
  if (pairs.length > 0) await run.advance({ launched: pairs });
  if (slow > 0) {
    // Not back yet: the session runs advance while it waits, and STATUS.md says how long the work has been out.
    run.hours += slow;
    await run.advance();
    run.seen.push(readFileSync(join(run.dir, "STATUS.md"), "utf8"));
  }
  run.hours += hours;
  for (const back of returns) back();
  return { out, launched };
}

/** Drives a scenario until `stopAt` (by default: finished). Fails when a step finds nothing to do. */
export async function drive(run: DryRun, check: (cond: boolean, what: string) => void, stopAt: (out: AdvanceOut) => boolean = (o) => o.standing === "finished", maxSteps = 600): Promise<AdvanceOut> {
  for (let i = 0; i < maxSteps; i++) {
    const { out, launched } = await step(run, check, stopAt);
    if (stopAt(out)) return out;
    if (out.standing === "waiting" && launched.length === 0) throw new Error(`${run.script.name}: waiting with nothing to launch or revive at ${run.now()}`);
  }
  throw new Error(`${run.script.name}: not done after ${maxSteps} steps`);
}
