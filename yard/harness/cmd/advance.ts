// `pnpm yard advance --game <id>`: advances a game's run (DESIGN 2.1). It is safe to run at any time, can be killed
// and run again at any point, and run twice in a row changes nothing. It does five things:
//
//   1. Collect: each running stage whose workflow, job or session work has returned is read. A stopped list or a
//      failed row in the workflow's journal prints a revive instruction, and nothing else happens to that stage.
//   2. Gate: `yard check --stage <id>`, then DESIGN 2.6's table, the loops and ceilings of 2.5, the degraded mode
//      of 2.7 and the halts of 2.8 (run/state.ts decides).
//   3. Notes: owner notes are applied (N3 brings note intake; nothing is applied yet).
//   4. Launch: each ready stage gets its briefs and one launch line. A stop page is written here.
//   5. Report: STATUS.md, and one of: launches printed, waiting, at a stop, halted, finished.
//
// The session launches each line, records it, and runs advance again when anything returns:
//
//   pnpm yard advance --game <id>                          what runs next
//   pnpm yard advance --game <id> --launched T2=<run id>   after launching a workflow (or T5=job, T0=session)
//   pnpm yard advance --game <id> --resume "<said>"        after the owner answers a halt (a `by hand` row)
//   pnpm yard advance --game <id> --sent <key>             after sending a message to the owner it printed
//
// --runs <dir>     the runs folder (default yard/runs); the run is <runs>/<game>/
// --harness <dir>  another harness folder (a scripted registry)
// --claude <dir>   where Claude Code keeps workflow records (default ~/.claude/projects)
// --now <iso>      the clock (a dry run's)
// --workers N      threads a check may start (default 2)
// --json           the outcome as one JSON object

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir, loadavg } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Verdict } from "../checks/types.ts";
import { openHarness } from "../checks/registry.ts";
import { PHASES, type Shape, STAGES, type StageId, type Work, stageOf } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import { billLines, billOf, gameOverPlan, stagesOverPlan } from "../run/bill.ts";
import { appendDecisions, readDecisions } from "../run/decisions.ts";
import { appendJournal, type JournalRow, readJournal } from "../run/journal.ts";
import {
  API_GONE,
  type GateInput,
  HALTS,
  type Line,
  type RunConfig,
  type RunState,
  type Standing,
  type StageResult,
  type StopNo,
  Tx,
  afterGate,
  firstRuns,
  gradeOf,
  haltRun,
  markSent,
  parseResult,
  readRun,
  readState,
  readyStages,
  resume,
  sendMessage,
  standingOf,
  writeState,
} from "../run/state.ts";
import { commitOf, type VerdictFile } from "../run/verdict.ts";
import { main as checkMain } from "./check.ts";

export const about = "--game <id> [--launched S=<run id>] [--resume <said>]: collect, gate, launch; safe to run any time";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");

/** The roles of each shape (P 2.1). N3's shapes read them from the launch line's arguments. */
const ROLES: Readonly<Record<Shape, readonly string[]>> = {
  solo: ["solo"],
  several: ["draft", "judge", "synthesis", "referee"],
  build: ["architect", "unit", "integrator", "verifier"],
  author: ["author", "integrator"],
  "look-fix": ["looker", "fixer"],
  review: ["reviewer", "investigator", "fixer"],
  "tune-round": ["diagnosis", "refuter", "builder", "mid-check"],
  play: ["player", "triage", "fixer"],
  "art-batch": ["pilot", "batch", "looker", "finals"],
};

const isShape = (w: Work): w is Shape => w in ROLES;

export type Launch = {
  readonly stage: StageId;
  readonly round: number;
  readonly part: number;
  readonly work: Work;
  readonly role: string;
  /** A Workflow call's input, or a command. */
  readonly line: unknown;
  /** What the session runs once it has launched the line. */
  readonly then: string;
};

export type AdvanceOut = {
  readonly game: string;
  readonly standing: Standing;
  readonly launches: readonly Launch[];
  readonly revive: readonly { readonly stage: StageId; readonly run: string; readonly line: string }[];
  /** Messages to the owner the session has not yet sent. */
  readonly messages: readonly { readonly key: string; readonly message: string }[];
  readonly halt: string | null;
  /** Where the run waits, in words: a stop, a halt. */
  readonly lines: readonly string[];
};

