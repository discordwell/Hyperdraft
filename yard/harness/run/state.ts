// A run's state on disk (DESIGN 2.1) and the rules that move it (2.5 to 2.8). `yard advance` does the reading and
// writing; everything here decides, given what came back, what happens next. Nothing the session knows is kept
// only in its memory (L113): `run.json` holds what the run was started with and `state.json` where it stands.
//
//   run.json    the theme sentence, the stops, the harness version, the plan in agent-hours, the stages proved
//   state.json  per stage: status, round, the work of the round, the run id, the loop it is in, its outcome;
//               the stops, the phases, the trust in the reference level, the steps back taken, a halt
//
// Every ceiling and bound comes from LIMITS in targets.ts.

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Verdict } from "../checks/types.ts";
import { type Lane, type Phase, PHASES, PLAYER_CHECKS, type Shape, STAGES, STOP_OF, type StageId, type Work, dependentsOf, needsOf, stageOf, stepBackBounds } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import { DEFAULT_PLAN, type Plan } from "./bill.ts";
import type { Decision, DecisionKind } from "./decisions.ts";
import { type JournalEvent, type JournalRow, readJournal } from "./journal.ts";
import { type Gap, inIntervals, moved, worstOf } from "./gaps.ts";
import { type PartName, type Seen, type SeenKind, WORST_FIRST } from "./seen.ts";
import type { VerdictFile } from "./verdict.ts";
import { treePath } from "./record-path.ts";

// ---- run.json ---------------------------------------------------------------------------------------------------

export type StopNo = 1 | 2 | 3;

export type RunConfig = {
  game: string;
  theme: string;
  /** The stops the run waits at. With none, each page is still written and the next phase starts at once (1.2). */
  stops: StopNo[];
  harness: string;
  plan: Plan;
  /** Whether the restart job is installed on this machine (2.8). Without it the run stops when its session ends. */
  restartJob: boolean;
  /** Stages whose shape and text have completed under the harness before; every other stage is a `first run`. */
  proved: StageId[];
  created: string;
  /** The disk plan `yard new` printed (2.5), in bytes: what the game will write, and the floor kept above it. */
  disk?: { readonly total: number; readonly floor: number; readonly items: readonly { readonly what: string; readonly bytes: number; readonly how: string }[] };
};

/** `--stops`: the three default stops, none, or only the finished game. */
export function parseStops(word: string | undefined): StopNo[] | null {
  if (word === undefined || word === "default" || word === "all") return [1, 2, 3];
  if (word === "none") return [];
  if (word === "done") return [3];
  return null;
}

// ---- state.json -------------------------------------------------------------------------------------------------

export type Status = "pending" | "ready" | "running" | "gating" | "done" | "failed" | "held";
export type Outcome = "passed" | "listed" | "degraded" | "dropped";

export type LoopState = {
  /** Fix rounds opened because the game could not be played through. */
  fix: number;
  premise: boolean;
  /** Landed rounds of a getting-good or tuning loop. */
  good: number;
  /** Flat rounds in a row (the progress rule). */
  flat: number;
  /** The last round's worst gap. */
  gap: Gap | null;
  /** When the loop's first round was launched (tuning's hours). */
  since: string | null;
  /** At twice its plan in agent-hours a tuning loop's next round is a premise attack (2.5). */
  cost: "due" | "taken" | null;
};

export type StageState = {
  status: Status;
  /** The round about to run, running, or last run. Rounds count on across steps back. */
  round: number;
  /** How often a round of its was taken back, so its number was given out again (`--regate`, `yard withdraw`): `roundKey`. */
  takenBack?: number;
  /** Which item of `work` the round is on. */
  part: number;
  /** "first", "fix", "premise", "get-good", "tune", "following", "again", ... */
  role: string;
  why: string;
  work: Work[];
  /** The running part's workflow run id, or "job" or "session" once the session records its launch. */
  run: string | null;
  /** When the round's first part was launched. */
  started: string | null;
  /** When anything last happened to it. */
  progress: string | null;
  merged: string | null;
  outcome: Outcome | null;
  firstRun: boolean;
  /** A stopped list or failed rows came back: revive it from its transcripts, never retry it fresh. */
  revive: { run: string; stopped: { label: string; why: string }[]; failed: number } | null;
  hold: string | null;
  loop: LoopState;
  /** What its readings' measures made, for a stage whose checks read long measures (`Measured`). */
  measured?: Measured | null;
  /**
   * For a stage that follows a need only on a change of the core mechanic (graph.ts `onContract`): the mechanic's
   * contract its round launched on (harness/jobs/contract.ts), or null when it could not be read.
   */
  contract?: { readonly stamp: string; readonly parts: unknown } | null;
  /**
   * A round caught at work when a stage before it changed (LN384): its result is read when it returns and lands; the
   * next round the stage opens, whatever its kind, starts from that result and mends it on what changed (`nextRound`
   * folds it in), and a stage that ends with one owed opens a following round (`followOwed`).
   */
  follow?: Follow | null;
  /** Each step back the runner would have taken from this stage and carried instead (LN384), open until closed. */
  backs?: CarriedBack[];
};

/** A result still owed to a stage, and the changes before it that its next round mends on (`StageState.follow`). */
export type Follow = { readonly round: number; readonly why: readonly string[]; readonly since: string };

/**
 * A step back the runner would have taken by itself and carried instead, because it would have sent round stages that
 * had run, or its bound was reached (LN384): a late note at the stage that owns the work,
 * an ask on the next stop page with the command that sends the game back, and the stage's row names it as open. The
 * owner's send-back over it closes it (`yard back`), as does `yard withdraw` of the step back it was read from.
 */
export type CarriedBack = {
  readonly from: StageId;
  readonly round: number;
  readonly to: StageId;
  readonly why: string;
  /** A result asked for it, or the flat-game check found the game flat. (A fix ladder's end is reached only by a game that
   * cannot be played through, and its step back is taken.) */
  readonly cause: "asked" | "flat";
  /** The stages that have run that it would have sent round. */
  readonly undoes: readonly StageId[];
  /** Where its late note is placed (`backOwner`): null when no stage is left to take it, and the page asks alone. */
  readonly at: StageId | null;
  note: string | null;
  readonly since: string;
  closed: string | null;
};

/**
 * How a stage's long measures were made (LN377, LN378; harness unit HZ): the round whose job made them in full, and each
 * later job and what its measures said they made again. Kept across steps back: once measured in full, a stage's
 * measures are asked as changed only, and a measure that finds the engine or its players changed makes everything again
 * and says why.
 */
export type Measured = {
  full: number | null;
  reads: MeasuredRead[];
};

/** One measures job's reading: asked in full or as changed only, and what each measure said back (`making`, builder B's). */
export type MeasuredRead = { readonly round: number; readonly asked: "full" | "changed"; readonly told: readonly MeasureTold[] };

/** A measure's own account of what it made: `unsaid` for a result made before measures said so. */
export type MeasureTold = { readonly lab: string; readonly mode: "full" | "changed" | "unsaid"; readonly made: number; readonly stood: number; readonly why: string | null };

export const freshMeasured = (): Measured => ({ full: null, reads: [] });

// ---- what the readings found ------------------------------------------------------------------------------------------

/**
 * A finding, from when it was first seen until a later reading passes it (run/found.ts). One entry a thing found: seen
 * again it is brought up to date, never written twice, and nothing else removes it.
 */
export type Found = Seen & {
  /** What tells one finding from another: a check's or a step's id, or a defect's own words. */
  readonly key: string;
  /** The stage, the round and the commit it was last seen at. */
  stage: StageId;
  round: number;
  commit: string;
  /** Who mends it: a stage, the harness (an ask), or no one left, and it stands on the page alone. */
  to: StageId | "harness" | null;
  /** The late note or the ask that told them. */
  note: string | null;
  readonly at: string;
  closed: { readonly by: StageId; readonly commit: string; readonly at: string } | null;
};

/** The readings of landed commits not yet filed whole (run/reading.ts): each a background process of its own. */
export type ReadingRun = { readonly stage: StageId; readonly round: number; readonly commit: string; readonly at: string; /** Whether its measures are the stage's first, made in full. */ readonly full: boolean; starts: number; filed: PartName[] };

