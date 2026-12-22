// `pnpm yard advance --game <id>`: advances a game's run (DESIGN 2.1). It is safe to run at any time, can be killed
// and run again at any point, and run twice in a row changes nothing. It does five things:
//
//   1. Collect: each running stage whose workflow, job or session work has returned is read. A stopped list or a
//      failed row in the workflow's journal prints a revive instruction, and nothing else happens to that stage.
//   2. Gate: in the stage's lane, what its round left in its paths is committed and `yard check --stage <id>` runs
//      by the lane's own tree; then DESIGN 2.6's table, the loops and ceilings of 2.5, the degraded mode of 2.7 and
//      the halts of 2.8 (run/state.ts decides). When that reading merges the stage, `stage end` merges it into the
//      trunk and pushes; an end that says no is the blocking gate `run.stage-end`, and its faults go to a fix round.
//      The last stage does not close while a late-note row is owed.
//   3. Notes: a late-note row a result took is journaled; a row nobody took in one cycle is red (exit 1).
//   4. Launch: each ready stage gets its lanes (`stage start`; a stage that holds them but no longer runs is parked
//      on its branch), its briefs and one launch line. A job runs in the lane: its launch line is `--launched
//      <stage>=job`, which starts it (run/job-start.ts), and its result is read once its process has exited; the
//      session hears of that exit by `pnpm yard wait` (cmd/wait.ts), run in the background. A stop page is written here.
//   5. Report: STATUS.md, and one of: launches printed, waiting, at a stop, halted, finished.
//
// A stage with no lane (T0, the pages) is the session's own work on the trunk: it is gated where advance runs.
//
// The session launches each line, records it, and runs advance again when anything returns:
//
//   pnpm yard advance --game <id>                          what runs next
//   pnpm yard advance --game <id> --launched T2=<run id>   after launching a workflow (or T0=session)
//   pnpm yard advance --game <id> --launched T5=job        starts a job part in its lane and records it
//   pnpm yard wait --game <id>                             in the background: exits when the job's process has
//   pnpm yard advance --game <id> --resume "<said>"        after the owner answers a halt (a `by hand` row)
//   pnpm yard advance --game <id> --sent <key>             after sending a message to the owner it printed
//   pnpm yard advance --game <id> --judged T1=pass --why "<what the session read>" [--carry "<stage>: <finding>"]...
//                                                          a gate with no check registered: the session's judgment
//                                                          (a `by hand` row); each finding carried is a late note
//                                                          placed at the stage named
//   pnpm yard advance --game <id> --judged T1=fail --unmet <n>[,<n>] --why "<which words are not met>"
//                                                          a fix round, for the gate's own words the judge line
//                                                          numbers; a fail that names none is refused
//   pnpm yard advance --game <id> --regate T1 --why "<what was fixed in the harness>"
//                                                          a gate that failed on a fault of the harness's own, read
//                                                          again once the harness is fixed: the stage's last round, at
//                                                          the current trunk, without spending a round of its ceiling
//                                                          (a `by hand` row); refused when the lane changed since that
//                                                          round's checkpoint, or once its fix round is launched
//
// A gate with no check registered for its stage waits for the session's judgment: advance prints a `judge` line
// with the stage graph's words for the gate, and the stage stays at its gate until the session judges it.
//
// --runs <dir>     the runs folder (default yard/runs); the run is <runs>/<game>/
// --repo <dir>     the repository whose lanes the stages run in (default: the one this harness is in, the trunk's
//                  checkout; no stage writes it)
// --harness <dir>  another harness folder (a scripted registry). A lane's gate then reads it too; without it, a
//                  lane's gate reads the lane's own harness
// --claude <dir>   where Claude Code keeps workflow records (default ~/.claude/projects)
// --now <iso>      the clock (a dry run's)
// --workers N      threads a check may start (default 2)
// --json           the outcome as one JSON object

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, loadavg, uptime } from "node:os";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Verdict } from "../checks/types.ts";
import { holdsStage, openHarness } from "../checks/registry.ts";
import { PHASES, type Shape, STAGES, type StageId, type Work, stageOf } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import { forgetJob, gateJobFolder, gateJobPlanFile, gateJobs, jobAlive, jobHaltOf, jobPlanFile, jobStanding, launchedJobs, logTail, planJob, readJobPlan, startJob, waitGone } from "../run/job-start.ts";
import { measuresFor } from "../jobs/gate.ts";
import { jobProgressAt, measuresNow, progressLines, readProgress, watchedOf } from "../run/progress.ts";
import { billLines, billOf, gameOverPlan, stagesOverPlan } from "../run/bill.ts";
import { appendDecisions, readDecisions } from "../run/decisions.ts";
import { appendJournal, type JournalRow, readJournal } from "../run/journal.ts";
import { processTable } from "../run/reap.ts";
import { type RecordRoots, recordJson, recordRootsOf } from "../run/record-path.ts";
import {
  API_GONE,
  FRESH_DRAFTS,
  type GateInput,
  HALTS,
  type Line,
  ASKS_HOLD,
  HARNESS_HOLD,
  MACHINE_HOLD,
  MEASURES_FAILED_HOLD,
  MEASURES_HOLD,
  PROCESS_HOLD,
  RECORDS_HOLD,
  STUCK_HOLD,
  TEST_HOLD,
  atGate,
  type RunConfig,
  type RunState,
  type Standing,
  type StageResult,
  type StopNo,
  Tx,
  afterGate,
  asksWaitLine,
  checkOwner,
  followContract,
  followOwed,
  tuningOwner,
  workFor,
  firstRuns,
  freshWork,
  gradeOf,
  haltRun,
  haltsRun,
  heldAtGate,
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
import { type VerdictFile, advisoryListsOf } from "../run/verdict.ts";
import { LANES, everyLane, readConfig, readRecord, sha, spares, topOf } from "../run/lanes.ts";
import { type EndOut, type TrunkIn, STAGE_END_CHECK, changedSince, checkpoint, dropStage, endRefusedIn, endStage as endInLane, gateInLane, laneStateOf, machineOnly, markRound, outsideOnly, parkStage, stagePaths, startStage, statedOnly, trunkIntoHeld, ungranted, whereStage, withStageEnd, withoutStageEnd } from "../run/stage.ts";
import { RECORD_STAGE, recordReferences } from "../run/references.ts";
import { backLine, carriedLines, carryOlderRound, fileCarried } from "../run/carry.ts";
import { keepPlayable } from "../run/keep.ts";
import { carryReferee, refereeOf, unmendedGate } from "../run/referee.ts";
import { asking, measuredLines, recordRead } from "../run/measured.ts";
import { playNowLine } from "../run/play-copy.ts";
import { type ContractParts, contractChanges } from "../jobs/contract.ts";
import { commitRunFolder } from "../run/run-folder.ts";
import { type ArtDisk, artDiskNow } from "../run/art-disk.ts";
import { packOf, plant } from "../run/blind.ts";
import { castOf, seatsOf } from "../brief/cast.ts";
import { main as checkMain } from "./check.ts";
import { writeStopPage } from "../stop/write.ts";
import { type BriefIndex, briefIndex, lateNotesStep, notesStatusLine, redLines, writeStageBriefs } from "../brief/advance.ts";
import { appendLateNote, owedRows, readLateNotes } from "../brief/late-notes.ts";
import { askLine, asksOf, blockingAsks, harnessAsks, ownerAsks, readAsks, unownedAsks } from "../run/asks.ts";

export const about = "--game <id> [--launched S=<run id>] [--resume <said>]: collect, gate, launch; safe to run any time";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");

/** The roles of each shape (P 2.1). N3's shapes read them from the launch line's arguments. */
const ROLES: Readonly<Record<Shape, readonly string[]>> = {
  solo: ["solo"],
  several: ["draft", "judge", "synthesis", "referee", "fixer", "confirm"],
  build: ["architect", "unit", "integrator", "verifier"],
  author: ["author", "integrator"],
  "look-fix": ["looker", "fixer"],
  review: ["reviewer", "investigator", "fixer"],
  "tune-round": ["diagnosis", "refuter", "builder", "mid-check"],
  play: ["player", "triage", "fixer"],
  "art-batch": ["pilot", "batch", "looker", "finals"],
};

const isShape = (w: Work): w is Shape => w in ROLES;

/** The run's last stage: it does not close while a late-note row is owed (DESIGN 1.4). */
const LAST: StageId = STAGES[STAGES.length - 1]!.id;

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
  /** Late-note rows nobody took in one cycle: red, back to intake (DESIGN 1.4). */
  readonly notes: readonly string[];
  /** Stages at a gate with no check registered, waiting for the session's judgment (`--judged`). */
  readonly judge: readonly { readonly stage: StageId; readonly round: number; readonly gate: string; readonly line: string }[];
};

export type AdvanceOptions = {
  readonly game: string;
  readonly runs: string;
  /** The repository whose lanes the stages run in: the trunk's checkout, which no stage writes. */
  readonly repo: string;
  readonly harness: string;
  readonly claude: string;
  readonly now: string;
  readonly workers: number;
  readonly launched: readonly (readonly [StageId, string])[];
  readonly resume: string | null;
  /** Keys of owner messages the session has sent. */
  readonly sent?: readonly string[];
  /** The session's judgment of gates with no check registered. */
  readonly judged?: readonly Judged[];
  /** A failed gate read again after a fix to the harness (`--regate`). */
  readonly regate?: Regate | null;
  /** How the disk is read when an art batch launches (run/art-disk.ts); a test gives its own. */
  readonly artDisk?: ArtDisk;
  /** Where blind builds and their sealed keys are kept (run/blind.ts); a test gives its own folder. */
  readonly blindDir?: string;
};

/**
 * The session's judgment of a stage's gate where no check is registered: a `by hand` act, counted on every page. A fail
 * names which of the gate's own words is not met (`unmet`: their numbers in `gateParts`, from 1), and is refused with
 * none (BRIEF 5.29, LN85: "It doesn't mean throw the round out"; the third game's mechanic was failed twice on findings
 * its own referee said were not the gate's words, and the ladder then started five new drafts). A finding that is not
 * the gate's words is carried forward (`carry`), each as a late note placed at the stage named, so a pass loses nothing.
 */
export type Judged = {
  readonly stage: StageId;
  readonly verdict: "pass" | "fail";
  readonly why: string;
  readonly unmet?: readonly number[];
  readonly carry?: readonly { readonly stage: string; readonly finding: string }[];
};

/**
 * The gate's own words as parts a judgment names (`Judged.unmet`): the stage graph's gate split at each `;` and each
 * sentence's end outside parentheses.
 */
export function gateParts(gate: string): readonly string[] {
  const out: string[] = [];
  let depth = 0;
  let part = "";
  for (let i = 0; i < gate.length; i++) {
    const c = gate[i]!;
    if (c === "(") depth++;
    if (c === ")") depth = Math.max(0, depth - 1);
    const end = depth === 0 && (c === ";" || (c === "." && (gate[i + 1] === undefined || gate[i + 1] === " ")));
    if (end) {
      if (part.trim() !== "") out.push(part.trim());
      part = "";
    } else part += c;
  }
  if (part.trim() !== "") out.push(part.trim());
  return out;
}

/** Why a judgment may not be recorded as given, or null. */
export function judgedRefusal(j: Judged): string | null {
  const parts = gateParts(stageOf(j.stage).gate);
  const numbered = parts.map((p, i) => `(${i + 1}) ${p}`).join(" ");
  if (j.verdict === "fail" && (j.unmet ?? []).length === 0)
    return `a fail names which of the gate's own words is not met, with --unmet <n>[,<n>]: ${numbered}. A finding that is not the gate's words is data for a later stage, never a reason to throw the round out (BRIEF 5.29): pass the gate with --carry "<stage>: <the finding>", and it is a late note placed at that stage`;
  const bad = (j.unmet ?? []).filter((n) => !Number.isInteger(n) || n < 1 || n > parts.length);
  if (bad.length > 0) return `--unmet ${bad.join(",")} names no part of the gate's words, which are ${numbered}`;
  if (j.verdict === "pass" && (j.unmet ?? []).length > 0) return "a pass names no unmet part of the gate's words";
  for (const c of j.carry ?? []) {
    if (!STAGES.some((g) => g.id === c.stage)) return `--carry "${c.stage}: ..." names no stage of the graph`;
    if (c.finding.trim().length < 10) return `--carry "${c.stage}: ..." carries no finding`;
  }
  return null;
}

/** A `--carry` value: "<stage>: <finding>". */
export function parseCarry(v: string): { readonly stage: string; readonly finding: string } | null {
  const m = /^\s*([A-Z][0-9]+)\s*:\s*([\s\S]+)$/.exec(v);
  return m === null ? null : { stage: m[1]!, finding: m[2]!.trim() };
}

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

/** When this machine started, in ms. `YARD_BOOTED_AT` (an ISO time) stands in for it in a test. */
const bootedAt = (): number => {
  const env = process.env["YARD_BOOTED_AT"];
  return env !== undefined && env !== "" ? Date.parse(env) : Date.now() - uptime() * 1000;
};

/**
 * When the process of the Claude Code session this command runs under started, in ms, or null where it runs under none.
 * The table gives a process's age in whole seconds, so the start is taken a second early: a run is never called dead on
 * the rounding. `YARD_SESSION_STARTED_AT` (an ISO time) stands in for it in a test.
 */
const sessionStartedAt = (): number | null => {
  const env = process.env["YARD_SESSION_STARTED_AT"];
  if (env !== undefined && env !== "") return Date.parse(env);
  const rows = new Map(processTable().map((r) => [r.pid, r]));
  for (let p = rows.get(process.ppid); p !== undefined; p = rows.get(p.ppid)) if (/^(\S*\/)?claude(\s|$)/.test(p.command)) return Date.now() - (p.age + 1) * 1000;
  return null;
};

/** What a run that left no record is said to have stopped on, in its revive line. */
const DIED = {
  machine: "the machine was restarted under it: it left no record, and nothing of it was written since the machine started",
  session: "its session was restarted under it: it left no record, and nothing of it was written since the session started again",
} as const;

/**
 * What a run with no record died of, or null while it may be at work. This machine holds its folder, and nothing in the
 * folder was written since the machine started, so no process of it is left. Such a run writes no failed row and no
 * stopped list (the session that would have written them died too), and `advance` waited on it for ever (2026-12-15:
 * four restarts under three games' look rounds). A run lives in the process that launched it, so a run of the session
 * this command runs under is also over when nothing of it was written since that session's process started: a session
 * closed and resumed keeps its id and its folder (2026-12-21: two games' runs, the machine up all along). A run of
 * another session is not this one's to call dead by that, and neither is a run whose folder this machine does not hold.
 */
function diedOf(sessions: readonly string[], runId: string): keyof typeof DIED | null {
  if (!/^[A-Za-z0-9_.:-]+$/.test(runId)) return null;
  for (const session of sessions) {
    if (existsSync(join(session, "workflows", `${runId}.json`))) return null;
    const folder = join(session, "subagents", "workflows", runId);
    if (!existsSync(folder)) continue;
    let written: number;
    try {
      written = Math.max(...[folder, ...readdirSync(folder).map((f) => join(folder, f))].map((f) => statSync(f).mtimeMs));
    } catch {
      return null; // being written or removed: read it at the next advance
    }
    if (written < bootedAt()) return "machine";
    const started = basename(session) === process.env["CLAUDE_CODE_SESSION_ID"] ? sessionStartedAt() : null;
    return started !== null && written < started ? "session" : null;
  }
  return null;
}

/**
 * Requests across lanes (2.1) that block a stage's end: open, addressed to one of its lanes, and naming it as the stage
 * that must close them (`yard ask --assign`). An ask nobody owns blocks nothing; STATUS.md lists it.
 */
const openAsks = (dir: string, id: StageId, lanes: readonly string[]): string[] => blockingAsks(readAsks(dir), id, lanes).map((a) => `${a.id}: ${a.what}`);

// ---- a gate with no check registered: the session judges it ------------------------------------------------------

/** What `--judged` wrote for a stage's round: `judged/<stage>.r<round>.json`. */
const judgedFile = (dir: string, id: StageId, round: number): string => join(dir, "judged", `${id}.r${round}.json`);

/** The id the session's judgment is recorded under in the verdict file, as a gate of its own. */
const JUDGED_CHECK = "session.judged";

/** What STATUS.md says a stage at a gate with no check waits on. */
const JUDGE_HOLD = "the session's judgment of its gate (no check is registered)";

/**
 * The hold of a stage whose checks passed and whose end asked only for what one line states, changing no file: a
 * shrink's reason (run/guard.ts STATED_FAULTS). No round is opened: the session writes the line in the lane, and the
 * next advance reads the stage's end again on the same verdicts. The second game's slice spent round 11's whole
 * look-fix round on one such shrink, stated in a commit's subject and not as its reason (ask T7-shrink-early).
 */
const STATED_HOLD = "a line the session states: its checks passed and its end asks for a reason that changes no file";

/** Where a stated hold keeps the faults it asks the session to state, and the lane's head when it was set. */
const statedFile = (dir: string, id: StageId, round: number): string => join(dir, "results", id, `r${round}`, "stated.json");

