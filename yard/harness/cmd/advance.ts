// `pnpm yard advance --game <id>`: advances a game's run (DESIGN 2.1). It is safe to run at any time, can be killed
// and run again at any point, and run twice in a row changes nothing. It does five things:
//
//   1. Collect: each running stage whose workflow, job or session work has returned is read. A stopped list or a
//      failed row in the workflow's journal prints a revive instruction, and nothing else happens to that stage. And each
//      reading of a landed commit (run/reading.ts): what it found is filed where it is mended (run/found.ts), and one that
//      died is started again.
//   2. End: a stage whose round is back is committed in its lane and asked one question, can the game be played through
//      (run/stage.ts `endStage`; the owner, 2026-12-21, BRIEF 5.89). On yes it lands on the trunk, and its reading starts
//      in the background. Only a game that cannot be played through opens a fix round. The last stage does not close
//      while a late-note row is owed.
//   3. Notes: a late-note row a result took is journaled; a row nobody took in one cycle is red (exit 1).
//   4. Launch: each ready stage gets its lanes (`stage start`; a stage that holds them but no longer runs is parked
//      on its branch), its briefs and one launch line. A job runs in the lane: its launch line is `--launched
//      <stage>=job`, which starts it (run/job-start.ts), and its result is read once its process has exited; the
//      session hears of that exit by `pnpm yard wait` (cmd/wait.ts), run in the background. A stop page is written here.
//   5. Report: STATUS.md, whether the newest landing is ready to host, and one of: launches printed, waiting, at a stop,
//      halted, finished.
//
// A stage with no lane (T0, the pages) is the session's own work on the trunk: its checks are read where advance runs.
//
// The session launches each line, records it, and runs advance again when anything returns:
//
//   pnpm yard advance --game <id>                          what runs next
//   pnpm yard advance --game <id> --launched T2=<run id>   after launching a workflow (or T0=session)
//   pnpm yard advance --game <id> --launched T5=job        starts a job part in its lane and records it
//   pnpm yard wait --game <id>                             in the background: exits when the job's or reading's process has
//   pnpm yard advance --game <id> --resume "<said>"        after the owner answers a halt (a `by hand` row)
//   pnpm yard advance --game <id> --sent <key>             after sending a message to the owner it printed
//   pnpm yard advance --game <id> --regate T1 --why "<what was wrong>"
//                                                          the playable test was wrong of the stage's last round: that
//                                                          round is ended again, and the fix round it opened is taken back,
//                                                          unspent (a `by hand` row); refused once that round is launched
//
// --runs <dir>     the runs folder (default yard/runs); the run is <runs>/<game>/
// --repo <dir>     the repository whose lanes the stages run in (default: the one this harness is in, the trunk's
//                  checkout; no stage writes it)
// --harness <dir>  another harness folder (a scripted registry). A stage's checks then read it too; without it, they read
//                  the landed commit's own harness
// --claude <dir>   where Claude Code keeps workflow records (default ~/.claude/projects)
// --now <iso>      the clock (a dry run's)
// --workers N      threads a check may start (default 2)
// --json           the outcome as one JSON object

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, loadavg, uptime } from "node:os";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type Harness, openHarness } from "../checks/registry.ts";
import type { Verdict } from "../checks/types.ts";
import { PHASES, PLAYER_CHECKS, type Shape, STAGES, type StageId, type Work, stageOf } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import { forgetJob, jobAlive, jobHaltOf, jobPlanFile, jobStanding, launchedJobs, logTail, planJob, readJobPlan, readingPlanFile, startJob, waitGone } from "../run/job-start.ts";
import { measuresNow, watchedOf } from "../run/progress.ts";
import { billLines, billOf, gameOverPlan, stagesOverPlan } from "../run/bill.ts";
import { appendDecisions, readDecisions } from "../run/decisions.ts";
import { appendJournal, type JournalRow, readJournal } from "../run/journal.ts";
import { processTable } from "../run/reap.ts";
import { type RecordRoots, recordJson, recordRootsOf } from "../run/record-path.ts";
import {
  API_GONE,
  BLOCKS_PLAY,
  type Found,
  HALTS,
  MACHINE_HOLD,
  OUTSIDE_HOLD,
  READING_HOLD,
  type ReadingRun,
  type RunConfig,
  type RunState,
  type Standing,
  type StageResult,
  type StopNo,
  Tx,
  askedBack,
  bandWhy,
  degrade,
  endStage as stageDone,
  firstRuns,
  followContract,
  followOwed,
  freshWork,
  gradeOf,
  haltRun,
  loopNext,
  markSent,
  mendRound,
  parseResult,
  readRun,
  readState,
  readyStages,
  resume,
  roundKey,
  sendMessage,
  standingOf,
  writeState,
} from "../run/state.ts";
import { type VerdictFile, advisoryListsOf, writeVerdictFile } from "../run/verdict.ts";
import { LANES, everyLane, isAncestor, readConfig, readJson, readRecord, sha, spares, topOf } from "../run/lanes.ts";
import { type EndOut, type Landed, type TrunkIn, checkpoint, dropStage, endStage as endInLane, laneStateOf, markRound, parkStage, stagePaths, startStage, trunkIntoHeld, unsettled, whereStage } from "../run/stage.ts";
import { RECORD_STAGE, recordReferences } from "../run/references.ts";
import { carryOlderRound } from "../run/carry.ts";
import { backLine, closeTaken, fileBacks, fileFound, foundLine, openFound, whereTo } from "../run/found.ts";
import { type Gap, gapOf } from "../run/gaps.ts";
import type { Fault } from "../run/guard.ts";
import { withdrawRound, takeNewRule } from "../run/in-flight.ts";
import { keepPlayable } from "../run/keep.ts";
import { carryReferee, refereeOf, unmendedGate } from "../run/referee.ts";
import { asking, measuredLines, recordRead } from "../run/measured.ts";
import { type Playable, writePlayable } from "../run/playable.ts";
import { hasClient, playNowLine } from "../run/play-copy.ts";
import { readPin } from "../run/pin.ts";
import { HALTED_STARTS, type Part, type ReadArgs, factsOf, partVerdicts, readReading, seenIn, startReading, testIsGames } from "../run/reading.ts";
import { PARTS, type PartName, type Seen } from "../run/seen.ts";
import { type ContractParts, contractChanges } from "../jobs/contract.ts";
import { commitRunFolder } from "../run/run-folder.ts";
import { type ArtDisk, artDiskNow } from "../run/art-disk.ts";
import { packOf, plant } from "../run/blind.ts";
import { castOf, seatsOf } from "../brief/cast.ts";
import { main as checkMain } from "./check.ts";
import { writeStopPage } from "../stop/write.ts";
import { type BriefIndex, briefIndex, lateNotesStep, notesStatusLine, redLines, writeStageBriefs } from "../brief/advance.ts";
import { owedRows, readLateNotes } from "../brief/late-notes.ts";
import { askLine, asksOf, harnessAsks, ownerAsks, readAsks, unownedAsks } from "../run/asks.ts";

export const about = "--game <id> [--launched S=<run id>] [--resume <said>]: collect, end, launch; safe to run any time";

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
  /** Whether the newest landing may be hosted, and where the run waits, in words. */
  readonly lines: readonly string[];
  /** Late-note rows nobody took in one cycle: red, back to intake (DESIGN 1.4). */
  readonly notes: readonly string[];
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
  /** A round ended again after the playable test was wrong of it (`--regate`). */
  readonly regate?: Regate | null;
  /** How the disk is read when an art batch launches (run/art-disk.ts); a test gives its own. */
  readonly artDisk?: ArtDisk;
  /** Where blind builds and their sealed keys are kept (run/blind.ts); a test gives its own folder. */
  readonly blindDir?: string;
  /** Reads a landed commit; a test reads it in this process, and is the same twice. Absent: in the background (run/reading.ts). */
  readonly read?: (a: Omit<ReadArgs, "say">) => Promise<void>;
};