export type AdvanceOptions = {
  readonly game: string;
  readonly runs: string;
  readonly harness: string;
  readonly claude: string;
  readonly now: string;
  readonly workers: number;
  readonly launched: readonly (readonly [StageId, string])[];
  readonly resume: string | null;
  /** Keys of owner messages the session has sent. */
  readonly sent?: readonly string[];
};

// ---- the files a stage's work returns -----------------------------------------------------------------------------

const resultFile = (dir: string, id: StageId, round: number, part: number): string => join(dir, "results", id, `r${round}`, `p${part}.json`);

/** Every session folder under Claude Code's projects folder. Listed once an advance: a record can be in any. */
function sessionsUnder(claude: string): readonly string[] {
  if (!existsSync(claude)) return [];
  const out: string[] = [];
  for (const project of readdirSync(claude, { withFileTypes: true })) {
    if (!project.isDirectory()) continue;
    try {
      for (const session of readdirSync(join(claude, project.name))) out.push(join(claude, project.name, session));
    } catch {
      // not a folder we can read
    }
  }
  return out;
}

/** A workflow run's record and its own journal, where Claude Code writes them when the run ends (the revive skill reads the same). */
function workflowReturn(sessions: readonly string[], runId: string): { readonly result: unknown; readonly failed: number; readonly hours: number } | null {
  if (!/^[A-Za-z0-9_.:-]+$/.test(runId)) return null;
  for (const session of sessions) {
    const record = join(session, "workflows", `${runId}.json`);
    if (!existsSync(record)) continue;
    let rec: { result?: unknown; durationMs?: unknown; status?: unknown };
    try {
      rec = JSON.parse(readFileSync(record, "utf8")) as typeof rec;
    } catch {
      return null; // still being written
    }
    const journal = join(session, "subagents", "workflows", runId, "journal.jsonl");
    const failed = existsSync(journal)
      ? readFileSync(journal, "utf8")
          .split("\n")
          .filter((l) => {
            try {
              return (JSON.parse(l) as { type?: unknown }).type === "failed";
            } catch {
              return false;
            }
          }).length
      : 0;
    const notDone = typeof rec.status === "string" && rec.status !== "completed" ? 1 : 0;
    return { result: rec.result ?? {}, failed: failed + notDone, hours: typeof rec.durationMs === "number" ? rec.durationMs / 3_600_000 : 0 };
  }
  return null;
}

/** Requests across lanes (2.1) still open, addressed to any of these lanes. */
function openAsks(dir: string, lanes: readonly string[]): string[] {
  const file = join(dir, "asks.jsonl");
  if (!existsSync(file)) return [];
  const open: string[] = [];
  for (const l of readFileSync(file, "utf8").split("\n")) {
    try {
      const a = JSON.parse(l) as { id?: unknown; to?: unknown; status?: unknown; what?: unknown };
      if (typeof a.to === "string" && lanes.includes(a.to) && a.status !== "closed" && a.status !== "declined") open.push(`${String(a.id ?? "?")}: ${String(a.what ?? "")}`);
    } catch {
      // a torn line
    }
  }
  return open;
}

// ---- running a check in process -----------------------------------------------------------------------------------

/** `yard check` with the given arguments, its output kept for the log. */
async function yardCheck(args: readonly string[]): Promise<{ readonly code: number; readonly out: string }> {
  const out: string[] = [];
  const keep = (...a: unknown[]) => void out.push(a.map(String).join(" "));
  const { log, error } = console;
  console.log = keep;
  console.error = keep;
  try {
    return { code: await checkMain(args), out: out.join("\n") };
  } catch (e) {
    return { code: 2, out: `${out.join("\n")}\n${e instanceof Error ? e.stack ?? e.message : String(e)}` };
  } finally {
    console.log = log;
    console.error = error;
  }
}

// ---- briefs, pages, STATUS.md --------------------------------------------------------------------------------------

