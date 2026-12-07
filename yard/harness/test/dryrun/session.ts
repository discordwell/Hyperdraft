// The stub session of the dry run. It does what the coordinating session does and nothing more: run `advance`,
// launch each printed line, record the launch, revive a stopped stage, leave a stop as the owner's `go` would, and
// answer a halt. It keeps nothing between steps: everything it acts on comes from `advance`'s output and the run
// folder, so a new one picks up where a killed one stopped.
//
// A launched workflow is a stub: it writes the record and the journal Claude Code writes when a run ends, at the
// same paths under a scratch folder, with the result the scenario scripts. No agent and no model call runs.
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
import { scriptedHarness } from "./registry.ts";

export type VerdictSpec = { readonly state: "pass" | "fail" | "blind" | "undecided" | "untrusted"; readonly value?: number; readonly interval?: readonly [number, number]; readonly evidence?: string; readonly sleepMs?: number };

/** What one part of one round returns, and how long it takes on the clock. */
export type WorkSpec = {
  readonly hours?: number;
  readonly agentHours?: number;
  readonly modelRuns?: number;
  readonly stopped?: readonly { readonly label: string; readonly why: string }[];
  readonly open?: readonly { readonly what: string; readonly worst: number }[];
  readonly redo?: { readonly keys: readonly string[]; readonly batch: number; readonly drawn?: readonly string[]; readonly missing?: readonly string[] };
  readonly stepBack?: { readonly to: StageId; readonly why: string };
  /** The workflow has not returned at the first look: the session waits this many hours first. */
  readonly slow?: number;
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

  readonly script: Script;

  constructor(script: Script, without: readonly string[] = []) {
    this.script = script;
    this.harness = scriptedHarness(without);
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
    return { game: this.game, runs: this.runs, harness: this.harness.dir, claude: this.claude, now: this.now(), workers: 1, launched: [], resume: null, sent: [], ...extra };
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
    rmSync(this.root, { recursive: true, force: true });
  }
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

function writeWorkflow(run: DryRun, l: Launch, spec: WorkSpec, revived: boolean, id: string): void {
  const session = join(run.claude, "-dry-project", "dry-session");
  const stopped = revived ? [] : (spec.stopped ?? []);
  const result = { report: `results/${l.stage}/r${l.round}/report.md`, agentHours: spec.agentHours ?? 1, ...(spec.modelRuns ? { modelRuns: spec.modelRuns } : {}), ...(spec.open ? { open: spec.open } : {}), ...(spec.redo ? { redo: spec.redo } : {}), ...(spec.stepBack ? { stepBack: spec.stepBack } : {}), stopped };
  mkdirSync(join(session, "workflows"), { recursive: true });
  mkdirSync(join(session, "subagents", "workflows", id), { recursive: true });
  const rows = [{ type: "launched" }, { type: "started", agentId: `a-${id}`, label: `${l.work}:${l.stage}` }, stopped.length ? { type: "failed", agentId: `a-${id}` } : { type: "result", agentId: `a-${id}`, result: "{}" }];
  writeFileSync(join(session, "subagents", "workflows", id, "journal.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  writeFileSync(join(session, "workflows", `${id}.json`), JSON.stringify({ runId: id, status: "completed", result, durationMs: 3_600_000 * (spec.hours ?? 1), agentCount: 3 }));
}

function writeFileResult(run: DryRun, l: Launch, spec: WorkSpec): void {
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
  const again = await run.advance();
  check(digest(run.dir) === before, `advance run twice changed the run folder (${run.script.name}, ${run.now()}, ${out.standing})`);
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
  // Launch every line and record it, let the clock run while the work happens, then let the work return.
  const pairs: [StageId, string][] = [];
  const returns: (() => void)[] = [];
  for (const r of out.revive) {
    const s = run.state().stages[r.stage]!;
    const l: Launch = { stage: r.stage, round: s.round, part: s.part, work: s.work[s.part]!, role: s.role, line: null, then: "" };
    const id = runId(run, l);
    pairs.push([r.stage, id]);
    returns.push(() => writeWorkflow(run, l, specOf(run.script, l), true, id));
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
      returns.push(() => writeWorkflow(run, l, spec, false, id));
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