/**
 * The hold of a stage whose checks passed or were carried and whose end was refused only for paths outside its declared
 * paths (stage.ts `outsideOnly`): ask A3-pool-draws, 2026-12-18, where the second game's pool wrote the client files
 * that draw its new cards, its end was refused on path.outside alone, and the runner opened a premise round.
 *
 * Neither round fits. A premise round sends the work back as if what it rested on were wrong, and a fix round would
 * have the stage's agents undo work the game needs (the pages that draw each new card) or widen their own lane, while
 * what is missing is a grant: a decision about which paths the game's lanes hold, which the session makes on the trunk
 * (the game's manifest, `lanes`, or the harness). So no round is opened. The stage waits at its gate alone, and the rest
 * of the run goes on (BRIEF 5.47): its work stays whole on its branch in its lane (LN384), and the trunk and its
 * playable build stand as they were (LN386). Each advance names every path no grant holds yet and the one command to
 * run once they are granted, `pnpm yard advance --game <id>`; that advance, finding them granted, takes the trunk
 * into the lane and reads the end again on the round's verdicts, with no check and no measure run again. A path the
 * stage should not have written is taken out of its branch instead, and the gate is then read again whole, as it is for
 * a grant committed in the lane rather than on the trunk (`heldEnd`: a lane changed in its files); the line says both.
 */
const OUTSIDE_HOLD = "a grant: its checks passed and its end was refused only for paths its lanes do not hold";

/** Where an outside hold keeps the paths its end was refused for, and the lane's head when it was set. */
const outsideFile = (dir: string, id: StageId, round: number): string => join(dir, "results", id, `r${round}`, "outside.json");

/**
 * The paths an outside hold names, as grants: the files under one folder of the game's own (or of one package) as that
 * folder, when there are more than one, so the second game's 30 client files read as `yard/games/delve/client/**`.
 */
export function grantsOf(paths: readonly string[], game: string): readonly string[] {
  const groups = new Map<string, string[]>();
  for (const p of paths) {
    const m = new RegExp(`^(yard/games/${game}/[^/]+|yard/packages/[^/]+)/.+`).exec(p);
    const key = m === null ? p : `${m[1]}/**`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return [...groups].map(([key, files]) => (files.length === 1 ? files[0]! : `${key} (${files.length} files)`));
}

/**
 * A judgment the session withdrew by a regate (`judged/<stage>.r<round>.withdrawn-<n>.json`): kept beside the one that
 * replaces it. The session's own judgment is a reading like any check's, and a reading found wrong is read again.
 */
const withdrawnJudged = (dir: string, id: StageId, round: number): readonly string[] =>
  existsSync(join(dir, "judged")) ? readdirSync(join(dir, "judged")).filter((f) => f.startsWith(`${id}.r${round}.withdrawn-`)).sort() : [];

function readJudged(dir: string, id: StageId, round: number): (Judged & { readonly at: string }) | null {
  const f = judgedFile(dir, id, round);
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as Judged & { at: string }) : null;
}

/** The verdict file of a gate that ran no check, with the session's judgment as its one gate. */
function withJudgment(file: VerdictFile, j: Judged, evidence: string): VerdictFile {
  const stamp = { player: "the session", difficulty: "-", acts: "-", seeds: "-", ...file.machine };
  const fault = { code: JUDGED_CHECK, path: evidence, message: `the session judged the gate failed: ${j.why}`, row: null, fix: null };
  const v: Verdict = { check: JUDGED_CHECK, state: j.verdict, examined: 1, stamp, evidence: `judged by the session, by hand: ${j.why}`, ...(j.verdict === "fail" ? { faults: [fault] } : {}) };
  // The session's judgment names gate words, never a check whose failure holds the game (LN385): one fix round, then carried.
  return { ...file, classes: { ...file.classes, [JUDGED_CHECK]: "gate" }, holds: { ...file.holds, [JUDGED_CHECK]: false }, verdicts: [v], blocking: j.verdict === "fail" ? [JUDGED_CHECK] : [] };
}

/**
 * The referee's findings in a round's result, in its three lists (run/referee.ts): those of the gate's own words (mended
 * in the round by its fixer and second reader), those of tuning with the stage each is for (filed there as late notes at
 * the stage's end), and its readings for the owner (asked on the next stop page).
 */
export function refereeLists(results: readonly unknown[]): { readonly gate: readonly string[]; readonly tuning: readonly string[]; readonly owner: readonly string[] } | null {
  const found = refereeOf(results);
  if (found === null) return null;
  return {
    gate: found.filter((f) => f.of === "gate").map((f) => f.what),
    tuning: found.filter((f) => f.of === "tuning").map((f) => `${f.stage === null ? "(no stage named) " : `${f.stage}: `}${f.what}`),
    owner: found.filter((f) => f.of === "owner").map((f) => f.what),
  };
}

function judgeLine(game: string, dir: string, id: StageId, round: number): string {
  const parts = gateParts(stageOf(id).gate);
  const results = existsSync(join(dir, "results", id, `r${round}`))
    ? readdirSync(join(dir, "results", id, `r${round}`))
        .filter((f) => /^p\d+\.json$/.test(f))
        .flatMap((f) => {
          try {
            return [JSON.parse(readFileSync(join(dir, "results", id, `r${round}`, f), "utf8")) as unknown];
          } catch {
            return [];
          }
        })
    : [];
  const ref = refereeLists(results);
  const cut = (x: string) => (x.length > 220 ? `${x.slice(0, 220)}...` : x);
  const listed = (xs: readonly string[]) => (xs.length === 0 ? " none" : xs.map((x, i) => `\n    ${i + 1}. ${cut(x)}`).join(""));
  const referee =
    ref === null
      ? "  No referee seat in this round's result."
      : `  The referee's findings of the gate's own words (its fixer and second reader took them in the round; what is not mended is the round's open item):${listed(ref.gate)}\n  The referee's findings of tuning, each filed as a late note at its stage when this stage ends:${listed(ref.tuning)}\n  The referee's readings for the owner, asked on the next stop page:${listed(ref.owner)}`;
  return [
    `judge ${id} r${round}: no check is registered for its gate. Read its result (yard/runs/${game}/results/${id}/r${round}/) against the gate's own words:`,
    ...parts.map((p, i) => `  (${i + 1}) ${p}`),
    referee,
    `  Then: pnpm yard advance --game ${game} --judged ${id}=pass --why "<what you read>" [--carry "<stage>: <a finding for the stage that does it>"]...`,
    `  or, for a fix round: pnpm yard advance --game ${game} --judged ${id}=fail --unmet <n>[,<n>] --why "<which of the gate's words is not met, and where>". A fail that names none of the gate's words is refused: a finding of tuning is carried with a pass.`,
  ].join("\n");
}

// ---- a gate read again after a fault of the harness's own ----------------------------------------------------------
//
// A stage refused at its gate by a fault of the harness (the second game's research, by the push guard's address scan;
// its story, by the loop's time on a trunk a harness unit was fixing) would otherwise spend a whole fix round with
// nothing to fix. Once the harness is fixed on the trunk, `--regate` reads the failed round's gate again: the stage is
// put back at that round's gate, with the fix round the failure opened withdrawn before it launched and its count
// given back, and the gate runs as `advance` runs it (the lane's checks, then `stage end`), with the current trunk
// merged into the lane first, so the lane's checks are the fixed ones; a round whose checks let it end and whose end
// alone said no has its end alone read again, on the round's reading of its checks. It is a `by hand` act. It is refused when the
// lane changed since that round's checkpoint, since then it would read another round's work, and when the trunk does
// not merge into the lane.

/** The one command that reads a gate again after the machine refused its end. */
const regateLine = (game: string, id: StageId, freed = "what freed the machine"): string => `pnpm yard advance --game ${game} --regate ${id} --why "<${freed}>"`;

/** What a regate after a process no stage started says was done. */
const PROCESS_FREED = "what stopped the process";

/** What frees a stage the machine holds at its gate, by its hold, and the one command that reads the gate again. */
function regateWhen(game: string, id: StageId, hold: string | null): string {
  switch (hold) {
    case RECORDS_HOLD:
      return `Once the records can be made: ${regateLine(game, id, "what mended the records")}`;
    case PROCESS_HOLD:
      return `Once that process is stopped: ${regateLine(game, id, PROCESS_FREED)}`;
    case HARNESS_HOLD:
      return `Once the harness reads it: ${regateLine(game, id, "what mended the harness")}`;
    case TEST_HOLD:
      return `Once the trunk mends the test: ${regateLine(game, id, "what mended the test")}`;
    case STUCK_HOLD:
    case MEASURES_FAILED_HOLD:
      return `Once the measure is mended: ${regateLine(game, id, "what mended the measure")}`;
    default:
      return `Once the machine is free: ${regateLine(game, id)}`;
  }
}

/** `--regate <stage> --why "<what was fixed in the harness>"`. */
export type Regate = { readonly stage: StageId; readonly why: string };

type Regated = { readonly round: number; readonly why: string; readonly at: string; readonly trunk: string };

const regatedFile = (dir: string, id: StageId): string => join(dir, "regated", `${id}.json`);
const readRegated = (dir: string, id: StageId): readonly Regated[] => (existsSync(regatedFile(dir, id)) ? (JSON.parse(readFileSync(regatedFile(dir, id), "utf8")) as Regated[]) : []);

/** The lane's head once a round's gate committed what the round left: what a regate holds the lane to. */
const checkpointFile = (dir: string, id: StageId, round: number): string => join(dir, "results", id, `r${round}`, "checkpoint.json");

/** A transition whose rows' keys carry a tag, so a round's gate read again is journaled again, not dropped as a replay. */
class Again extends Tx {
  readonly tag: string;
  constructor(at: string, tag: string) {
    super(at);
    this.tag = tag;
  }
  override log(...a: Parameters<Tx["log"]>): void {
    super.log(a[0], `${a[1]}|${this.tag}`, a[2]);
  }
  override decide(...a: Parameters<Tx["decide"]>): void {
    super.decide(a[0], a[1], a[2], a[3], a[4], a[5], `${a[6]}|${this.tag}`);
  }
}

/**
 * Puts a stage back at its last failed gate and gates it again. Throws, changing nothing, when the stage is not at the
 * fix round its last gate opened, that round has launched, the failure opened a round that is neither a fix round nor
 * the premise attack that stood in for one, or the
 * lane changed since the round's checkpoint. A second run with the same reason does nothing. Returns a report line.
 */