/** A placeholder brief until N3 generates them from the ledger, the stage texts and the late notes. */
function writeBriefs(dir: string, id: StageId, round: number, role: string, why: string, shape: Shape): string {
  const folder = join(dir, "briefs", id, `r${round}`);
  mkdirSync(folder, { recursive: true });
  for (const r of ROLES[shape]) {
    const text = [
      `# ${id} ${stageOf(id).title}, round ${round} (${role}): ${r}`,
      "",
      `Why this round: ${why}`,
      `The gate: ${stageOf(id).gate}. The last verdicts: verdicts/${id}.json.`,
      "Read late-notes.md before you start, at each append to your notes file, and before you finish; its rows outrank this brief where the two differ.",
      `Keep a notes file at notes/${id}-${r}.md, appended as you work and read first when it exists.`,
      `Write your result as JSON to results/${id}/r${round}/${r}.json.`,
      "",
      "(N3 generates the full brief: the standard head, the ledger rows bound to this stage, its inputs, the stage text.)",
      "",
    ].join("\n");
    writeFileSync(join(folder, `${r}.md`), text);
  }
  return folder;
}

/** The runner's part of a stop page: the grade first, what is open, what was decided, what was not measured. N5 renders the whole page. */
function writePage(dir: string, s: RunState, n: StopNo): string {
  const folder = join(dir, "stops", `${n}`);
  mkdirSync(folder, { recursive: true });
  const grade = gradeOf(s);
  const open = STAGES.flatMap((g) => {
    const l = s.stages[g.id]!.listed;
    return [...l.bands.map((b) => `${g.id} band ${b}`), ...l.defects.map((d) => `${g.id} defect: ${d}`), ...l.pictures.map((p) => `${g.id} picture ${p}`), ...l.advisories.map((a) => `${g.id} advisory: ${a}`)];
  });
  const sinceStop = n === 1 ? null : s.stops[`${(n - 1) as StopNo}`].left;
  const decided = readDecisions(dir).filter((d) => sinceStop === null || d.at >= sinceStop);
  const journal = readJournal(dir);
  const firsts = firstRuns(s);
  const text = [
    `${n === 3 ? "Grade" : "Grade so far"}: ${grade.grade}`,
    ...grade.why.map((w) => `- ${w}`),
    ...(s.trust.closed ? ["", "Every stamp on this page reads untrusted: the reference level is closed (2.7)."] : []),
    "",
    "## Open, worst first",
    ...(open.length ? open.map((o) => `- ${o}`) : ["- nothing"]),
    "",
    "## Decided in your seat",
    ...(decided.length ? decided.map((d) => `- ${d.stage}: ${d.what} (instead: ${d.alternative}; to overrule: ${d.overrule})`) : ["- nothing"]),
    "",
    "## Not measured",
    `- ${firsts.length} stages ran for the first time${firsts.length ? `: ${firsts.join(", ")}` : ""}`,
    `- ${journal.filter((r) => r.event === "by hand").length} acts by hand`,
    "",
  ].join("\n");
  const file = join(folder, "page.md");
  writeFileSync(file, text);
  return relative(dir, file);
}

const hours = (from: string | null, to: string): number => (from === null ? 0 : (Date.parse(to) - Date.parse(from)) / 3_600_000);
const h1 = (x: number): string => `${Math.round(x * 10) / 10} h`;

function lastNotesLine(dir: string, id: StageId): string {
  const notes = join(dir, "notes");
  if (!existsSync(notes)) return "";
  const files = readdirSync(notes).filter((f) => f.startsWith(`${id}-`) || f === `${id}.md`).sort();
  for (const f of files.reverse()) {
    const lines = readFileSync(join(notes, f), "utf8").split("\n").filter((l) => l.trim() !== "");
    if (lines.length) return lines[lines.length - 1]!.slice(0, 100);
  }
  return "";
}