/** The newest commit a landing found playable: what the session may host. */
export type PlayableAt = { readonly commit: string; readonly stage: StageId; readonly round: number; readonly at: string };

export type StopState = { reached: string | null; left: string | null; visits: number; page: string | null };

export type HaltReason = "unplayable" | "disk-floor" | "image-failures" | "over-slots" | "api-gone" | "confirmed-action";

/** The halts of DESIGN 2.8, and nothing else. */
export const HALTS: Readonly<Record<HaltReason, string>> = {
  unplayable: "a game that cannot be played through, past its stage's fix rounds, its premise attack and its step back",
  "disk-floor": "the disk floor",
  "image-failures": "more than 20%† of image requests failing in a batch",
  "over-slots": "the harness's own process tree holding the machine above its slots for 20 minutes†",
  "api-gone": "an API that does not come back after the prefix's probes",
  "confirmed-action": "a deploy or other confirmed action",
};

export type Halt = { reason: HaltReason; stage: StageId | null; round: number; message: string; at: string };

export type Trust = { closed: false } | { closed: true; since: StageId; round: number; why: string; at: string };

export type RunState = {
  version: 1;
  game: string;
  stages: Record<StageId, StageState>;
  phases: Record<Phase, { started: string | null }>;
  stops: Record<`${StopNo}`, StopState>;
  /** The reference level (2.7). Closed: every number that waits on it stays at its draft value. */
  trust: Trust;
  /** The harness's kind of player, as the last go-line verdict read it (4.4). */
  goLine: "go" | "short" | null;
  /** Steps back taken, by bound key (graph.ts, stepBackBounds). */
  steps: Record<string, number>;
  halt: Halt | null;
  /** Every owner message ever queued, by key: each is queued once. */
  messages: string[];
  /** Messages the session has not yet said it sent (`advance --sent <key>`). Printed by every advance until then. */
  outbox: { key: string; message: string; at: string }[];
  finished: string | null;
  /**
   * The owner's send-back while it is not finished (`yard back`, DESIGN 1.4): each stage it moved, how, the result it
   * left as the base, the round it opened, and the send-backs whose words its rounds carry. Every round of those
   * stages from the one it opened carries his words (brief/back.ts), a fix round or a round the runner's own step back
   * opens among them, until every stage it moved is done. Absent in a state written before it existed: read from the
   * journal (`readState`).
   */
  sentBack?: readonly LiveStage[] | null;
  /** Every finding of the run's readings, open or closed. */
  found: Found[];
  readings: ReadingRun[];
  playable: PlayableAt | null;
  /**
   * The rule the run's ends are read by: a check advises and never blocks (BRIEF 5.89). A run from before it takes it at
   * its next advance (run/in-flight.ts).
   */
  rule?: "advice";
};

/** A stage the owner's send-back moved, while the send-back is not finished (`RunState.sentBack`). */
export type LiveStage = BackStage & { readonly keys: readonly string[] };

export const freshLoop = (): LoopState => ({ fix: 0, premise: false, good: 0, flat: 0, gap: null, since: null, cost: null });

export function initState(run: RunConfig, now: string): RunState {
  const stages: Record<StageId, StageState> = {};
  for (const s of STAGES)
    stages[s.id] = {
      status: "pending",
      round: 1,
      part: 0,
      role: "first",
      why: "its first round",
      work: [...s.work],
      run: null,
      started: null,
      progress: null,
      merged: null,
      outcome: null,
      firstRun: !run.proved.includes(s.id),
      revive: null,
      hold: null,
      loop: freshLoop(),
    };
  const stop = (): StopState => ({ reached: null, left: null, visits: 0, page: null });
  return {
    version: 1,
    game: run.game,
    stages,
    phases: { theme: { started: now }, act1: { started: null }, finish: { started: null } },
    stops: { "1": stop(), "2": stop(), "3": stop() },
    trust: { closed: false },
    goLine: null,
    steps: {},
    halt: null,
    messages: [],
    outbox: [],
    sentBack: null,
    finished: null,
    found: [],
    readings: [],
    playable: null,
    rule: "advice",
  };
}

export const runPaths = (dir: string) => ({ run: join(dir, "run.json"), state: join(dir, "state.json") });

function writeJson(file: string, value: unknown): void {
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(tmp, file);
}

/** What `yard new` (Y1) calls: the run folder, run.json and state.json. Refuses a folder that holds a run. */
export function initRun(dir: string, config: Omit<RunConfig, "plan" | "proved" | "restartJob" | "harness"> & Partial<RunConfig>): RunConfig {
  const p = runPaths(dir);
  if (existsSync(p.run)) throw new Error(`${p.run} exists: this folder holds a run`);
  mkdirSync(dir, { recursive: true });
  const run: RunConfig = { harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], ...config };
  writeJson(p.run, run);
  writeJson(p.state, initState(run, run.created));
  return run;
}

export function readRun(dir: string): RunConfig {
  return JSON.parse(readFileSync(runPaths(dir).run, "utf8")) as RunConfig;
}

export function readState(dir: string): RunState {
  const s = JSON.parse(readFileSync(runPaths(dir).state, "utf8")) as RunState;
  if (s.version !== 1) throw new Error(`${runPaths(dir).state}: version ${String(s.version)} is not 1`);
  if (s.sentBack === undefined) s.sentBack = sentBackFrom(readJournal(dir), s);
  if (s.found === undefined) {
    s.found = foundBefore(s);
    s.readings = [];
    s.playable = null;
  }
  return s;
}

/** What a stage's row kept of its findings before one list held them all (2026-12-21). */
type RowBefore = {
  listed?: { bands: string[]; defects: string[]; pictures: string[]; advisories: string[] };
  carried?: OldCarried[];
  measured?: { carried?: OldCarried[] } | null;
  waitsOn?: unknown;
  after?: unknown;
};
type OldCarried = { check: string; cls: "gate" | "band" | "advisory"; round: number; what: string; to: StageId | null; note: string | null };

/** The findings a state written before `found` existed keeps on its stages' rows, moved into one list. */
function foundBefore(s: RunState): Found[] {
  const out: Found[] = [];
  for (const [id, now] of Object.entries(s.stages)) {
    const st = now as unknown as StageState & RowBefore;
    const add = (key: string, seen: Pick<Seen, "id" | "kind" | "what">, over: Partial<Found> = {}): void => {
      if (!out.some((f) => f.key === key)) out.push({ file: null, size: 1, key, stage: id, round: st.round, commit: st.merged ?? "", to: null, note: null, at: st.progress ?? s.phases.theme.started ?? "", closed: null, ...seen, ...over });
    };
    for (const c of [...(st.measured?.carried ?? []), ...(st.carried ?? [])]) add(c.check, { id: c.check, kind: c.cls === "gate" ? "rule" : c.cls === "band" ? "band" : "list", what: c.what }, { round: c.round, to: c.to, note: c.note });
    for (const b of st.listed?.bands ?? []) add(b.split(":")[0]!, { id: b.split(":")[0]!, kind: "band", what: b });
    for (const d of st.listed?.defects ?? []) add(`defect:${d}`, { id: "defect", kind: "defect", what: d });
    for (const p of st.listed?.pictures ?? []) add(`picture:${p}`, { id: "picture", kind: "picture", what: p });
    delete st.listed;
    delete st.carried;
    delete st.waitsOn;
    delete st.after;
    if (st.measured) delete (st.measured as { carried?: unknown }).carried;
  }
  return out;
}

/** Written whole and renamed into place, so a kill never leaves half a state file. */
export const writeState = (dir: string, s: RunState): void => writeJson(runPaths(dir).state, s);

// ---- a transition's record ----------------------------------------------------------------------------------------