/** `--regate <stage> --why "<what was wrong>"`. */
export type Regate = { readonly stage: StageId; readonly why: string };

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

/** Requests across lanes (2.1) this stage was named to close and left open: findings, for the next stage of its lane. */
const openAsks = (dir: string, id: StageId): readonly Seen[] => asksOf(readAsks(dir), id).map((a) => ({ id: `ask:${a.id}`, kind: "ask", what: `${a.what} (ask ${a.id}, to ${a.to}, left open by ${id})`, file: a.path ?? null, size: 1 }));

/** What a stage held at its end waits on: the faults, the lane's head when it was held, and when. */
type HeldEnd = { readonly head: string | null; readonly faults: readonly Fault[]; readonly at: string };
const heldFile = (dir: string, id: StageId, round: number): string => join(dir, "results", id, `r${round}`, "held.json");
const readHeld = (dir: string, id: StageId, round: number): HeldEnd | null => readJson<HeldEnd>(heldFile(dir, id, round));

/** How long a stage the machine did not let end waits before an advance asks again, by the run's clock. */
const MACHINE_READ_GAP_MS = 10 * 60_000;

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

/** Whether a stage held for the session still waits: something it was held for stands, with the lane as it was. */
function stillOutside(o: AdvanceOptions, dir: string, id: StageId, round: number): boolean {
  const held = readHeld(dir, id, round);
  const a = { repo: o.repo, game: o.game, stage: id };
  if (held === null || laneStateOf(a) !== "held") return false;
  return sha(whereStage(a), "HEAD") === held.head && unsettled(a, held.faults).length > 0;
}

/** The line advance prints for a stage held for what only the session can settle. */
function outsideLine(o: AdvanceOptions, dir: string, id: StageId, round: number): string {
  const held = readHeld(dir, id, round);
  const a = { repo: o.repo, game: o.game, stage: id };
  const lane = stageOf(id).lanes[0] ?? "gameplay";
  let stands: readonly Fault[] = held?.faults ?? [];
  try {
    stands = unsettled(a, stands);
  } catch {
    // The lane is not held: the next advance ends the round again.
  }
  const left = stands.filter((f) => f.code === "path.outside").map((f) => f.path);
  const others = stands.filter((f) => f.code !== "path.outside");
  const grant = left.length === 0 ? "" : ` Not granted: ${grantsOf(left, o.game).join(", ")}. Grant each to its ${lane} lane on the trunk (in yard/games/${o.game}/game.json, under "lanes": {"${lane}": [...]}) and commit it there, or put it back in the lane as the trunk holds it.`;
  const other = others.length === 0 ? "" : ` ${others.map((f) => `${f.path} ${f.message}`).join("; ")}: put each right in the stage's lane (\`pnpm yard stage where ${id} --game ${o.game}\`).`;
  return `${id} waits on you: round ${round} lands once you settle what only you can, so no round is opened and its work stays on its branch.${grant}${other} Then \`pnpm yard advance --game ${o.game}\` ends it.`;
}

/** The line advance prints for a stage whose end the machine did not let through. */
function machineLine(dir: string, game: string, id: StageId, round: number): string {
  const held = readHeld(dir, id, round);
  return `${id}'s end was not answered (${held?.faults.map((f) => `${f.code}: ${f.message}`).join("; ") ?? "no reason kept"}), so no round is opened: \`pnpm yard advance --game ${game}\` asks it again by itself${held === null ? "" : ` from ${new Date(Date.parse(held.at) + MACHINE_READ_GAP_MS).toISOString()}`}.`;
}

/**
 * The referee's findings in a round's result, in its three lists (run/referee.ts): those of the stage's own words (mended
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

/**
 * The line for a landed stage no check is registered for (the mechanic document, the shelf): the session reads its result
 * against the stage's words. It is said until a stage that rests on it has started, and nothing waits on it.
 */