function writeStatus(dir: string, run: RunConfig, s: RunState, journal: readonly JournalRow[], now: string, standing: Standing): void {
  const grade = gradeOf(s);
  const flagAt = LIMITS["agent.stage-flagged"].value;
  const rows = STAGES.map((g) => {
    const st = s.stages[g.id]!;
    const age = st.status === "running" || st.status === "gating" ? hours(st.started, now) : 0;
    const flag = st.status === "running" && age >= flagAt ? ` (over ${flagAt} h)` : "";
    const waits = st.revive ? `revive ${st.revive.run}` : st.after ? `${st.after} first` : st.hold ?? "";
    return `| ${g.id} | ${st.status}${st.outcome ? `, ${st.outcome}` : ""} | ${st.round} | ${st.role} | ${age > 0 ? h1(age) + flag : ""} | ${waits} | ${lastNotesLine(dir, g.id).replace(/\|/g, "/")} |`;
  });
  const phaseBudget = LIMITS["phase.hours"].value;
  const nextStop = ([1, 2, 3] as const).find((n) => s.stops[`${n}`].left === null);
  const phaseStart = nextStop === undefined ? null : s.phases[PHASES[nextStop - 1]!].started;
  const expected = nextStop !== undefined && run.stops.includes(nextStop) && phaseStart !== null ? new Date(Date.parse(phaseStart) + phaseBudget[nextStop - 1]! * 3_600_000).toISOString() : null;
  const text = [
    `# ${run.game}: ${standing}`,
    "",
    `Grade so far: ${grade.grade}${grade.why.length ? ` (${grade.why.join("; ")})` : ""}`,
    ...(s.halt ? ["", `HALTED: ${s.halt.message}`] : []),
    `Stops: ${run.stops.length ? run.stops.join(", ") : "none"}. ${nextStop === undefined ? "Every stop passed." : `Next: stop ${nextStop}${expected ? `, expected by ${expected}` : ""}.`}`,
    run.restartJob
      ? "Restart job: installed."
      : "Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.",
    `Bill: ${billLines(billOf(journal, run.plan)).join("; ")}`,
    "Load: the journal samples the machine's load at every gate; the harness's own process tree is counted by N4.",
    `First run: ${STAGES.filter((g) => s.stages[g.id]!.firstRun).length} stages have never completed under the harness.`,
    "Late notes: N3 brings note intake.",
    "",
    "| Stage | Status | Round | Role | Age | Waits on | Last notes line |",
    "|---|---|---|---|---|---|---|",
    ...rows,
    "",
  ].join("\n");
  writeFileSync(join(dir, "STATUS.md"), text);
}

// ---- advance --------------------------------------------------------------------------------------------------------