/** What one transition writes besides the state: journal rows and decisions. */
export class Tx {
  readonly rows: JournalRow[] = [];
  readonly decisions: Decision[] = [];
  readonly at: string;
  constructor(at: string) {
    this.at = at;
  }
  log(event: JournalEvent, key: string, fields: Record<string, unknown> = {}): void {
    this.rows.push({ at: this.at, key, event, ...fields });
  }
  decide(stage: string, kind: DecisionKind, what: string, alternative: string, evidence: string, overrule: string, key: string): void {
    this.decisions.push({ at: this.at, stage, kind, what, alternative, evidence, overrule, key });
  }
}

// ---- a stage's result ---------------------------------------------------------------------------------------------

/** What a shape's `finish({...})`, a job or the session returns, read at the boundary. Every field is optional. */
export type StageResult = {
  stopped: { label: string; why: string }[];
  /** `failed` rows in the workflow's own journal. */
  failed: number;
  agentHours: number | null;
  modelRuns: number;
  /** Look-and-fix defects still open, worst first. */
  open: OpenItem[];
  /** Pictures to redo, of a batch; cards and relics drawn in code; enemies and people still without one. */
  redo: { keys: string[]; batch: number; drawn: string[]; missing: string[] } | null;
  /** A step back the stage asks for: "solved" from players, tuning to the pool. */
  stepBack: { to: StageId; why: string } | null;
  halt: { reason: HaltReason; message: string } | null;
  decisions: { kind: DecisionKind; what: string; alternative: string; evidence: string; overrule: string }[];
  /** Each tracked source file the round shrank by more than half, with why: its end's checkpoint states them. */
  shrinks: { path: string; why: string }[];
};

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const obj = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/**
 * A defect a round left open, as its fixer filed it, with the asks it waits on (brief/common.js `OPEN`). It is a finding for the next stage that can mend it; one a player cannot go on past holds its
 * stage (`BLOCKS_PLAY`).
 */
export type OpenItem = {
  readonly what: string;
  readonly worst: number;
  readonly asks: readonly string[];
};

/**
 * The `worst` of a defect a player cannot go on past: a fight with no end, a blank page, a control that does nothing
 * with no other way on. The lookers' scale ran 1 to 3 before it, so it is the top. A looker saw what no test did, and its
 * stage does not land with it open (the third game's slice, 2026-12-11: a fight neither side can finish closed the stage
 * as an ordinary defect).
 */
export const BLOCKS_PLAY = 4;

/** The `ask` field: one id or a list, the ids split at commas or spaces. Nothing else is read for an id. */
const askField = (v: unknown): string[] => [...new Set((typeof v === "string" ? [v] : strings(v)).flatMap((a) => a.split(/[\s,]+/)).filter((a) => a.length > 0))];

export function parseResult(raw: unknown, failedRows = 0): StageResult {
  const r = obj(raw);
  const stopped = Array.isArray(r["stopped"]) ? r["stopped"].map(obj).map((x) => ({ label: String(x["label"] ?? ""), why: String(x["why"] ?? "") })) : [];
  const open: OpenItem[] = Array.isArray(r["open"])
    ? r["open"].map(obj).map((x) => ({ what: String(x["what"] ?? ""), worst: typeof x["worst"] === "number" ? x["worst"] : 0, asks: askField(x["ask"]) }))
    : [];
  const redo = r["redo"] === undefined ? null : { keys: strings(obj(r["redo"])["keys"]), batch: Number(obj(r["redo"])["batch"] ?? 0), drawn: strings(obj(r["redo"])["drawn"]), missing: strings(obj(r["redo"])["missing"]) };
  const sb = obj(r["stepBack"]);
  const h = obj(r["halt"]);
  const decisions = Array.isArray(r["decisions"])
    ? r["decisions"].map(obj).map((d) => ({ kind: (["owner-seat", "design", "tuning", "taste-proxy", "runner"].includes(String(d["kind"])) ? d["kind"] : "design") as DecisionKind, what: String(d["what"] ?? ""), alternative: String(d["alternative"] ?? ""), evidence: String(d["evidence"] ?? ""), overrule: String(d["overrule"] ?? "") }))
    : [];
  return {
    stopped,
    failed: failedRows,
    agentHours: typeof r["agentHours"] === "number" ? r["agentHours"] : null,
    modelRuns: typeof r["modelRuns"] === "number" ? r["modelRuns"] : 0,
    open,
    redo,
    stepBack: typeof sb["to"] === "string" ? { to: sb["to"], why: String(sb["why"] ?? "") } : null,
    halt: typeof h["reason"] === "string" && h["reason"] in HALTS ? { reason: h["reason"] as HaltReason, message: String(h["message"] ?? "") } : null,
    decisions,
    // A path in any of a record's forms, the old absolute one included, read as the tree names it (record-path.ts).
    shrinks: Array.isArray(r["shrinks"]) ? r["shrinks"].map(obj).flatMap((x) => (typeof x["path"] === "string" && typeof x["why"] === "string" && x["why"].trim() !== "" ? [{ path: treePath(x["path"]) ?? x["path"], why: x["why"].replace(/\s+/g, " ").trim() }] : [])) : [],
  };
}

/** The prefix's own words for a stage that never started because the API did not come back. */
export const API_GONE = /^not started: the API did not come back/;

// ---- moving a stage -------------------------------------------------------------------------------------------

/** The work of a round by its role: a premise attack is one agent, and a fix or a tuning round one shape. The briefs
 * (harness/brief/cast.ts) read it too. */
export function workFor(id: StageId, role: string): Work[] {
  const s = stageOf(id);
  const lastShape = [...s.work].reverse().find((w): w is Shape => w !== "job" && w !== "session" && w !== "page") ?? "solo";
  if (s.work.includes("page")) return ["page"];
  if (role === "premise") return ["solo"];
  return role === "fix" ? [lastShape] : [...s.work];
}

/**
 * A run started before its graph changed holds the old work for a stage that has not run yet: state.json keeps each
 * stage's work from the run's start. A stage still at its first round, pending and never started, takes the graph's
 * work now, so a part added to a stage (the wiring seat before the screens' lookers) reaches a run in progress. A stage
 * that is ready (its launch line may be printed) or has started keeps the work its round began with. Each change is a
 * journal row.
 */
export function freshWork(s: RunState, tx: Tx): readonly StageId[] {
  const changed: StageId[] = [];
  for (const g of STAGES) {
    const st = s.stages[g.id];
    if (st === undefined || st.round !== 1 || st.started !== null || st.part !== 0 || st.run !== null || !(st.status === "pending" || st.status === "held")) continue;
    const work = workFor(g.id, st.role);
    if (work.length === st.work.length && work.every((w, i) => w === st.work[i])) continue;
    tx.log("stale", `graph|${g.id}|${work.join(",")}`, { stage: g.id, round: 1, what: `took the stage graph's work for its first round: ${work.join(", ")} (it held ${st.work.join(", ")})` });
    st.work = work;
    changed.push(g.id);
  }
  return changed;
}

/** What tells a journal row's key from one of a round since taken back, whose number it has: a key the journal holds is not written again. */
const again = (st: Pick<StageState, "takenBack">): string => (st.takenBack === undefined ? "" : `|again${st.takenBack}`);
/** A round as its journal rows' keys name it. */
export const roundKey = (st: Pick<StageState, "round" | "takenBack">): string => `r${st.round}${again(st)}`;

/**
 * The stage's next round, pending until it can launch. A follow the stage owes (`StageState.follow`) is folded in: this
 * round starts from the last one's result and mends it on what changed before it too, so it costs no round of its own.
 */
export function nextRound(s: RunState, tx: Tx, id: StageId, role: string, why: string, resetLoop = false): void {
  const st = s.stages[id]!;
  const owed = st.follow ?? null;
  st.follow = null;
  st.round += 1;
  st.part = 0;
  st.status = "pending";
  st.role = role;
  st.why = owed === null || owed.why.every((w) => why.includes(w)) ? why : `${why}; and it follows what changed before it while round ${owed.round} worked: ${owed.why.join("; ")}`;
  st.work = workFor(id, role);
  st.run = null;
  st.started = null;
  st.progress = tx.at;
  st.merged = null;
  st.outcome = null;
  st.revive = null;
  st.hold = null;
  if (resetLoop) st.loop = freshLoop();
  tx.log("round", `round|${id}|${roundKey(st)}`, { stage: id, round: st.round, role, why: st.why });
}