function unreadLines(o: AdvanceOptions, s: RunState, h: Harness): readonly string[] {
  return STAGES.flatMap((g) => {
    const st = s.stages[g.id]!;
    if (st.status !== "done" || g.lanes.length === 0 || [...h.registry.checks.values()].some((c) => c.stages.includes(g.id))) return [];
    if (STAGES.some((x) => x.needs.includes(g.id) && s.stages[x.id]!.started !== null)) return [];
    return [`read ${g.id} r${st.round}: no check is registered for it, and it has landed. Read its result (yard/runs/${o.game}/results/${g.id}/r${st.round}/) against the stage's words: ${g.gate}. Nothing waits on you; place what you find with \`pnpm yard note --game ${o.game} --by maintainer --placed <stage> "<the finding>"\`.`];
  });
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

/** Whether a stage's checks read its commit's own harness: yes, unless advance was given another (`--harness`). */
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
 * touched: the launch goes out on the lane as it is, its line says so, and the round's end commits that work and then
 * takes the trunk. A merge that conflicts is undone and the stage does not launch; its line names the files, and the next
 * advance after the merge is made by hand launches it. The lines are the same each advance until something changes; a merge
 * is a journal row, not a line. `conflicts`: the merge itself conflicts.
 */
async function trunkAtLaunch(o: AdvanceOptions, t: Tx, id: StageId, st: RunState["stages"][string]): Promise<{ readonly ok: boolean; readonly conflicts?: boolean; readonly lines: readonly string[] }> {
  const { round, part } = st;
  const m: TrunkIn = await trunkIntoHeld({ repo: o.repo, game: o.game, stage: id });
  switch (m.kind) {
    case "current":
      return { ok: true, lines: [] };
    case "merged":
      // Keyed by the launch, not the commit: a killed advance's rerun and an unbroken run write the same journal keys.
      t.log("trunk", `trunk|${id}|${roundKey(st)}|p${part}|launch`, { stage: id, round, part, when: "launch", from: m.from, to: m.to });
      return { ok: true, lines: [] };
    case "waits": {
      const shown = m.reasons.slice(0, 3).join("; ") + (m.reasons.length > 3 ? `; and ${m.reasons.length - 3} more` : "");
      return { ok: true, lines: [`${id} r${round} launches without the trunk merged into its lane (${shown}): it runs on the harness its lane holds, and its end takes the trunk once it has committed the round's work`] };
    }
    case "conflict":
      return {
        ok: false,
        conflicts: m.fault.code === "merge.conflict",
        lines: [
          `${id} r${round} does not launch: its lane (\`pnpm yard stage where ${id} --game ${o.game}\`) does not take the trunk: ${m.fault.path}: ${m.fault.message}. Put it right there, then run advance again.`,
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
  // An advisory's lines under it, from its stage's verdict file: the list is what the stop shows, not its count.
  const under = (f: Found): readonly string[] => (f.kind === "list" ? (advisoryListsOf(dir, f.stage).get(f.id) ?? []).map((line) => `  - ${line}`) : []);
  const backs = STAGES.flatMap((g) => (s.stages[g.id]!.backs ?? []).filter((x) => x.closed === null).map((x) => `- ${backLine(s.game, x)}`));
  const open = [...backs, ...openFound(s).flatMap((f) => [`- ${foundLine(f)}`, ...under(f)])];
  const sinceStop = n === 1 ? null : s.stops[`${(n - 1) as StopNo}`].left;
  const reads = s.readings.map((r) => `- ${r.stage} round ${r.round} at ${r.commit.slice(0, 12)}: ${PARTS.filter((p) => !r.filed.includes(p)).join(", ")} still to come`);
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
    ...(reads.length ? ["## Still being read: this page is written again when they end", ...reads, ""] : []),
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
 * The open asks: those to the harness (a harness unit answers them), those a stage was named to close, those to a lane with
 * no stage named yet, and those to the owner. None holds a stage.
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
    `## Open asks: ${harness.length} to the harness, ${named.length} a stage was named to close, ${unowned.length} with no stage named, ${owner.length} to the owner`,
    "",
    ...(owner.length ? ["To the owner (the next stop page asks each among its questions):", ...owner.map(line), ""] : []),
    ...(harness.length ? ["To the harness (a harness unit answers them with `pnpm yard ask --answer`):", ...harness.map(line), ""] : []),
    ...(named.length ? ["A stage was named to close (left open, each goes on to the next stage of its lane):", ...named.map(line), ""] : []),
    ...(unowned.length ? ["To a lane, with no stage named (`pnpm yard ask --assign <id> --stage <stage>` names one):", ...unowned.map(line), ""] : []),
  ];
}

/** The jobs and readings running for the game, each with where it stands (run/progress.ts); nothing when none runs. */
function measuresPart(dir: string, s: RunState, now: string): string[] {
  const lines = measuresNow(dir, watchedOf(dir, s), now);
  return lines.length === 0 ? [] : ["## Running alongside", "", ...lines, ""];
}

/** What the landings and their readings found that is still open, worst first; the advisory lists as a count, since the stop page draws them. */
function foundPart(s: RunState): string[] {
  const open = openFound(s);
  const lists = open.filter((f) => f.kind === "list");
  const rest = open.filter((f) => f.kind !== "list");
  if (open.length === 0) return [];
  return [`## Found and open: ${open.length}, worst first`, "", ...rest.map((f) => `- ${foundLine(f)}`), ...(lists.length > 0 ? [`- lists for a reader, on the stop page: ${lists.map((f) => `${f.id} (${f.size})`).join(", ")}`] : []), ""];
}

/** How each stage's long measures were made (LN377). */
function measuredPart(s: RunState): string[] {
  const lines = measuredLines(s);
  return lines.length === 0 ? [] : ["## Measured", "", ...lines, ""];
}

/** A stage's row's word on what the runner did not send back (LN384), still open, and the result it still owes while a round at work follows a change. */
export function openCell(st: RunState["stages"][string]): string {
  const backs = (st.backs ?? []).filter((b) => b.closed === null).map((b) => `would have sent the game back to ${b.to} (${b.cause === "asked" ? "asked" : "flat game"}): an ask on the next stop page`);
  const follow = st.follow ? [`follows what changed before it once round ${st.follow.round} has landed`] : [];
  return [...backs, ...follow].join("; ");
}

function writeStatus(dir: string, run: RunConfig, s: RunState, journal: readonly JournalRow[], now: string, standing: Standing, lanes: string, play: string, newest: string): void {
  const grade = gradeOf(s);
  const flagAt = LIMITS["agent.stage-flagged"].value;
  const rows = STAGES.map((g) => {
    const st = s.stages[g.id]!;
    const age = st.status === "running" || st.status === "gating" ? hours(st.started, now) : 0;
    const flag = st.status === "running" && age >= flagAt ? ` (over ${flagAt} h)` : "";
    const waits = st.revive ? `revive ${st.revive.run}` : st.hold ?? "";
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
    newest,
    "",
    `Grade so far: ${grade.grade}${grade.why.length ? ` (${grade.why.join("; ")})` : ""}`,
    ...(s.halt ? ["", `HALTED: ${s.halt.message}`] : []),
    `Stops: ${run.stops.length ? run.stops.join(", ") : "none"}. ${nextStop === undefined ? "Every stop passed." : `Next: stop ${nextStop}${expected ? `, expected by ${expected}` : ""}.`}`,
    run.restartJob
      ? "Restart job: installed."
      : "Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.",
    `Bill: ${billLines(billOf(journal, run.plan)).join("; ")}`,
    "Load: the journal samples the machine's load average at every stage's end; `pnpm yard bench` splits the load into the harness's own process tree and the rest.",
    `First run: ${STAGES.filter((g) => s.stages[g.id]!.firstRun).length} stages have never completed under the harness.`,
    notesStatusLine(dir, journal),
    lanes,
    "",
    "| Stage | Status | Round | Role | Age | Waits on | Owes | Last notes line |",
    "|---|---|---|---|---|---|---|---|",
    ...rows,
    "",
    ...foundPart(s),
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
  if (!existsSync(join(dir, "run.json"))) throw new Error(`no run at ${dir}; \`pnpm yard stage-new\` starts one`);
  const run = readRun(dir);
  const s = readState(dir);
  const journal: JournalRow[] = [...readJournal(dir)];
  const keys = new Set(journal.map((r) => r.key));
  const tx = () => new Tx(o.now);
  let opened: Harness | null = null;
  const harness = async (): Promise<Harness> => (opened ??= await openHarness(o.harness));
  const commit = (t: Tx) => {
    journal.push(...appendJournal(dir, t.rows, keys));
    appendDecisions(dir, t.decisions);
    writeState(dir, s);
  };

  // A run from before a check stopped being able to hold a stage goes on from where it stands (run/in-flight.ts).
  const workAt = (id: StageId): boolean => {
    try {
      return ["held", "parked"].includes(laneStateOf({ repo: o.repo, game: o.game, stage: id }));
    } catch {
      return false; // no lanes on this machine yet
    }
  };
  {
    const t = tx();
    if (takeNewRule(s, t, journal, workAt)) commit(t);
  }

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

  let taken: string | null = null;
  let rewritten: string | null = null;
  if (o.regate) {
    const { stage, why } = o.regate;
    const said = `${stage} ended again by hand: ${why}`;
    if (!journal.some((r) => r.event === "by hand" && r.stage === stage && typeof r["what"] === "string" && r["what"].endsWith(why))) {
      const t = tx();
      const round = withdrawRound(s, t, journal, stage, workAt, why);
      t.decide(stage, "runner", `Ended ${stage}'s round ${round} again by hand, taking back the round it opened: ${why}`, "let that round run", `results/${stage}/r${round}/stage-end.log`, "launch the round instead", `regate|${stage}|r${round}|${o.now}`);
      commit(t);
      taken = `${said}: round ${round} is asked again whether the game can be played through, with no round spent`;
    }
  }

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
        t.log("ready", `ready|${g.id}|${roundKey(st)}|p${st.part}`, { stage: g.id, round: st.round, part: st.part, work: st.work[st.part], role: st.role });
      } else st.status = "gating";
      commit(t);
      bill(s, run, journal, commit, tx, g.id);
      moved = true;
    }
    if (s.halt !== null) break;

    // What each landed commit's reading has written since. A stop the owner stands at is written again with it.
    if (s.readings.length > 0) {
      const t = tx();
      if (await collectReadings({ o, dir, run, s, t, h: await harness() })) moved = true;
      commit(t);
      const waits = ([1, 2, 3] as const).find((n) => s.stops[`${n}`].reached !== null && s.stops[`${n}`].left === null);
      if (moved && waits !== undefined) {
        writePage(dir, s, waits);
        s.stops[`${waits}`].page = (await writeStopPage({ dir, n: waits, state: s, now: o.now, harness: o.harness, repo: o.repo })).page;
        commit(tx());
        rewritten = `stop ${waits}'s page is written again with what a reading found since: publish it again`;
      }
    }

    // 2. End each round that is back. The last stage does not close while a late-note row is owed: no round is left to
    // read it.
    for (const g of STAGES) {
      if (s.stages[g.id]!.status !== "gating") continue;
      if (g.id === LAST && owedRows(dir, journal).length > 0) continue;
      const t = tx();
      if (await endRound({ o, dir, run, s, t, h: await harness() }, g.id)) moved = true;
      commit(t);
      if (s.halt !== null) break;
    }
    if (s.halt !== null) break;

    // 3. Notes: each late-note row a result took, and each nobody took in one cycle (DESIGN 1.4).
    {
      const t = tx();
      lateNotesStep(dir, journal, t);
      commit(t);
      if (s.found.some((f) => f.closed === null)) {
        const c = tx();
        closeTaken(s, c, journal, new Set((await harness()).registry.checks.keys()));
        commit(c);
      }
    }

    // 4. Launch. A stop page is written here, then read on the next pass.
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
      t.log("ready", `ready|${id}|${roundKey(st)}|p${st.part}`, { stage: id, round: st.round, part: st.part, work, role: st.role });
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
  const lines: string[] = [taken, rewritten].filter((l) => l !== null);
  const host = hostLine(o, s);
  if (host !== null) lines.push(host);
  // A job running since an earlier advance is named at each advance with its wait, so a session that did not launch it
  // (a new one, or one that ran advance for something else) hears of its end. One just launched is named by its start.
  for (const j of launchedJobs(dir, s.stages))
    if (!o.launched.some(([id, r]) => id === j.stage && r === "job") && jobAlive(j.plan)) lines.push(`${j.stage}'s job runs (process ${j.plan.pid}, since ${j.plan.started ?? "its launch"}). ${waitLine(o.game)}`);
  for (const w of watchedOf(dir, s)) if (w.job.part < 0 && jobAlive(w.job.plan)) lines.push(`${w.label} runs alongside (process ${w.job.plan.pid}, since ${w.job.plan.started ?? "its start"}); what it finds is filed at the first advance after. ${waitLine(o.game)}`);
  const index = STAGES.some((g) => s.stages[g.id]!.status === "ready") ? await briefIndex(o.harness) : null;
  const merges = tx();
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status !== "ready" || s.halt !== null) continue;
    let folder: string | null = null;
    if (g.lanes.length > 0) {
      const lane = startInLane(o, s, g.id);
      lines.push(...lane.lines);
      if (!lane.ok) continue;
      folder = lane.folder;
      markRound({ repo: o.repo, game: o.game, stage: g.id }, st.round);
      let trunk = await trunkAtLaunch(o, merges, g.id, st);
      // A round a send-back opened, whose lane holds an older round's work the trunk does not, where the trunk does not
      // merge in: that work is carried as a patch its first agent applies or drops, and the stage starts from the
      // trunk, so the launch needs no merge by hand (run/carry.ts). The merge was undone, so the lane is as it was.
      if (trunk.conflicts === true) {
        try {
          const carried = carryOlderRound({ repo: o.repo, game: o.game, dir, id: g.id, round: st.round, role: st.role, part: st.part, now: o.now });
          if (carried !== null) {
            merges.log("carried", `carried|${g.id}|r${st.round}`, { stage: g.id, round: st.round, patch: relative(dir, carried.patch), kept: carried.kept, commits: carried.commits, note: carried.note });
            lines.push(`${g.id} r${st.round}: the trunk does not merge into its lane, which held ${carried.commits.length} commit${carried.commits.length === 1 ? "" : "s"} of an earlier round that never reached the trunk; they are carried as ${relative(dir, carried.patch)} (the branch kept as ${carried.kept}), the round starts from the trunk, and late note ${carried.note} tells its first agent to apply them or drop them, with reasons`);
            const again = startInLane(o, s, g.id);
            lines.push(...again.lines);
            if (!again.ok) continue;
            folder = again.folder;
            trunk = await trunkAtLaunch(o, merges, g.id, st);
          }
        } catch (e) {
          lines.push(`${g.id} r${st.round}: its lane's older work was not carried (${e instanceof Error ? e.message : String(e)})`);
        }
      }
      lines.push(...trunk.lines);
      if (!trunk.ok) continue;
    }
    // A stage that follows a need on the contract alone reads the contract its round launches on (`contractFollows`).
    if ((g.onContract ?? []).length > 0 && g.lanes.length > 0 && st.part === 0) st.contract = contractIn(o, folder!).at;
    if (st.work[st.part] === "play") lines.push(...(await plantBlindPair(o, dir, g.id, st.round, st.role)));
    launches.push(launchOf(o, dir, run, g.id, st.round, st.part, st.work[st.part]!, st.role, st.why, index!, folder));
    const mine = asksOf(readAsks(dir), g.id);
    if (mine.length > 0) lines.push(`${g.id} is asked to close ${mine.length} open ask${mine.length === 1 ? "" : "s"}: ${mine.map((a) => a.id).join(", ")} (its briefs list them; \`pnpm yard ask --game ${o.game} --list\`)`);
  }
  commit(merges);
  // A ready stage that cannot start in its lane launches nothing: the run waits, and the lines say on what.
  const standing = launches.length === 0 && standingOf(s) === "launches printed" ? "waiting" : standingOf(s);
  writeStatus(dir, run, s, journal, o.now, standing, lanesLine(o), playNowLine(dir, o.repo, o.game, o.now), newestLine(o, s));
  const owed = s.stages[LAST]!.status === "gating" ? owedRows(dir, journal) : [];
  for (const n of [1, 2, 3] as const) {
    const stop = s.stops[`${n}`];
    if (stop.reached !== null && stop.left === null) lines.push(`at stop ${n}: the owner plays first and reads ${stop.page ?? "the page"}; \`pnpm yard go\` leaves it`);
  }
  if (s.halt !== null) lines.push(`halted: ${HALTS[s.halt.reason]}${s.halt.stage ? ` at ${s.halt.stage}` : ""}. The owner's answer goes in with --resume.`);
  const revive = STAGES.flatMap((g) => {
    const r = s.stages[g.id]!.revive;
    return r === null ? [] : [{ stage: g.id, run: r.run, line: reviveLine(o.game, g.id, r.run, r.stopped, r.failed) }];
  });
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status !== "gating" || s.halt !== null) continue;
    if (st.hold === OUTSIDE_HOLD) lines.push(outsideLine(o, dir, g.id, st.round));
    if (st.hold === MACHINE_HOLD) lines.push(machineLine(dir, o.game, g.id, st.round));
    if (st.hold === READING_HOLD) lines.push(`${g.id} round ${st.round} has landed and waits on its own reading, which says whether another round follows.`);
  }
  lines.push(...(STAGES.some((g) => g.lanes.length > 0 && s.stages[g.id]!.status === "done") ? unreadLines(o, s, await harness()) : []));
  const notes = [
    ...redLines(dir, journal, o.game),
    ...owed.map((n) => `owed: ${LAST} waits, because late note ${n.row.id} ("${n.row.rule}") has no round left to read it. Back to intake: place it with \`pnpm yard note --game ${o.game} --place ${n.row.id}=<stage, check or path>\`.`),
  ];
  // The run's record, committed on the trunk by its path alone (run-folder.ts): nothing else commits it.
  lines.push(...(await commitRunFolder({ repo: o.repo, dir, game: o.game, now: o.now })).lines);
  return { game: o.game, standing, launches, revive, messages: s.outbox.map((m) => ({ key: m.key, message: m.message })), halt: s.halt?.message ?? null, lines, notes };
}