export async function advance(o: AdvanceOptions): Promise<AdvanceOut> {
  const dir = join(o.runs, o.game);
  if (!existsSync(join(dir, "run.json"))) throw new Error(`no run at ${dir}; \`pnpm yard new\` starts one`);
  const run = readRun(dir);
  const s = readState(dir);
  const journal: JournalRow[] = [...readJournal(dir)];
  const keys = new Set(journal.map((r) => r.key));
  const tx = () => new Tx(o.now);
  const commit = (t: Tx) => {
    journal.push(...appendJournal(dir, t.rows, keys));
    appendDecisions(dir, t.decisions);
    writeState(dir, s);
  };

  if ((o.sent ?? []).length > 0) {
    const t = tx();
    for (const k of o.sent ?? []) markSent(s, t, k);
    commit(t);
  }

  if (o.resume !== null) {
    const t = tx();
    resume(s, t, o.resume);
    commit(t);
  }

  for (const [id, runId] of o.launched) {
    const st = s.stages[id];
    if (st === undefined) throw new Error(`--launched ${id}: no such stage`);
    // Recorded already: the session ran this line twice.
    if ((st.run === runId && st.status === "running") || journal.some((r) => r.event === "started" && r.stage === id && r["run"] === runId && runId !== "job")) continue;
    const okRevive = st.status === "running" && st.revive !== null;
    if (st.status !== "ready" && !okRevive) throw new Error(`--launched ${id}=${runId}: ${id} is ${st.status}, not ready${st.revive ? "" : " and not waiting on a revive"}`);
    const t = tx();
    st.status = "running";
    st.run = runId;
    st.started ??= o.now;
    st.progress = o.now;
    st.revive = null;
    t.log("started", `started|${id}|r${st.round}|p${st.part}|${runId}`, { stage: id, round: st.round, part: st.part, work: st.work[st.part], run: runId });
    commit(t);
  }

  let sessions: readonly string[] | null = null;
  let lineOf: ((check: string) => Line) | null = null;
  const lineReader = async (): Promise<(check: string) => Line> => {
    if (lineOf !== null) return lineOf;
    const h = await openHarness(o.harness);
    const f = (check: string): Line => {
      const target = h.registry.checks.get(check)?.target;
      const v = target === undefined ? undefined : h.targets[target]?.value;
      return typeof v === "number" || (Array.isArray(v) && v.length === 2) ? (v as Line) : null;
    };
    lineOf = f;
    return f;
  };

  for (let pass = 0; pass < 10_000 && s.halt === null; pass++) {
    let moved = false;

    // 1. Collect.
    for (const g of STAGES) {
      const st = s.stages[g.id]!;
      const work = st.work[st.part];
      if (work === undefined || work === "page") continue;
      const fileWork = work === "job" || work === "session";
      if (!(st.status === "running" || (st.status === "ready" && fileWork))) continue;
      if (st.revive !== null && st.revive.run === st.run) continue;
      const file = resultFile(dir, g.id, st.round, st.part);
      let raw: unknown;
      let failedRows = 0;
      let wall = 0;
      if (fileWork) {
        if (!existsSync(file)) continue;
        try {
          raw = JSON.parse(readFileSync(file, "utf8"));
        } catch {
          continue; // still being written: read it on the next pass
        }
      } else {
        if (st.run === null) continue;
        sessions ??= sessionsUnder(o.claude);
        const back = workflowReturn(sessions, st.run);
        if (back === null) continue;
        ({ result: raw, failed: failedRows, hours: wall } = back);
      }
      const res = parseResult(raw, failedRows);
      const t = tx();
      if (res.stopped.length > 0 || res.failed > 0) {
        st.revive = { run: st.run ?? "", stopped: res.stopped, failed: res.failed };
        t.log("failed", `failed|${g.id}|r${st.round}|p${st.part}|${st.run}`, { stage: g.id, round: st.round, part: st.part, run: st.run, stopped: res.stopped, failedRows: res.failed });
        if (res.stopped.some((x) => API_GONE.test(x.why)))
          haltRun(s, t, "api-gone", g.id, `${g.id}'s workflow stopped with stages not started because the API did not come back after the prefix's probes.`, false);
        commit(t);
        moved = true;
        continue;
      }
      if (!fileWork) {
        mkdirSync(join(dir, "results", g.id, `r${st.round}`), { recursive: true });
        writeFileSync(file, `${JSON.stringify(raw, null, 2)}\n`);
      }
      const agentHours = res.agentHours ?? (fileWork ? 0 : wall);
      st.started ??= o.now;
      st.progress = o.now;
      t.log("result", `result|${g.id}|r${st.round}|p${st.part}`, { stage: g.id, round: st.round, part: st.part, work, result: relative(dir, file) });
      t.log("agent-hours", `hours|${g.id}|r${st.round}|p${st.part}`, { stage: g.id, round: st.round, hours: agentHours, from: res.agentHours !== null ? "the result" : fileWork ? "no agents" : "the workflow's wall time" });
      if (res.modelRuns > 0) t.log("model-runs", `model-runs|${g.id}|r${st.round}|p${st.part}`, { stage: g.id, round: st.round, runs: res.modelRuns });
      if (st.part < st.work.length - 1) {
        st.part += 1;
        st.status = "ready";
        st.run = null;
        t.log("ready", `ready|${g.id}|r${st.round}|p${st.part}`, { stage: g.id, round: st.round, part: st.part, work: st.work[st.part], role: st.role });
      } else st.status = "gating";
      commit(t);
      bill(s, run, journal, commit, tx, g.id);
      moved = true;
    }
    if (s.halt !== null) break;

    // 2. Gate.
    for (const g of STAGES) {
      const st = s.stages[g.id]!;
      if (st.status !== "gating") continue;
      const t = tx();
      await gate(o, dir, run, s, t, g.id, await lineReader());
      commit(t);
      moved = true;
      if (s.halt !== null) break;
    }
    if (s.halt !== null) break;

    // 3. Notes: N3 brings note intake and the late-notes rows.

    // 4. Launch. A stop page is written here, then gated on the next pass.
    const t = tx();
    for (const id of readyStages(s)) {
      const st = s.stages[id]!;
      const work = st.work[st.part]!;
      if (work === "page") {
        const n = stageOf(id).stop!;
        const page = writePage(dir, s, n);
        s.stops[`${n}`].page = page;
        st.status = "gating";
        st.started = o.now;
        t.log("page", `page|${id}|r${st.round}`, { stage: id, round: st.round, stop: n, page, grade: gradeOf(s).grade });
        moved = true;
        continue;
      }
      t.log("ready", `ready|${id}|r${st.round}|p${st.part}`, { stage: id, round: st.round, part: st.part, work, role: st.role });
    }
    commit(t);
    if (!moved) break;
  }

  // 5. Report.
  const launches: Launch[] = [];
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status !== "ready") continue;
    launches.push(launchOf(o, dir, run, g.id, st.round, st.part, st.work[st.part]!, st.role, st.why));
  }
  const standing = standingOf(s);
  writeStatus(dir, run, s, journal, o.now, standing);
  const lines: string[] = [];
  for (const n of [1, 2, 3] as const) {
    const stop = s.stops[`${n}`];
    if (stop.reached !== null && stop.left === null) lines.push(`at stop ${n}: the owner plays first and reads ${stop.page ?? "the page"}; \`pnpm yard go\` leaves it`);
  }
  if (s.halt !== null) lines.push(`halted: ${HALTS[s.halt.reason]}${s.halt.stage ? ` at ${s.halt.stage}` : ""}. The owner's answer goes in with --resume.`);
  const revive = STAGES.flatMap((g) => {
    const r = s.stages[g.id]!.revive;
    return r === null ? [] : [{ stage: g.id, run: r.run, line: reviveLine(o.game, g.id, r.run, r.stopped, r.failed) }];
  });
  return { game: o.game, standing, launches, revive, messages: s.outbox.map((m) => ({ key: m.key, message: m.message })), halt: s.halt?.message ?? null, lines };
}