function premiseRound(s: RunState, tx: Tx, id: StageId, cause: string): void {
  const st = s.stages[id]!;
  st.loop.premise = true;
  if (st.loop.cost === "due") st.loop.cost = "taken";
  tx.log("premise", `premise|${id}|${roundKey({ ...st, round: st.round + 1 })}`, { stage: id, round: st.round + 1, cause, what: "one agent on the strongest model writes down what the failed rounds assumed and tests it with a cheap probe" });
  nextRound(s, tx, id, "premise", `a premise attack: ${cause}`);
}

/** `then`: how the run carries on, when it is not the owner's answer and `--resume`. */
export function haltRun(s: RunState, tx: Tx, reason: HaltReason, id: StageId | null, detail: string, failStage = true, then: string | null = null): void {
  const round = id === null ? 0 : s.stages[id]!.round;
  if (id !== null && failStage) s.stages[id]!.status = "failed";
  const moving = STAGES.filter((x) => ["running", "gating"].includes(s.stages[x.id]!.status)).map((x) => x.id);
  const carry = then ?? `To carry on, answer this, then the session runs \`pnpm yard advance --game ${s.game} --resume "<what you said>"\`.`;
  const message = `The run of ${s.game} halted: ${HALTS[reason]}${id ? ` at ${id} round ${round}` : ""}. ${detail}${moving.length ? ` Still moving: ${moving.join(", ")}.` : " Nothing else is moving."} ${carry}`;
  s.halt = { reason, stage: id, round, message, at: tx.at };
  const key = `halt|${reason}|${id ?? "-"}|r${round}|${tx.at}`;
  tx.log("halt", key, { stage: id ?? undefined, round, reason, why: HALTS[reason], detail });
  sendMessage(s, tx, key, message);
}

/** One message to the owner, once for its key. It waits in the outbox until the session says it sent it. */
export function sendMessage(s: RunState, tx: Tx, key: string, message: string): void {
  if (s.messages.includes(key)) return;
  s.messages.push(key);
  s.outbox.push({ key, message, at: tx.at });
  tx.log("message", `message|${key}`, { message });
}

/** `advance --sent <key>`: the session sent it. */
export function markSent(s: RunState, tx: Tx, key: string): void {
  const i = s.outbox.findIndex((m) => m.key === key);
  if (i < 0) return;
  s.outbox.splice(i, 1);
  tx.log("message", `sent|${key}`, { sent: key });
}

/** The reference level closed (DESIGN 2.7, steps 2 to 4). */
export function degrade(s: RunState, tx: Tx, id: StageId, why: string, evidence: string): void {
  const round = s.stages[id]!.round;
  if (s.trust.closed) return;
  s.trust = { closed: true, since: id, round, why, at: tx.at };
  tx.log("degraded", `degraded|${id}|r${round}`, {
    stage: id,
    round,
    why,
    then: [
      "The reference level is closed. Every number that waits on it stays at its draft value: no cut, no economy change, no enemy resize. Structure checks and buffs backed by the lab still apply.",
      "The run goes on: content, screens, art, the wiki, the pages.",
      "A later reading whose ladder passes opens the level again.",
      "Every stamp on every page reads untrusted, and the grade cannot be 'tuned'.",
    ],
  });
  tx.decide(id, "owner-seat", `Closed the reference level at ${id} round ${round} and went on: ${why}`, "halt the run until the player stands at go", evidence, "a better player (the players' lane): a later reading whose ladder passes opens the level again", `degraded|${id}|r${round}`);
}

/** One step back along a fail edge (2.5). False when a bound refuses it; the bound is journaled. */
export function stepBack(s: RunState, tx: Tx, from: StageId, to: StageId, why: string, role: string, evidence: string): boolean {
  const bounds = stepBackBounds(from, to);
  const over = bounds.find((b) => (s.steps[b.key] ?? 0) >= b.bound);
  const round = s.stages[from]!.round;
  if (over !== undefined) {
    tx.log("bound", `bound|${from}>${to}|r${round}`, { stage: from, round, to, bound: over.what, taken: s.steps[over.key] ?? 0, of: over.bound });
    return false;
  }
  // What it moves, as it stood, so `yard withdraw` can take it back (LN384): the target and each stage after it that has
  // run, and the stops and the finish their rounds reset.
  const was: StepWas = { stages: Object.fromEntries([to, ...dependentsOf(to)].filter((x) => x === to || hasRun(s.stages[x]!)).map((x) => [x, structuredClone(s.stages[x]!)])), stops: structuredClone(s.stops), finished: s.finished };
  for (const b of bounds) s.steps[b.key] = (s.steps[b.key] ?? 0) + 1;
  const n = s.steps[`edge:${from}>${to}`]!;
  const key = `step-back|${from}>${to}|${n}${again(s.stages[from]!)}`;
  tx.log("step-back", key, { stage: from, round, to, why, taken: n, was });
  tx.decide(from, "runner", `Stepped back from ${from} to ${to} (${role}): ${why}`, `halt at ${from}`, evidence, "stop page: reset the stage instead", key);
  // A stage that follows the owner's live send-back keeps following: his words make its last result its base, and a
  // panel draws no drafts (the runner's own step back, HK check, 2026-12-09).
  nextRound(s, tx, to, backRole(s, to) === "following" ? "following" : role, `stepped back from ${from}: ${why}`, true);
  // The stage that stepped back had its round read: it goes round now. A later stage caught at work keeps its round.
  reopen(s, tx, dependentsOf(to), `reopened: ${from} stepped back to ${to}`, new Set([from]));
  return true;
}

/** What a runner's step back moved, as it stood (its journal row's `was`): `yard withdraw` restores it. */
export type StepWas = { readonly stages: Readonly<Record<StageId, StageState>>; readonly stops: RunState["stops"]; readonly finished: string | null };

/**
 * The stages that have run that a step back from `from` to `to` would send round, besides `from` itself and the stages
 * it needs (LN384): the work it would undo. Empty: the step back undoes nothing the asking stage does not rest on.
 */
export function undoneBy(s: RunState, from: StageId, to: StageId): readonly StageId[] {
  const own = needsOf(from);
  return dependentsOf(to).filter((x) => x !== from && !own.has(x) && hasRun(s.stages[x]!));
}

/**
 * Where a carried step back's late note goes (LN384): the first stage after the game's next stop that owns the kind of
 * work the step back named, not yet done. A step back to the mechanic (or to a stage that changes the rules) is the first
 * later stage that changes the rules (graph.ts `clientFollows`), or, after the last of those, the first later stage in
 * its target's lane; any other, the first later stage in its target's lane. Null when none is left: the stop page asks
 * alone.
 */
export function backOwner(s: RunState, from: StageId, to: StageId): StageId | null {
  const page = STAGES.findIndex((g) => g.work.includes("page") && g.stop === STOP_OF[stageOf(from).phase]);
  const rules = to === "T3" || stageOf(to).clientFollows === true;
  const lanes = stageOf(to).lanes;
  const later = STAGES.slice(page + 1).filter((g) => s.stages[g.id]!.status !== "done" && g.lanes.length > 0 && !g.work.includes("page"));
  const inLane = later.find((g) => g.lanes.some((l) => lanes.includes(l)));
  return ((rules ? later.find((g) => g.clientFollows === true) : undefined) ?? inLane)?.id ?? null;
}

/**
 * A step back the runner would have taken and does not (LN384): on the stage's row, open, with where its late note goes;
 * `fileCarried` (run/carry.ts) files the note, and the stop page asks the owner with the command that sends it back.
 */