/**
 * Before an art batch launches (2.5 "Disk"): the run's disk plan read again at the art plan's count of pictures and the
 * free disk now. A volume that does not hold it with the floor halts the run (`disk-floor`) with the figure, and no line
 * is printed for any stage: no agent starts and no picture is generated. The stage stays ready, and launches once the
 * halt is answered and the disk holds the plan. Returns the stages read.
 */
export async function artDiskAtLaunch(s: RunState, t: Tx, run: RunConfig, read: ArtDisk): Promise<readonly StageId[]> {
  const disk = run.disk;
  if (disk === undefined || s.halt !== null) return [];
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
    t.log("bill", `bill|${id}|r${st.round}`, { stage: id, round: st.round, hours: b.stages[id]!.hours, plan: b.stages[id]!.plan, then: "at twice its plan: a tuning loop's next round is a premise attack" });
  }
  if (gameOverPlan(b) && !s.messages.includes("bill-game")) {
    const moving = STAGES.filter((g) => ["running", "gating", "ready"].includes(s.stages[g.id]!.status)).map((g) => g.id);
    sendMessage(s, t, "bill-game", `The run of ${s.game} is at twice its plan: ${billLines(b).join("; ")}. Still moving: ${moving.join(", ") || "nothing"}. Cost alone never ends a run; it goes on.`);
  }
  commit(t);
}