function reviveLine(game: string, id: StageId, runId: string, stopped: readonly { label: string; why: string }[], failed: number): string {
  const what = stopped.length ? stopped.map((x) => `${x.label} (${x.why})`).join("; ") : `${failed} failed rows in its journal`;
  return `revive ${id} (workflow ${runId}): ${what}. Confirm the daemon and the network answer, then follow the revive-workflow-agents skill; never start it fresh. When its rerun is launched: pnpm yard advance --game ${game} --launched ${id}=<run id>`;
}

/** Agent-hours against the plan, after a result (2.5). */
function bill(s: RunState, run: RunConfig, journal: readonly JournalRow[], commit: (t: Tx) => void, tx: () => Tx, id: StageId): void {
  const b = billOf(journal, run.plan);
  const t = tx();
  const st = s.stages[id]!;
  if (st.loop.cost === null && stagesOverPlan(b).includes(id)) {
    st.loop.cost = "due";
    t.log("bill", `bill|${id}|r${st.round}`, { stage: id, round: st.round, hours: b.stages[id]!.hours, plan: b.stages[id]!.plan, then: "at twice its plan: its next round is a premise attack" });
  }
  if (gameOverPlan(b) && !s.messages.includes("bill-game")) {
    const moving = STAGES.filter((g) => ["running", "gating", "ready"].includes(s.stages[g.id]!.status)).map((g) => g.id);
    sendMessage(s, t, "bill-game", `The run of ${s.game} is at twice its plan: ${billLines(b).join("; ")}. Still moving: ${moving.join(", ") || "nothing"}. Cost alone never ends a run; it goes on.`);
  }
  commit(t);
}

async function gate(o: AdvanceOptions, dir: string, run: RunConfig, s: RunState, t: Tx, id: StageId, lineOf: (check: string) => Line): Promise<void> {
  const st = s.stages[id]!;
  const g = stageOf(id);
  const roundDir = join(dir, "results", id, `r${st.round}`);
  mkdirSync(roundDir, { recursive: true });
  const common = ["--game", o.game, "--runs", o.runs, "--harness", o.harness, "--workers", String(o.workers)];
  const r = await yardCheck(["--stage", id, ...common]);
  writeFileSync(join(roundDir, "gate.log"), `${r.out}\n`);
  const vfile = join(dir, "verdicts", `${id}.json`);
  const file = r.code !== 2 && existsSync(vfile) ? (JSON.parse(readFileSync(vfile, "utf8")) as VerdictFile) : null;
  t.log("load", `load|${id}|r${st.round}`, { stage: id, round: st.round, load: Math.round(loadavg()[0]! * 100) / 100 });
  const results: StageResult[] = st.work.map((_, p) => {
    const f = resultFile(dir, id, st.round, p);
    try {
      return parseResult(JSON.parse(readFileSync(f, "utf8")));
    } catch {
      return parseResult({}); // a page has no result file
    }
  });
  const input: GateInput = {
    run,
    id,
    file,
    gateError: r.code === 2 ? `yard check could not run: ${r.out.split("\n").slice(-3).join(" ")}` : null,
    results,
    asks: openAsks(dir, g.lanes),
    lineOf,
    flatGame: async (): Promise<Verdict | null> => {
      const c = await yardCheck(["--check", "players.flat-game", ...common]);
      const f = join(dir, "verdicts", "check.players.flat-game.json");
      if (c.code === 2 || !existsSync(f)) return null;
      return (JSON.parse(readFileSync(f, "utf8")) as VerdictFile).verdicts[0] ?? null;
    },
    evidence: relative(dir, vfile),
    commit: commitOf(YARD),
  };
  await afterGate(s, t, input);
}