export function carryBack(s: RunState, tx: Tx, b: Pick<CarriedBack, "from" | "to" | "why" | "cause" | "undoes">): void {
  const st = s.stages[b.from]!;
  const backs = (st.backs ??= []);
  if (backs.some((x) => x.round === st.round && x.to === b.to && x.cause === b.cause)) return;
  const entry: CarriedBack = { ...b, round: st.round, at: backOwner(s, b.from, b.to), note: null, since: tx.at, closed: null };
  backs.push(entry);
  const what = b.cause === "asked" ? `asked to step back to ${b.to}` : `found the game flat, which steps back to ${b.to}`;
  tx.log("carried", `carried-back|${b.from}>${b.to}|r${st.round}`, { stage: b.from, round: st.round, to: b.to, cause: b.cause, undoes: b.undoes, at: entry.at, why: b.why, what: `${b.from} ${what}; it would have sent round ${b.undoes.join(", ")}, which had run, so it is carried (a late note${entry.at === null ? "" : ` at ${entry.at}`} and an ask on the next stop page) and the game goes on` });
}

/**
 * How a stage the owner's live send-back moved goes round when the runner sends it round: "again" while the round his
 * words opened has not launched, else "following" (his words make its last result its base). Null for a stage no
 * live send-back moved: it goes round as any stage does.
 */
function backRole(s: RunState, id: StageId): "again" | "following" | null {
  const b = s.sentBack?.find((x) => x.id === id);
  if (b === undefined) return null;
  const st = s.stages[id]!;
  return b.how === "again" && st.round === b.round && st.started === null ? "again" : "following";
}

/**
 * A need of a stage that follows it on the contract alone (graph.ts `onContract`) changed the core mechanic: the stage
 * and every stage after it go round again, as a step back sends them (LN381).
 */
export function followContract(s: RunState, tx: Tx, id: StageId, why: string): void {
  reopen(s, tx, [id, ...dependentsOf(id)], why);
}

/**
 * Stages whose input changed go round again. A stage that has not yet run is left as it is. A stage caught at work keeps
 * its round (LN384): its result is read when it returns and lands, and it owes a following round on what changed
 * (`follow`); a stage in `read` (one whose round was just read) is not at work. A stage that is done goes round
 * following: its last result is its base.
 */
function reopen(s: RunState, tx: Tx, ids: readonly StageId[], why: string, read: ReadonlySet<StageId> = new Set()): void {
  const touched: StageId[] = [];
  for (const id of ids) {
    const st = s.stages[id]!;
    if (!hasRun(st)) {
      if (st.status === "ready") st.status = "pending";
      continue;
    }
    if (atWork(st) && !read.has(id)) {
      owe(s, tx, id, why);
      continue;
    }
    goRound(s, tx, id, backRole(s, id) ?? "following", why, read.has(id));
    touched.push(id);
  }
  if (touched.length > 0) tx.log("stale", `stale|${why}|${touched.join(",")}|${tx.at}`, { stages: touched, why });
}

/** Whether a stage's round is at work: launched, and not yet ended (ready between its parts, running, or at its gate). */
const atWork = (st: StageState): boolean => ["ready", "running", "gating"].includes(st.status) && st.started !== null;

/** A stage at work owes a following round once its round has landed (LN384): nothing it is doing is set aside. */
function owe(s: RunState, tx: Tx, id: StageId, why: string): void {
  const st = s.stages[id]!;
  if (st.follow?.why.includes(why)) return;
  const was = st.status === "ready" ? "between the parts of its round" : st.status;
  st.follow = { round: st.round, why: [...(st.follow?.why ?? []), why], since: st.follow?.since ?? tx.at };
  tx.log("stale", `follow|${id}|r${st.round}|${tx.at}`, { stage: id, round: st.round, run: st.run, what: `it was ${was}: its result is read when it returns and lands, and the round it opens next follows what changed (${why})` });
}

/**
 * Once a stage that owes a follow has ended (LN384): its following round, which starts from the result it just merged.
 * False when it owes none.
 */
export function followOwed(s: RunState, tx: Tx, id: StageId): boolean {
  const st = s.stages[id]!;
  if (st.follow == null || st.status !== "done") return false;
  goRound(s, tx, id, backRole(s, id) ?? "following", st.follow.why.join("; "));
  return true;
}

/** Whether a stage has run: a round past its first, or its first started. A stage not yet run is left as it is. */
const hasRun = (st: StageState): boolean => !(st.round === 1 && st.started === null);

/** The last round a stage ran: the round it is on once started, else the one before (a round opened, not launched). */
const lastRan = (st: StageState): number => (st.started !== null ? st.round : st.round - 1);

/**
 * A stage goes round again because something before it changed: its next round, its loop counts cleared, and the stop
 * it writes reached again. Only the owner's send-back that names a stage to be made again ("again") reaches one at work:
 * its workflow's result is not read, and what its round left in its lane stays on its branch (the lane's parking or its
 * next end commits it, as `yard back` does at once), so its next round starts from it.
 */
function goRound(s: RunState, tx: Tx, id: StageId, role: string, why: string, read = false): void {
  const st = s.stages[id]!;
  if (atWork(st) && !read) {
    const was = st.status === "ready" ? "between the parts of its round" : st.status;
    const lane = stageOf(id).lanes.length > 0 ? `; what its round left in its lane stays on its branch as round ${st.round}'s, and round ${st.round + 1} starts from it` : "";
    tx.log("stale", `orphan|${id}|r${st.round}`, { stage: id, round: st.round, run: st.run, what: `it was ${was}: the owner named it to be made again, so its result will not be read${lane}` });
  }
  nextRound(s, tx, id, role, why, true);
  const stop = stageOf(id).stop;
  if (stop === undefined) return;
  s.stops[`${stop}`] = { ...s.stops[`${stop}`], reached: null, left: null };
  if (stop === 3) s.finished = null;
}

// ---- the owner sends the run back (`yard back`, DESIGN 1.4) --------------------------------------------------------

/** How a stage goes round when the owner sends the run back: done again from his words, or following what changed. */
export type BackHow = "again" | "following";

/** One stage an owner's send-back moves: `from` is the last round it ran, `round` the round it opens. */
export type BackStage = { readonly id: StageId; readonly how: BackHow; readonly kept: boolean; readonly from: number; readonly round: number; readonly was: Status };

export type BackPlan = {
  readonly to: readonly StageId[];
  readonly keep: readonly StageId[];
  /** In graph order. */
  readonly stages: readonly BackStage[];
  /** After a named stage and not yet run: their briefs carry the owner's rows when they launch. */
  readonly notYet: readonly StageId[];
};

/**
 * What an owner's send-back does, read from the state alone: each named stage is done again; every stage after one of
 * them that has run follows; a kept stage only follows, even when named. The step-back bounds (2.5) are the runner's
 * and do not bind the owner. Throws on a named stage that never ran and on a kept stage nothing sends round.
 */
export function backPlan(s: RunState, to: readonly StageId[], keep: readonly StageId[]): BackPlan {
  for (const id of [...to, ...keep]) stageOf(id);
  const again = new Set(to.filter((id) => !keep.includes(id)));
  if (again.size === 0) throw new Error(`no stage is done again: name at least one stage that is not kept`);
  for (const id of again) if (!hasRun(s.stages[id]!)) throw new Error(`${id} has not run: its brief carries the owner's rows when it launches, so there is nothing to send back`);
  const after = new Set([...again].flatMap((id) => dependentsOf(id)));
  for (const id of keep) if (!after.has(id) && !again.has(id)) throw new Error(`${id} is not after ${[...again].join(" or ")}: nothing sends it round, so keeping it changes nothing`);
  const stages: BackStage[] = [];
  const notYet: StageId[] = [];
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    const moved = again.has(g.id) || after.has(g.id) || keep.includes(g.id);
    // A round an earlier send-back opened "again" that has not launched stays "again": the owner's words that opened it
    // have reached no agent yet, and following would draw no drafts for them (HK check, 2026-12-09).
    const stillAgain = st.role === "again" && st.started === null;
    const how: BackHow | null = !moved ? null : again.has(g.id) || stillAgain ? "again" : "following";
    if (how === null) continue;
    if (how === "following" && !hasRun(st)) {
      notYet.push(g.id);
      continue;
    }
    stages.push({ id: g.id, how, kept: how === "following" && keep.includes(g.id), from: lastRan(st), round: st.round + 1, was: st.status });
  }
  return { to: [...again], keep: [...keep], stages, notYet };
}