// ---- a round's end ----------------------------------------------------------------------------------------------------

/**
 * A part's result as its end reads it: a several round's referee findings of the stage's own words that no fixer of the
 * round took (a result from before the shape mended them) are its open items too (run/referee.ts `unmendedGate`). A page
 * has no result file.
 */
function resultOf(dir: string, id: StageId, round: number, part: number): StageResult {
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

/** What everything here needs: the run, its state, the row being written, and the harness's registry. */
type At = { readonly o: AdvanceOptions; readonly dir: string; readonly run: RunConfig; readonly s: RunState; readonly t: Tx; readonly h: Harness };

/**
 * Step 2 for one stage whose round is back (`gating`): its work is committed in its lane and its end asked. False when it
 * waits, and nothing moved.
 */
async function endRound(at: At, id: StageId): Promise<boolean> {
  const { o, dir, run, s, t, h } = at;
  const st = s.stages[id]!;
  const g = stageOf(id);
  const round = st.round;
  if (st.hold === READING_HOLD) return afterReading(at, id);
  if (st.hold === OUTSIDE_HOLD && stillOutside(o, dir, id, round)) return false;
  if (st.hold === MACHINE_HOLD) {
    const held = readHeld(dir, id, round);
    // Asked again once its gap has passed by the run's clock: two advances in a row change nothing.
    if (held !== null && Date.parse(o.now) - Date.parse(held.at) < MACHINE_READ_GAP_MS) return false;
  }
  const before = st.hold === OUTSIDE_HOLD ? readHeld(dir, id, round) : null;
  st.hold = null;
  const results = st.work.map((_, p) => resultOf(dir, id, round, p));
  results.forEach((res, i) => res.decisions.forEach((d, j) => t.decide(id, d.kind, d.what, d.alternative, d.evidence, d.overrule, `result|${id}|r${round}|${i}|${j}`)));
  const halt = results.find((x) => x.halt !== null)?.halt ?? null;
  if (halt !== null) {
    haltRun(s, t, halt.reason, id, halt.message);
    return true;
  }
  mkdirSync(join(dir, "results", id, `r${round}`), { recursive: true });
  if (g.lanes.length === 0) return sessionStage(at, id);

  const a = { repo: o.repo, game: o.game, stage: id, now: o.now };
  const scrub = scrubber(o);
  const lines: string[] = [];
  let e: EndOut | null = null;
  const machine = (code: string, path: string, message: string): EndOut => ({ stage: id, game: o.game, lines, state: "machine", faults: [{ code, path, message }] });
  let where = laneStateOf(a);
  // Set aside by an advance stopped before it wrote the state, or before this rule: its work is on its branch.
  if (where === "parked" && startInLane(o, s, id).ok) where = "held";
  if (where === "held") {
    // What the round's seats shrank, with why (a result's `shrinks`): stated in the round's checkpoint.
    const paths = stagePaths(a);
    const stated = results.flatMap((r) => r.shrinks).filter((x) => paths.some((q) => x.path === q || x.path.startsWith(`${q}/`))).map((x) => [x.path, x.why] as const);
    const cp = checkpoint({ ...a, unit: `${id} r${round}`, paths, ...(stated.length > 0 ? { shrinks: stated } : {}) });
    lines.push(...cp.lines);
    if (!cp.ok) e = cp.faults.some((f) => f.code.startsWith("secret.")) ? { stage: id, game: o.game, lines, state: "private", faults: cp.faults } : { stage: id, game: o.game, lines, state: "machine", faults: cp.faults };
    else if (id === RECORD_STAGE) {
      // The research's measured references, recorded for the art check by the harness (T1-refs), land with the research.
      const refs = await recordReferences(whereStage(a), o.game);
      const rec = checkpoint({ ...a, unit: `${id} r${round} records`, paths });
      lines.push(...refs.lines, ...refs.faults.map((f) => `${f.code} ${f.path}: ${f.message}`), ...(rec.commit === null ? [] : rec.lines));
    }
    // A defect a player cannot go on past, left open by the round's own lookers: no test need see it again.
    const blocks = [...new Set(results.flatMap((x) => x.open).filter((d) => d.worst >= BLOCKS_PLAY).map((d) => d.what))];
    if (e === null && blocks.length > 0) {
      t.log("gate", `gate|${id}|r${round}|${t.at}`, { stage: id, round, said: "unplayable", findings: blocks });
      mendRound(s, t, run, id, `the round left open what a player cannot go on past: ${blocks.join("; ")}`, relative(dir, resultFile(dir, id, round, 0)));
      return true;
    }
  } else if (where !== "ended") e = machine("lane.none", id, `it holds no lane, so its work is not where its round left it; \`pnpm yard stage start ${id} --game ${o.game}\` gives it back`);
  const privates = [...h.registry.checks.values()].filter((c) => c.side.is === "private" && c.stages.includes(id)).map((c) => c.id);
  e ??= await endInLane({ ...a, runs: o.runs, privates, harness: ownHarness(o) ? null : o.harness });
  const faults = e.state === "landed" || e.state === "unplayable" ? [] : e.faults;
  writeFileSync(join(dir, "results", id, `r${round}`, "stage-end.log"), `${scrub([...lines, ...e.lines, ...faults.map((f) => `${f.code} ${f.path}: ${f.message}`), `stage end: ${e.state}`].join("\n"))}\n`);
  t.log("load", `load|${id}|r${round}`, { stage: id, round, load: Math.round(loadavg()[0]! * 100) / 100 });
  t.log("gate", `gate|${id}|r${round}|${t.at}`, { stage: id, round, said: e.state, ...(e.state === "landed" ? { commit: e.merged, played: e.played } : e.state === "unplayable" ? { findings: e.playable.findings.map((f) => `${f.kind} ${f.where}`) } : { faults: faults.map((f) => `${f.code} ${scrub(f.path)}`) }) });
  const mend = (why: string, evidence: string): true => {
    mendRound(s, t, run, id, why, evidence);
    if (s.stages[id]!.outcome === "dropped") dropStage(a);
    return true;
  };
  const answer = join(dir, "results", id, `r${round}`, "playable.json");
  switch (e.state) {
    case "landed":
      if (e.playable !== null) writePlayable(answer, e.playable);
      await land(at, id, e, results);
      return true;
    case "unplayable":
      writePlayable(answer, e.playable);
      return mend(`the game cannot be played through: ${e.playable.findings.map((f) => `${f.where}: ${f.what} (see it: ${f.again})`).join("; ")}`, relative(dir, answer));
    case "private":
      return mend(`its work holds what a public repository must not: ${faults.map((f) => `${scrub(f.path)} ${scrub(f.message)}`).join("; ")}. Take each out: the commits that hold it are left behind when the stage lands`, `results/${id}/r${round}/stage-end.log`);
    case "outside":
    case "machine": {
      st.hold = e.state === "outside" ? OUTSIDE_HOLD : MACHINE_HOLD;
      const held: HeldEnd = { head: laneStateOf(a) === "held" ? sha(whereStage(a), "HEAD") : null, faults: faults.map((f) => ({ code: f.code, path: scrub(f.path), message: scrub(f.message) })), at: t.at };
      writeFileSync(heldFile(dir, id, round), `${JSON.stringify(held, null, 2)}\n`);
      // Held for the same again: nothing moved, and nothing is asked until something does.
      return before === null || JSON.stringify(before.faults) !== JSON.stringify(held.faults);
    }
  }
}

/** The registry's checks, as the filing of a finding reads them. */
const filing = (at: At, stage: StageId, round: number, commit: string) => ({ dir: at.dir, repo: at.o.repo, game: at.o.game, s: at.s, tx: at.t, stage, round, commit, checks: at.h.registry.checks });

/** A stage with no lane (T0, the pages): its checks are read where advance runs, what they find is filed, and it is done. */
async function sessionStage(at: At, id: StageId): Promise<true> {
  const { o, dir, run, s, t, h } = at;
  const st = s.stages[id]!;
  const file = partVerdicts(dir, id, st.round, "checks");
  rmSync(file, { force: true });
  const r = await yardCheck(["--stage", id, "--game", o.game, "--runs", o.runs, "--harness", o.harness, "--workers", String(o.workers), "--verdicts", file]);
  writeFileSync(join(dir, "results", id, `r${st.round}`, "checks.log"), `${scrubber(o)(r.out)}\n`);
  const v = readJson<VerdictFile>(file);
  const commit = sha(o.repo, "HEAD") ?? "";
  const of = v === null ? { seen: [{ id: `reading:${id}`, kind: "not read" as const, what: "its checks could not run", file: null, size: 1 }], passed: [] } : seenIn(v, factsOf(h));
  if (v !== null) writeVerdictFile(o.runs, v);
  t.log("gate", `gate|${id}|r${st.round}|${t.at}`, { stage: id, round: st.round, said: "read", commit });
  fileFound(filing(at, id, st.round, commit), of.seen, of.passed);
  stageDone(s, t, run, id, of.seen.length > 0 ? "listed" : "passed", commit);
  return true;
}

/** What a landing saw besides its reading: its diff, what the playable test met on the way, and what the round left open. */
function seenAtLanding(at: At, id: StageId, e: Landed, results: readonly StageResult[]): readonly Seen[] {
  const { o, dir } = at;
  const one = (f: Fault, kind: Seen["kind"]): Seen => ({ id: f.code, kind, what: `${f.path} ${f.message}`, file: f.path.startsWith("yard/") || f.path.startsWith("docs/") ? f.path.replace(/:\d+$/, "") : null, size: 1 });
  const pictures = results.find((x) => x.redo !== null)?.redo ?? null;
  return [
    ...e.met.map((f): Seen => ({ id: `playable.${f.kind}`, kind: "unplayable", what: `${f.where}: ${f.what} (see it: ${f.again})`, file: f.where.startsWith("yard/") ? f.where : null, size: 1 })),
    ...e.advice.map((f) => one(f, "diff")),
    ...(e.playable?.advice ?? []).map((f) => (f.code === "types" ? { ...one(f, "test"), id: `types:${f.path}`, ...(testIsGames({ file: f.path, test: "" }, o.game, e.changed) ? {} : { foreign: true as const }) } : one(f, "defect"))),
    ...results.flatMap((x) => x.open).map((d): Seen => ({ id: "defect", kind: "defect", what: `${d.what}${d.asks.length === 0 ? "" : ` (waits on ask ${d.asks.join(", ")})`}`, file: null, size: d.worst })),
    ...(pictures === null ? [] : [...new Set([...pictures.keys, ...pictures.missing])].map((k): Seen => ({ id: "picture", kind: "picture", what: pictures.missing.includes(k) ? `${k}: no picture` : pictures.drawn.includes(k) ? `${k}: drawn in code` : `${k}: its picture still fails its lookers`, file: null, size: 1 }))),
    ...openAsks(dir, id),
  ];
}

/** A stage has landed: what it saw is filed, its reading starts, and it is done, or waits on that reading when its own next round is decided by it. */
async function land(at: At, id: StageId, e: Landed, results: readonly StageResult[]): Promise<void> {
  const { o, dir, run, s, t } = at;
  const st = s.stages[id]!;
  const g = stageOf(id);
  const round = st.round;
  const loops = g.loop !== "fix";
  st.merged = e.merged;
  if (e.played && e.playable !== null && e.met.length === 0) s.playable = { commit: e.merged, stage: id, round, at: t.at };
  const seen = seenAtLanding(at, id, e, results);
  // What the playable test found of the trunk before is closed by the first landing it finds nothing of it at.
  const well = e.playable === null ? [] : [...openFound(s).filter((f) => f.id.startsWith("playable.")).map((f) => f.key), ...(e.playable.advice.some((f) => f.code === "types") ? [] : openFound(s).filter((f) => f.id.startsWith("types:")).map((f) => f.key))];
  fileFound({ ...filing(at, id, round, e.merged), own: loops }, seen, well);
  const reading: ReadingRun = { stage: id, round, commit: e.merged, at: t.at, full: asking(dir, id, st).flag, starts: 1, filed: [] };
  s.readings.push(reading);
  t.log("reading", `reading|${id}|r${round}|${e.merged}`, { stage: id, round, commit: e.merged, what: "started" });
  await startRead(o, reading, e.changed);
  if (loops) {
    st.hold = READING_HOLD;
    t.log("merge", `merge|${id}|r${round}`, { stage: id, round, commit: e.merged, outcome: "landed" });
  } else stageDone(s, t, run, id, seen.length > 0 ? "listed" : "passed", e.merged);
  carryReferee(dir, o.game, s, t, id, round);
  contractFollows(o, s, t, id, round);
  const asked = results.find((x) => x.stepBack !== null)?.stepBack ?? null;
  if (asked !== null) askedBack(s, t, id, asked, relative(dir, resultFile(dir, id, round, 0)));
  await settle(at, id);
}

/** Once a stage has ended, or stepped back: the notes of what it carried, the round it owes, a playable copy kept before a step back (LN386). */
async function settle(at: At, id: StageId): Promise<void> {
  const { o, dir, s, t } = at;
  fileBacks(dir, o.game, s, t, id);
  followOwed(s, t, id);
  if (t.rows.some((r) => r.event === "step-back" && r["by"] !== "the owner")) for (const [i, l] of (await keepPlayable(o, dir, `${id} stepped back`)).entries()) t.log("listed", `kept-copy|${id}|${i}|${t.at}`, { stage: id, what: l });
}

// ---- the readings of landed commits -------------------------------------------------------------------------------------

/** How many times a reading whose process died is started. */
const READING_STARTS = 3;

/** Starts a reading in the background, or as a test reads it. `changed`: null when it is started again, and the list it was first given stands. */
async function startRead(o: AdvanceOptions, r: ReadingRun, changed: readonly string[] | null): Promise<void> {
  const list = join(o.runs, o.game, "jobs", r.stage, `r${r.round}`, "changed.txt");
  const files = changed ?? (existsSync(list) ? readFileSync(list, "utf8").split("\n").filter(Boolean) : []);
  const a: Omit<ReadArgs, "say"> = { repo: o.repo, runs: resolve(o.runs), game: o.game, stage: r.stage, round: r.round, commit: r.commit, changed: files, harness: ownHarness(o) ? null : o.harness, full: r.full, workers: o.workers };
  if (o.read !== undefined) await o.read(a);
  else startReading(a, o.now);
}

/** Files each part a reading has written since, and starts one that died again. True when anything moved. */
async function collectReadings(at: At): Promise<boolean> {
  const { o, dir, s, t } = at;
  let any = false;
  for (const r of [...s.readings]) {
    // Whether it lives is read before what it wrote, so one that ended between the two is not taken for dead.
    const plan = readJobPlan(readingPlanFile(dir, r.stage, r.round));
    const live = plan !== null && jobAlive(plan);
    const got = readReading(dir, r.stage, r.round, r.commit);
    for (const part of PARTS) {
      const p = got?.[part] ?? null;
      if (p === null || r.filed.includes(part)) continue;
      filePart(at, r, part, p);
      any = true;
    }
    if (r.filed.length < PARTS.length && !live) {
      any = true;
      if (r.starts < READING_STARTS) {
        r.starts += 1;
        t.log("reading", `reading|${r.stage}|r${r.round}|${r.commit}|${r.starts}`, { stage: r.stage, round: r.round, commit: r.commit, what: "its process had ended before it was whole: started again" });
        await startRead(o, r, null);
      } else for (const part of PARTS.filter((p) => !r.filed.includes(p))) filePart(at, r, part, { state: "not read", why: `its process ended ${r.starts} times before it was whole${plan === null ? "" : `: ${logTail(plan.log, 2).map(scrubber(o)).join(" / ")}`}` });
    }
    if (r.filed.length === PARTS.length) s.readings.splice(s.readings.indexOf(r), 1);
  }
  return any;
}

/** Files one part of a reading: its verdicts beside the run's, its findings at their owners, and a fix round for a game it found unplayable. */
function filePart(at: At, r: ReadingRun, part: PartName, p: Part): void {
  const { o, dir, run, s, t, h } = at;
  const scrub = scrubber(o);
  const st = s.stages[r.stage]!;
  r.filed.push(part);
  t.log("reading", `read|${r.stage}|r${r.round}|${r.commit}|${part}`, { stage: r.stage, round: r.round, commit: r.commit, part, ...(p.state === "read" ? { seconds: p.seconds, found: p.seen.length, well: p.passed.length } : { notRead: scrub(p.why) }) });
  const seen: readonly Seen[] = p.state === "read" ? p.seen.map((x) => ({ ...x, what: scrub(x.what) })) : [{ id: `reading:${part}`, kind: "not read", what: `the ${part} of ${r.stage} round ${r.round}: ${scrub(p.why)}`, file: null, size: 1 }];
  const passed = p.state === "read" ? [...p.passed, `reading:${part}`] : [];
  const v = p.state === "read" && part !== "loops" ? readJson<VerdictFile>(partVerdicts(dir, r.stage, r.round, part)) : null;
  if (v !== null) {
    const old = readJson<VerdictFile>(join(dir, "verdicts", `${r.stage}.json`));
    const same = part === "measures" && old !== null && old.machine?.commit === v.machine.commit ? old : null;
    writeVerdictFile(o.runs, same === null ? v : { ...v, classes: { ...same.classes, ...v.classes }, sides: { ...same.sides, ...v.sides }, verdicts: [...same.verdicts.filter((x) => !(x.check in v.classes)), ...v.verdicts] });
    levelOf(at, r, v);
  }
  if (part === "measures" && p.state === "read") recordRead(dir, s, t, r.stage, r.round);
  // The stage still stands where this was read: its own next round mends it (a tuning loop's), or a fix round does.
  const here = st.round === r.round && st.merged === r.commit;
  const loops = here && st.hold === READING_HOLD;
  const stuck = seen.filter((x) => x.kind === "unplayable");
  const mine = here && (loops || (stuck.length > 0 && st.status === "done"));
  const of = filing(at, r.stage, r.round, r.commit);
  if (mine) {
    fileFound({ ...of, own: true }, loops ? seen : stuck, passed);
    if (!loops) fileFound(of, seen.filter((x) => x.kind !== "unplayable"), []);
  } else fileFound(of, seen, passed);
  if (mine && !loops) mendRound(s, t, run, r.stage, `the reading of round ${r.round} found that the game cannot be played through at ${r.commit.slice(0, 12)}: ${stuck.map((x) => `${x.id}: ${x.what}`).join("; ")}`, `verdicts/${r.stage}.json`);
}

/** What a stage's verdicts say of the reference level (2.7): the go line read short closes it; else the certificate passing opens it again. */
function levelOf(at: At, r: ReadingRun, v: VerdictFile): void {
  const { s, t, h } = at;
  const go = v.verdicts.find((x) => x.check === PLAYER_CHECKS.goLine);
  if (go !== undefined) s.goLine = go.state === "pass" ? "go" : "short";
  if (go !== undefined && go.state !== "pass") return degrade(s, t, r.stage, `the harness's kind of player stands short of go: ${go.evidence}`, `verdicts/${r.stage}.json`);
  const certificate = v.verdicts.find((x) => h.registry.checks.get(x.check)?.certificate === true && x.state === "pass");
  if (certificate === undefined || !s.trust.closed) return;
  t.log("listed", `opened|${r.stage}|r${r.round}`, { stage: r.stage, round: r.round, why: `${certificate.check} passes at ${r.commit.slice(0, 12)}: the reference level, closed since ${s.trust.since}, is open again` });
  s.trust = { closed: false };
}

/** A tuning or getting-good round has landed and waits on its reading: once it is whole, another round follows or the stage is done (2.5). */
async function afterReading(at: At, id: StageId): Promise<boolean> {
  const { o, dir, run, s, t, h } = at;
  const st = s.stages[id]!;
  if (s.readings.some((r) => r.stage === id && r.round === st.round)) return false;
  const own = openFound(s).filter((f) => f.to === id && f.stage === id && f.round === st.round);
  const stuck = own.filter((f) => f.kind === "unplayable");
  const evidence = `verdicts/${id}.json`;
  if (stuck.length > 0) {
    st.hold = null;
    mendRound(s, t, run, id, `the reading of round ${st.round} found that the game cannot be played through: ${stuck.map((f) => `${f.id}: ${f.what}`).join("; ")}`, evidence);
    return true;
  }
  const v = readJson<VerdictFile>(join(dir, "verdicts", `${id}.json`));
  const { lineOf } = factsOf(h);
  const decides = (x: Verdict): boolean => (stageOf(id).loop === "tuning" ? v!.classes[x.check] === "band" && (x.state === "fail" || x.state === "blind") : h.registry.checks.get(x.check)?.certificate === true && x.state !== "pass");
  const unread = own.some((f) => f.kind === "not read" && (f.id === "reading:checks" || f.id === "reading:measures"));
  const out = v === null || unread ? [] : v.verdicts.filter(decides);
  const gaps: readonly Gap[] = out.map((x) => gapOf(x, lineOf(x.check)));
  const blind = out.filter((x) => x.state === "blind").map((x) => x.check);
  const besides = own.filter((f) => f.kind !== "band" && f.kind !== "list" && !out.some((x) => x.check === f.id));
  const why = `${stageOf(id).loop === "tuning" ? bandWhy(gaps) : `the certificate fails: ${out.map((x) => `${x.check} ${x.state}`).join(", ")}`}${blind.length > 0 ? `; measure where the player loses for ${blind.join(", ")}, and change nothing from the blind reading` : ""}${besides.length > 0 ? `; besides: ${besides.map((f) => `${f.id} (${f.kind})`).join(", ")}` : ""}`;
  if (unread) t.log("listed", `unread|${id}|r${st.round}`, { stage: id, round: st.round, what: "its measures were not read, so no round can be judged by them: the loop ends here" });
  const flatGame = async (): Promise<Verdict | null> => {
    const file = join(dir, "jobs", id, `r${st.round}`, "flat-game.json");
    await yardCheck(["--check", PLAYER_CHECKS.flatGame, "--game", o.game, "--runs", o.runs, "--harness", o.harness, "--workers", String(o.workers), "--verdicts", file]);
    return readJson<VerdictFile>(file)?.verdicts[0] ?? null;
  };
  const again = await loopNext(s, t, run, id, { gaps, why, clean: own.every((f) => f.kind === "list"), flatGame, evidence });
  // The loop is over: what is still open is told to the stages after it.
  if (!again) fileFound(filing(at, id, st.round, st.merged ?? ""), own, []);
  await settle(at, id);
  return true;
}

// ---- the mechanic's contract (LN381) ------------------------------------------------------------------------------------

/** The mechanic's contract as a checkout holds it now (harness/jobs/contract.ts), or null with why. */
function contractIn(o: AdvanceOptions, checkout: string): { readonly at: { readonly stamp: string; readonly parts: ContractParts } | null; readonly why: string | null } {
  const yard = join(checkout, "yard");
  if (!existsSync(join(yard, "harness", "jobs", "contract.ts"))) return { at: null, why: "its harness does not read the contract" };
  const r = spawnSync(process.execPath, ["harness/jobs/contract.ts", "--game", o.game], { cwd: yard, encoding: "utf8" });
  try {
    if (r.status === 0) return { at: JSON.parse(r.stdout.trim().split("\n").at(-1) ?? "null") as { stamp: string; parts: ContractParts }, why: null };
  } catch {
    // Read below as unread.
  }
  return { at: null, why: (r.stderr || r.stdout || `exit ${String(r.status)}`).trim().split("\n").at(-1)!.slice(0, 200) };
}

/**
 * Once a stage lands that others follow on the contract alone (graph.ts `onContract`: the slice follows the mechanic in
 * text): each such stage that has run goes round again when the landed contract is not the one its round launched on,
 * naming what changed, and stands when it is (LN381: a tuned or new card reaches the screen as content). The contract is
 * read in the trunk's checkout, which stands at the landed commit: the stage's lane is free. A contract either side could
 * not read sends it round.
 */
function contractFollows(o: AdvanceOptions, s: RunState, t: Tx, id: StageId, round: number): void {
  const followers = STAGES.filter((g) => (g.onContract ?? []).includes(id)).map((g) => g.id).filter((x) => {
    const st = s.stages[x]!;
    return st.started !== null && st.status !== "pending" && st.status !== "held";
  });
  if (followers.length === 0) return;
  const now = contractIn(o, o.repo);
  for (const x of followers) {
    const before = (s.stages[x]!.contract ?? null) as { stamp: string; parts: ContractParts } | null;
    if (now.at !== null && before !== null && before.stamp === now.at.stamp) {
      t.log("listed", `contract-kept|${x}|${id}|r${round}`, { stage: x, by: id, round, what: `${id} round ${round} changed neither the plan's promises nor the modules' contract: ${x} stands, and a tuned or new card reaches it as content` });
      continue;
    }
    const what = now.at !== null && before !== null ? contractChanges(before.parts, now.at.parts).join(", ") : null;
    followContract(s, t, x, what !== null ? `${id} round ${round} changed ${what || "the mechanic's contract"}: the screen follows the core mechanic (LN381)` : `${id} round ${round} landed and the mechanic's contract could not be read on both sides (${now.why ?? `${x}'s round launched before it was read`}): ${x} follows, as before`);
  }
}

// ---- whether the newest landing may be hosted ---------------------------------------------------------------------------

/**
 * One line for the session (BRIEF 5.89: "Publish the current version as soon as it builds and can be played through"): the
 * newest landing plays and no release pin holds it yet, or a reading found that it does not. Pinning and deploying stay the
 * session's.
 */
export function hostLine(o: Pick<AdvanceOptions, "repo" | "game">, s: RunState): string | null {
  if (!hasClient(o.repo, o.game)) return null;
  // One a stage has landed again for since is read by that landing's own test and reading.
  const stuck = openFound(s).find((f) => f.kind === "unplayable" && !(s.stages[f.stage]!.round > f.round && s.stages[f.stage]!.merged !== null));
  if (stuck !== undefined) return `do not host: ${o.game} at ${stuck.commit.slice(0, 12)}: ${stuck.what}. Keep the pin before it; ${stuck.to === stuck.stage ? `${stuck.stage} round ${s.stages[stuck.stage]!.round} mends it` : `it is ${whereTo(stuck)}`}.`;
  const p = s.playable;
  if (p === null) return null;
  const pin = readPin(o.repo, "HEAD", o.game);
  if (pin !== null && typeof pin !== "string" && sha(o.repo, pin.commit) !== null && isAncestor(o.repo, p.commit, pin.commit)) return null;
  const first = openFound(s).filter((f) => f.kind === "before hosting" || f.kind === "private");
  const reads = s.readings.some((r) => r.commit === p.commit);
  return `ready to host: ${o.game} at ${p.commit.slice(0, 12)} (${p.stage} round ${p.round}). It builds and plays through.${first.length > 0 ? ` Settle first: ${first.map((f) => `${f.id}: ${f.what}`).join("; ")}.` : ""}${reads ? " Its reading runs on." : ""}`;
}

/** STATUS.md's line for the newest commit a person can play, by the same reading. */
function newestLine(o: Pick<AdvanceOptions, "repo" | "game">, s: RunState): string {
  const p = s.playable;
  const newest = p === null ? "Newest playable: none has landed under this rule yet." : `Newest playable: \`${p.commit.slice(0, 12)}\`, ${p.stage} round ${p.round}, ${p.at}.`;
  const host = hostLine(o, s);
  return host !== null && host.startsWith("do not host") ? `${newest} Do not host what landed since: ${host.slice(host.indexOf(": ") + 2)}` : newest;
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

/** What the session runs in the background once a job or a reading runs: it is told when the process has exited. */
export const waitLine = (game: string): string => `Run \`pnpm yard wait --game ${game}\` in the background unless one of yours is running: it exits when the process has, with its last lines and what to run next.`;

export function printOut(out: AdvanceOut): void {
  for (const l of out.lines) console.log(l);
  for (const n of out.notes) console.log(n);
  for (const r of out.revive) console.log(r.line);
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
  const badRegate = values.regate !== undefined && (!/^[A-Z][0-9]+$/.test(values.regate) || (values.why ?? "").trim() === "");
  if (values.game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(values.game) || launched.some(([, r]) => r === undefined || r === "") || !Number.isInteger(workers) || workers < 1 || Number.isNaN(Date.parse(now)) || badRegate) {
    console.error('usage: pnpm yard advance --game <id> [--launched <stage>=<run id>]... [--resume <said>] [--regate <stage> --why "<what was wrong>"] [--runs <dir>] [--repo <dir>] [--harness <dir>] [--claude <dir>] [--now <iso>] [--workers N] [--json]');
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