async function regate(o: AdvanceOptions, dir: string, run: RunConfig, s: RunState, journal: readonly JournalRow[], commit: (t: Tx) => void, r: Regate, lineOf: (check: string) => Line): Promise<string | null> {
  const id = r.stage;
  const st = s.stages[id];
  if (st === undefined) throw new Error(`--regate ${id}: no such stage`);
  const record = readRegated(dir, id);
  if (record.some((x) => x.why === r.why)) return null; // read again for this reason already: the line was run twice
  // Its gate did not fail: its end waits on a grant, and the advance after it reads the end again (OUTSIDE_HOLD).
  if (st.status === "gating" && st.hold === OUTSIDE_HOLD) throw new Error(`--regate ${id}: ${outsideLine(o, dir, id, st.round) ?? `${id} waits on a grant of the paths its end was refused for`}`);
  // A stage the machine's halt keeps at its gate, or the machine holds there (state.ts `atGate`), whether or not the
  // run's one halt still names it: no fix round was opened, so none is given back.
  const named = s.halt?.reason === "machine" && s.halt.stage === id;
  // A stage that waits on its gate's measures (MEASURES_HOLD) is read again too, once the job's process is gone: a job
  // that ended with no result is started again by the next advance on the lane's own tree, which holds no mend the
  // trunk has since taken (the fifth game's T5, 2026-12-16: a job placed on a machine slowed from outside was stopped at
  // its wall budget, the mend was on the trunk, and the regate was refused). While the job lives nothing moves under it.
  const making = st.status === "gating" && st.hold === MEASURES_HOLD ? readJobPlan(gateJobPlanFile(dir, id, st.round)) : null;
  if (making !== null && jobAlive(making)) throw new Error(`--regate ${id}: its gate's measures are being made by a job (process ${making.pid}); a regate starts the job again on the trunk once that one has ended. ${waitLine(o.game)}`);
  const ended = st.status === "gating" && st.hold === MEASURES_HOLD;
  const machine = named || ended || (st.status === "gating" && atGate(st.hold));
  const g = stageOf(id);
  const L = st.loop;
  let round: number;
  if (machine) {
    if (st.status !== "gating" || !(ended || atGate(st.hold))) throw new Error(`--regate ${id}: the machine's halt names ${id}, which is ${st.status}, not held at its gate`);
    round = st.round;
  } else {
    const gates = journal.filter((x) => x.event === "gate" && x.stage === id && x.key.startsWith(`gate|${id}|r`));
    const last = gates[gates.length - 1];
    if (last === undefined) throw new Error(`--regate ${id}: ${id} has not been gated`);
    round = Number(last.round);
    // A round also fails with every check green, when an open item's fields name what is not there (state.ts
    // placeOpen): that reading is the harness's too, and is read again once the harness is fixed (the third game's
    // slice, 2026-12-11: a regate was refused as "did not fail" while a fix round stood open on such an item).
    const misnamed = journal.some((x) => x.key === `round|${id}|r${round + 1}` && typeof x["why"] === "string" && x["why"].startsWith("open items name what is not there"));
    // A band round opened on a band whose faults were the harness's reading (harness unit HW, gap 1: the third game's
    // T5 was offered round 7 for content.counts-explained, whose two faults were the counts reading's own) is given back
    // the same way, once the harness is mended: its band read again may pass.
    const bandOpened = st.role === "band" && L.band > 0 && Array.isArray(last["bands"]) && last["bands"].length > 0 && journal.some((x) => x.key === `round|${id}|r${round + 1}` && x["role"] === "band");
    // A gate that failed only on what does not hold the game (LN385) failed too: its one fix round is given back the same way.
    const failedAt = [...(Array.isArray(last["blocking"]) ? (last["blocking"] as string[]) : []), ...(Array.isArray(last["soft"]) ? (last["soft"] as string[]) : [])];
    if (failedAt.length === 0 && !misnamed && !bandOpened) throw new Error(`--regate ${id}: its last gate, round ${round}, did not fail`);
    if (st.round !== round + 1 || !(st.status === "pending" || st.status === "ready") || st.run !== null)
      throw new Error(`--regate ${id}: ${id} is ${st.status} at round ${st.round}; a regate reads again the round a failed gate closed (round ${round}), before the fix round it opened is launched`);
    // The rung a failure opened, or the revise that stood in for fresh drafts (run/state.ts `fixLoop`).
    // A premise round stands in for the fix round where the stage is over its plan in agent-hours or past its fix
    // ladder (state.ts `premiseRound`): the same failed gate opened it, so it is given back the same way (the third
    // game's slice, 2026-12-12: round 5 failed on one check whose two faults were the measure's own, both mended on
    // the trunk, and the regate was refused because the round the failure opened was a premise attack).
    const premise = st.role === "premise" && L.premise;
    if (!premise && !bandOpened && !(L.fix > 0 && (g.fix[L.fix - 1] === st.role || (FRESH_DRAFTS.has(g.fix[L.fix - 1]!) && g.fix.includes(st.role))))) throw new Error(`--regate ${id}: round ${round}'s gate opened a ${st.role} round, not a fix round or a band round; only those are given back`);
  }
  if (g.lanes.length > 0) {
    const a = { repo: o.repo, game: o.game, stage: id };
    if (laneStateOf(a) !== "held") throw new Error(`--regate ${id}: ${id} holds no lane, so round ${round}'s work is not where its gate read it`);
    const f = checkpointFile(dir, id, round);
    if (!existsSync(f)) throw new Error(`--regate ${id}: round ${round}'s checkpoint is not recorded (results/${id}/r${round}/checkpoint.json), so the lane cannot be held to it`);
    const changed = changedSince(a, (JSON.parse(readFileSync(f, "utf8")) as { commit: string }).commit);
    if (changed.length > 0) throw new Error(`--regate ${id}: the lane changed since round ${round}'s checkpoint, so its gate would read other work: ${changed.join("; ")}`);
    // The gate runs the lane's own checks, and the fix is on the trunk: the lane takes the trunk first, as its end
    // would, or a fix to a check is read again on the lane's old check.
    const m = await trunkIntoHeld(a);
    if (m.kind === "conflict") throw new Error(`--regate ${id}: ${m.fault.message} (${m.fault.path})`);
    if (m.kind === "waits") throw new Error(`--regate ${id}: the trunk was not merged into the lane: ${m.reasons.join("; ")}`);
  }
  // A round whose checks let the stage end, and whose end alone said no, has only its end read again, on the reading of
  // its checks the round made (`kept`): the round's gate was blocked by its end alone (`endAlone`, below), or the end
  // was refused for a process no stage started or a test that is not the game's, which hold the stage at the round's
  // gate before any refusal is written (`machineRefused`). A measured gate is measured in full once, and its end does not send it through its
  // measures again (BRIEF 5.46, LN377). Read whole, the regate did whenever the trunk it merged had moved the rules' or
  // the players' code that the measures' key rests on (jobs/gate.ts `measuresStamp`), with no check to read again: the
  // second game's A3, 2026-12-18, refused at its end on path.outside alone, was granted the paths on the trunk and
  // regated, and measured for six hours under a new key, since another game's stage had merged a flagged search change.
  // A round that failed on a check is still read whole: its mend is the trunk's check, and the job keeps its measures
  // where the key stands and makes them again where the trunk moved what they rest on, as each check holds them to the
  // tree it reads (checks/content/lab-result.ts).
  //
  // That the end alone said no is read from the regated round's own gate row, which names every check that blocked it,
  // and then from the verdict file, which must hold that end's refusal. The file is the stage's, written by its last
  // `yard check`, not the round's: a later round whose check could not run (code 2: killed, hung, a lane's disk, a
  // manifest it could not read) writes none, and an earlier round's file, its end's refusal in it, was read as the later
  // round's checks, which never ran (the review of A3-pool-draws, 2026-12-18).
  const lastGate = journal.filter((x) => x.event === "gate" && x.stage === id && x.key.startsWith(`gate|${id}|r`)).at(-1);
  const blockedBy = Array.isArray(lastGate?.["blocking"]) ? (lastGate["blocking"] as string[]) : [];
  const vfile = join(dir, "verdicts", `${id}.json`);
  const endAlone = blockedBy.length === 1 && blockedBy[0] === STAGE_END_CHECK && existsSync(vfile) && endRefusedIn(JSON.parse(readFileSync(vfile, "utf8")) as VerdictFile);
  const kept = g.lanes.length > 0 && (machine ? st.hold === PROCESS_HOLD || st.hold === TEST_HOLD : endAlone);
  const read = kept ? "end again, on the reading of its checks it made," : "gate again";

  const n = record.length + 1;
  const trunk = trunkHead(o);
  const t = new Tx(o.now);
  // The gate's one failure was the session's own judgment (no check is registered): reading the gate again would read
  // the same judgment and fail as before, and the stage would go on to a round the session no longer asks for (the
  // third game's mechanic, 2026-12-10: a third fail opened five new drafts over a judgment the session had taken back).
  // The judgment is withdrawn, kept beside the one that replaces it, and the gate waits for the session again.
  const failed = [...(Array.isArray(lastGate?.["blocking"]) ? (lastGate["blocking"] as string[]) : []), ...(Array.isArray(lastGate?.["soft"]) ? (lastGate["soft"] as string[]) : [])];
  const judgedAlone = !machine && failed.length === 1 && failed[0] === JUDGED_CHECK;
  // Only a judgment of fail is taken back: a gate the session passed and the stage's end then refused is read again
  // with its judgment standing.
  if (judgedAlone && readJudged(dir, id, round)?.verdict === "fail")
    renameSync(judgedFile(dir, id, round), join(dir, "judged", `${id}.r${round}.withdrawn-${withdrawnJudged(dir, id, round).length + 1}.json`));
  if (machine) {
    // The halt is lifted and the gate read again: the work was never at fault, and its round is still its own. A halt
    // that names another stage stays.
    st.hold = null;
    if (named) s.halt = null;
    t.log("resume", `resume|machine|${id}|r${round}|${n}`, { stage: id, round, said: r.why });
    t.log("by hand", `by-hand|regate|${id}|r${round}|${n}`, { stage: id, round, what: `read ${id}'s round ${round} ${read} at the trunk ${trunk.slice(0, 12)}, after the machine's halt and with no round spent: ${r.why}` });
    t.decide(id, "runner", `Read ${id}'s round ${round} gate again by hand, after the machine refused its end: ${r.why}`, "a fix round of the stage's own", relative(dir, regatedFile(dir, id)), "resume the halt instead: advance --resume", `regate|${id}|r${round}|${n}`);
  }
  // Back to round `round`'s gate; the fix round its failure opened is withdrawn, and its count given back.
  else {
  const opened = journal.find((x) => x.key === `round|${id}|r${round}`);
  const role = round === 1 || typeof opened?.["role"] !== "string" ? "first" : opened["role"];
  if (st.role === "premise" && L.premise) {
    // The premise attack is withdrawn unspent: the stage is as it was at the gate, its cost due again where that
    // was the cause, so a gate that fails again opens it once more.
    const cause = journal.find((x) => x.key === `premise|${id}|r${round + 1}`)?.["cause"];
    L.premise = false;
    if (typeof cause === "string" && cause.includes("agent-hours")) L.cost = "due";
  } else if (st.role === "band") L.band -= 1;
  else L.fix -= 1;
  st.round = round;
  st.role = role;
  st.why = round === 1 || typeof opened?.["why"] !== "string" ? "its first round" : opened["why"];
  st.work = workFor(id, role);
  st.part = st.work.length - 1;
  st.status = "gating";
  st.run = null;
  st.started = journal.find((x) => x.event === "started" && x.stage === id && x.round === round)?.at ?? o.now;
  st.progress = o.now;
  st.merged = null;
  st.outcome = null;
  st.revive = null;
  st.after = null;
  st.hold = null;
  t.log("by hand", `by-hand|regate|${id}|r${round}|${n}`, { stage: id, round, what: `read ${id}'s round ${round} ${read} at the trunk ${trunk.slice(0, 12)}, without spending a round of its ceiling (round ${round + 1}, which that gate opened, was not launched and is withdrawn): ${r.why}` });
  t.decide(id, "runner", `Read ${id}'s failed round ${round} gate again by hand, after a fix to the harness: ${r.why}`, "a fix round of the stage's own", relative(dir, regatedFile(dir, id)), "let the fix round run: advance without --regate", `regate|${id}|r${round}|${n}`);
  }
  mkdirSync(join(dir, "regated"), { recursive: true });
  writeFileSync(regatedFile(dir, id), `${JSON.stringify([...record, { round, why: r.why, at: o.now, trunk }], null, 2)}\n`);
  commit(t);

  // The first reading's logs are kept beside the second's; a reading of the end alone keeps the checks' log where it is.
  const roundDir = join(dir, "results", id, `r${round}`);
  const before = join(roundDir, `before-regate-${n}`);
  for (const f of kept ? ["stage-end.log"] : ["gate.log", "stage-end.log"]) if (existsSync(join(roundDir, f))) {
    mkdirSync(before, { recursive: true });
    renameSync(join(roundDir, f), join(before, f));
  }
  const again = new Again(o.now, `regate${n}`);
  await gate(o, dir, run, s, again, id, lineOf, kept);
  commit(again);
  const after = s.stages[id]!;
  if (after.status === "done") return `regated ${id}: round ${round}'s gate read again (${r.why}); ${id} is done (${after.outcome}), with no round spent`;
  if (heldAtGate(after)) return `regated ${id}: round ${round}'s gate read again (${r.why}), and the machine refused its end again; ${haltsRun(s) ? "the run is halted" : `${id} holds at its gate, and the rest of the run goes on`}`;
  if (after.status === "gating" && after.hold === MACHINE_HOLD) return `regated ${id}: round ${round}'s gate read again (${r.why}), and the machine refused its end again; it holds at its gate, and the next advance reads its end again by itself, with no round spent`;
  if (after.status === "gating" && after.hold === JUDGE_HOLD) return `regated ${id}: the session's judgment of round ${round}'s gate is withdrawn (${r.why}); the gate waits for the session's judgment again, with no round spent`;
  if (after.status === "gating" && after.hold === MEASURES_HOLD) return `regated ${id}: round ${round}'s gate is read again (${r.why}); its measures run first as a job in its lane, and its checks run at the first advance after the job ends, with no round spent. ${waitLine(o.game)}`;
  if (after.status === "gating" && after.hold === ASKS_HOLD) return `regated ${id}: round ${round}'s gate read again (${r.why}); its failing bands wait on asks to the harness, so it holds at its gate with no round spent`;
  // Held at its end with no round opened: the line advance prints for the hold follows this one, and says what to do.
  if (after.status === "gating" && after.hold === OUTSIDE_HOLD) return `regated ${id}: round ${round}'s gate read again (${r.why}); its checks passed or were carried, and its end was refused only for paths its lanes do not hold, so no round is opened: it waits at its gate on their grant, with no round spent. The line below names each path and the one command to run once they are granted`;
  if (after.status === "gating" && after.hold === STATED_HOLD) return `regated ${id}: round ${round}'s gate read again (${r.why}); its checks passed, and its end asks only for what one line states, so no round is opened: it waits at its gate for that line, with no round spent. The line below names it`;
  return `regated ${id}: round ${round}'s gate read again (${r.why}) and failed again; round ${after.round} (${after.role}) follows`;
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

// ---- lanes (DESIGN 2.3) -------------------------------------------------------------------------------------------

/** Stages that hold their lane: a lane runs one stage at a time (run/state.ts's readyStages). */
const BUSY = new Set(["ready", "running", "gating"]);

/**
 * What the run folder may say about a folder on this machine: the trunk's checkout, the lanes, the runs folder and
 * the home folder by name, never by path. The run folder is tracked, and the repository is public.
 */
function scrubber(o: AdvanceOptions): (text: string) => string {
  const named: [string, string][] = [];
  const add = (path: string, name: string) => {
    named.push([path, name]);
    if (existsSync(path)) named.push([realpathSync(path), name]);
  };
  try {
    const c = readConfig(o.repo);
    for (const r of everyLane(o.repo)) add(r.worktree, `<${r.game === o.game ? "the" : `${r.game}'s`} ${r.lane} lane>`);
    for (const x of spares(o.repo)) add(x.worktree, `<a spare ${x.lane} lane>`);
    add(c.folder, "<the lanes' folder>");
  } catch {
    // no lanes on this machine yet
  }
  add(join(o.runs, o.game), "run");
  add(o.repo, "<the trunk's checkout>");
  add(homedir(), "~");
  named.sort((a, b) => b[0].length - a[0].length);
  return (text) => named.reduce((t, [path, name]) => (path.length > 1 ? t.split(path).join(name) : t), text);
}

/** Whether the gate of a lane reads the lane's own harness: yes, unless advance was given another (`--harness`). */
const ownHarness = (o: AdvanceOptions): boolean => resolve(o.harness) === resolve(HARNESS);

/**
 * Gives a ready stage its lanes (`stage start`). A stage of this run that holds one but no longer runs (a step back
 * reopened it, or it waits for a renewed certificate) is parked first: its work stays on its branch, and its next
 * start resumes it. What was done is not printed, so a second advance prints the same; the lanes say it (STATUS.md's
 * lanes line, `yard stage lanes`). Lines say why a stage cannot start, the same each time until something changes.
 */
function startInLane(o: AdvanceOptions, s: RunState, id: StageId): { readonly ok: boolean; readonly folder: string | null; readonly lines: readonly string[] } {
  const a = { repo: o.repo, game: o.game, stage: id, now: o.now };
  const said = (faults: readonly { code: string; path: string; message: string }[]) => faults.map((f) => `  ${f.code} ${f.path}: ${f.message}`);
  try {
    for (const lane of stageOf(id).lanes) {
      const rec = readRecord(o.repo, o.game, lane);
      if (rec === null || rec.state !== "held" || rec.stage === id) continue;
      const holder = s.stages[rec.stage];
      if (holder === undefined || BUSY.has(holder.status)) continue; // not this run's to move: stage start says who holds it
      const p = parkStage({ ...a, stage: rec.stage });
      if (!p.ok) return { ok: false, folder: null, lines: [`${id} cannot start in its lane:`, ...p.lines, ...said(p.faults)] };
    }
    const r = startStage(a);
    if (!r.ok) return { ok: false, folder: null, lines: [`${id} cannot start in its lane:`, ...said(r.faults)] };
    return { ok: true, folder: r.worktree, lines: [] };
  } catch (e) {
    return { ok: false, folder: null, lines: [`${id} cannot start in its lane: ${e instanceof Error ? e.message : String(e)}`] };
  }
}

/**
 * Before a launch's brief is written, the stage's lane takes the trunk (`trunkIntoHeld`), so each round runs the
 * harness the trunk holds now: a fix on the trunk reaches the stage's own job and checks with no merge by hand (the
 * second game's style stage needed three, 2026-12-08). A lane holding the uncommitted work of the round in flight is not
 * touched: the launch goes out on the lane as it is, its line says so, and the round's gate commits that work and then
 * takes the trunk. A merge that conflicts is undone and the stage does not launch; its line names the files. The lines
 * are the same each advance until something changes; a merge is a journal row, not a line.
 */
async function trunkAtLaunch(o: AdvanceOptions, t: Tx, id: StageId, round: number, part: number): Promise<{ readonly ok: boolean; readonly lines: readonly string[] }> {
  const m: TrunkIn = await trunkIntoHeld({ repo: o.repo, game: o.game, stage: id });
  switch (m.kind) {
    case "current":
      return { ok: true, lines: [] };
    case "merged":
      // Keyed by the launch, not the commit: a killed advance's rerun and an unbroken run write the same journal keys.
      t.log("trunk", `trunk|${id}|r${round}|p${part}|launch`, { stage: id, round, part, when: "launch", from: m.from, to: m.to });
      return { ok: true, lines: [] };
    case "waits": {
      const shown = m.reasons.slice(0, 3).join("; ") + (m.reasons.length > 3 ? `; and ${m.reasons.length - 3} more` : "");
      return { ok: true, lines: [`${id} r${round} launches without the trunk merged into its lane (${shown}): it runs on the harness its lane holds, and its gate takes the trunk once it has committed the round's work`] };
    }
    case "conflict":
      return {
        ok: false,
        lines: [
          `${id} does not launch: merging the trunk into its lane conflicts in ${m.fault.path}; the merge was undone and the lane is as it was. Merge it by hand in the lane (\`pnpm yard stage where ${id} --game ${o.game}\`) with the subject "merge(${o.game} ${id}): the trunk into the lane", then run advance again.`,
        ],
      };
  }
}

/** The trunk's commit where advance runs, which a stage with no lane closes on. */
const trunkHead = (o: AdvanceOptions): string => sha(o.repo, "HEAD") ?? "unknown";

// ---- briefs, pages, STATUS.md --------------------------------------------------------------------------------------

/** The runner's part of a stop page: the grade first, what is open, what was decided, what was not measured. N5 renders the whole page. */
export function writePage(dir: string, s: RunState, n: StopNo): string {
  const folder = join(dir, "stops", `${n}`);
  mkdirSync(folder, { recursive: true });
  const grade = gradeOf(s);
  const open = STAGES.flatMap((g) => {
    const l = s.stages[g.id]!.listed;
    // An advisory's lines under it, from its stage's verdict file: the list is what the stop shows, not its count.
    const lists = l.advisories.length ? advisoryListsOf(dir, g.id) : new Map<string, readonly string[]>();
    const advisory = (a: string) => [`- ${g.id} advisory: ${a}`, ...(lists.get(a.split(" ")[0]!) ?? []).map((line) => `  - ${line}`)];
    const st = s.stages[g.id]!;
    const held = st.status === "gating" && st.hold === ASKS_HOLD && st.waitsOn ? [`- ${asksWaitLine(g.id, st.waitsOn, stillOpen(dir, st.waitsOn.asks), s.game)}`] : [];
    const backs = (st.backs ?? []).filter((x) => x.closed === null).map((x) => `- ${g.id} ${backLine(s.game, x)}`);
    return [...held, ...backs, ...l.bands.map((b) => `- ${g.id} band ${b}`), ...l.defects.map((d) => `- ${g.id} defect: ${d}`), ...l.pictures.map((p) => `- ${g.id} picture ${p}`), ...l.advisories.flatMap(advisory)];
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
    ...(open.length ? open : ["- nothing"]),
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

/** Who holds each lane, by name: STATUS.md is tracked, so no folder is named. */
function lanesLine(o: AdvanceOptions): string {
  try {
    readConfig(o.repo);
  } catch {
    return "Lanes: none on this machine yet (`pnpm yard stage lanes --make <folder>`).";
  }
  // The game's own lanes: no other game's stage holds one (lanes.ts).
  return `Lanes: ${LANES.map((l) => {
    const r = readRecord(o.repo, o.game, l);
    return r === null ? `${l} not made yet` : r.state === "held" ? `${l} held by ${r.stage}` : `${l} free`;
  }).join(", ")}.`;
}

/**
 * The open asks no stage of the game closes: those to the harness (a harness unit answers them; they never block a
 * game's stage), and those to a lane with no stage named yet (they block nothing until `yard ask --assign` names one).
 */
function asksPart(dir: string): string[] {
  const asks = readAsks(dir);
  const harness = harnessAsks(asks);
  const unowned = unownedAsks(asks);
  const named = asks.filter((a) => a.status === "open" && a.stage !== undefined);
  const owner = ownerAsks(asks);
  if (harness.length + unowned.length + named.length + owner.length === 0) return [];
  const line = (a: Parameters<typeof askLine>[0]) => `- ${askLine(a).replace(/\s+/g, " ").slice(0, 200)}`;
  return [
    `## Open asks: ${harness.length} to the harness, ${named.length} a stage must close, ${unowned.length} with no stage named, ${owner.length} to the owner`,
    "",
    ...(owner.length ? ["To the owner (they block no stage; the next stop page asks each among its questions):", ...owner.map(line), ""] : []),
    ...(harness.length ? ["To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):", ...harness.map(line), ""] : []),
    ...(named.length ? ["A stage must close (each blocks that stage's end):", ...named.map(line), ""] : []),
    ...(unowned.length ? ["To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):", ...unowned.map(line), ""] : []),
  ];
}

/** The measures running for the game, each with where it stands (run/progress.ts); nothing when none runs. */
function measuresPart(dir: string, s: RunState, now: string): string[] {
  const lines = measuresNow(dir, watchedOf(dir, s.stages, MEASURES_HOLD), now);
  return lines.length === 0 ? [] : ["## Measures running", "", ...lines, ""];
}

/** How each measured gate was measured (LN377), and what every stage carried and each step back carried, open (LN385, LN384). */
function measuredPart(s: RunState): string[] {
  const lines = measuredLines(s);
  const carried = carriedLines(s);
  return [...(lines.length === 0 ? [] : ["## Measured gates", "", ...lines, ""]), ...(carried.length === 0 ? [] : ["## Carried, open: what a stage passed with, and the step backs the runner did not take", "", ...carried, ""])];
}

/**
 * A stage's row's word on what it passed with and what the runner did not send back (LN384, LN385): each step back it
 * carried, still open, and the checks it carried; and a result it still owes, while a round at work follows a change.
 */
export function openCell(st: RunState["stages"][string]): string {
  const backs = (st.backs ?? []).filter((b) => b.closed === null).map((b) => `would have sent the game back to ${b.to} (${b.cause === "asked" ? "asked" : "flat game"}): an ask on the next stop page`);
  // What this loop carried (from its first reading on), named while a failure that holds keeps the stage in rounds.
  const carried = (st.carried ?? []).filter((c) => c.round >= (st.loop.read ?? st.round) || st.status === "done");
  const checks = carried.length === 0 ? [] : [`carried ${carried.map((c) => `${c.check} to ${c.to ?? "the page"}`).join(", ")}`];
  const follow = st.follow ? [`follows what changed before it once round ${st.follow.round} is read`] : [];
  return [...backs, ...checks, ...follow].join("; ");
}

function writeStatus(dir: string, run: RunConfig, s: RunState, journal: readonly JournalRow[], now: string, standing: Standing, lanes: string, play: string): void {
  const grade = gradeOf(s);
  const flagAt = LIMITS["agent.stage-flagged"].value;
  const rows = STAGES.map((g) => {
    const st = s.stages[g.id]!;
    const age = st.status === "running" || st.status === "gating" ? hours(st.started, now) : 0;
    const flag = st.status === "running" && age >= flagAt ? ` (over ${flagAt} h)` : "";
    const w = st.hold === ASKS_HOLD ? st.waitsOn ?? null : null;
    const waits = st.revive ? `revive ${st.revive.run}` : st.after ? `${st.after} first` : w !== null ? `the harness: ${stillOpen(dir, w.asks).join(", ") || "every ask answered, read again at the next advance"} (${w.bands.join(", ")})` : st.hold ?? "";
    return `| ${g.id} | ${st.status}${st.outcome ? `, ${st.outcome}` : ""} | ${st.round} | ${st.role} | ${age > 0 ? h1(age) + flag : ""} | ${waits} | ${openCell(st).replace(/\|/g, "/")} | ${lastNotesLine(dir, g.id).replace(/\|/g, "/")} |`;
  });
  const phaseBudget = LIMITS["phase.hours"].value;
  const nextStop = ([1, 2, 3] as const).find((n) => s.stops[`${n}`].left === null);
  const phaseStart = nextStop === undefined ? null : s.phases[PHASES[nextStop - 1]!].started;
  const expected = nextStop !== undefined && run.stops.includes(nextStop) && phaseStart !== null ? new Date(Date.parse(phaseStart) + phaseBudget[nextStop - 1]! * 3_600_000).toISOString() : null;
  const text = [
    `# ${run.game}: ${standing}`,
    "",
    play,
    "",
    `Grade so far: ${grade.grade}${grade.why.length ? ` (${grade.why.join("; ")})` : ""}`,
    ...(s.halt ? ["", `${haltsRun(s) ? "HALTED" : "HELD"}: ${s.halt.message}`] : []),
    `Stops: ${run.stops.length ? run.stops.join(", ") : "none"}. ${nextStop === undefined ? "Every stop passed." : `Next: stop ${nextStop}${expected ? `, expected by ${expected}` : ""}.`}`,
    run.restartJob
      ? "Restart job: installed."
      : "Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.",
    `Bill: ${billLines(billOf(journal, run.plan)).join("; ")}`,
    "Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.",
    `First run: ${STAGES.filter((g) => s.stages[g.id]!.firstRun).length} stages have never completed under the harness.`,
    notesStatusLine(dir, journal),
    lanes,
    "",
    "| Stage | Status | Round | Role | Age | Waits on | Open, carried | Last notes line |",
    "|---|---|---|---|---|---|---|---|",
    ...rows,
    "",
    ...measuresPart(dir, s, now),
    ...measuredPart(s),
    ...asksPart(dir),
  ].join("\n");
  writeFileSync(join(dir, "STATUS.md"), text);
}

// ---- advance --------------------------------------------------------------------------------------------------------

export async function advance(o: AdvanceOptions): Promise<AdvanceOut> {
  if (typeof o.repo !== "string") throw new Error("advance needs the repository whose lanes the stages run in (`repo`)");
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

  // A stage the graph gave new work since the run began takes it before its first round (state.ts freshWork).
  {
    const t = tx();
    if (freshWork(s, t).length > 0) commit(t);
  }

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

  for (const j of o.judged ?? []) {
    const st = s.stages[j.stage];
    if (st === undefined) throw new Error(`--judged ${j.stage}: no such stage`);
    const file = judgedFile(dir, j.stage, st.round);
    if (existsSync(file)) continue; // judged already: the session ran this line twice
    if (st.status !== "gating" || st.hold !== JUDGE_HOLD) throw new Error(`--judged ${j.stage}: ${j.stage} is ${st.status}, not waiting for a judgment at its gate`);
    const refused = judgedRefusal(j);
    if (refused !== null) throw new Error(`--judged ${j.stage}=${j.verdict}: ${refused}`);
    // Each finding carried forward is a late note placed at the stage that does it, written before the judgment, so a
    // judgment on the record has its notes (a killed advance writes them again only if the judgment is not written).
    const carried = (j.carry ?? []).map((c) => {
      const flat = (x: string) => x.replace(/\s+/g, " ").trim();
      const again = readLateNotes(dir).find((n) => n.by === "maintainer" && n.placed === c.stage && flat(n.rule) === flat(c.finding));
      const row = again ?? appendLateNote(dir, o.game, { at: o.now, by: "maintainer", rule: c.finding, quote: null, mark: null, binding: null, placed: c.stage });
      return { stage: c.stage, finding: c.finding, note: row.id };
    });
    mkdirSync(join(dir, "judged"), { recursive: true });
    writeFileSync(file, `${JSON.stringify({ ...j, ...(carried.length > 0 ? { carry: carried } : {}), at: o.now }, null, 2)}\n`);
    const t = tx();
    // A judgment made after one was withdrawn by a regate has rows of its own: both readings stay on the record.
    const again = withdrawnJudged(dir, j.stage, st.round).length;
    const nth = again === 0 ? "" : `|again${again}`;
    const parts = gateParts(stageOf(j.stage).gate);
    const unmet = (j.unmet ?? []).map((n) => `(${n}) ${parts[n - 1]}`).join("; ");
    const carriedSaid = carried.length === 0 ? "" : `; carried forward as late notes: ${carried.map((c) => `${c.note} at ${c.stage}`).join(", ")}`;
    t.log("by hand", `by-hand|judged|${j.stage}|r${st.round}${nth}`, { stage: j.stage, round: st.round, what: `judged ${j.stage}'s gate ${j.verdict}, with no check registered: ${j.why}${unmet === "" ? "" : `; the gate's words not met: ${unmet}`}${carriedSaid}` });
    t.decide(j.stage, "runner", `Judged ${j.stage}'s gate ${j.verdict} by hand, with no check registered: ${j.why}`, "a registered check's verdict", relative(dir, file), "register a check for the stage, and reopen the stage", `judged|${j.stage}|r${st.round}${nth}`);
    commit(t);
  }

  for (const [id, runId] of o.launched) {
    const st = s.stages[id];
    if (st === undefined) throw new Error(`--launched ${id}: no such stage`);
    // Recorded already: the session ran this line twice.
    if ((st.run === runId && st.status === "running") || journal.some((r) => r.event === "started" && r.stage === id && r["run"] === runId && runId !== "job")) continue;
    const okRevive = st.status === "running" && st.revive !== null;
    // `=job` records a job's launch and no other: a workflow round recorded as a job has no run to read its return
    // from, and waits for ever (the second game's style, round 5, 2026-12-10).
    const work = st.work[st.part];
    if (runId === "job" && work !== "job") throw new Error(`--launched ${id}=job: ${id}'s part is ${work === undefined ? "not a job" : `a ${work}`}, launched as a workflow: give its run id`);
    // And a job's part is no workflow's: the runner starts it on `=job` (job-start.ts).
    if (runId !== "job" && work === "job" && st.status === "ready") throw new Error(`--launched ${id}=${runId}: ${id}'s part is a job, which the runner starts and waits for: --launched ${id}=job`);
    // A round so recorded before that refusal existed takes its workflow's run id in the wrong record's place.
    const mistaken = st.status === "running" && st.run === "job" && work !== "job";
    if (st.status !== "ready" && !okRevive && !mistaken) throw new Error(`--launched ${id}=${runId}: ${id} is ${st.status}, not ready${st.revive ? "" : " and not waiting on a revive"}`);
    const t = tx();
    if (mistaken) t.log("by hand", `by-hand|launched|${id}|r${st.round}|p${st.part}|${runId}`, { stage: id, round: st.round, what: `${id}'s ${work} round was recorded as a job; its workflow's run ${runId} replaces that record` });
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

  const regated = o.regate ? await regate(o, dir, run, s, journal, commit, o.regate, await lineReader()) : null;

  // A machine's halt for one stage's gate holds that stage alone: the rest of the run goes on (state.ts `haltsRun`).
  for (let pass = 0; pass < 10_000 && !haltsRun(s); pass++) {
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
      if (work === "job") {
        // A job the runner started is read only once its process is gone (job-start.ts; L83); one that ended with no
        // result is launched again, and continues from its chunks.
        const planFile = jobPlanFile(dir, g.id, st.round, st.part);
        const plan = readJobPlan(planFile);
        const halt = existsSync(file) ? jobHaltOf(file) : null;
        let standing = jobStanding(plan, existsSync(file), jobAlive, halt !== null);
        if (standing === "finishing" && (await waitGone(plan!, 15_000))) standing = halt !== null ? "halted" : "done";
        if (standing === "running" || standing === "finishing") continue;
        if (standing === "halted") {
          // The machine stopped the job short (its slots, its disk): its result holds no measure and is no result of
          // the part. It goes, its chunks stay, and the job is launched again once the machine has room.
          const t = tx();
          rmSync(file, { force: true });
          forgetJob(planFile);
          st.status = "ready";
          st.run = null;
          t.log("ready", `job-halted|${g.id}|r${st.round}|p${st.part}|${t.at}`, { stage: g.id, round: st.round, part: st.part, work, role: st.role, what: `the machine halted the job before its last chunk (${halt!.message}); it keeps the chunks it made and is launched again once the machine has room` });
          commit(t);
          moved = true;
          continue;
        }
        if (standing === "ended with no result") {
          const t = tx();
          forgetJob(planFile);
          st.status = "ready";
          st.run = null;
          t.log("ready", `job-ended|${g.id}|r${st.round}|p${st.part}|${plan!.pid}`, { stage: g.id, round: st.round, part: st.part, work, role: st.role, what: `the job (process ${plan!.pid}) ended with no result; its output is in ${relative(dir, plan!.log)}, and it is launched again` });
          commit(t);
          moved = true;
          continue;
        }
        // A job the machine halted (its slots, its disk) leaves a result that says so and holds a part of its measures.
        // Read as the job's end, it sent the stage on to its next part with those alone, and only the gate's
        // players.halted named it, a part later (Pelagic's T5, 2026-12-20: halted over its slots at 22 of 40 chunks, and
        // its players were printed for launch). Such a job is launched again and counts the chunks it kept, as a gate's
        // measures job is (`measures`). Past HALTED_STARTS its result is read as it stands, for the gate to name.
        const halted = existsSync(file) ? jobHaltOf(file) : null;
        const halts = halted === null ? 0 : journal.filter((r) => String(r.key).startsWith(`job-halted|${g.id}|r${st.round}|p${st.part}|`)).length;
        if (halted !== null && halts < HALTED_STARTS) {
          const t = tx();
          forgetJob(planFile);
          rmSync(file, { force: true });
          st.status = "ready";
          st.run = null;
          t.log("ready", `job-halted|${g.id}|r${st.round}|p${st.part}|${halts + 1}`, { stage: g.id, round: st.round, part: st.part, work, role: st.role, halt: halted, what: `the machine halted the job${plan?.pid === undefined ? "" : ` (process ${plan.pid})`}: ${halted.message}; it keeps its chunks, and it is launched again once the machine has room` });
          commit(t);
          moved = true;
          continue;
        }
      }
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
        if (back === null) {
          // No record yet: the run is at work, unless the machine or its session was restarted under it.
          const died = diedOf(sessions, st.run);
          if (died !== null) {
            const t = tx();
            st.revive = { run: st.run, stopped: [{ label: "the run", why: DIED[died] }], failed: 0 };
            t.log("failed", `failed|${g.id}|r${st.round}|p${st.part}|${st.run}`, { stage: g.id, round: st.round, part: st.part, run: st.run, stopped: st.revive.stopped, failedRows: 0 });
            commit(t);
            moved = true;
          }
          continue;
        }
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
        // The workflow's result as the run's record writes it: no folder of this machine (record-path.ts).
        writeFileSync(file, `${JSON.stringify(await resultRecord(o, dir, raw), null, 2)}\n`);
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
    if (haltsRun(s)) break;

    // 2. Gate. The last stage does not close while a late-note row is owed: no round is left to read it. A stage held at
    // its gate for one command is read again by that command (`--regate`, or `--resume` of the halt that names it).
    for (const g of STAGES) {
      const st = s.stages[g.id]!;
      if (st.status !== "gating" || heldAtGate(st)) continue;
      if (g.id === LAST && owedRows(dir, journal).length > 0) continue;
      const t = tx();
      if (await gate(o, dir, run, s, t, g.id, await lineReader())) moved = true;
      commit(t);
      if (haltsRun(s)) break;
    }
    if (haltsRun(s)) break;

    // 3. Notes: each late-note row a result took, and each nobody took in one cycle (DESIGN 1.4).
    {
      const t = tx();
      lateNotesStep(dir, journal, t);
      commit(t);
    }

    // 4. Launch. A stop page is written here, then gated on the next pass.
    const t = tx();
    for (const id of readyStages(s)) {
      const st = s.stages[id]!;
      const work = st.work[st.part]!;
      if (work === "page") {
        const n = stageOf(id).stop!;
        writePage(dir, s, n);
        const page = (await writeStopPage({ dir, n, state: s, now: o.now, harness: o.harness, repo: o.repo })).page;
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

  // 5. Report. An art batch first reads the disk again (2.5): a volume that cannot hold its plan halts the run here.
  {
    const t = tx();
    const read = await artDiskAtLaunch(s, t, run, o.artDisk ?? artDiskNow);
    if (read.length > 0) commit(t);
  }
  const launches: Launch[] = [];
  const lines: string[] = regated === null ? [] : [regated];
  // A job running since an earlier advance is named at each advance with its wait, so a session that did not launch it
  // (a new one, or one that ran advance for something else) hears of its end. One just launched is named by its start.
  for (const j of launchedJobs(dir, s.stages))
    if (!o.launched.some(([id, r]) => id === j.stage && r === "job") && jobAlive(j.plan)) lines.push(`${j.stage}'s job runs (process ${j.plan.pid}, since ${j.plan.started ?? "its launch"}). ${waitLine(o.game)}`);
  // A gate held for its measures says what it waits on, and the session hears of the job's end the same way.
  for (const j of gateJobs(dir, s.stages, MEASURES_HOLD))
    if (jobAlive(j.plan)) lines.push(`${j.stage}'s gate waits on its measures, made by a job in its lane (process ${j.plan.pid}, since ${j.plan.started ?? "its start"}); its checks run at the first advance after it ends. ${waitLine(o.game)}`);
  const index = STAGES.some((g) => s.stages[g.id]!.status === "ready") ? await briefIndex(o.harness) : null;
  const merges = tx();
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status !== "ready" || haltsRun(s)) continue;
    let folder: string | null = null;
    if (g.lanes.length > 0) {
      const lane = startInLane(o, s, g.id);
      lines.push(...lane.lines);
      if (!lane.ok) continue;
      folder = lane.folder;
      markRound({ repo: o.repo, game: o.game, stage: g.id }, st.round);
      let trunk = await trunkAtLaunch(o, merges, g.id, st.round, st.part);
      // A round a send-back opened, whose lane holds an older round's work the trunk does not, where the trunk does not
      // merge in: that work is carried as a patch its first agent applies or drops, and the stage starts from the
      // trunk, so the launch needs no merge by hand (run/carry.ts). The merge was undone, so the lane is as it was.
      if (!trunk.ok) {
        try {
          const carried = carryOlderRound({ repo: o.repo, game: o.game, dir, id: g.id, round: st.round, role: st.role, part: st.part, now: o.now });
          if (carried !== null) {
            merges.log("carried", `carried|${g.id}|r${st.round}`, { stage: g.id, round: st.round, patch: relative(dir, carried.patch), kept: carried.kept, commits: carried.commits, note: carried.note });
            lines.push(`${g.id} r${st.round}: the trunk does not merge into its lane, which held ${carried.commits.length} commit${carried.commits.length === 1 ? "" : "s"} of an earlier round that never reached the trunk; they are carried as ${relative(dir, carried.patch)} (the branch kept as ${carried.kept}), the round starts from the trunk, and late note ${carried.note} tells its first agent to apply them or drop them, with reasons`);
            const again = startInLane(o, s, g.id);
            lines.push(...again.lines);
            if (!again.ok) continue;
            folder = again.folder;
            trunk = await trunkAtLaunch(o, merges, g.id, st.round, st.part);
          }
        } catch (e) {
          lines.push(`${g.id} r${st.round}: its lane's older work was not carried (${e instanceof Error ? e.message : String(e)})`);
        }
      }
      lines.push(...trunk.lines);
      if (!trunk.ok) continue;
    }
    // A stage that follows a need on the contract alone reads the contract its round launches on (`contractFollows`).
    if ((g.onContract ?? []).length > 0 && g.lanes.length > 0 && st.part === 0) st.contract = contractIn(o, g.id).at;
    if (st.work[st.part] === "play") lines.push(...(await plantBlindPair(o, dir, g.id, st.round, st.role)));
    launches.push(launchOf(o, dir, run, g.id, st.round, st.part, st.work[st.part]!, st.role, st.why, index!, folder));
    const mine = asksOf(readAsks(dir), g.id);
    if (mine.length > 0) lines.push(`${g.id} must close ${mine.length} open ask${mine.length === 1 ? "" : "s"} before its end: ${mine.map((a) => a.id).join(", ")} (its briefs list them; \`pnpm yard ask --game ${o.game} --list\`)`);
  }
  commit(merges);
  // A ready stage that cannot start in its lane launches nothing: the run waits, and the lines say on what.
  const standing = launches.length === 0 && standingOf(s) === "launches printed" ? "waiting" : standingOf(s);
  writeStatus(dir, run, s, journal, o.now, standing, lanesLine(o), playNowLine(dir, o.repo, o.game, o.now));
  const owed = s.stages[LAST]!.status === "gating" ? owedRows(dir, journal) : [];
  for (const n of [1, 2, 3] as const) {
    const stop = s.stops[`${n}`];
    if (stop.reached !== null && stop.left === null) lines.push(`at stop ${n}: the owner plays first and reads ${stop.page ?? "the page"}; \`pnpm yard go\` leaves it`);
  }
  if (s.halt !== null)
    lines.push(`halted: ${HALTS[s.halt.reason]}${s.halt.stage ? ` at ${s.halt.stage}` : ""}. ${haltsRun(s) ? "" : `Only ${s.halt.stage} waits; the rest of the run goes on. `}${s.halt.reason !== "machine" || !s.halt.stage ? "The owner's answer goes in with --resume." : regateWhen(o.game, s.halt.stage, s.stages[s.halt.stage]!.hold)}`);
  // A stage still held at its gate after another halt took the run's one halt is named with its command too.
  for (const g of STAGES) if (heldAtGate(s.stages[g.id]!) && s.halt?.stage !== g.id) lines.push(`${g.id} waits at its gate (${s.stages[g.id]!.hold}). ${regateWhen(o.game, g.id, s.stages[g.id]!.hold)}`);
  const revive = STAGES.flatMap((g) => {
    const r = s.stages[g.id]!.revive;
    return r === null ? [] : [{ stage: g.id, run: r.run, line: reviveLine(o.game, g.id, r.run, r.stopped, r.failed) }];
  });
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    const said = st.status === "gating" && st.hold === STATED_HOLD ? statedLine(dir, o.game, g.id, st.round) : null;
    if (said !== null) lines.push(said);
    const outside = st.status === "gating" && st.hold === OUTSIDE_HOLD ? outsideLine(o, dir, g.id, st.round) : null;
    if (outside !== null) lines.push(outside);
    if (st.status === "gating" && st.hold === ASKS_HOLD && st.waitsOn) lines.push(asksWaitLine(g.id, st.waitsOn, stillOpen(dir, st.waitsOn.asks), o.game));
    const machine = st.status === "gating" && st.hold === MACHINE_HOLD && !haltsRun(s) ? machineLine(dir, o.game, g.id, st.round) : null;
    if (machine !== null) lines.push(machine);
  }
  const judge = STAGES.flatMap((g) => {
    const st = s.stages[g.id]!;
    return st.status === "gating" && st.hold === JUDGE_HOLD ? [{ stage: g.id, round: st.round, gate: g.gate, line: judgeLine(o.game, dir, g.id, st.round) }] : [];
  });
  const notes = [
    ...redLines(dir, journal, o.game),
    ...owed.map((n) => `owed: ${LAST} waits, because late note ${n.row.id} ("${n.row.rule}") has no round left to read it. Back to intake: place it with \`pnpm yard note --game ${o.game} --place ${n.row.id}=<stage, check or path>\`.`),
  ];
  // The run's record, committed on the trunk by its path alone (run-folder.ts): nothing else commits it.
  lines.push(...(await commitRunFolder({ repo: o.repo, dir, game: o.game, now: o.now })).lines);
  return { game: o.game, standing, launches, revive, messages: s.outbox.map((m) => ({ key: m.key, message: m.message })), halt: s.halt?.message ?? null, lines, notes, judge };
}

/**
 * Before an art batch launches (2.5 "Disk"): the run's disk plan read again at the art plan's count of pictures and the
 * free disk now. A volume that does not hold it with the floor halts the run (`disk-floor`) with the figure, and no line
 * is printed for any stage: no agent starts and no picture is generated. The stage stays ready, and launches once the
 * halt is answered and the disk holds the plan. Returns the stages read.
 */
export async function artDiskAtLaunch(s: RunState, t: Tx, run: RunConfig, read: ArtDisk): Promise<readonly StageId[]> {
  const disk = run.disk;
  if (disk === undefined || haltsRun(s)) return [];
  const out: StageId[] = [];
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status !== "ready" || st.work[st.part] !== "art-batch") continue;
    out.push(g.id);
    const d = await read(run.game, disk);
    t.log("load", `disk|${g.id}|r${st.round}|p${st.part}|${d.ok ? "holds" : "short"}`, { stage: g.id, round: st.round, part: st.part, disk: d.ok ? "holds the plan" : "short", lines: d.lines });
    if (d.ok) continue;
    haltRun(
      s,
      t,
      "disk-floor",
      g.id,
      `Before its art batch was launched, the disk plan was read again at the art plan's count of pictures, and this volume does not hold it with the floor: ${d.lines.join(" ")} No picture was generated.`,
      false,
      `Free the disk (\`pnpm yard reap disk --game ${run.game}\`, \`pnpm yard reap output\`), then the session runs \`pnpm yard advance --game ${run.game} --resume "<what was freed>"\`, which reads the disk again before the batch launches.`,
    );
    break;
  }
  return out;
}

/**
 * The blind paired test (5.6): before a round of players with breakers among them launches, their builds are planted
 * under blind names (run/blind.ts), so no seat of the stage knows which is which. Run again for the same round, it
 * plants nothing new. A game whose pack does not load is said so: the breakers then say the test was not run.
 */
export async function plantBlindPair(o: AdvanceOptions, dir: string, id: StageId, round: number, role: string): Promise<readonly string[]> {
  const seats = seatsOf("play", castOf(id, "play", role))
    .filter((x) => /breaker/.test(x.name))
    .map((x) => x.name);
  if (seats.length === 0) return [];
  try {
    return plant({ game: o.game, gameDef: await packOf(o.game), stage: id, round, run: dir, seats, now: o.now, ...(o.blindDir ? { dir: o.blindDir } : {}) });
  } catch (e) {
    return [`${id} round ${round}: the blind paired test was not planted: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`];
  }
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

/**
 * Step 2 for one stage. In its lane: what its round left in its paths is committed (a unit's integrator has committed
 * its own already), and its checks run by the lane's tree. The reading of 2.6 is taken first on a copy of the state;
 * when it merges the stage, `stage end` merges it into the trunk, and an end that says no adds the blocking gate
 * `run.stage-end` to the verdict file, so the same reading sends its faults to a fix round. A stage with no lane is
 * gated where advance runs, and closes on the trunk as it stands. A gate that ran no check waits for the session's
 * judgment (`--judged`), which stands as its one gate. Returns false while it waits: nothing moved.
 */
/**
 * Reads a stage's gate (`readGate`), then files what it carried (run/carry.ts) and, once a stage that owed a follow has
 * ended, opens its following round (LN384); a step back the runner took keeps a playable copy first (LN386). `kept`:
 * the round's reading of its checks stands and only its end is read again (a regate's, `regate`).
 */
async function gate(o: AdvanceOptions, dir: string, run: RunConfig, s: RunState, t: Tx, id: StageId, lineOf: (check: string) => Line, kept = false): Promise<boolean> {
  const moved = await readGate(o, dir, run, s, t, id, lineOf, kept);
  fileCarried(dir, o.game, s, t, id);
  const followed = followOwed(s, t, id);
  if (t.rows.some((r) => r.event === "step-back" && r["by"] !== "the owner")) for (const [i, l] of (await keepPlayable(o, dir, `${id} stepped back`)).entries()) t.log("listed", `kept-copy|${id}|${i}|${t.at}`, { stage: id, what: l });
  return moved || followed;
}

async function readGate(o: AdvanceOptions, dir: string, run: RunConfig, s: RunState, t: Tx, id: StageId, lineOf: (check: string) => Line, kept = false): Promise<boolean> {
  const st = s.stages[id]!;
  const g = stageOf(id);
  // Held for asks to the harness (state.ts ASKS_HOLD): nothing moves while one is open; once every one is answered the
  // gate is read again at the trunk, as a regate reads it, with no round spent.
  if (st.hold === ASKS_HOLD) return answeredAsks(o, dir, run, s, t, id, lineOf);
  // Its gate's measures run as a job in its lane (MEASURES_HOLD): nothing moves, and nothing touches the lane, while the
  // job's process lives; once it is gone the gate goes on, and finds the job's result below.
  if (st.hold === MEASURES_HOLD) {
    const plan = readJobPlan(gateJobPlanFile(dir, id, st.round));
    if (plan !== null && jobAlive(plan)) return false;
    st.hold = null;
  }
  // Waiting for the session's judgment, with still no check registered: nothing to run again, so nothing changes.
  if (st.hold === JUDGE_HOLD && readJudged(dir, id, st.round) === null && ((await briefIndex(o.harness)).checks[id] ?? []).length === 0) return false;
  if (st.hold === STATED_HOLD || st.hold === MACHINE_HOLD || st.hold === OUTSIDE_HOLD) {
    const read = await heldEnd(o, dir, run, s, t, id, lineOf, st.hold === MACHINE_HOLD ? "machine" : st.hold === OUTSIDE_HOLD ? "outside" : "stated");
    if (read !== "gate again") return read;
  }
  const roundDir = join(dir, "results", id, `r${st.round}`);
  mkdirSync(roundDir, { recursive: true });
  const scrub = scrubber(o);
  const common = ["--game", o.game, "--runs", o.runs, "--harness", o.harness, "--workers", String(o.workers)];
  const vfile = join(dir, "verdicts", `${id}.json`);
  const a = g.lanes.length > 0 ? { repo: o.repo, game: o.game, stage: id, now: o.now } : null;
  const inLane = (check: string | null) => gateInLane({ ...a!, runs: o.runs, workers: o.workers, harness: ownHarness(o) ? null : o.harness, check });
  // The round's own reading of its checks, its end's refusal taken out, where only the end is read again (the regate's
  // by-hand row says so): no check runs and no measure is made, and the end below reads the trunk as every end does.
  const keep = kept && a !== null && existsSync(vfile);
  let r: { readonly code: number; readonly out: string };
  if (keep) {
    writeFileSync(vfile, `${JSON.stringify(withoutStageEnd(JSON.parse(readFileSync(vfile, "utf8")) as VerdictFile), null, 2)}\n`);
    r = { code: 0, out: "" };
  } else if (a === null) r = await yardCheck(["--stage", id, ...common]);
  else {
    const where = laneStateOf(a);
    if (where === "held") {
      // What the round's seats shrank, with why (a result's `shrinks`): stated in the round's checkpoint, so its end does
      // not refuse them.
      const shrinks = st.work.flatMap((_, p) => {
        try {
          return parseResult(JSON.parse(readFileSync(resultFile(dir, id, st.round, p), "utf8"))).shrinks;
        } catch {
          return [];
        }
      });
      const paths = stagePaths(a);
      const stated = shrinks.filter((x) => paths.some((q) => x.path === q || x.path.startsWith(`${q}/`))).map((x) => [x.path, x.why] as const);
      const cp = checkpoint({ ...a, unit: `${id} r${st.round}`, paths, ...(stated.length > 0 ? { shrinks: stated } : {}) });
      // What a regate holds the lane to: its head once the round's work is committed.
      const head = sha(whereStage(a), "HEAD");
      if (head !== null) writeFileSync(checkpointFile(dir, id, st.round), `${JSON.stringify({ commit: head }, null, 2)}\n`);
      // The gate's measures still being made in the lane: nothing moves under them, the trunk included. A merge here
      // changed the rules or the players under a job half way through its measures, which then held two trees' fights.
      const making = readJobPlan(gateJobPlanFile(dir, id, st.round));
      if (making !== null && jobAlive(making)) {
        st.hold = MEASURES_HOLD;
        return false;
      }
      // Measures made for the lane as it stands are read on that tree: the lane takes no trunk between its measures
      // and its gate. Taking it sent a finished job's measures stale whenever another game's stage had merged rules
      // meanwhile (the fourth game's T5 gate measured four times on 2026-12-14 and was read none). The stage's end
      // takes the trunk and runs the loop at the merged head.
      const stand = making !== null && existsSync(making.out) && (await measuresStand(o, dir, s, id, st.round, making.out));
      // Nor does it take the trunk between two starts of one gate's measures (harness unit ID; the IB check): a start
      // after a merge played under the key of another tree, and every chunk the earlier start kept went cold. It takes
      // the trunk between rounds, before the round's first start (`trunkAtGate`), and at its end; a regate takes it too.
      const trunk =
        making !== null ? [stand ? "the lane keeps the tree its measures were made for: its end takes the trunk" : "the lane keeps the tree its measures were started on, so a start again plays under the same key: its end takes the trunk"] : await trunkAtGate(a, t, st.round);
      // The gate's long measures first, as a job in the lane: advance returns at once and says what it waits on.
      const measured = await measuresFirst(o, dir, s, t, id, head);
      if (measured !== "go") return measured !== "waiting";
      const g1 = await inLane(null);
      // The research's measured references, recorded for the art check by the harness (T1-refs): committed with the
      // gate's records below, so the stage's end merges them with the research, and the style stage reads the game's own.
      const refs = id === RECORD_STAGE ? await recordReferences(whereStage(a), o.game) : null;
      // A record the gate made in a tracked path (a game's composed screens, run/records.ts) is the round's too, and is
      // committed with the head a regate holds the lane to. Left as the gate wrote it, the stage's end refused the lane
      // as dirty, a fix round with nothing to fix, and a regate refused it as changed (HI check, 2026-12-09).
      const rec = checkpoint({ ...a, unit: `${id} r${st.round} records`, paths: stagePaths(a) });
      const recHead = rec.commit === null ? null : sha(whereStage(a), "HEAD");
      if (recHead !== null) writeFileSync(checkpointFile(dir, id, st.round), `${JSON.stringify({ commit: recHead }, null, 2)}\n`);
      const recLines = [...(refs?.lines ?? []), ...(refs?.faults ?? []).map((f) => `${f.code} ${f.path}: ${f.message}`), ...(rec.commit === null ? [] : rec.lines), ...rec.faults.map((f) => `${f.code} ${f.path}: ${f.message}`)];
      r = { code: g1.code, out: [...cp.lines, ...cp.faults.map((f) => `${f.code} ${f.path}: ${f.message}`), ...trunk, g1.out, ...recLines].join("\n") };
    } else if (where === "ended" || where === "parked")
      // Only an advance stopped before it wrote state.json leaves a gating stage ended, or parked by a later launch.
      r = { code: existsSync(vfile) ? 0 : 2, out: `${id} was ${where} by an advance stopped before it wrote state.json; its gate is read as that advance left it` };
    else r = { code: 2, out: `${id} holds no lane: it was freed by hand. \`pnpm yard stage start ${id} --game ${o.game}\` gives it back` };
  }
  if (!keep) writeFileSync(join(roundDir, "gate.log"), `${scrub(r.out)}\n`);
  let file = r.code !== 2 && existsSync(vfile) ? (JSON.parse(readFileSync(vfile, "utf8")) as VerdictFile) : null;
  if (file !== null && file.verdicts.length === 0 && file.refused.length === 0) {
    const j = readJudged(dir, id, st.round);
    if (j === null) {
      st.hold = JUDGE_HOLD;
      t.log("gate", `judge|${id}|r${st.round}`, { stage: id, round: st.round, waits: "the session's judgment", gate: g.gate });
      return false;
    }
    st.hold = null;
    file = withJudgment(file, j, relative(dir, judgedFile(dir, id, st.round)));
    writeFileSync(vfile, `${JSON.stringify(file, null, 2)}\n`);
  }
  t.log("load", `load|${id}|r${st.round}`, { stage: id, round: st.round, load: Math.round(loadavg()[0]! * 100) / 100 });
  const owners = await gateOwners(o, s, id);
  const results: StageResult[] = st.work.map((_, p) => gatedResult(dir, id, st.round, p));
  let flat: Promise<Verdict | null> | null = null;
  const flatGame = (): Promise<Verdict | null> =>
    (flat ??= (async () => {
      const c = a !== null && laneStateOf(a) === "held" ? await inLane("players.flat-game") : await yardCheck(["--check", "players.flat-game", ...common]);
      const f = join(dir, "verdicts", "check.players.flat-game.json");
      if (c.code === 2 || !existsSync(f)) return null;
      return (JSON.parse(readFileSync(f, "utf8")) as VerdictFile).verdicts[0] ?? null;
    })());
  const input = (f: VerdictFile | null, commit: string): GateInput => ({
    run,
    id,
    gateWordsRun: gateWordsRun(dir, id, st.round, f),
    file: f,
    gateError: r.code === 2 ? `yard check could not run: ${scrub(r.out).split("\n").slice(-3).join(" ")}` : null,
    results,
    asks: openAsks(dir, id, g.lanes),
    filed: readAsks(dir).map((x) => ({ id: x.id, status: x.status, to: x.to })),
    notes: readLateNotes(dir).map((n) => n.id),
    lineOf,
    flatGame,
    evidence: relative(dir, vfile),
    commit,
    ...owners,
  });
  if (a === null) return afterGate(s, t, input(file, trunkHead(o))).then(() => true);

  // The reading first, on a copy: only a reading that merges the stage ends it.
  const trial = structuredClone(s);
  await afterGate(trial, new Tx(t.at), input(file, ""));
  const ended = trial.stages[id]!;
  if (file === null || ended.status !== "done") return afterGate(s, t, input(file, "")).then(() => true);
  const e: EndOut = ended.outcome === "dropped" ? dropped(a) : await endInLane({ ...a, runs: o.runs });
  writeFileSync(join(roundDir, "stage-end.log"), `${scrub([...e.lines, ...e.faults.map((f) => `${f.code} ${f.path}: ${f.message}`), `stage end: ${e.state}`].join("\n"))}\n`);
  if (e.state === "merged") {
    await afterGate(s, t, input(file, e.merged ?? ""));
    carryReferee(dir, o.game, s, t, id, st.round);
    contractFollows(o, s, t, id);
    return true;
  }
  // Refused by the machine alone (stage.ts MACHINE_FAULTS): no fix round, for the work was not at fault.
  if (machineOnly(e)) return machineRefused(o, dir, s, t, id, e);
  // Refused only for what the session states in a line, changing no file: no round is opened (STATED_HOLD).
  if (statedOnly(e)) return holdStated(o, dir, st, t, id, e);
  // Refused only for paths its lanes do not hold: no round, premise or fix, is opened; a grant frees it (OUTSIDE_HOLD).
  if (outsideOnly(e)) return holdOutside(o, dir, st, t, id, e);
  // The refusal is the stage's last gate: the fix round's brief points at this file.
  file = withStageEnd(file, { ...e, faults: e.faults.map((f) => ({ ...f, path: scrub(f.path), message: scrub(f.message) })) })!;
  writeFileSync(vfile, `${JSON.stringify(file, null, 2)}\n`);
  return afterGate(s, t, input(file, "")).then(() => true);
}

/**
 * Who owns what a gate carries once its stage's fix round is spent, and whether a check's failure holds the stage as the
 * registry says now. A gate that reads measures a job makes (LN377): each check to the tuning stage that owns it
 * (`measured`). Any other (LN385): to the first later stage whose gate reads it (`ownerOf`).
 */
async function gateOwners(o: AdvanceOptions, s: RunState, id: StageId): Promise<Pick<GateInput, "measured" | "ownerOf" | "holdsOf">> {
  const index = await briefIndex(o.harness);
  const checksAt = (stage: StageId): readonly string[] => (index.checks[stage] ?? []).map((c) => c.id);
  const done = (x: StageId): boolean => s.stages[x]!.status === "done";
  const registry = (await openHarness(o.harness)).registry;
  const holdsOf = (check: string, v?: Verdict): boolean | undefined => {
    const c = registry.checks.get(check);
    return c === undefined ? undefined : v === undefined ? c.holds.stage : holdsStage(c, v);
  };
  const measured = measuresFor(checksAt(id)).length > 0 ? { measured: { ownerOf: (check: string) => tuningOwner(id, check, checksAt, done) } } : {};
  return { ...measured, ownerOf: (check: string) => checkOwner(id, check, checksAt, done), holdsOf };
}

/** The mechanic's contract as a stage's lane holds it now (harness/jobs/contract.ts), or null with why. */
function contractIn(o: AdvanceOptions, id: StageId): { readonly at: { readonly stamp: string; readonly parts: ContractParts } | null; readonly why: string | null } {
  const lane = join(whereStage({ repo: o.repo, game: o.game, stage: id }), "yard");
  if (!existsSync(join(lane, "harness", "jobs", "contract.ts"))) return { at: null, why: "the lane's harness does not read the contract" };
  const r = spawnSync(process.execPath, ["harness/jobs/contract.ts", "--game", o.game], { cwd: lane, encoding: "utf8" });
  try {
    if (r.status === 0) return { at: JSON.parse(r.stdout.trim().split("\n").at(-1) ?? "null") as { stamp: string; parts: ContractParts }, why: null };
  } catch {
    // Read below as unread.
  }
  return { at: null, why: (r.stderr || r.stdout || `exit ${String(r.status)}`).trim().split("\n").at(-1)!.slice(0, 200) };
}

/**
 * Once a stage merges that others follow on the contract alone (graph.ts `onContract`: the slice follows the mechanic in
 * text): each such stage that has run goes round again when the merged contract is not the one its round launched on,
 * naming what changed, and stands when it is (LN381: a tuned or new card reaches the screen as content). A contract
 * either side could not read sends it round, as before.
 */
function contractFollows(o: AdvanceOptions, s: RunState, t: Tx, id: StageId): void {
  const followers = STAGES.filter((g) => (g.onContract ?? []).includes(id)).map((g) => g.id).filter((x) => {
    const st = s.stages[x]!;
    return st.started !== null && st.status !== "pending" && st.status !== "held";
  });
  if (followers.length === 0) return;
  const now = contractIn(o, id);
  const round = s.stages[id]!.round;
  for (const x of followers) {
    const was = s.stages[x]!.contract ?? null;
    const before = was as { stamp: string; parts: ContractParts } | null;
    if (now.at !== null && before !== null && before.stamp === now.at.stamp) {
      t.log("listed", `contract-kept|${x}|${id}|r${round}`, { stage: x, by: id, round, what: `${id} round ${round} changed neither the plan's promises nor the modules' contract: ${x} stands, and a tuned or new card reaches it as content` });
      continue;
    }
    const what = now.at !== null && before !== null ? contractChanges(before.parts, now.at.parts).join(", ") : null;
    const why = what !== null ? `${id} round ${round} changed ${what || "the mechanic's contract"}: the screen follows the core mechanic (LN381)` : `${id} round ${round} merged and the mechanic's contract could not be read on both sides (${now.why ?? `${x}'s round launched before it was read`}): ${x} follows, as before`;
    followContract(s, t, x, why);
  }
}

/** The asks a stage held for the harness still waits on (`AsksWait.asks`): those filed and open. */
export function stillOpen(dir: string, asks: readonly string[]): readonly string[] {
  const filed = new Map(readAsks(dir).map((a) => [a.id, a.status]));
  return asks.filter((a) => filed.get(a) === "open");
}

/**
 * A stage held for asks to the harness (ASKS_HOLD): while any is open, nothing moves; once every one is answered, the
 * hold is lifted and the round's gate read again (its checks at the trunk, which the lane takes first, then its end).
 * The first reading's logs are kept beside the second's, and the second's journal rows carry the hold's time, so they
 * are journaled again rather than dropped as a replay.
 */
async function answeredAsks(o: AdvanceOptions, dir: string, run: RunConfig, s: RunState, t: Tx, id: StageId, lineOf: (check: string) => Line): Promise<boolean> {
  const st = s.stages[id]!;
  const w = st.waitsOn ?? null;
  if (w !== null && stillOpen(dir, w.asks).length > 0) return false;
  st.hold = null;
  st.waitsOn = null;
  const tag = `answered-${w?.since ?? t.at}`;
  const again = new Again(t.at, tag);
  again.log("resume", `answered|${id}|r${st.round}`, { stage: id, round: st.round, asks: w?.asks ?? [], bands: w?.bands ?? [], what: "every ask its failing bands waited on is answered: the gate is read again at the trunk, with no round spent" });
  const roundDir = join(dir, "results", id, `r${st.round}`);
  const before = join(roundDir, `before-${tag.replace(/[^A-Za-z0-9-]/g, "")}`);
  for (const f of ["gate.log", "stage-end.log"])
    if (existsSync(join(roundDir, f))) {
      mkdirSync(before, { recursive: true });
      renameSync(join(roundDir, f), join(before, f));
    }
  await gate(o, dir, run, s, again, id, lineOf);
  t.rows.push(...again.rows);
  t.decisions.push(...again.decisions);
  return true;
}

/**
 * A part's result as its gate reads it: a several round's referee findings of the gate's own words that no fixer of the
 * round took (a result from before the shape mended them) are its open items too (run/referee.ts `unmendedGate`). A page
 * has no result file.
 */
function gatedResult(dir: string, id: StageId, round: number, part: number): StageResult {
  let raw: unknown = {};
  try {
    raw = JSON.parse(readFileSync(resultFile(dir, id, round, part), "utf8"));
  } catch {
    return parseResult({});
  }
  const res = parseResult(raw);
  const own = new Set(res.open.map((d) => d.what));
  return { ...res, open: [...res.open, ...unmendedGate(raw).filter((d) => !own.has(d.what)).map((d) => ({ ...d, asks: [...d.asks] }))] };
}

/**
 * The gate's long measures (harness/jobs/gate.ts), made by a job in the stage's lane before its checks run, keyed by
 * what they rest on (gate.ts `measuresStamp`: the game's content, the rules' and the players' code, the measuring
 * player and the measures' commands, read in the lane as it stands), so a lane that takes a trunk which moved in none
 * of those keeps its measures, and one that takes new rules before its job starts measures those. Once the job has
 * ended the gate is read on the tree it measured (`measuresStand`), and the lane takes no trunk till its end. A lane whose harness gives
 * no stamp is keyed by its head, as before. "go" when the gate reads none, or this key's job has written its result;
 * "started" when the job was started now; "waiting" while it runs; "stuck" when a measure stopped on a chunk far past
 * its fellows, or its job ended with no result on every start (`measuresFailed`), which halts the run with the chunk
 * or the job's log named and no round opened. No measure is ever made in line inside `advance`: its checks run with
 * NO_INLINE_MEASURE set, so a check that finds its measure missing reads nothing rather than making it.
 */
/** The last line `harness/jobs/gate.ts --stamp` printed: the job's spec with its stamp, or a bare spec (an older lane's). */
export function gateSpecOf(stdout: string): { readonly spec: unknown; readonly stamp: string | null } {
  let last: unknown = null;
  try {
    last = JSON.parse(stdout.trim().split("\n").at(-1) ?? "null");
  } catch {
    return { spec: null, stamp: null };
  }
  if (last === null || typeof last !== "object") return { spec: null, stamp: null };
  const o = last as { readonly stamp?: unknown; readonly spec?: unknown };
  if (typeof o.stamp === "string" && /^[0-9a-f]{12}$/.test(o.stamp) && o.spec !== undefined) return { spec: o.spec, stamp: o.stamp };
  return { spec: last, stamp: null };
}

/** Copies the chunks the newest earlier round's job made under `key` into this round's, where its job reads them. */
function seedChunks(dir: string, id: StageId, round: number, key: string): void {
  const to = join(gateJobFolder(dir, id, round), key);
  if (existsSync(to)) return;
  for (let r = round - 1; r >= 1; r--) {
    const from = join(gateJobFolder(dir, id, r), key);
    if (!existsSync(from)) continue;
    mkdirSync(to, { recursive: true });
    for (const f of readdirSync(from)) if (f.endsWith(".json") && f !== "progress.json") copyFileSync(join(from, f), join(to, f));
    return;
  }
}

/**
 * The gate job's spec and stamp as the stage's lane gives them now (`harness/jobs/gate.ts --stamp`, run there), and,
 * where the lane has that file and it failed, what it printed: no job can be made, and none is made in line instead.
 */
function gateSpecIn(o: AdvanceOptions, id: StageId, checks: readonly string[], full: boolean): { readonly spec: unknown; readonly stamp: string | null; readonly error: string | null } {
  const lane = join(whereStage({ repo: o.repo, game: o.game, stage: id }), "yard");
  // `--full` on the stage's first full measure only (LN377): every later gate job is asked as changed only.
  const made = spawnSync(process.execPath, ["harness/jobs/gate.ts", "--game", o.game, "--runs", resolve(o.runs), "--stage", id, "--stamp", ...(full ? ["--full"] : []), "--", ...checks], { cwd: lane, encoding: "utf8" });
  const failed = made.status !== 0 && existsSync(join(lane, "harness", "jobs", "gate.ts"));
  return { ...gateSpecOf(made.status === 0 ? made.stdout : ""), error: failed ? `${made.stderr ?? ""}${made.stdout ?? ""}`.trim() || `exit ${String(made.status)}` : null };
}

/** Whether the finished measures at `out` were made for the lane as it stands: its stamp now is the one they are named by. */
async function measuresStand(o: AdvanceOptions, dir: string, s: RunState, id: StageId, round: number, out: string): Promise<boolean> {
  const checks = ((await briefIndex(o.harness)).checks[id] ?? []).map((c) => c.id);
  const { stamp } = gateSpecIn(o, id, checks, asking(dir, id, s.stages[id]!).flag);
  return stamp !== null && out === join(gateJobFolder(dir, id, round), `${stamp}.json`);
}

async function measuresFirst(o: AdvanceOptions, dir: string, s: RunState, t: Tx, id: StageId, head: string | null): Promise<"go" | "started" | "waiting" | "stuck"> {
  const st = s.stages[id]!;
  if (head === null) return "go";
  // Every check of the stage's gate, whatever its class: an advisory makes what it reads too (content.player-cause).
  const checks = ((await briefIndex(o.harness)).checks[id] ?? []).map((c) => c.id);
  if (measuresFor(checks).length === 0) return "go";
  const { flag: full, asked } = asking(dir, id, st);
  const { spec, stamp, error } = gateSpecIn(o, id, checks, full);
  const folder = gateJobFolder(dir, id, st.round);
  // The lane's gate job threw: no job can be made, so the gate holds with what it printed (never the checks in line).
  if (spec === null && error !== null) {
    mkdirSync(folder, { recursive: true });
    const log = join(folder, "spec.log");
    writeFileSync(log, `${error}\n`);
    return measuresFailed(o, s, t, id, "spec", log, 0, false, "the lane's harness/jobs/gate.ts could not give its job");
  }
  // A lane whose harness has no gate job (an older one), or a game with no measure to make: no job.
  if (spec === null) return "go";
  const key = stamp ?? head.slice(0, 12);
  const out = join(folder, `${key}.json`);
  const planFile = gateJobPlanFile(dir, id, st.round);
  const plan = readJobPlan(planFile);
  const mine = plan !== null && plan.out === out;
  // A job the machine halted (its slots, its disk) leaves a result that says so and holds no measure. Read as the
  // job's end, it sent the checks to make every measure it lacked in line, inside this command: the fourth game's T5
  // gate stood hours so on 2026-12-14, with no job to watch. Such a job starts again, and counts the chunks it kept.
  const halted = mine && existsSync(out) ? jobHaltOf(out) : null;
  // The starts of this key's job since the gate was last read again by hand: a regate starts its count afresh.
  const rows = readJournal(dir);
  const since = rows.findLastIndex((r) => String(r.key).startsWith(`by-hand|regate|${id}|r${st.round}|`));
  const starts = rows.slice(since + 1).filter((r) => String(r.key).startsWith(`measures|${id}|r${st.round}|${key}|`)).length;
  // A finished job whose reading of fights that cannot end lacks runs people and lookers played that the folders hold
  // now (a walk a looker named since its chunk ran, or a lane whose chunk listed none) makes that one reading again:
  // those runs are no part of the job's stamp, so its key stands and its other chunks are kept. Once for each reading
  // of the gate by hand; a reading still behind after that is the check's to refuse. Before, the gate read the
  // finished job's reading as stale and the run halted with no job to make it (the Beast's T5 round 9, 2026-12-15).
  const remades = rows.slice(since + 1).filter((r) => String(r.key).startsWith(`measures-recorded|${id}|r${st.round}|${key}|`)).length;
  const remake = mine && existsSync(out) && halted === null && remades < RECORDED_REMAKES && (await endsBehind(o, dir, id, spec));
  if (mine && existsSync(out) && halted === null && !remake) {
    recordRead(dir, s, t, id, asked, spec);
    return "go";
  }
  if (mine && jobAlive(plan)) {
    st.hold = MEASURES_HOLD;
    return "waiting";
  }
  if (halted !== null) {
    // A disk halt read before the gate was last read again by hand is the one the regate answered (the ID check: the
    // regate read the old halted result and held at once, with no job started): the job starts again, and halts itself
    // if the disk still lacks room.
    if ((halted.reason === "disk-floor" && starts > 0) || starts >= HALTED_STARTS) {
      st.hold = STUCK_HOLD;
      t.log("gate", `measures-halted|${id}|r${st.round}|${key}|${starts}`, { stage: id, round: st.round, starts, halt: halted });
      haltRun(s, t, "machine", id, `Its gate's measures were halted by the machine${starts > 1 ? `, ${starts} starts in all` : ""}, so no check reads them: ${halted.message}. No fix round is opened, since the work was not at fault.`, false, `Once the machine has room, the session reads the gate again: \`${regateLine(o.game, id, "what made room")}\`.`);
      return "stuck";
    }
  } else if (!remake && mine && plan.pid !== undefined) {
    // Ended with no result: a measure that stopped on a stuck chunk halts the run; anything else starts once more. A
    // stop read before the gate was last read again by hand is the one the regate answered: the job starts again, so
    // the mend is measured (harness unit ID; before, the regate read the old stop and held at once, with no job started).
    const stuck = starts > 0 ? stuckLines(join(folder, key)) : [];
    if (stuck.length > 0) {
      st.hold = STUCK_HOLD;
      t.log("gate", `stuck|${id}|r${st.round}|${key}`, { stage: id, round: st.round, lines: stuck });
      haltRun(s, t, "machine", id, `Its gate's measures stopped on a chunk far past its fellows, so no check reads them: ${stuck.join(" ")} No fix round is opened, since the work was not at fault.`, false, `Once the measure is mended, the session reads the gate again: \`${regateLine(o.game, id, "what mended the measure")}\`.`, true);
      return "stuck";
    }
    // A start that ran past its wall budget stopped itself with its chunks kept, and says to start it again: it is
    // no failed start. Counted as one, a long census's second start sent its measures in line (2026-12-14).
    const past = jobPastBudget(plan.log);
    if (starts >= (past ? HALTED_STARTS : MEASURE_STARTS)) return measuresFailed(o, s, t, id, key, plan.log, starts, past);
  }
  mkdirSync(folder, { recursive: true });
  if (remake) {
    // The job's result and that one chunk go; started again, the job counts its other chunks and makes this one.
    rmSync(out, { force: true });
    rmSync(join(folder, key, `${ENDS_CHUNK}.json`), { force: true });
    t.log("gate", `measures-recorded|${id}|r${st.round}|${key}|${remades + 1}`, { stage: id, round: st.round, why: "the reading of fights that cannot end lacks runs people and lookers played that the game's folders hold now", then: "its job makes that reading again and keeps its other measures" });
  }
  // Chunks an earlier round's job made under this key are the same measures: the job counts each whose signature and
  // command are its own (cmd/job.ts), so a round that changed nothing the measures rest on makes none again.
  seedChunks(dir, id, st.round, key);
  const lane = join(whereStage({ repo: o.repo, game: o.game, stage: id }), "yard");
  const specFile = join(folder, `${key}.spec.json`);
  writeFileSync(specFile, `${JSON.stringify(spec, null, 2)}
`);
  planJob(planFile, { stage: id, round: st.round, part: -1, cwd: lane, argv: [join(lane, "harness", "bin", "yard.ts"), "job", id, "--game", o.game, "--round", String(st.round), "--out", out, "--spec", specFile, "--chunks", join(folder, key)], out, log: join(folder, `${key}.log`) });
  const started = startJob(planFile, o.now);
  if (started === null || started.pid === undefined) return measuresFailed(o, s, t, id, key, join(folder, `${key}.log`), starts, false);
  const n = readJournal(dir).filter((r) => String(r.key).startsWith(`measures|${id}|r${st.round}|${key}|`)).length + 1;
  t.log("gate", `measures|${id}|r${st.round}|${key}|${n}`, { stage: id, round: st.round, pid: started.pid, measures: measuresFor(checks), asked: full ? "full" : "changed", then: "its checks run once the job's process is gone" });
  st.hold = MEASURES_HOLD;
  return "started";
}

/** The gate job's chunk that makes the reading of fights that cannot end (jobs/T5.job.ts `endsChunk`). */
const ENDS_CHUNK = "fight-ends";

/** How many times a finished gate job makes its reading of fights that cannot end again for runs played since, for each
 * reading of the gate by hand. */
export const RECORDED_REMAKES = 1;

/** Whether the finished gate job of `spec` left a reading of fights that cannot end that lacks runs played since. */
async function endsBehind(o: AdvanceOptions, dir: string, id: StageId, spec: unknown): Promise<boolean> {
  const chunks = (spec as { readonly chunks?: readonly { readonly id?: unknown }[] } | null)?.chunks ?? [];
  if (!chunks.some((c) => c.id === ENDS_CHUNK)) return false;
  const reading = join(dir, "lab", `${ENDS_CHUNK}.json`);
  if (!existsSync(reading)) return false;
  // A person's run log names the game by its title: read from the pack where it loads, else the id alone.
  const names = new Set([o.game]);
  try {
    const { loadGame } = await import("./check.ts");
    names.add((await loadGame(o.game)).content.name);
  } catch {
    // The id alone.
  }
  const { recordedBehind } = await import("../checks/fights/every-fight-ends.check.ts");
  return recordedBehind(names, join(whereStage({ repo: o.repo, game: o.game, stage: id }), "yard"), reading);
}

/** How many times a gate's measures job the machine halted, or one that ran past its wall budget, is started before
 * the run halts for the machine. */
export const HALTED_STARTS = 6;

/** How many times a gate's measures job that ended with no result for any other reason is started before its gate holds. */
export const MEASURE_STARTS = 2;

/**
 * A gate whose measures' job ended with no result on every start it is given (MEASURE_STARTS, or HALTED_STARTS for
 * starts past the wall budget): the stage holds at its gate (MEASURES_FAILED_HOLD) and the run halts naming the job's log
 * and its last lines, with no check read and no round opened. Its checks made every measure they lacked in line before,
 * inside `pnpm yard advance`: a census of 1,200 chunks ran five hours there on 2026-12-14, printing nothing, seen by no
 * `yard status`, with no clean way to stop it. The regate line starts the job again, its starts counted afresh.
 */
function measuresFailed(o: AdvanceOptions, s: RunState, t: Tx, id: StageId, key: string, log: string, starts: number, past: boolean, said: string | null = null): "stuck" {
  const st = s.stages[id]!;
  st.hold = MEASURES_FAILED_HOLD;
  const shown = fromRepo(o.repo, log);
  const tail = logTail(log, 3).map(scrubber(o));
  t.log("gate", `measures-failed|${id}|r${st.round}|${key}|${starts}`, { stage: id, round: st.round, starts, log: shown, last: tail, pastBudget: past });
  const why = said !== null ? said : starts === 0 ? "its job could not be started" : past ? `its job ran past its wall budget ${starts} times` : `its job ended with no result ${starts} times`;
  haltRun(s, t, "machine", id, `Its gate's measures were not made: ${why} (its log: ${shown}${tail.length > 0 ? `; it ends: ${tail.join(" / ")}` : ""}). No check makes them in line, and no fix round is opened, since the gate has read nothing.`, false, `Once the measure is mended, the session starts its job again: \`${regateLine(o.game, id, "what mended the measure")}\`.`, true);
  return "stuck";
}

/**
 * A workflow's result as the run's record writes it (record-path.ts): every path of this machine in its record form,
 * and each seat's `report`, which the brief names from the run folder (`run/results/...`), from the repository's root.
 * Seats returned their report paths as this machine's folders, which the public record kept (2026-12-14).
 */
async function resultRecord(o: AdvanceOptions, dir: string, raw: unknown): Promise<unknown> {
  let roots: RecordRoots;
  try {
    roots = await recordRootsOf(o.repo);
  } catch {
    return raw;
  }
  const runRel = fromRepo(o.repo, dir);
  const report = (v: unknown): unknown => (typeof v === "string" && v.startsWith("run/") && !isAbsolute(runRel) ? `${runRel}/${v.slice(4)}` : v);
  const r = recordJson(raw, roots) as Record<string, unknown>;
  if (typeof r !== "object" || r === null || Array.isArray(r)) return r;
  return { ...r, ...("report" in r ? { report: report(r["report"]) } : {}), ...(Array.isArray(r["agents"]) ? { agents: (r["agents"] as unknown[]).map((a) => (typeof a === "object" && a !== null && "report" in a ? { ...a, report: report((a as Record<string, unknown>)["report"]) } : a)) } : {}) };
}

/** A path as a run record and a line to the session name it: from the repository's root where it lies inside. */
function fromRepo(repo: string, p: string): string {
  const r = relative(repo, p);
  return r !== "" && !r.startsWith("..") && !isAbsolute(r) ? r : p;
}

/** Whether a job's last start ended past its wall budget: its log's last line says so (cmd/job.ts, exit 3). */
export function jobPastBudget(log: string): boolean {
  try {
    const lines = readFileSync(log, "utf8").split("\n").filter((l) => l.trim() !== "");
    return /wall budget .*start it again to continue$/.test(lines.at(-1) ?? "");
  } catch {
    return false;
  }
}

/** The lines of a gate measures job's tools that stopped on a stuck chunk: its own progress file names their files. */
function stuckLines(chunks: string): readonly string[] {
  const own = readProgress(jobProgressAt(chunks));
  const parts = (own?.parts ?? []).map(readProgress).filter((p) => p !== null);
  return parts.filter((p) => p!.stopped !== null).flatMap((p) => progressLines(p!, new Date().toISOString()));
}

/** Holds a stage at its gate for faults the session states in a line, and records them with the lane's head. */
function holdStated(o: AdvanceOptions, dir: string, st: RunState["stages"][string], t: Tx, id: StageId, e: EndOut): boolean {
  const scrub = scrubber(o);
  const faults = e.faults.map((f) => ({ code: f.code, path: scrub(f.path), message: scrub(f.message) }));
  st.hold = STATED_HOLD;
  writeFileSync(statedFile(dir, id, st.round), `${JSON.stringify({ head: sha(whereStage({ repo: o.repo, game: o.game, stage: id }), "HEAD"), faults }, null, 2)}\n`);
  t.log("gate", `stated|${id}|r${st.round}|${t.at}`, { stage: id, round: st.round, faults: faults.map((f) => `${f.code} ${f.path}`), then: "no round: the session states each in a line, and the next advance reads the end again" });
  return true;
}

/** Holds a stage at its gate for paths outside its declared paths (OUTSIDE_HOLD), and records them with the lane's head. */
function holdOutside(o: AdvanceOptions, dir: string, st: RunState["stages"][string], t: Tx, id: StageId, e: EndOut): boolean {
  const scrub = scrubber(o);
  const paths = [...new Set(e.faults.map((f) => scrub(f.path)))];
  st.hold = OUTSIDE_HOLD;
  writeFileSync(outsideFile(dir, id, st.round), `${JSON.stringify({ head: sha(whereStage({ repo: o.repo, game: o.game, stage: id }), "HEAD"), paths, at: t.at }, null, 2)}\n`);
  t.log("gate", `outside|${id}|r${st.round}|${t.at}`, { stage: id, round: st.round, paths: grantsOf(paths, o.game), then: "no round: the session grants each path on the trunk, and the next advance reads the end again" });
  return true;
}

/** The line advance prints for a stage held for paths its lanes do not hold, or null: each path, and the one command. */
function outsideLine(o: AdvanceOptions, dir: string, id: StageId, round: number): string | null {
  const f = outsideFile(dir, id, round);
  if (!existsSync(f)) return null;
  const { paths } = JSON.parse(readFileSync(f, "utf8")) as { paths: string[] };
  let left: readonly string[] = paths;
  try {
    left = ungranted({ repo: o.repo, game: o.game, stage: id }, paths);
  } catch {
    // The lane is not held: the next advance reads the gate again whole.
  }
  const lane = stageOf(id).lanes[0] ?? "gameplay";
  const what = grantsOf(left.length > 0 ? left : paths, o.game);
  return `${id}'s checks passed or were carried, and its end was refused only for paths its lanes do not hold, so no round is opened: its work stays on its branch, and the playable build stands. ${left.length > 0 ? `Not granted: ${what.join(", ")}. Grant each to its ${lane} lane on the trunk (in yard/games/${o.game}/game.json, under "lanes": {"${lane}": [...]}) and commit it there, then run \`pnpm yard advance --game ${o.game}\`: it takes the trunk into the lane and reads the end again, with no check run again. A grant committed in the lane instead, or a path taken out of the branch, changes the lane's files, and that advance reads the gate again whole, its checks run again.` : `Granted on the trunk now: ${what.join(", ")}; \`pnpm yard advance --game ${o.game}\` reads the end again.`}`;
}

/** The line advance prints for a stage held for faults the session states, or null. */
function statedLine(dir: string, game: string, id: StageId, round: number): string | null {
  const f = statedFile(dir, id, round);
  if (!existsSync(f)) return null;
  const { faults } = JSON.parse(readFileSync(f, "utf8")) as { faults: { code: string; path: string; message: string }[] };
  return `${id}'s checks passed, and its end asks only for what one line states, so no round is opened: ${faults.map((x) => `${x.path} ${x.message}`).join("; ")}. Run each line in the stage's lane (\`pnpm yard stage where ${id} --game ${game}\`); the next \`pnpm yard advance --game ${game}\` reads its end again.`;
}

/**
 * A stage's end refused by the machine alone (stage.ts MACHINE_FAULTS). The machine's own (a loop at its hard stop on a
 * loaded machine, the worker lock that granted too little or too late, a test worker killed by a signal again when run
 * alone, a lane that did not install) hold the stage at its gate with the reason, and the next advance reads its end
 * again by itself, with no round spent and nothing halted (harness unit HX, gap 1: the sixth game's T3 end was read again
 * by hand five times). A process no stage started, or a failing test that is not the game's, holds the stage alone, its
 * halt naming the one command that reads the gate again once it is stopped or mended.
 */
function machineRefused(o: AdvanceOptions, dir: string, s: RunState, t: Tx, id: StageId, e: EndOut): boolean {
  const st = s.stages[id]!;
  const scrub = scrubber(o);
  const why = e.faults.map((f) => `${f.code}: ${scrub(f.message)}`).join("; ");
  // A process no stage started (a preview) is stopped by the command its fault names, not by waiting for the machine.
  const process = e.faults.every((f) => f.code === "process.foreign");
  // A test that is not the game's is mended on the trunk (stage.ts `harness.test-failing`), not by the machine.
  const tests = e.faults.every((f) => f.code === "harness.test-failing");
  st.hold = process ? PROCESS_HOLD : tests ? TEST_HOLD : MACHINE_HOLD;
  t.log("gate", `machine|${id}|r${st.round}|${t.at}`, { stage: id, round: st.round, faults: e.faults.map((f) => f.code), evidence: relative(dir, join(dir, "results", id, `r${st.round}`, "stage-end.log")) });
  if (process) haltRun(s, t, "machine", id, `Its checks passed and its end was refused for a process in its lane that no stage started: ${why}. No fix round is opened, since the work was not at fault.`, false, `Once it is stopped, the session reads the gate again: \`${regateLine(o.game, id, PROCESS_FREED)}\`.`, true);
  else if (tests) haltRun(s, t, "machine", id, `Its checks passed and its end was refused for a failing test that is not ${o.game}'s: ${why}. No fix round is opened, since no round of this game mends it.`, false, `Once the trunk mends it, the session reads the gate again: \`${regateLine(o.game, id, "what mended the test")}\`.`, true);
  else {
    writeFileSync(heldFile(dir, id, st.round, "machine"), `${JSON.stringify({ head: sha(whereStage({ repo: o.repo, game: o.game, stage: id }), "HEAD"), faults: e.faults.map((f) => ({ code: f.code, path: scrub(f.path), message: scrub(f.message) })), at: t.at }, null, 2)}\n`);
    t.log("gate", `machine-hold|${id}|r${st.round}|${t.at}`, { stage: id, round: st.round, why, then: "no round: its end is read again at the next advance by itself" });
  }
  return true;
}

/** How long a stage the machine refused waits before an advance reads its end again, by the run's clock. */
const MACHINE_READ_GAP_MS = 10 * 60_000;

/** The line advance prints for a stage the machine holds at its gate, or null. */
function machineLine(dir: string, game: string, id: StageId, round: number): string | null {
  const f = heldFile(dir, id, round, "machine");
  if (!existsSync(f)) return null;
  const { faults, at } = JSON.parse(readFileSync(f, "utf8")) as { faults: { code: string; message: string }[]; at: string };
  return `${id}'s checks passed, and the machine refused its end (${faults.map((x) => x.code).join(", ")}, at ${at}), so no round is opened: \`pnpm yard advance --game ${game}\` reads its end again by itself from ${new Date(Date.parse(at) + MACHINE_READ_GAP_MS).toISOString()}. ${faults[0]?.message ?? ""}`;
}

/** Where a stage held at its end keeps its lane's head and faults: one the session states, one the machine refused, or
 * one refused for paths its lanes do not hold. */
const heldFile = (dir: string, id: StageId, round: number, kind: HeldKind): string => (kind === "stated" ? statedFile(dir, id, round) : kind === "outside" ? outsideFile(dir, id, round) : join(dir, "results", id, `r${round}`, "machine.json"));

type HeldKind = "stated" | "machine" | "outside";

/** What each hold at a stage's end is said to have been, when the lane changed under it. */
const HELD_FOR: Readonly<Record<HeldKind, string>> = { stated: "asked for a stated line", machine: "refused by the machine", outside: "refused for paths its lanes do not hold" };

/**
 * A stage held at its end, its checks passed: for faults the session states (STATED_HOLD), by the machine
 * (MACHINE_HOLD), or for paths its lanes do not hold (OUTSIDE_HOLD). One the session states waits while its lane holds
 * nothing new; once its lane holds only commits that change no file (the stated lines), its end is read again. One the
 * machine refused is read again at once, each advance. One outside its paths waits until the trunk grants every path,
 * then takes the trunk into its lane, which the end's guard reads its lanes from. Each is read on the round's verdicts,
 * with no check run and no round spent; a lane changed in its files is gated again whole.
 */
async function heldEnd(o: AdvanceOptions, dir: string, run: RunConfig, s: RunState, t: Tx, id: StageId, lineOf: (check: string) => Line, kind: HeldKind): Promise<boolean | "gate again"> {
  const st = s.stages[id]!;
  const a = { repo: o.repo, game: o.game, stage: id, now: o.now };
  const rec = heldFile(dir, id, st.round, kind);
  const held = existsSync(rec) ? (JSON.parse(readFileSync(rec, "utf8")) as { head: string | null }).head : null;
  if (held === null || laneStateOf(a) !== "held") {
    st.hold = null;
    return "gate again";
  }
  if (kind === "stated" && sha(whereStage(a), "HEAD") === held) return false;
  // One the machine refused is read again once its gap has passed by the run's clock: two advances in a row change
  // nothing, and a machine still loaded is not handed another loop at once.
  if (kind === "machine" && Date.parse(o.now) - Date.parse((JSON.parse(readFileSync(rec, "utf8")) as { at: string }).at) < MACHINE_READ_GAP_MS) return false;
  if (changedSince(a, held).length > 0) {
    st.hold = null;
    t.log("gate", `${kind}-changed|${id}|r${st.round}|${t.at}`, { stage: id, round: st.round, what: `the lane changed in its files since its end was ${HELD_FOR[kind]}: the gate is read again whole` });
    return "gate again";
  }
  // One outside its paths: nothing moves while a path is not granted. Once all are, the lane takes the trunk that
  // grants them, as its end will, so the end's guard reads its lanes there; a trunk that does not merge is the end's
  // refusal, which the stage's own round mends.
  let refused: EndOut | null = null;
  if (kind === "outside") {
    if (ungranted(a, (JSON.parse(readFileSync(rec, "utf8")) as { paths: string[] }).paths).length > 0) return false;
    const m = await trunkIntoHeld(a);
    if (m.kind === "waits") return false;
    if (m.kind === "merged") t.log("trunk", `trunk|${id}|r${st.round}|granted|${t.at}`, { stage: id, round: st.round, when: "granted", from: m.from, to: m.to });
    if (m.kind === "conflict") refused = { stage: id, game: o.game, state: "refused", merged: null, pushed: null, faults: [m.fault], lines: [], checkFiles: [] };
  }
  const vfile = join(dir, "verdicts", `${id}.json`);
  const file = existsSync(vfile) ? (JSON.parse(readFileSync(vfile, "utf8")) as VerdictFile) : null;
  const e = refused ?? (await endInLane({ ...a, runs: o.runs }));
  const scrub = scrubber(o);
  const roundDir = join(dir, "results", id, `r${st.round}`);
  // The reading before keeps its log beside this one's.
  if (kind !== "stated" && existsSync(join(roundDir, "stage-end.log"))) renameSync(join(roundDir, "stage-end.log"), join(roundDir, `stage-end.before-${t.at.replace(/[^0-9A-Za-z]/g, "")}.log`));
  writeFileSync(join(roundDir, "stage-end.log"), `${scrub([...e.lines, ...e.faults.map((f) => `${f.code} ${f.path}: ${f.message}`), `stage end: ${e.state}`].join("\n"))}\n`);
  t.log("gate", `${kind}-read|${id}|r${st.round}|${t.at}`, { stage: id, round: st.round, end: e.state, faults: e.faults.map((f) => f.code) });
  if (statedOnly(e)) return holdStated(o, dir, st, t, id, e);
  if (machineOnly(e)) {
    machineRefused(o, dir, s, t, id, e);
    return false;
  }
  if (outsideOnly(e)) return holdOutside(o, dir, st, t, id, e);
  st.hold = null;
  const results: StageResult[] = st.work.map((_, p) => gatedResult(dir, id, st.round, p));
  const ended = e.state === "merged" ? file : withStageEnd(file, { ...e, faults: e.faults.map((f) => ({ ...f, path: scrub(f.path), message: scrub(f.message) })) });
  if (ended !== file && ended !== null) writeFileSync(vfile, `${JSON.stringify(ended, null, 2)}\n`);
  const owners = await gateOwners(o, s, id);
  await afterGate(s, t, { run, id, gateWordsRun: 0, file: ended, gateError: null, results, asks: openAsks(dir, id, stageOf(id).lanes), filed: readAsks(dir).map((x) => ({ id: x.id, status: x.status, to: x.to })), notes: readLateNotes(dir).map((n) => n.id), lineOf, flatGame: async () => null, evidence: relative(dir, vfile), commit: e.merged ?? "", ...owners });
  if (e.state === "merged" && s.stages[id]!.status === "done") carryReferee(dir, o.game, s, t, id, st.round);
  return true;
}

/**
 * Whether a round's failed gate failed on the gate's own words: any blocking check but the session's judgment (a
 * registered check is the gate's words), or the session's judgment of fail naming the words it found unmet. A judgment
 * of fail recorded before judgments named them (`unmet`) is not counted: it may have been tuning (the third game's
 * mechanic, 2026-12-10, failed twice on findings its referee said were not the gate's words).
 */
function failedOnGateWords(dir: string, id: StageId, round: number, blocking: readonly string[]): boolean {
  const others = blocking.filter((b) => b !== JUDGED_CHECK);
  if (others.length > 0) return true;
  if (!blocking.includes(JUDGED_CHECK)) return false;
  const j = readJudged(dir, id, round);
  return j !== null && j.verdict === "fail" && (j.unmet ?? []).length > 0;
}

/**
 * How many failures of the gate's own words in a row end with this round's gate: 0 when this one is not of the gate's
 * words (or passed), 1, or 2 when the round before failed on the gate's words too (the journal's gate row for it). The
 * fix ladder's rung that starts fresh drafts waits for 2 (run/state.ts `fixLoop`).
 */
function gateWordsRun(dir: string, id: StageId, round: number, file: VerdictFile | null): number {
  if (file === null || !failedOnGateWords(dir, id, round, file.blocking)) return 0;
  if (round <= 1) return 1;
  const key = `gate|${id}|r${round - 1}`;
  const before = readJournal(dir).filter((x) => x.event === "gate" && (x.key === key || x.key.startsWith(`${key}|`))).at(-1);
  const blocking = Array.isArray(before?.["blocking"]) ? (before["blocking"] as string[]) : [];
  return blocking.length > 0 && failedOnGateWords(dir, id, round - 1, blocking) ? 2 : 1;
}

/**
 * At a gate, once the round's work is committed, the lane takes the trunk before its checks are read, so a gate reads
 * the checks the trunk holds now, as its end's loop will: a launch that found the round's work uncommitted left the
 * merge to here. A merge that conflicts is undone; the gate then reads the lane as it is, and its end refuses on the same
 * conflict, which sends it to a fix round whose launch names the files. Returns the lines for the gate's log.
 */
async function trunkAtGate(a: { readonly repo: string; readonly game: string; readonly stage: StageId }, t: Tx, round: number): Promise<readonly string[]> {
  const m = await trunkIntoHeld(a);
  switch (m.kind) {
    case "current":
      return [];
    case "merged":
      t.log("trunk", `trunk|${a.stage}|r${round}|gate`, { stage: a.stage, round, when: "gate", from: m.from, to: m.to });
      return [`the lane took the trunk before its gate (${m.from.slice(0, 12)} to ${m.to.slice(0, 12)})`];
    case "waits":
      return [`the trunk was not merged before the gate: ${m.reasons.join("; ")}`];
    case "conflict":
      return [`the trunk does not merge into the lane (${m.fault.path}): the merge was undone, the gate reads the lane as it is, and its end refuses on the same conflict`];
  }
}

/** F4's dropped variant (2.2): its lanes are freed and its branch kept under dropped/, read as a stage end. */
function dropped(a: { readonly repo: string; readonly game: string; readonly stage: StageId; readonly now: string }): EndOut {
  const d = dropStage(a);
  return { stage: a.stage, game: a.game, state: d.ok ? "merged" : "refused", merged: null, pushed: null, faults: d.faults, lines: d.lines, checkFiles: [] };
}

function launchOf(o: AdvanceOptions, dir: string, run: RunConfig, id: StageId, round: number, part: number, work: Work, role: string, why: string, index: BriefIndex, lane: string | null): Launch {
  const out = resultFile(dir, id, round, part);
  // A job measures the stage's own code: it runs in the lane's tree. The runner starts it and waits for it (job-start.ts):
  // the session records the launch, which starts it, and no line of the job's is run in the background by hand.
  if (work === "job") {
    const cwd = lane === null ? YARD : join(lane, "yard");
    const plan = { stage: id, round, part, cwd, argv: [join(cwd, "harness", "bin", "yard.ts"), "job", id, "--game", run.game, "--round", String(round), "--out", out], out, log: join(dir, "results", id, `r${round}`, `p${part}.job.log`) };
    planJob(jobPlanFile(dir, id, round, part), plan);
    return { stage: id, round, part, work, role, line: `pnpm yard advance --game ${run.game} --launched ${id}=job`, then: waitLine(run.game) };
  }
  if (work === "session") return { stage: id, round, part, work, role, line: `the session: ${stageOf(id).title} (${why}); then write ${out}`, then: `pnpm yard advance --game ${run.game}` };
  if (!isShape(work)) throw new Error(`${id}: no launch line for ${work}`);
  const { folder: briefs, agents, worker } = writeStageBriefs({ game: run.game, dir, id, round, part, role, shape: work, index, repo: o.repo });
  return {
    stage: id,
    round,
    part,
    work,
    role,
    line: { workflow: { scriptPath: join(YARD, "harness", "shapes", `${work}.js`), args: { game: run.game, run: dir, stage: id, round, part, role, roles: ROLES[work], briefs, worker, agents, ...atOnce() } } },
    then: `pnpm yard advance --game ${run.game} --launched ${id}=<run id>`,
  };
}

/**
 * `atOnce` for a launch line, when this machine names how many of a run's agents may work at a time (YARD_AT_ONCE: a
 * model pool shared with other work). A shape reads it (brief/common.js); without it the runtime's bound of six stands.
 */
export function atOnce(env: NodeJS.ProcessEnv = process.env): { atOnce?: number } {
  const said = env["YARD_AT_ONCE"];
  if (said === undefined || said === "") return {};
  const n = Number(said);
  if (!Number.isInteger(n) || n < 1) throw new Error(`YARD_AT_ONCE is "${said}": a whole number of agents, 1 or more`);
  return { atOnce: n };
}

// ---- the command ------------------------------------------------------------------------------------------------------

/** What the session runs in the background once a job is launched: it is told when the job's process has exited. */
export const waitLine = (game: string): string => `Run \`pnpm yard wait --game ${game}\` in the background: it exits when the job's process has, with the job's last lines and what to run next.`;

export function printOut(out: AdvanceOut): void {
  for (const l of out.lines) console.log(l);
  for (const n of out.notes) console.log(n);
  for (const r of out.revive) console.log(r.line);
  for (const j of out.judge) console.log(j.line);
  for (const l of out.launches) console.log(`launch ${l.stage} r${l.round}${l.part ? ` part ${l.part + 1}` : ""} ${l.work} (${l.role}): ${typeof l.line === "string" ? l.line : JSON.stringify(l.line)}\n  then: ${l.then}`);
  for (const m of out.messages) console.log(`message to the owner: ${m.message}\n  then: pnpm yard advance --game ${out.game} --sent '${m.key}'`);
  console.log(`advance: ${out.standing}`);
}

/**
 * Starts each job part `--launched <stage>=job` names, when its stage is ready with a planned job and it is not running
 * already. A stage that is not ready, or not a job's, is left to `advance`, which refuses it or finds it recorded.
 */
export function startJobs(dir: string, ids: readonly StageId[], now: string): readonly string[] {
  if (ids.length === 0 || !existsSync(join(dir, "state.json"))) return [];
  const s = readState(dir);
  return ids.flatMap((id) => {
    const st = s.stages[id];
    if (st === undefined || st.status !== "ready" || st.work[st.part] !== "job") return [];
    const plan = startJob(jobPlanFile(dir, id, st.round, st.part), now);
    return plan === null ? [] : [`started ${id}'s job in its lane (process ${plan.pid}, its output in ${relative(dir, plan.log)}); advance reads its result once that process has exited. ${waitLine(basename(dir))}`];
  });
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      game: { type: "string" },
      launched: { type: "string", multiple: true },
      resume: { type: "string" },
      sent: { type: "string", multiple: true },
      judged: { type: "string" },
      unmet: { type: "string" },
      carry: { type: "string", multiple: true },
      regate: { type: "string" },
      why: { type: "string" },
      runs: { type: "string" },
      repo: { type: "string" },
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
  const judged = values.judged === undefined ? null : /^([A-Z][0-9]+)=(pass|fail)$/.exec(values.judged);
  const badJudged = values.judged !== undefined && (judged === null || (values.why ?? "").trim() === "");
  const badRegate = values.regate !== undefined && (!/^[A-Z][0-9]+$/.test(values.regate) || (values.why ?? "").trim() === "" || values.judged !== undefined);
  const unmet = values.unmet === undefined ? [] : values.unmet.split(",").map((x) => Number(x.trim()));
  const carry = (values.carry ?? []).map(parseCarry);
  const badJudgedMore = (values.judged === undefined && (values.unmet !== undefined || carry.length > 0)) || unmet.some((n) => !Number.isInteger(n)) || carry.some((c) => c === null);
  if (values.game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(values.game) || launched.some(([, r]) => r === undefined || r === "") || !Number.isInteger(workers) || workers < 1 || Number.isNaN(Date.parse(now)) || badJudged || badJudgedMore || badRegate) {
    console.error('usage: pnpm yard advance --game <id> [--launched <stage>=<run id>]... [--resume <said>] [--judged <stage>=pass --why "<what the session read>" [--carry "<stage>: <finding>"]... | --judged <stage>=fail --unmet <n>[,<n>] --why "<which of the gate\'s words is not met>"] [--regate <stage> --why "<what was fixed in the harness>"] [--runs <dir>] [--repo <dir>] [--harness <dir>] [--claude <dir>] [--now <iso>] [--workers N] [--json]');
    return 2;
  }
  try {
    // A job's launch starts it (job-start.ts): here, at the command's boundary, so a test that calls `advance` records
    // a launch and starts nothing.
    const runs = resolve(values.runs ?? join(YARD, "runs"));
    for (const line of startJobs(join(runs, values.game), launched.filter(([, r]) => r === "job").map(([id]) => id), new Date(now).toISOString())) console.log(line);
    const out = await advance({
      game: values.game,
      runs,
      repo: topOf(resolve(values.repo ?? YARD)),
      harness: resolve(values.harness ?? HARNESS),
      claude: resolve(values.claude ?? join(homedir(), ".claude", "projects")),
      now: new Date(now).toISOString(),
      workers,
      launched: launched.map(([s, r]) => [s, r!] as const),
      resume: values.resume ?? null,
      sent: values.sent ?? [],
      judged: judged === null ? [] : [{ stage: judged[1]!, verdict: judged[2] as "pass" | "fail", why: values.why!.trim(), ...(unmet.length > 0 ? { unmet } : {}), ...(carry.length > 0 ? { carry: carry as { stage: string; finding: string }[] } : {}) }],
      regate: values.regate === undefined ? null : { stage: values.regate, why: values.why!.trim() },
    });
    if (values.json) console.log(JSON.stringify(out));
    else printOut(out);
    return out.standing === "halted" || out.notes.length > 0 ? 1 : 0;
  } catch (e) {
    console.error(`yard advance: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
}