/** The journal key of a send-back: its stages and the owner's rows, so the same words sent twice do nothing. */
export const backKey = (plan: Pick<BackPlan, "to" | "keep">, notes: readonly string[]): string => `back|${[...plan.to].sort().join(",")}|keep:${[...plan.keep].sort().join(",")}|${[...notes].sort().join(",")}`;

export type BackWords = {
  /** The late-note rows that hold the owner's words. */
  readonly notes: readonly string[];
  /** What in the named stages' last results he did not fault, in his words or the session's reading of them. */
  readonly stands: readonly string[];
  /** One line: what he said, for the round rows and the decision. */
  readonly why: string;
};

/**
 * Sends the run back as `plan` says (`yard back`): each stage opens its round, the stops between are reached again,
 * and one journal row (`step-back`, by the owner) and one decision say who sent it back and why. Counts against no
 * bound. A following stage waits for the stages before it as the graph's needs say (`readyStages`).
 */
export function sendBack(s: RunState, tx: Tx, plan: BackPlan, words: BackWords): void {
  const key = backKey(plan, words.notes);
  const rows = words.notes.join(", ");
  s.sentBack = foldBack(s.sentBack ?? [], plan.stages, key, (id) => s.stages[id]!);
  for (const b of plan.stages) {
    const why = b.how === "again" ? `the owner sent the run back here (${rows}): ${words.why}` : `follows ${plan.to.join(", ")}, which the owner sent back (${rows})${b.kept ? "; his words keep its result" : ""}`;
    // A following stage at work keeps its round (LN384): its result is read, then it follows. Only "again" sets one aside.
    if (b.how === "following" && atWork(s.stages[b.id]!)) owe(s, tx, b.id, why);
    else goRound(s, tx, b.id, b.how, why);
  }
  // A step back the runner carried to a stage this send-back moves again is the owner's answer to it.
  for (const g of STAGES)
    for (const c of s.stages[g.id]!.backs ?? [])
      if (c.closed === null && plan.to.some((t) => t === c.to || needsOf(c.to).has(t))) {
        c.closed = tx.at;
        tx.log("carried", `carried-back-closed|${c.from}>${c.to}|r${c.round}|${key}`, { stage: c.from, round: c.round, to: c.to, what: `the owner sent the game back to ${plan.to.join(", ")}: the carried step back to ${c.to} is taken` });
      }
  tx.log("step-back", key, { by: "the owner", to: plan.to, keep: plan.keep, notes: words.notes, stands: words.stands, why: words.why, stages: plan.stages, notYet: plan.notYet });
  const kept = plan.keep.length ? `; ${plan.keep.join(", ")} kept, following only` : "";
  tx.decide(plan.to.join(", "), "runner", `The owner sent the run back to ${plan.to.join(", ")} on his words (${rows})${kept}: ${words.why}`, "carry on, with his words reaching only stages still to run", "journal.jsonl", "his own to change: say so, and the session sends the run back again or carries on", key);
}

/**
 * The live send-back with one more folded in: each stage the new one moves takes its entry from it, with the words of
 * an earlier one whose round of that stage never launched (they reached no agent: HK check, 2026-12-09), and a kept
 * stage stays kept; a stage it does not move keeps its entry. `at` reads a stage as it was before the new one moved it.
 */
function foldBack(live: readonly LiveStage[], moved: readonly BackStage[], key: string, at: (id: StageId) => Pick<StageState, "round" | "started">): LiveStage[] {
  const by = new Map(live.map((x) => [x.id, x]));
  for (const b of moved) {
    const was = by.get(b.id);
    const st = at(b.id);
    const unseen = was !== undefined && st.round === was.round && st.started === null;
    by.set(b.id, unseen ? { ...b, from: was.from, kept: b.how !== "again" && (was.kept || b.kept), keys: [...was.keys, key] } : { ...b, keys: [key] });
  }
  return STAGES.flatMap((g) => by.get(g.id) ?? []);
}

/**
 * The live send-back of a state written before `sentBack` existed, from the journal's send-backs of the owner: folded
 * as `sendBack` folds them, the pool set aside whenever every stage in it had merged its moved round before the next
 * one, and null once every stage in it is done.
 */
export function sentBackFrom(journal: readonly JournalRow[], s: RunState): LiveStage[] | null {
  let live: LiveStage[] = [];
  const merged = (id: string, round: number, by: string): boolean => journal.some((r) => r.event === "merge" && r.stage === id && (r.round ?? 0) >= round && r.at <= by);
  for (const r of journal) {
    if (r.event !== "step-back" || r["by"] !== "the owner" || !Array.isArray(r["stages"])) continue;
    if (live.every((x) => merged(x.id, x.round, r.at))) live = [];
    const moved = r["stages"] as BackStage[];
    // Before this send-back, a stage's round was the one an earlier send-back opened, launched or not: launched when
    // this one's base is that round or later.
    live = foldBack(live, moved, r.key, (id) => {
      const was = live.find((x) => x.id === id);
      const b = moved.find((x) => x.id === id)!;
      return was !== undefined && b.from < was.round ? { round: was.round, started: null } : { round: b.round - 1, started: "launched" };
    });
  }
  return live.length > 0 && !live.every((x) => s.stages[x.id]?.status === "done" && s.stages[x.id]!.round >= x.round) ? live : null;
}

/** The stage is done. Its stop, if it writes one, is reached. */
export function endStage(s: RunState, tx: Tx, run: RunConfig, id: StageId, outcome: Outcome, commit: string): void {
  const st = s.stages[id]!;
  st.status = "done";
  st.outcome = outcome;
  st.progress = tx.at;
  if (outcome !== "dropped") {
    st.merged = commit;
    tx.log("merge", `merge|${id}|r${st.round}`, { stage: id, round: st.round, commit, outcome });
  } else tx.log("listed", `dropped|${id}|r${st.round}`, { stage: id, round: st.round, what: "the variant is dropped and listed" });
  // The owner's send-back is finished once every stage it moved is done: later rounds carry his words no more.
  if (s.sentBack?.length && s.sentBack.every((b) => s.stages[b.id]!.status === "done" && s.stages[b.id]!.round >= b.round && !s.stages[b.id]!.follow)) {
    tx.log("listed", `sent-back-done|${s.sentBack.flatMap((b) => b.keys).filter((k, i, all) => all.indexOf(k) === i).join(";")}|${id}|r${st.round}`, { stage: id, round: st.round, what: "every stage the owner's send-back moved is done: its words leave the briefs" });
    s.sentBack = null;
  }
  const stop = stageOf(id).stop;
  if (stop !== undefined) reachStop(s, tx, run, stop);
}

function reachStop(s: RunState, tx: Tx, run: RunConfig, n: StopNo): void {
  const stop = s.stops[`${n}`];
  stop.visits += 1;
  stop.reached = tx.at;
  stop.left = null;
  tx.log("stop", `stop|${n}|${stop.visits}`, { stop: n, visit: stop.visits, page: stop.page });
  if (!run.stops.includes(n)) {
    tx.decide(`stop ${n}`, "owner-seat", `Passed stop ${n} without the owner`, "wait for the owner", stop.page ?? "", "run with stops", `stop-passed|${n}|${stop.visits}`);
    leave(s, tx, n, "passed without the owner");
  }
}

function leave(s: RunState, tx: Tx, n: StopNo, how: string): void {
  const stop = s.stops[`${n}`];
  stop.left = tx.at;
  tx.log("stop", `stop-left|${n}|${stop.visits}`, { stop: n, visit: stop.visits, left: how });
  const next = PHASES[n];
  if (next !== undefined && s.phases[next].started === null) s.phases[next].started = tx.at;
  if (n === 3) {
    s.finished = tx.at;
    tx.log("finished", `finished|${stop.visits}`, { grade: gradeOf(s).grade });
  }
}

/** What `yard go` (N5) calls to leave a stop the owner has read. */
export function leaveStop(s: RunState, tx: Tx, n: StopNo): void {
  const stop = s.stops[`${n}`];
  if (stop.reached === null || stop.left !== null) throw new Error(`stop ${n} is not waiting`);
  leave(s, tx, n, "the owner's go");
}