function launchOf(o: AdvanceOptions, dir: string, run: RunConfig, id: StageId, round: number, part: number, work: Work, role: string, why: string): Launch {
  const out = resultFile(dir, id, round, part);
  if (work === "job") return { stage: id, round, part, work, role, line: `pnpm yard job ${id} --game ${run.game} --round ${round} --out ${out}`, then: `pnpm yard advance --game ${run.game} --launched ${id}=job` };
  if (work === "session") return { stage: id, round, part, work, role, line: `the session: ${stageOf(id).title} (${why}); then write ${out}`, then: `pnpm yard advance --game ${run.game}` };
  if (!isShape(work)) throw new Error(`${id}: no launch line for ${work}`);
  const briefs = writeBriefs(dir, id, round, role, why, work);
  return {
    stage: id,
    round,
    part,
    work,
    role,
    line: { workflow: { scriptPath: join(YARD, "harness", "shapes", `${work}.js`), args: { game: run.game, run: dir, stage: id, round, part, role, roles: ROLES[work], briefs } } },
    then: `pnpm yard advance --game ${run.game} --launched ${id}=<run id>`,
  };
}

// ---- the command ------------------------------------------------------------------------------------------------------

export function printOut(out: AdvanceOut): void {
  for (const l of out.lines) console.log(l);
  for (const r of out.revive) console.log(r.line);
  for (const l of out.launches) console.log(`launch ${l.stage} r${l.round}${l.part ? ` part ${l.part + 1}` : ""} ${l.work} (${l.role}): ${typeof l.line === "string" ? l.line : JSON.stringify(l.line)}\n  then: ${l.then}`);
  for (const m of out.messages) console.log(`message to the owner: ${m.message}\n  then: pnpm yard advance --game ${out.game} --sent '${m.key}'`);
  console.log(`advance: ${out.standing}`);
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      game: { type: "string" },
      launched: { type: "string", multiple: true },
      resume: { type: "string" },
      sent: { type: "string", multiple: true },
      runs: { type: "string" },
      harness: { type: "string" },
      claude: { type: "string" },
      now: { type: "string" },
      workers: { type: "string", default: "2" },
      json: { type: "boolean" },
    },
  });
  const launched = (values.launched ?? []).map((x) => x.split("=") as [string, string | undefined]);
  const workers = Number(values.workers);
  const now = values.now ?? new Date().toISOString();
  if (values.game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(values.game) || launched.some(([, r]) => r === undefined || r === "") || !Number.isInteger(workers) || workers < 1 || Number.isNaN(Date.parse(now))) {
    console.error("usage: pnpm yard advance --game <id> [--launched <stage>=<run id>]... [--resume <said>] [--runs <dir>] [--harness <dir>] [--claude <dir>] [--now <iso>] [--workers N] [--json]");
    return 2;
  }
  try {
    const out = await advance({
      game: values.game,
      runs: resolve(values.runs ?? join(YARD, "runs")),
      harness: resolve(values.harness ?? HARNESS),
      claude: resolve(values.claude ?? join(homedir(), ".claude", "projects")),
      now: new Date(now).toISOString(),
      workers,
      launched: launched.map(([s, r]) => [s, r!] as const),
      resume: values.resume ?? null,
      sent: values.sent ?? [],
    });
    if (values.json) console.log(JSON.stringify(out));
    else printOut(out);
    return out.standing === "halted" ? 1 : 0;
  } catch (e) {
    console.error(`yard advance: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
}