/** `advance --resume`: the owner answered a halt. The halted stage goes round again with its loop counts cleared. */
export function resume(s: RunState, tx: Tx, said: string): void {
  if (s.halt === null) throw new Error("the run is not halted");
  const h = s.halt;
  tx.log("by hand", `by-hand|resume|${tx.at}`, { what: `resumed after a halt (${h.reason}): ${said}` });
  tx.log("resume", `resume|${h.reason}|${h.stage ?? "-"}|r${h.round}`, { stage: h.stage ?? undefined, round: h.round, said });
  s.halt = null;
  if (h.stage !== null && s.stages[h.stage]!.status === "failed") nextRound(s, tx, h.stage, "after-halt", `after the halt, the owner said: ${said}`, true);
}

// ---- after a round's work is back -----------------------------------------------------------------------------------

/** The hold of a stage whose end the machine did not let through (stage.ts): the next advance asks it again by itself. */
export const MACHINE_HOLD = "the machine: its end was not answered, and is asked again by itself";

/**
 * The hold of a stage whose end waits on what only the session can settle: a path its lanes do not hold, a check file, a
 * pin (guard.ts `outside`), or a merge of the trunk that conflicts. No round is opened: its work stays whole on its branch
 * in its lane, and the rest of the run goes on. A fix round would have the stage's agents undo work the game needs or
 * widen their own lane, while what is missing is a decision on the trunk (ask A3-pool-draws, 2026-12-18); one opened for a
 * conflict could not launch, since the launch meets the same conflict (the fourth game's A1, 2026-12-21).
 */
export const OUTSIDE_HOLD = "the session: a grant, or a merge of the trunk by hand";

/** The hold of a tuning or getting-good round that has landed: its next round is decided on its own reading. */
export const READING_HOLD = "its reading: the round has landed, and its measures say whether another follows";

const GOOD_ROUNDS = LIMITS["rounds.getting-good"].value;
const FIX_ROUNDS = LIMITS["rounds.fix"].value;
const [FLAT_PREMISE, FLAT_END] = LIMITS["progress.flat-rounds"].value;
const [TUNE_ACT1, TUNE_RUN] = LIMITS["hours.tuning"].value;
const PHASE_HOURS = LIMITS["phase.hours"].value;

const hoursBetween = (a: string, b: string): number => (Date.parse(b) - Date.parse(a)) / 3_600_000;
const mode = (run: RunConfig, id: StageId): "stop waiting" | "no stops" => (run.stops.includes(STOP_OF[stageOf(id).phase]) ? "stop waiting" : "no stops");

/**
 * The next round of a stage whose game cannot be played through, or whose work holds what must not be public: the only
 * things that open a fix round (BRIEF 5.89). Fix rounds, then one premise attack, then its end (2.5): a step back along
 * its fail edge, the variant dropped, or a halt.
 */
export function mendRound(s: RunState, tx: Tx, run: RunConfig, id: StageId, why: string, evidence: string): void {
  const g = stageOf(id);
  const st = s.stages[id]!;
  const L = st.loop;
  if (L.fix < FIX_ROUNDS) {
    L.fix += 1;
    return nextRound(s, tx, id, "fix", why);
  }
  if (!L.premise) {
    tx.log("ceiling", `ceiling|fix|${id}|r${st.round}`, { stage: id, round: st.round, loop: "fix", mode: mode(run, id), then: "A premise attack, then one step back along the fail edge, the variant dropped, or a halt." });
    return premiseRound(s, tx, id, `${FIX_ROUNDS} fix rounds left it as it was: ${why}`);
  }
  if (g.end === "drop") {
    tx.decide(id, "owner-seat", `Dropped ${id}'s variant: ${why}`, "halt the run", evidence, "ask for the variant again", `drop|${id}|r${st.round}`);
    return endStage(s, tx, run, id, "dropped", "");
  }
  if (g.back !== undefined && stepBack(s, tx, id, g.back.to, why, "step-back", evidence)) return;
  haltRun(s, tx, "unplayable", id, `${why}${g.back === undefined ? "" : `. Its step back to ${g.back.to} is at its bound.`}`);
}

/** The progress rule (2.5): returns "premise", "go on" or "end". */
function progressRule(tx: Tx, id: StageId, L: LoopState, round: number, gaps: readonly Gap[]): "premise" | "go on" | "end" {
  const worst = worstOf(gaps);
  const didMove = moved(L.gap, gaps);
  L.flat = didMove ? 0 : L.flat + 1;
  tx.log("progress", `progress|${id}|r${round}`, { stage: id, round, worst, before: L.gap, moved: didMove, flat: L.flat });
  L.gap = worst;
  if (L.flat >= FLAT_END) return "end";
  return L.flat === FLAT_PREMISE ? "premise" : "go on";
}

/** What a tuning or getting-good round's own reading said, for its next round. */
export type LoopRead = {
  /** The bands out, or the certificate's gaps, each by how far. Empty: nothing left to move. */
  readonly gaps: readonly Gap[];
  readonly why: string;
  /** Whether nothing is left open that the round found: an ended loop is then `passed`, else `listed`. */
  readonly clean: boolean;
  /** Runs the flat-game check (2.7) and returns its verdict, or null when no such check is registered. */
  readonly flatGame: () => Promise<Verdict | null>;
  readonly evidence: string;
};

/** A landed result that asks to step back (LN384): taken when it undoes nothing the asking stage does not rest on; carried otherwise, and past its bound. */
export function askedBack(s: RunState, tx: Tx, id: StageId, asked: { readonly to: StageId; readonly why: string }, evidence: string): void {
  const round = s.stages[id]!.round;
  if (!needsOf(id).has(asked.to)) {
    tx.log("listed", `ignored|${id}|r${round}`, { stage: id, round, what: `asked to step back to ${asked.to}, which it does not need; ignored` });
    return;
  }
  const undoes = undoneBy(s, id, asked.to);
  if (undoes.length === 0 && stepBack(s, tx, id, asked.to, asked.why, "step-back", evidence)) return;
  carryBack(s, tx, { from: id, to: asked.to, why: asked.why, cause: "asked", undoes });
}

/** Decides what follows a landed round of a getting-good or tuning loop, once its reading is in (2.5): true when another round was opened. */
export async function loopNext(s: RunState, tx: Tx, run: RunConfig, id: StageId, r: LoopRead): Promise<boolean> {
  const st = s.stages[id]!;
  st.hold = null;
  st.loop.since ??= st.started ?? tx.at;
  const done = (outcome: Outcome): false => {
    endStage(s, tx, run, id, outcome, st.merged ?? "");
    return false;
  };
  if (r.gaps.length === 0) return done(r.clean ? "passed" : "listed");
  return stageOf(id).loop === "tuning" ? tuning(s, tx, run, id, r, done) : gettingGood(s, tx, run, id, r, done);
}

async function gettingGood(s: RunState, tx: Tx, run: RunConfig, id: StageId, r: LoopRead, done: (o: Outcome) => false): Promise<boolean> {
  const st = s.stages[id]!;
  const L = st.loop;
  if (s.trust.closed) {
    tx.log("listed", `closed|${id}|r${st.round}`, { stage: id, round: st.round, what: `the certificate still fails; the reference level is closed since ${s.trust.since} (2.7)` });
    return done("degraded");
  }
  L.good += 1;
  const m = mode(run, id);
  const again = (role: "get-good" | "premise", why: string): true => {
    if (role === "premise") premiseRound(s, tx, id, why);
    else nextRound(s, tx, id, role, why);
    return true;
  };
  if (m === "stop waiting") {
    if (L.good < GOOD_ROUNDS) return L.cost === "due" ? again("premise", `${id} is at twice its plan in agent-hours`) : again("get-good", r.why);
  } else {
    const next = progressRule(tx, id, L, st.round, r.gaps);
    if (next === "premise" || (next === "go on" && L.cost === "due")) return again("premise", next === "premise" ? "two flat rounds in a row" : `${id} is at twice its plan in agent-hours`);
    if (next === "go on") return again("get-good", r.why);
  }
  tx.log("ceiling", `ceiling|getting-good|${id}|r${st.round}`, { stage: id, round: st.round, loop: "getting-good", mode: m, then: `${m === "no stops" ? "The progress rule: a third flat round ends the loop. " : ""}The flat-game check (2.7), then one return to the pool, or the degraded mode.` });
  // 2.7, step 1: the flat-game check decides.
  const flat = await r.flatGame();
  const isFlat = flat !== null && flat.state !== "pass";
  tx.log("gate", `flat-game|${id}|r${st.round}`, { stage: id, round: st.round, check: PLAYER_CHECKS.flatGame, state: flat?.state ?? "not registered", flat: isFlat, evidence: flat?.evidence ?? "no flat-game check is registered (Q4b): read as not flat" });
  if (isFlat) {
    const to = stageOf(id).back!.to;
    const why = `the flat-game check finds no depth: ${flat.evidence}`;
    // The return to the pool undoes the work after it (LN384): carried then, and so is one past its bound.
    const undoes = undoneBy(s, id, to);
    if (undoes.length === 0 && stepBack(s, tx, id, to, why, "bold-lens", r.evidence)) return true;
    if (undoes.length > 0) carryBack(s, tx, { from: id, to, why, cause: "flat", undoes });
  }
  degrade(s, tx, id, isFlat ? `the game is flat: ${flat.evidence}` : `the certificate still fails after its loop: ${r.why}`, r.evidence);
  return done("degraded");
}

function tuning(s: RunState, tx: Tx, run: RunConfig, id: StageId, r: LoopRead, done: (o: Outcome) => false): boolean {
  const st = s.stages[id]!;
  const L = st.loop;
  L.good += 1;
  const m = mode(run, id);
  const again = (premise: string | null): true => {
    if (premise !== null) premiseRound(s, tx, id, premise);
    else nextRound(s, tx, id, "tune", r.why);
    return true;
  };
  const dear = L.cost === "due" ? `${id} is at twice its plan in agent-hours` : null;
  let end: string;
  if (m === "stop waiting") {
    const phase = stageOf(id).phase;
    const cap = phase === "act1" ? TUNE_ACT1 : TUNE_RUN;
    const hours = hoursBetween(L.since ?? tx.at, tx.at);
    const phaseStart = s.phases[phase].started;
    const phaseOut = phaseStart !== null && hoursBetween(phaseStart, tx.at) >= PHASE_HOURS[PHASES.indexOf(phase)]! && L.good >= 2;
    if (hours >= cap) end = `${Math.round(hours * 10) / 10} hours of tuning, at its ceiling of ${cap}`;
    else if (phaseOut) end = `the ${phase} phase's ${PHASE_HOURS[PHASES.indexOf(phase)]} hours are spent, after ${L.good} tuning rounds`;
    else return again(dear);
  } else {
    const next = progressRule(tx, id, L, st.round, r.gaps);
    if (next === "premise") return again("two flat rounds in a row");
    if (next === "go on") return again(dear);
    end = "the progress rule: a third flat round ends the loop";
  }
  tx.log("ceiling", `ceiling|tuning|${id}|r${st.round}`, { stage: id, round: st.round, loop: "tuning", mode: m, why: end, then: "What is still open goes to the stages after it, worst first." });
  return done("listed");
}

/** The bands out, worst first, in a line: a tuning round's why. */
export const bandWhy = (gaps: readonly Gap[]): string => `bands open: ${[...gaps].sort((a, b) => inIntervals(b) - inIntervals(a)).map((b) => `${b.check} ${Math.round(b.size * 100) / 100} out`).join(", ")}`;

// ---- which stages can launch, and where the run stands ----------------------------------------------------------

const BUSY: readonly Status[] = ["ready", "running", "gating"];

/** Pending stages whose needs are done: ready when their lanes are free and no stop holds them, else held. */
export function readyStages(s: RunState): readonly StageId[] {
  if (s.halt !== null) return [];
  const out: StageId[] = [];
  // A stage made ready whose launch was never taken stands on needs that were done then. A send-back that reopens one
  // of them left it ready, and a ready stage holds its lane's turn: the stage sent back could never start (the third
  // game, 2026-12-21: the acts stage sent back while the tuning stage stood ready in the same lane). It waits again.
  // Before the loop below, so a stage earlier in the graph does not read it as busy.
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status === "ready" && st.run === null && st.started === null && g.needs.some((n) => s.stages[n]!.status !== "done")) st.status = "pending";
  }
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status !== "pending" && st.status !== "held") continue;
    const waits = g.needs.filter((n) => s.stages[n]!.status !== "done");
    if (waits.length > 0) {
      st.status = "pending";
      st.hold = `needs ${waits.join(", ")}`;
      continue;
    }
    const gate = PHASES.indexOf(g.phase);
    const stop = gate > 0 ? s.stops[`${gate as StopNo}`] : null;
    if (stop !== null && stop.left === null && !g.safeAcrossStop) {
      st.status = "held";
      st.hold = `stop ${gate}`;
      continue;
    }
    const lanes: readonly Lane[] = g.lanes;
    const busy = STAGES.find((o) => o.id !== g.id && BUSY.includes(s.stages[o.id]!.status) && o.lanes.some((l) => lanes.includes(l)));
    if (busy !== undefined) {
      st.status = "pending";
      st.hold = `lane ${busy.lanes.filter((l) => lanes.includes(l)).join(", ")} (${busy.id})`;
      continue;
    }
    st.status = "ready";
    st.hold = null;
    out.push(g.id);
  }
  return out;
}

export type Standing = "launches printed" | "waiting" | "at a stop" | "halted" | "finished";

export function standingOf(s: RunState): Standing {
  if (s.halt !== null) return "halted";
  if (s.finished !== null) return "finished";
  if (STAGES.some((g) => s.stages[g.id]!.status === "ready")) return "launches printed";
  if (STAGES.some((g) => ["running", "gating"].includes(s.stages[g.id]!.status))) return "waiting";
  if (([1, 2, 3] as const).some((n) => s.stops[`${n}`].reached !== null && s.stops[`${n}`].left === null)) return "at a stop";
  return "waiting";
}

// ---- the grade (2.8) ------------------------------------------------------------------------------------------------

export type Grade = { grade: "tuned" | "complete, untuned" | "not done"; why: string[] };

/** What an open finding of these kinds keeps a finished game from being called tuned. A defect or a picture is on the page. */
const UNTUNED: readonly SeenKind[] = ["private", "before hosting", "soft lock", "rule", "band"];

/** The grade so far. A proposed number never decides it: † targets are advisory and never reach a band. */
export function gradeOf(s: RunState): Grade {
  if (s.halt !== null) return { grade: "not done", why: [`halted: ${HALTS[s.halt.reason] ?? s.halt.reason} at ${s.halt.stage ?? "the run"}`] };
  const open = s.found.filter((f) => f.closed === null).sort((a, b) => b.size - a.size);
  const stuck = open.filter((f) => f.kind === "unplayable");
  if (stuck.length > 0) return { grade: "not done", why: stuck.map((f) => `the game cannot be played through at ${f.commit.slice(0, 12)}: ${f.what}`) };
  const why: string[] = [];
  if (s.trust.closed) why.push(`the reference level is closed since ${s.trust.since} round ${s.trust.round} (2.7): ${s.trust.why}`);
  for (const kind of WORST_FIRST.filter((k) => UNTUNED.includes(k))) {
    const of = open.filter((f) => f.kind === kind);
    if (of.length > 0) why.push(`${kind === "rule" ? "rules" : kind === "band" ? "bands" : kind} open: ${of.map((f) => `${f.id} (${f.stage})`).join(", ")}`);
  }
  if (s.goLine !== "go") why.push(s.goLine === null ? "the go line was not read in this run" : "the player stands short of go");
  return why.length === 0 ? { grade: "tuned", why: [] } : { grade: "complete, untuned", why };
}

/** Exported for tests and for `yard stop` (N5): the stages that ran for the first time. */
export const firstRuns = (s: RunState): readonly StageId[] => STAGES.filter((g) => s.stages[g.id]!.firstRun && s.stages[g.id]!.status === "done").map((g) => g.id);

export type { JournalRow };
