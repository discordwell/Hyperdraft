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
import { type Lane, type Phase, PHASES, PLAYER_CHECKS, ROLE_SHAPE, type Shape, STAGES, STOP_OF, type StageId, type Work, certificateStageOf, dependentsOf, needsOf, stageOf, stepBackBounds } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import { DEFAULT_PLAN, type Plan } from "./bill.ts";
import type { Decision, DecisionKind } from "./decisions.ts";
import { type JournalEvent, type JournalRow, readJournal } from "./journal.ts";
import { HARNESS_UNREAD, NOTHING_EXAMINED, UNREAD, type VerdictFile } from "./verdict.ts";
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

/** A failing verdict's distance from its line (2.5, the progress rule). `half`: half its interval, or 0. */
export type Gap = { check: string; size: number; half: number };

export type LoopState = {
  /** Fix rounds taken after the first try. */
  fix: number;
  premise: boolean;
  look: number;
  redo: number;
  amended: boolean;
  /** Band rounds of a stage that is not a tuning stage. */
  band: number;
  /** Gated rounds of a getting-good or tuning loop, the first included. */
  good: number;
  /** Flat rounds in a row (the progress rule). */
  flat: number;
  /** The last round's worst gap. */
  gap: Gap | null;
  /** When the loop's first round was launched (tuning's hours). */
  since: string | null;
  /** At twice its plan in agent-hours the stage's next round is a premise attack (2.5). */
  cost: "due" | "taken" | null;
  /**
   * A measured gate's first reading in this loop (LN377): the round it was read at. A later round of the loop is its fix
   * round's, after which a band or advisory still failing is carried, not sent round again. Absent in a state written
   * before it existed: read from the loop's counts (`firstRead`).
   */
  read?: number | null;
};

export type Listed = { bands: string[]; defects: string[]; pictures: string[]; advisories: string[] };

export type StageState = {
  status: Status;
  /** The round about to run, running, or last run. Rounds count on across steps back. */
  round: number;
  /** Which item of `work` the round is on. */
  part: number;
  /** "first", "fix", "premise", "look-fix", "redo", "get-good", "tune", "rerun", ... */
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
  /** Another stage that must be done before this one launches (a certificate being renewed). */
  after: StageId | null;
  hold: string | null;
  /**
   * While `hold` is ASKS_HOLD: the failed bands whose every open fault waits on asks to the harness, and those asks. The
   * stage stays at its gate with no round opened; the first advance after the last ask is answered reads its gate again
   * (cmd/advance.ts). Absent or null otherwise, and in a state written before it existed.
   */
  waitsOn?: AsksWait | null;
  loop: LoopState;
  listed: Listed;
  /** What its gate's measuring made and carried, for a stage whose gate reads a job's measures (`Measured`). */
  measured?: Measured | null;
  /**
   * For a stage that follows a need only on a change of the core mechanic (graph.ts `onContract`): the mechanic's
   * contract its round launched on (harness/jobs/contract.ts), or null when it could not be read.
   */
  contract?: { readonly stamp: string; readonly parts: unknown } | null;
  /**
   * A round caught at work when a stage before it changed (LN384): its result is read when it returns and its gate is
   * read; the next round the stage opens, whatever its kind, starts from that result and mends it on what changed
   * (`nextRound` folds it in), and a stage that ends with one owed opens a following round (`followOwed`).
   */
  follow?: Follow | null;
  /**
   * What the stage's end carried instead of another round (LN377, LN385): each check still failing that does not hold
   * the game, after the stage's one fix round, a late note at the stage that owns it (run/carry.ts `fileCarried`).
   */
  carried?: CarriedCheck[];
  /** Each step back the runner would have taken from this stage and carried instead (LN384), open until closed. */
  backs?: CarriedBack[];
};

/** A result still owed to a stage, and the changes before it that its next round mends on (`StageState.follow`). */
export type Follow = { readonly round: number; readonly why: readonly string[]; readonly since: string };

/**
 * A step back the runner would have taken by itself and carried instead, because it would have sent round stages that
 * had run and no failure that holds the game asked for it (LN384, LN385): a late note at the stage that owns the work,
 * an ask on the next stop page with the command that sends the game back, and the stage's row names it as open. The
 * owner's send-back over it closes it (`yard back`), as does `yard withdraw` of the step back it was read from.
 */
export type CarriedBack = {
  readonly from: StageId;
  readonly round: number;
  readonly to: StageId;
  readonly why: string;
  /** A result asked for it, or the flat-game check found the game flat. (A fix ladder's end is reached only by a failure
   * that holds the game, and its step back is taken.) */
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
 * A measured gate's record on its stage's row (LN377, LN378; harness unit HZ): the round whose gate job made the full
 * measures, and each later gate job and what its measures said they made again. Kept across steps back: once measured
 * in full, a stage's measures are asked as changed only, and a measure that finds the engine or its players changed
 * makes everything again and says why. What a stage's end carries is the stage's own (`StageState.carried`); a row
 * written before that kept it here (`carried`), and `readState` moves it.
 */
export type Measured = {
  full: number | null;
  reads: MeasuredRead[];
  carried?: CarriedCheck[];
};

/** One gate job's reading: asked in full or as changed only, and what each measure said back (`making`, builder B's). */
export type MeasuredRead = { readonly round: number; readonly asked: "full" | "changed"; readonly told: readonly MeasureTold[] };

/** A measure's own account of what it made: `unsaid` for a result made before measures said so. */
export type MeasureTold = { readonly lab: string; readonly mode: "full" | "changed" | "unsaid"; readonly made: number; readonly stood: number; readonly why: string | null };

/**
 * A check still failing after its stage's one fix round that does not hold the game (LN385), or a measured gate's band
 * or advisory (LN377), carried to the stage that owns it.
 */
export type CarriedCheck = { readonly check: string; readonly cls: "gate" | "band" | "advisory"; readonly round: number; readonly what: string; readonly to: StageId | null; note: string | null };

export const freshMeasured = (): Measured => ({ full: null, reads: [] });

/**
 * The tuning stage that owns a check carried from `from` (LN377): the first tuning stage after it in the graph, not yet
 * done, whose gate reads the check; else the first such stage not yet done; null when every one is done (the check is
 * then open tuning on the page alone).
 */
export function tuningOwner(from: StageId, check: string, checksAt: (stage: StageId) => readonly string[], done: (stage: StageId) => boolean): StageId | null {
  const i = STAGES.findIndex((g) => g.id === from);
  const later = STAGES.slice(i + 1).filter((g) => g.loop === "tuning" && !done(g.id));
  return (later.find((g) => checksAt(g.id).includes(check)) ?? later[0])?.id ?? null;
}

/**
 * The stage that owns a check carried from `from` that is not a measured gate's (LN385): the first stage after it in the
 * graph, not yet done, whose gate reads the check; null when none does (it is then open on the page alone).
 */
export function checkOwner(from: StageId, check: string, checksAt: (stage: StageId) => readonly string[], done: (stage: StageId) => boolean): StageId | null {
  const i = STAGES.findIndex((g) => g.id === from);
  return STAGES.slice(i + 1).find((g) => !done(g.id) && checksAt(g.id).includes(check))?.id ?? null;
}

/** A stage held at its gate for asks to the harness (`StageState.waitsOn`). */
export type AsksWait = { readonly round: number; readonly bands: readonly string[]; readonly asks: readonly string[]; readonly since: string };

export type StopState = { reached: string | null; left: string | null; visits: number; page: string | null };

export type HaltReason = "gate-red" | "step-back-bound" | "disk-floor" | "image-failures" | "over-slots" | "api-gone" | "confirmed-action" | "machine";

/** The halts of DESIGN 2.8, and nothing else. */
export const HALTS: Readonly<Record<HaltReason, string>> = {
  "gate-red": "a gate red past its ceiling and its step back",
  "step-back-bound": "a step-back bound reached",
  "disk-floor": "the disk floor",
  "image-failures": "more than 20%† of image requests failing in a batch",
  "over-slots": "the harness's own process tree holding the machine above its slots for 20 minutes†",
  "api-gone": "an API that does not come back after the prefix's probes",
  "confirmed-action": "a deploy or other confirmed action",
  machine: "a stage's end refused by the machine, not the stage: a loop still running at its hard stop on a machine loaded from outside at the bench's cap, or short of memory by its system's own report, or past the forgiven wait for the worker lock, or a lane whose packages do not install, or a process in its lane that no stage started; or a stage's gates that examined nothing, for records the gate could not make for its tree",
};

/**
 * `alone`: the machine refused one stage's gate (its measure, its records, a process in its lane, a test that is not the
 * game's). That stage holds at its gate and the rest of the run goes on (brief 5.47, LN384 to LN386; harness unit IC).
 * Absent in a state written before it existed: such a halt stops the run, as it did.
 */
export type Halt = { reason: HaltReason; stage: StageId | null; round: number; message: string; at: string; alone?: boolean };

/** Whether the run's halt stops the whole run: every halt but a machine's that holds one stage alone at its gate. */
export const haltsRun = (s: RunState): boolean => s.halt !== null && !(s.halt.alone === true && s.halt.reason === "machine" && s.halt.stage !== null);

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
};

/** A stage the owner's send-back moved, while the send-back is not finished (`RunState.sentBack`). */
export type LiveStage = BackStage & { readonly keys: readonly string[] };

const freshLoop = (): LoopState => ({ fix: 0, premise: false, look: 0, redo: 0, amended: false, band: 0, good: 0, flat: 0, gap: null, since: null, cost: null, read: null });

/**
 * The round a stage's gate was first read at in this loop (`LoopState.read`). A loop written before the field existed
 * is past its first reading (0) when it has spent a round of any kind, or when its stage has run a round before this
 * one: the third game's probes at round 8 and the fourth's at round 2 when HZ landed (LN377: "a stage already past its
 * first full measure is treated as past it"), and the third game's slice at round 10 when IA did (LN385: it passes with
 * what still fails and does not hold carried). A loop written since always has the field.
 */
export function firstRead(L: LoopState, round = 1): number | null {
  if (L.read !== undefined) return L.read;
  return L.fix + L.look + L.band + L.redo + L.good > 0 || L.premise || round > 1 ? 0 : null;
}
const freshListed = (): Listed => ({ bands: [], defects: [], pictures: [], advisories: [] });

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
      after: null,
      hold: null,
      loop: freshLoop(),
      listed: freshListed(),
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
  // What a measured gate carried was kept on its `measured` record before every stage could carry (LN385): moved.
  for (const st of Object.values(s.stages)) {
    const old = st.measured?.carried;
    if (old === undefined) continue;
    st.carried = [...(st.carried ?? []), ...old];
    delete st.measured!.carried;
  }
  return s;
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
  /** Each tracked source file the round shrank by more than half, with why: its gate's checkpoint states them. */
  shrinks: { path: string; why: string }[];
};

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const obj = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/**
 * A look-and-fix defect left open, as its fixer filed it (the HH check's finding 2, 2026-12-09: the runner read the
 * item's words for ask ids and misread them both ways). What it waits on is two fields, never its words:
 * - `asks`: the asks only another lane or the harness can answer, by id; the item waits while every one is open.
 * - `band`: a band check whose own fault the item is (`art.screens` out on 14 of 20 screens); it goes to the band loop.
 * Both empty: a defect of the lane's own, for a look round. The shapes' result schema (brief/common.js `OPEN`) requires
 * both fields; a result written before they existed reads as the lane's own.
 */
export type OpenItem = {
  readonly what: string;
  readonly worst: number;
  readonly asks: readonly string[];
  readonly band: string | null;
  /** The band's faults it covers, each by its code or its code and path (`content.count-shows-nothing dares`). */
  readonly faults?: readonly string[];
};

/**
 * The `worst` of a defect a player cannot go on past: a fight with no end, a blank page, a control that does nothing
 * with no other way on. The lookers' scale ran 1 to 3 before it, so it is the top. At the look rounds' ceiling such a
 * defect is a gate, not a line on the page (the third game's slice, 2026-12-11: a fight neither side can finish closed
 * the stage as an ordinary defect).
 */
export const BLOCKS_PLAY = 4;

/** A sentence that says a finding was left, or that a note holds the round to other work. */
const LEFT: readonly RegExp[] = [
  /\bnot (?:taken|fixed|mended|done|attempted|tried|started|touched|worked on)\b/i,
  /\bnot re-[a-z]+ed\b/i,
  /\bnot (?:this|the) (?:round|fixer|stage)'s\b/i,
  /\b(?:left|deferred|set aside|skipped|postponed|held back) (?:because|for|to|until|as|since|by|per|under)\b/i,
  /\bis (?:[A-Z]\d+|the next round|a later round|a later stage|another stage)'s\b/i,
  // The HT check's paraphrases of the same excuse (2026-12-11), each read past the list above.
  /\bnot (?:addressed|handled|covered|in scope|looked at)\b/i,
  /\bout of (?:the |this )?(?:round's |stage's )?scope\b/i,
  /\b(?:waits|waiting) (?:on|for|until)\b/i,
  /\bonly (?:reads|takes|covers|does|mends|fixes)\b/i,
  /\bdoes one thing\b/i,
];
/** A note's id as a pattern, standing alone as a word. */
const idPattern = (id: string): string => `(?<![\\w.-])${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`;
/** A note named as what narrows the round: "LN42 holds this round to the routes", "since LN27 limits the change". */
const NARROWS = (id: string): RegExp => new RegExp(`${idPattern(id)}(?:\\s*\\([^)]*\\))?\\s+(?:holds|confines|limits|narrows|restricts|outranks|sends|moves|keeps|sets)\\b`, "i");

/**
 * The late notes an open item gives as its reason for leaving a finding (the third game's slice, 2026-12-11: a
 * maintainer's note said round 4 "does one thing", and its fixer left about twenty findings "Not taken (LN42)" on the
 * stage's last look round, so the stage closed with them listed). A note adds work to a round and never narrows it, so
 * such an item names a reason that is not there. Read a sentence at a time: one that names a note of the game and says
 * the finding was not taken or was left for it, or that names the note as what holds the round to other work. A sentence
 * that only names a note, as the work still open ("LN37 (1): a deck of only Block is read, not settled"), is no excuse.
 */
export function noteExcuses(what: string, notes: readonly string[]): string[] {
  const out = new Set<string>();
  for (const sentence of what.split(/(?<=[.;!?])\s+/)) {
    for (const id of notes) {
      if (!new RegExp(idPattern(id)).test(sentence)) continue;
      if (NARROWS(id).test(sentence) || LEFT.some((re) => re.test(sentence))) out.add(id);
    }
  }
  return [...out];
}

/**
 * The gate checks an open item says are failing: a check's id and, in the same sentence, that it fails, is red or blocks
 * the gate. An item that only names a check ("screen.clipping passes and cannot see it") says no such thing.
 */
export function saysFailing(what: string, checks: readonly string[]): string[] {
  const out = new Set<string>();
  for (const sentence of what.split(/(?<=[.;!?])\s+/)) {
    if (!/\b(?:fails|failed|failing|still fail|is red|reads red|blocks the gate)\b/i.test(sentence)) continue;
    for (const id of checks) if (new RegExp(idPattern(id)).test(sentence)) out.add(id);
  }
  return [...out];
}

/** Where a gate sends the open items: `wrong` fails the round; the rest are mutually exclusive, worst first. */
export type Placed = { readonly wrong: readonly string[]; readonly waiting: readonly OpenItem[]; readonly onHarness: readonly OpenItem[]; readonly banded: readonly OpenItem[]; readonly settled: readonly OpenItem[]; readonly defects: readonly OpenItem[] };

/** A filed ask as the gate reads it: its id, whether it is open, and who it is to (`harness`, a lane, the owner). */
export type FiledAsk = { readonly id: string; readonly status: string; readonly to?: string };

/**
 * Each open item by its fields, against the run's asks and this gate's verdicts:
 * - `waiting`: its asks are filed and all open. It opens no round (another round cannot fix it) and is listed with
 *   them. One of them since answered leaves stage work it can do now, and it goes round. A defect that blocks play
 *   never waits: it is the lane's (the HT check, 2026-12-11: named beside an open ask, a fight with no end was listed
 *   and the stage passed, the one way BLOCKS_PLAY was meant to close).
 * - `onHarness`: its band is a band check that failed at this gate, and every ask it names is filed, open and to the
 *   harness: the band fails on a fault of the harness's own reading. It opens no round; a failed band whose every item
 *   is such holds its stage at its gate until the asks are answered (`afterGate`, ASKS_HOLD). Once one is answered the
 *   item is the band round's work.
 * - `banded`: its band is a band check that failed (or read blind) at this gate. It opens no look round: it goes to the
 *   band loop with the band, its words in the band round's why (the second game's slice, 2026-12-09: the fixers' "out
 *   on N of 20 composed screens: the band round's work" opened look rounds 3 and 5).
 * - `settled`: its band is a band check that passed at this gate. The fixer named the band that failed at the gate before
 *   its round; the round's work, or the records this gate made again, brought it in. It opens no round and is not listed
 *   (HI check, 2026-12-09: it failed the round, so a band round that brought its band in opened a fix round on nothing).
 *   So is an item with no band and no ask still open that says a gate check fails when every check it says so of passed
 *   at this gate: what it reports is not there any more, whatever reason it gave for leaving it (the second
 *   game's G2, 2026-12-12: its fixer left "screen.clipping fails at 2560x1440 ... It waits on the trunk's fit, which the
 *   stage's end merges", the end merged the trunk, the check passed, and a look round was opened on the item's words;
 *   the third game's slice met the same three times).
 * - `defects`: the lane's own, for a look round.
 * - `wrong`: an ask never filed, a band that is no band check at this stage, both on one item where an ask is to a
 *   lane or the owner, or a late note given as the reason the finding was left (`noteExcuses`). The round fails.
 *
 * One item may name both: a band this gate could not read (undecided or untrusted) and the open asks it cannot be read
 * without. That is one defect, and it waits with its asks (the third game's slice, 2026-12-11: its new band read the
 * pack as untrusted until the harness credits a module's damage to a card, the round's one such item failed the round,
 * and a fix round was opened on nothing a lane could fix).
 */
export function placeOpen(items: readonly OpenItem[], filed: readonly FiledAsk[], reading: Pick<Reading, "bands"> & Partial<Pick<Reading, "cells">>, classes: Readonly<Record<string, string>>, notes: readonly string[] = []): Placed {
  const status = new Map(filed.map((a) => [a.id, a.status]));
  const to = new Map(filed.map((a) => [a.id, a.to]));
  const failing = new Set(reading.bands.map((b) => b.check));
  const gates = (reading.cells ?? []).filter((c) => c.cls === "gate");
  const passed = new Set(gates.filter((c) => c.state === "pass").map((c) => c.check));
  /** The lane's own item whose whole report is a gate check failing, where each such check passed at this gate. */
  const gone = (d: OpenItem): boolean => {
    // An ask it waited on that is still open keeps it waiting; one never filed is wrong. Answered asks leave the check.
    if (d.band !== null || d.worst >= BLOCKS_PLAY || d.asks.some((a) => !status.has(a) || status.get(a) === "open")) return false;
    const said = saysFailing(d.what, gates.map((c) => c.check));
    return said.length > 0 && said.every((c) => passed.has(c));
  };
  /**
   * A band this gate could not read, or one it passed that the item says cannot see the defect, named beside the open
   * asks it waits on. A band that was read and failed is the band round's work, so asks beside it stay two defects.
   */
  const blindOnAsks = (d: OpenItem): boolean => d.band !== null && !failing.has(d.band) && d.asks.length > 0 && d.asks.every((a) => status.get(a) === "open");
  /** A band named beside asks, each filed and to the harness: the band's fault is the harness's reading. */
  const harnessBand = (d: OpenItem): boolean => d.band !== null && d.asks.length > 0 && d.asks.every((a) => status.has(a) && to.get(a) === "harness");
  const onHarness = (d: OpenItem): boolean => d.worst < BLOCKS_PLAY && d.band !== null && failing.has(d.band) && harnessBand(d) && d.asks.every((a) => status.get(a) === "open");
  const sorted = [...items].sort((a, b) => b.worst - a.worst);
  const wrong = sorted.filter((d) => !gone(d)).flatMap((d) => [
    ...noteExcuses(d.what, notes).map((n) => `${d.what} (gives late note ${n} as its reason: a note adds work to a round and never excuses a finding, so take it)`),
    ...d.asks.filter((a) => !status.has(a)).map((a) => `${d.what} (names ask ${a}, which is not filed)`),
    ...(d.band !== null && classes[d.band] !== "band" ? [`${d.what} (names band ${d.band}, which is not a band check at this stage)`] : []),
    ...(d.band !== null && d.asks.length > 0 && !blindOnAsks(d) && !harnessBand(d) ? [`${d.what} (names both asks and a band: one defect an item, unless every ask is to the harness)`] : []),
  ]);
  const waits = (d: OpenItem): boolean => d.worst < BLOCKS_PLAY && (blindOnAsks(d) || (d.band === null && d.asks.length > 0 && d.asks.every((a) => status.get(a) === "open")));
  return {
    wrong,
    waiting: sorted.filter(waits),
    onHarness: sorted.filter(onHarness),
    banded: sorted.filter((d) => d.band !== null && failing.has(d.band) && !waits(d) && !onHarness(d)),
    settled: sorted.filter((d) => gone(d) || (d.band !== null && !failing.has(d.band) && !waits(d))),
    defects: sorted.filter((d) => !gone(d) && d.band === null && !waits(d)),
  };
}

/** A band's fault as an item names it: its code, and its code and path. */
export type BandFault = { readonly code: string; readonly path: string };

/** Whether an item's `faults` name a fault: by its code alone, or by its code and path. */
export const namesFault = (named: readonly string[], f: BandFault): boolean => named.some((n) => n === f.code || n === `${f.code} ${f.path}`);

/**
 * The failed bands a gate holds for the harness: each named by at least one item that waits on asks to the harness
 * (`onHarness`), by no item that is the band's own work (`banded`), and with every fault the band read named by one of
 * those items' `faults` (`faultsOf`). Today's hold trusted the items (the HW check's "not held" 3): a fault no item
 * named waited on asks that could not mend it. Such a band is the round's (`unnamed`, with the faults). Their asks,
 * each once, in the items' order.
 */
export function bandsOnHarness(placed: Pick<Placed, "onHarness" | "banded">, faultsOf: (band: string) => readonly BandFault[] = () => []): { readonly bands: readonly string[]; readonly asks: readonly string[]; readonly unnamed: readonly { readonly band: string; readonly faults: readonly BandFault[] }[] } {
  const own = new Set(placed.banded.map((d) => d.band));
  const named = (b: string): readonly string[] => placed.onHarness.filter((d) => d.band === b).flatMap((d) => d.faults ?? []);
  const candidates = [...new Set(placed.onHarness.map((d) => d.band!))].filter((b) => !own.has(b));
  const unnamed = candidates.map((b) => ({ band: b, faults: faultsOf(b).filter((f) => !namesFault(named(b), f)) })).filter((u) => u.faults.length > 0);
  const bands = candidates.filter((b) => !unnamed.some((u) => u.band === b));
  const asks = [...new Set(placed.onHarness.filter((d) => bands.includes(d.band!)).flatMap((d) => d.asks))];
  return { bands, asks, unnamed };
}

/** The `ask` field: one id or a list, the ids split at commas or spaces. Nothing else is read for an id. */
const askField = (v: unknown): string[] => [...new Set((typeof v === "string" ? [v] : strings(v)).flatMap((a) => a.split(/[\s,]+/)).filter((a) => a.length > 0))];

export function parseResult(raw: unknown, failedRows = 0): StageResult {
  const r = obj(raw);
  const stopped = Array.isArray(r["stopped"]) ? r["stopped"].map(obj).map((x) => ({ label: String(x["label"] ?? ""), why: String(x["why"] ?? "") })) : [];
  const open: OpenItem[] = Array.isArray(r["open"])
    ? r["open"].map(obj).map((x) => {
        const band = typeof x["band"] === "string" ? x["band"].trim() : "";
        const faults = strings(x["fault"]).map((f) => f.trim()).filter((f) => f !== "");
        return { what: String(x["what"] ?? ""), worst: typeof x["worst"] === "number" ? x["worst"] : 0, asks: askField(x["ask"]), band: band === "" ? null : band, ...(faults.length > 0 ? { faults } : {}) };
      })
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

// ---- what each verdict means (DESIGN 2.6) -----------------------------------------------------------------------

type Cls = "gate" | "band" | "advisory";
type State5 = Verdict["state"];

export const CELLS: Readonly<Record<Cls, Readonly<Record<State5, string>>>> = {
  gate: {
    pass: "Merge.",
    fail: "No merge. The faults go to a fix round.",
    blind: "No merge.",
    undecided: "Not allowed: a gate must be decidable. Read as a fail.",
    untrusted: "No merge. The stage that renews the certificate runs first.",
  },
  band: {
    pass: "Recorded.",
    fail: "Another round. At the ceiling the gap is listed and the run goes on.",
    blind: "The measurement moves to where the player loses and the check says where. No change may be made from the blind reading.",
    undecided: "Listed as undecided. No change may be made from it.",
    untrusted: "The number is shown as untrusted. No change may be made from it.",
  },
  advisory: { pass: "Recorded.", fail: "Listed on the page.", blind: "Listed.", undecided: "Listed.", untrusted: "Listed." },
};

/** The state a verdict was given, before the runner's settling: a gate's `undecided` is recorded as a fail. */
const givenState = (v: Verdict): State5 => (v.state === "fail" && v.faults?.some((f) => f.code === "verdict.gate-undecided") ? "undecided" : v.state);

export type Line = number | readonly [number, number] | null;

export function gapOf(v: Verdict, line: Line): Gap {
  if (typeof v.value === "number" && line !== null) {
    const [lo, hi] = typeof line === "number" ? [line, line] : line;
    const size = v.value < lo ? lo - v.value : v.value > hi ? v.value - hi : 0;
    const half = v.interval ? Math.abs(v.interval[1] - v.interval[0]) / 2 : 0;
    return { check: v.check, size, half };
  }
  return { check: v.check, size: Math.max(1, v.faults?.length ?? 0), half: 0 };
}

const inIntervals = (g: Gap): number => (g.half > 0 ? g.size / g.half : g.size);
export const worstOf = (gaps: readonly Gap[]): Gap | null => gaps.reduce<Gap | null>((w, g) => (w === null || inIntervals(g) > inIntervals(w) ? g : w), null);

/** Whether a round moved the last round's worst gap by more than the interval (2.5). The first round is not flat. */
export function moved(previous: Gap | null, now: readonly Gap[]): boolean {
  if (previous === null) return true;
  const cur = now.find((g) => g.check === previous.check);
  const half = cur?.half ?? previous.half;
  return previous.size - (cur?.size ?? 0) > half;
}

export type Reading = {
  cells: { check: string; cls: Cls; state: State5; then: string }[];
  /** What holds the stage: a failing check whose failure holds the game (LN385), and what is no check's verdict. */
  blocking: { check: string; state: State5; why: string }[];
  /** Gates that did not pass and do not hold the game (LN385): one fix round, then carried. */
  soft: { check: string; state: State5; why: string }[];
  /** Bands that fail or are blind: another round. */
  bands: Gap[];
  blindBands: string[];
  /** Bands undecided or untrusted: listed; no change may be made from them. */
  frozen: string[];
  advisories: string[];
  untrustedGates: string[];
  /** Gates and bands not run for a record they could not read, or for what the harness cannot read (verdict.ts UNREAD): they hold the stage, and are no defect. */
  unexamined: { check: string; why: string; code: string }[];
  go: { pass: boolean; evidence: string } | null;
  gaps: Gap[];
};

/**
 * Whether a check's failure holds its stage (LN385): the verdict file's own record of it, else what the registry says now
 * (`registry`, for a file written before the record existed), else a gate holds and nothing else does, as before.
 */
export function holdsIn(file: VerdictFile | null, v: Verdict, cls: Cls, registry?: (check: string, v: Verdict) => boolean | undefined): boolean {
  const side = file?.sides?.[v.check];
  return side !== undefined ? side === "unplayable" || side === "private" : registry?.(v.check, v) ?? cls === "gate";
}

/**
 * A verdict file read against the 2.6 table. `asks`: requests to the stage's lanes still open. A gate that did not pass
 * holds the stage only when its failure holds the game (`holdsIn`); one that does not is `soft`. A band whose failure
 * holds the game holds the stage too.
 */
export function readVerdicts(file: VerdictFile | null, gateError: string | null, asks: readonly string[], lineOf: (check: string) => Line, registry?: (check: string, v: Verdict) => boolean | undefined): Reading {
  const out: Reading = { cells: [], blocking: [], soft: [], bands: [], blindBands: [], frozen: [], advisories: [], untrustedGates: [], unexamined: [], go: null, gaps: [] };
  if (gateError !== null || file === null) out.blocking.push({ check: "yard check", state: "fail", why: gateError ?? "no verdict file" });
  // A gate that ran no check has looked at nothing, and a gate that looked at nothing has not passed (2.6).
  else if (file.verdicts.length === 0 && file.refused.length === 0) out.blocking.push({ check: "yard check", state: "fail", why: "no check is registered for this stage's gate" });
  for (const r of file?.refused ?? []) out.blocking.push({ check: r.id, state: "fail", why: `refused by the registry: ${r.reason}` });
  for (const a of asks) out.blocking.push({ check: "asks", state: "fail", why: `an ask to this lane is open: ${a}` });
  for (const v of file?.verdicts ?? []) {
    const cls = (file?.classes[v.check] ?? "gate") as Cls;
    const state = givenState(v);
    if (v.check === PLAYER_CHECKS.goLine) {
      out.go = { pass: v.state === "pass", evidence: v.evidence };
      out.cells.push({ check: v.check, cls, state, then: v.state === "pass" ? "The player stands at go." : "The player stands short of go: the degraded mode (2.7)." });
      continue;
    }
    out.cells.push({ check: v.check, cls, state, then: CELLS[cls][state] });
    const unread = v.state !== "pass" ? v.faults?.find((f) => UNREAD.has(f.code)) : undefined;
    // A gate or a band whose record the gate could not make read nothing: it holds the stage, and opens no round.
    if ((cls === "gate" || cls === "band") && unread !== undefined) {
      out.unexamined.push({ check: v.check, why: unread.message, code: unread.code });
      continue;
    }
    const holds = holdsIn(file, v, cls, registry);
    if (cls === "gate" && v.state !== "pass" && !holds) out.soft.push({ check: v.check, state, why: v.faults?.[0]?.message ?? v.evidence });
    else if (cls === "gate" && v.state !== "pass") {
      out.blocking.push({ check: v.check, state, why: v.faults?.[0]?.message ?? v.evidence });
      if (state === "untrusted") out.untrustedGates.push(v.check);
      else out.gaps.push(gapOf(v, lineOf(v.check)));
    }
    if (cls === "band") {
      if (state === "fail" || state === "blind") {
        const g = gapOf(v, lineOf(v.check));
        out.bands.push(g);
        out.gaps.push(g);
        if (state === "blind") out.blindBands.push(v.check);
        if (holds && state === "fail") out.blocking.push({ check: v.check, state, why: v.faults?.[0]?.message ?? v.evidence });
      } else if (state === "undecided" || state === "untrusted") out.frozen.push(v.check);
    }
    // An advisory is a list: on the page whenever it holds entries, with its count (3.2), or when it did not pass.
    const listed = v.entries?.length ?? 0;
    if (cls === "advisory" && (v.state !== "pass" || listed > 0)) out.advisories.push(listed > 0 ? `${v.check} (${listed})` : v.check);
  }
  return out;
}

// ---- moving a stage -------------------------------------------------------------------------------------------

/** The work of a round by its role: a premise attack is one agent; look, redo and fix rounds are one shape. The briefs
 * (harness/brief/cast.ts) read it too. */
export function workFor(id: StageId, role: string): Work[] {
  const s = stageOf(id);
  const lastShape = [...s.work].reverse().find((w): w is Shape => w !== "job" && w !== "session" && w !== "page") ?? "solo";
  if (s.work.includes("page")) return ["page"];
  if (role === "premise") return ["solo"];
  if (role === "look-fix") return ["look-fix"];
  if (role === "redo") return ["art-batch"];
  const own = ROLE_SHAPE[role];
  if (own !== undefined && s.fix.includes(role) && s.work.includes(own)) return [own];
  if (s.fix.includes(role) || role === "band") return [lastShape];
  return [...s.work];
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
  st.after = null;
  st.hold = null;
  if (resetLoop) {
    st.loop = freshLoop();
    st.listed = freshListed();
  }
  tx.log("round", `round|${id}|r${st.round}`, { stage: id, round: st.round, role, why: st.why });
}

function premiseRound(s: RunState, tx: Tx, id: StageId, cause: string): void {
  const st = s.stages[id]!;
  st.loop.premise = true;
  if (st.loop.cost === "due") st.loop.cost = "taken";
  tx.log("premise", `premise|${id}|r${st.round + 1}`, { stage: id, round: st.round + 1, cause, what: "one agent on the strongest model writes down what the failed rounds assumed and tests it with a cheap probe" });
  nextRound(s, tx, id, "premise", `a premise attack: ${cause}`);
}

/**
 * `then`: how the run carries on, when it is not the owner's answer and `--resume` (a machine's halt reads its gate again).
 * `alone`: a machine's halt for stage `id`'s own gate, which holds that stage and lets the rest of the run go on
 * (`haltsRun`). It never takes the place of a halt that stops the run: that one stays, and the stage keeps its hold.
 */
export function haltRun(s: RunState, tx: Tx, reason: HaltReason, id: StageId | null, detail: string, failStage = true, then: string | null = null, alone = false): void {
  const round = id === null ? 0 : s.stages[id]!.round;
  if (id !== null && failStage) s.stages[id]!.status = "failed";
  const moving = STAGES.filter((x) => ["running", "gating"].includes(s.stages[x.id]!.status)).map((x) => x.id);
  const carry = then ?? `To carry on, answer this, then the session runs \`pnpm yard advance --game ${s.game} --resume "<what you said>"\`.`;
  const held = alone && reason === "machine" && id !== null;
  const message = held
    ? `The run of ${s.game} holds ${id} at its gate and goes on without it: ${HALTS[reason]} at ${id} round ${round}. ${detail}${moving.length > 1 ? ` Still moving: ${moving.filter((x) => x !== id).join(", ")}.` : ""} ${carry}`
    : `The run of ${s.game} halted: ${HALTS[reason]}${id ? ` at ${id} round ${round}` : ""}. ${detail}${moving.length ? ` Still moving: ${moving.join(", ")}.` : " Nothing else is moving."} ${carry}`;
  if (!(held && haltsRun(s))) s.halt = { reason, stage: id, round, message, at: tx.at, ...(held ? { alone: true } : {}) };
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
      "Every stamp on every page reads untrusted, and the grade cannot be 'tuned'.",
    ],
  });
  tx.decide(id, "owner-seat", `Closed the reference level at ${id} round ${round} and went on: ${why}`, "halt the run until the player stands at go", evidence, "a better player (the players' lane), then reset the stage and run advance", `degraded|${id}|r${round}`);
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
  tx.log("step-back", `step-back|${from}>${to}|${n}`, { stage: from, round, to, why, taken: n, was });
  tx.decide(from, "runner", `Stepped back from ${from} to ${to} (${role}): ${why}`, `halt at ${from}`, evidence, "stop page: reset the stage instead", `step-back|${from}>${to}|${n}`);
  // A stage that follows the owner's live send-back keeps following: his words make its last result its base, and a
  // panel draws no drafts (the runner's own step back, HK check, 2026-12-09).
  nextRound(s, tx, to, backRole(s, to) === "following" ? "following" : role, `stepped back from ${from}: ${why}`, true);
  // The stage that stepped back had its gate read: it goes round now. A later stage caught at work keeps its round.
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
 * its round (LN384): its result is read when it returns and its gate is read, and it owes a following round on what
 * changed (`follow`); a stage in `read` (one whose gate was just read) is not at work. A stage that is done goes round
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

/** A stage at work owes a following round once its gate is read (LN384): nothing it is doing is set aside. */
function owe(s: RunState, tx: Tx, id: StageId, why: string): void {
  const st = s.stages[id]!;
  if (st.follow?.why.includes(why)) return;
  const was = st.status === "ready" ? "between the parts of its round" : st.status;
  st.follow = { round: st.round, why: [...(st.follow?.why ?? []), why], since: st.follow?.since ?? tx.at };
  tx.log("stale", `follow|${id}|r${st.round}|${tx.at}`, { stage: id, round: st.round, run: st.run, what: `it was ${was}: its result is read when it returns and its gate is read, and the round it opens next follows what changed (${why})` });
}

/**
 * Once a stage that owes a follow has ended (LN384): its following round, which starts from the result it just merged.
 * Run after the stage's end has filed what it carried (cmd/advance.ts `gate`). False when it owes none.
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
 * next gate commits it, as `yard back` does at once), so its next round starts from it.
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
  // A machine's halt kept its stage at its gate: the gate is read again on the next pass, with no round spent.
  if (h.reason === "machine" && h.stage !== null && atGate(s.stages[h.stage]!.hold)) s.stages[h.stage]!.hold = null;
}

/** The hold of a stage whose end the machine refused (2.8): it stays at its gate, with no fix round opened. */
export const MACHINE_HOLD = "the machine: its end was refused by the machine, not by its work";

/** The hold of a stage whose gates examined nothing for records the gate could not make for its tree (run/records.ts). */
export const RECORDS_HOLD = "the records: its gates examined nothing, for records the gate could not make for its tree";

/** The hold of a stage whose end was refused only for a process in its lane that no stage started (stage.ts
 * `previewOutside`): it stays at its gate, with no fix round opened, until the process is stopped. */
export const PROCESS_HOLD = "a process: its end was refused for a process in its lane that no stage started";

/** The hold of a stage whose gates examined nothing for a declaration of the game's the harness cannot read (verdict.ts
 * HARNESS_UNREAD): it stays at its gate, with no fix round opened, until the harness reads it. */
export const HARNESS_HOLD = "the harness: its gates examined nothing, for what the game declares and the harness cannot read";

/**
 * The hold of a stage whose gate checks passed and whose failed bands each fail only on faults that wait on asks to the
 * harness (`placeOpen`'s `onHarness`): a band round could not mend them, so none is opened. It stays at its gate until
 * every such ask is answered, and the next advance reads its gate again by itself, with no round spent (harness unit
 * HW, gap 1: the third game's T5 was offered a seventh round, a band round no lane could pass, while its one failing
 * band's two faults were the counts reading's own).
 */
export const ASKS_HOLD = "the harness's asks: its failing bands wait only on asks to the harness";

/**
 * The hold of a stage whose gate's long measures run as a job in its lane before its checks (harness/jobs/gate.ts):
 * `advance` returns at once and says so; the first advance after the job's process is gone runs the checks.
 */
export const MEASURES_HOLD = "its gate's measures: a job makes them before its checks read them";

/**
 * The hold of a stage whose gate's measure stopped on a chunk far past its fellows (a progress file's `stopped`,
 * lab.chunk-stuck): no check reads a measure that did not finish, and no round is opened, since the work was not at
 * fault; the stage holds alone (`haltsRun`), its halt naming the chunk and the command that plays it alone.
 */
export const STUCK_HOLD = "a stuck measure: its gate's measure stopped on a chunk far past its fellows";

/**
 * The hold of a stage whose gate's measures job ended with no result on each of its starts (MEASURE_STARTS): no check
 * makes a measure in line inside `advance` (a census of 1,200 chunks ran five hours there on 2026-12-14, printing
 * nothing, seen by no `yard status`, with no clean stop), and no round is opened; the stage holds alone, its halt naming
 * the job's log, and `--regate` starts the job again once the measure is mended.
 */
export const MEASURES_FAILED_HOLD = "its gate's measures failed: their job ended with no result on every start, and no check makes them in line";

/**
 * The hold of a stage whose end was refused only for tests that are not the game's (stage.ts `harness.test-failing`: a
 * test of the harness or of another game, failing at the merged head): no round of the game mends them, so none is
 * opened; the stage holds alone, its halt naming each test, and is read again once the trunk mends them.
 */
export const TEST_HOLD = "a test that is not the game's: its end was refused for a failing test of the harness or of another game";

/** Whether a hold keeps its stage at its gate for the machine's or the harness's sake, with no round opened. */
export const atGate = (hold: string | null): boolean => hold === MACHINE_HOLD || hold === RECORDS_HOLD || hold === PROCESS_HOLD || hold === HARNESS_HOLD || hold === STUCK_HOLD || hold === MEASURES_FAILED_HOLD || hold === TEST_HOLD;

/** Whether a stage waits at its gate for one command (`--regate`): held there for the machine's or the harness's sake, and
 * not by the machine's own refusal of its end, which the next advance reads again by itself (MACHINE_HOLD). */
export const heldAtGate = (st: StageState): boolean => st.status === "gating" && atGate(st.hold) && st.hold !== MACHINE_HOLD;

// ---- after a gate ------------------------------------------------------------------------------------------------

export type GateInput = {
  readonly run: RunConfig;
  readonly id: StageId;
  readonly file: VerdictFile | null;
  readonly gateError: string | null;
  readonly results: readonly StageResult[];
  readonly asks: readonly string[];
  /** Every ask of the run, by id and status: what an open item's asks are read against. */
  readonly filed?: readonly FiledAsk[];
  /** The game's late notes, by id: an open item that gives one as its reason for leaving a finding fails the round. */
  readonly notes?: readonly string[];
  readonly lineOf: (check: string) => Line;
  /** Runs the flat-game check (2.7) and returns its verdict, or null when no such check is registered. */
  readonly flatGame: () => Promise<Verdict | null>;
  /** The verdict file's path, for decisions' evidence. */
  readonly evidence: string;
  readonly commit: string;
  /**
   * How many failures of the gate's own words in a row end with this gate (cmd/advance.ts `gateWordsRun`): a fix round
   * that would start fresh drafts waits for 2 (`fixLoop`). Absent: 2, every failure counted, as before judgments named
   * the gate's words.
   */
  readonly gateWordsRun?: number;
  /**
   * For a stage whose gate reads measures made by a job (LN377): the tuning stage that owns each check, for what is
   * carried once the stage's fix round is spent. Absent for a stage whose gate reads none: its rounds go as before.
   */
  readonly measured?: { readonly ownerOf: (check: string) => StageId | null };
  /**
   * For any other stage (LN385): the stage that owns each check carried once the stage's fix round is spent
   * (`checkOwner`). Absent: none, and each is open on the page alone.
   */
  readonly ownerOf?: (check: string) => StageId | null;
  /** Whether a check's failure holds its stage, as the registry says now, for a verdict file that does not say (`holdsIn`). */
  readonly holdsOf?: (check: string, v?: Verdict) => boolean | undefined;
};

/**
 * The fix rungs that throw a round's work out and start again from fresh drafts (graph.ts, a stage's fix ladder). Reached
 * only on a failure of the gate's own words twice running (BRIEF 5.29, LN85: "It doesn't mean throw the round out").
 */
export const FRESH_DRAFTS: ReadonlySet<string> = new Set(["new-drafts"]);

const LOOK_ROUNDS = LIMITS["rounds.look-fix"].value;
const [REDO_ROUNDS, REDO_SHARE] = LIMITS["rounds.art-redo"].value;
const GOOD_ROUNDS = LIMITS["rounds.getting-good"].value;
const [FLAT_PREMISE, FLAT_END] = LIMITS["progress.flat-rounds"].value;
const [TUNE_ACT1, TUNE_RUN] = LIMITS["hours.tuning"].value;
const PHASE_HOURS = LIMITS["phase.hours"].value;

const hoursBetween = (a: string, b: string): number => (Date.parse(b) - Date.parse(a)) / 3_600_000;
const mode = (run: RunConfig, id: StageId): "stop waiting" | "no stops" => (run.stops.includes(STOP_OF[stageOf(id).phase]) ? "stop waiting" : "no stops");

/** Decides what follows a stage's gate, by DESIGN 2.5 to 2.7, and moves the state. */
export async function afterGate(s: RunState, tx: Tx, input: GateInput): Promise<void> {
  const { run, id } = input;
  const g = stageOf(id);
  const st = s.stages[id]!;
  const r = st.round;
  const L = st.loop;
  const reading = readVerdicts(input.file, input.gateError, input.asks, input.lineOf, input.holdsOf);
  // Every stage's loop (LN377 for a measured gate, LN385 for the rest): its first reading opens at most one fix round
  // for what does not hold the game; a reading after it carries what is still open. Only a failure that holds the game
  // goes further.
  const read = firstRead(L, r) ?? r;
  L.read = read;
  const past = r > read && g.loop !== "tuning";
  for (const c of reading.cells) tx.log("cell", `cell|${id}|r${r}|${c.check}`, { stage: id, round: r, check: c.check, cls: c.cls, state: c.state, then: c.then });
  tx.log("gate", `gate|${id}|r${r}`, { stage: id, round: r, blocking: reading.blocking.map((b) => b.check), ...(reading.soft.length > 0 ? { soft: reading.soft.map((b) => b.check) } : {}), ...(reading.unexamined.length > 0 ? { unexamined: reading.unexamined.map((u) => u.check) } : {}), bands: reading.bands.map((b) => b.check), frozen: reading.frozen, verdicts: input.evidence });
  L.since ??= st.started ?? tx.at;

  const results = input.results;
  results.forEach((res, i) => res.decisions.forEach((d, j) => tx.decide(id, d.kind, d.what, d.alternative, d.evidence, d.overrule, `result|${id}|r${r}|${i}|${j}`)));
  const halt = results.find((x) => x.halt !== null)?.halt ?? null;
  if (halt !== null) return haltRun(s, tx, halt.reason, id, halt.message);

  // The go line (4.4). Short of go closes the reference level at once (2.7).
  if (reading.go !== null) {
    s.goLine = reading.go.pass ? "go" : "short";
    if (!reading.go.pass && !s.trust.closed) {
      degrade(s, tx, id, `the harness's kind of player stands short of go: ${reading.go.evidence}`, input.evidence);
      return endStage(s, tx, run, id, "degraded", input.commit);
    }
  }

  // Untrusted gates: the certificate is renewed first. With the level closed they are untrusted, not red (2.7).
  const blocking = reading.blocking.filter((b) => !(s.trust.closed && b.state === "untrusted"));
  const renewer = certificateStageOf(id);
  if (!s.trust.closed && reading.untrustedGates.length > 0 && renewer !== null && renewer !== id) {
    const why = `${reading.untrustedGates.join(", ")} read untrusted at ${id} round ${r}: the certificate is renewed first`;
    if (s.stages[renewer]!.status === "done") nextRound(s, tx, renewer, "renew-certificate", why);
    nextRound(s, tx, id, "after-renewal", `${renewer} renews the certificate first`);
    s.stages[id]!.after = renewer;
    return;
  }

  // A result that asks to step back (LN384): taken when it undoes nothing the asking stage does not rest on; otherwise
  // carried, and the gate is read as if it had not asked.
  const asked = results.find((x) => x.stepBack !== null)?.stepBack ?? null;
  const undoes = asked === null || !needsOf(id).has(asked.to) ? [] : undoneBy(s, id, asked.to);
  if (asked !== null && !needsOf(id).has(asked.to)) tx.log("listed", `ignored|${id}|r${r}`, { stage: id, round: r, what: `asked to step back to ${asked.to}, which it does not need; ignored` });
  else if (asked !== null && undoes.length > 0) carryBack(s, tx, { from: id, to: asked.to, why: asked.why, cause: "asked", undoes });
  else if (asked !== null) {
    if (stepBack(s, tx, id, asked.to, asked.why, "step-back", input.evidence)) return;
    tx.log("ceiling", `ceiling|step-back|${id}|r${r}`, { stage: id, round: r, loop: "step-back", mode: mode(run, id), then: "Halt." });
    return haltRun(s, tx, "step-back-bound", id, `${id} asked to step back to ${asked.to} (${asked.why}), and the bound is reached.`);
  }

  if (blocking.length > 0) {
    if (reading.unexamined.length > 0) tx.log("listed", `unexamined|${id}|r${r}`, { stage: id, round: r, what: `not read, besides: ${reading.unexamined.map((u) => u.check).join(", ")}` });
    if (g.loop === "getting-good") {
      if (s.trust.closed) {
        tx.log("listed", `closed|${id}|r${r}`, { stage: id, round: r, what: `the certificate still fails; the reference level is closed since ${s.trust.since} (2.7)` });
        return endStage(s, tx, run, id, "degraded", input.commit);
      }
      return gettingGood(s, tx, input, reading, `the certificate fails: ${blocking.map((b) => `${b.check} ${b.state}`).join(", ")}`);
    }
    // Past the stage's one fix round (LN385): what still fails and does not hold the game is carried now, as late notes
    // to the stages that own it, and the rounds the holding failure opens are that failure's alone.
    const open = past ? carryOpen(s, tx, input, reading, input.measured?.ownerOf ?? input.ownerOf ?? (() => null)) : [];
    const soft = open.length > 0 ? `; carried, not this round's work: ${open.join(", ")}` : reading.soft.length > 0 ? `; besides, failing and not holding the game: ${reading.soft.map((b) => b.check).join(", ")}` : "";
    return fixLoop(s, tx, input, `the gate failed: ${blocking.map((b) => `${b.check} (${b.state}: ${b.why})`).join("; ")}${soft}`);
  }

  // A getting-good stage's certificate that fails and does not hold the game (LN385): one more round of its loop at its
  // first reading, then the loop's end.
  if (g.loop === "getting-good" && reading.soft.length > 0) {
    if (s.trust.closed) {
      tx.log("listed", `closed|${id}|r${r}`, { stage: id, round: r, what: `the certificate still fails; the reference level is closed since ${s.trust.since} (2.7)` });
      return endStage(s, tx, run, id, "degraded", input.commit);
    }
    return gettingGood(s, tx, input, reading, `the certificate fails: ${reading.soft.map((b) => `${b.check} ${b.state}`).join(", ")}`, past);
  }

  // A gate that examined nothing for a record the gate could not make for its tree (run/records.ts) found no defect: the
  // stage waits at its gate, as for a machine's refusal, until the records can be made (the second game's slice,
  // 2026-12-09: facts written before the gate's merge read "examined 0" on every screen gate and opened a round).
  if (reading.unexamined.length > 0) {
    tx.log("gate", `unexamined|${id}|r${r}|${tx.at}`, { stage: id, round: r, unexamined: reading.unexamined.map((u) => u.check), evidence: input.evidence });
    // The halt names the record and how it is made, never the checks it feeds (they are in the journal row): the
    // session's work is the record (gap 6 of harness unit HU). A declaration the harness cannot read is the harness's
    // to mend (HU-a's class E), and the halt says what it cannot read.
    const unreadBy = (code: string) => [...new Set(reading.unexamined.filter((u) => u.code === code).map((u) => u.why.replace(/^nothing examined: /, "")))].join("; ");
    if (reading.unexamined.every((u) => u.code === HARNESS_UNREAD)) {
      st.hold = HARNESS_HOLD;
      return haltRun(s, tx, "machine", id, `Its gates met what the game declares and the harness cannot read: ${unreadBy(HARNESS_UNREAD)}. No fix round is opened, since no lane can mend a reading the harness lacks.`, false, `Once the harness reads it, the session reads the gate again: \`pnpm yard advance --game ${s.game} --regate ${id} --why "<what mended the harness>"\`.`, true);
    }
    st.hold = RECORDS_HOLD;
    const records = unreadBy(NOTHING_EXAMINED);
    const harness = unreadBy(HARNESS_UNREAD);
    return haltRun(s, tx, "machine", id, `A record its gates read is not this tree's, and the gate could not make it again: ${records}.${harness === "" ? "" : ` And the harness cannot read what the game declares: ${harness}.`} No fix round is opened, since the work was not at fault.`, false, `Once the records can be made for the lane's tree, the session reads the gate again: \`pnpm yard advance --game ${s.game} --regate ${id} --why "<what mended the records>"\`.`, true);
  }

  // A gate that fails and does not hold the game (LN385): one fix round for the stage at its first reading, no more;
  // after it, carried with the bands below, and the stage passes.
  // A tuning stage's own loop is its round: such a gate is carried at its end.
  if (reading.soft.length > 0 && !past && g.loop !== "tuning") return softRound(s, tx, input, `the gate failed on what leaves the game playable: ${reading.soft.map((b) => `${b.check} (${b.state}: ${b.why})`).join("; ")}`);

  // Look and fix (2.5): the lane's own defects still open go round again, then to the page, worst first. An item says by
  // its fields what else it waits on (`OpenItem`, `placeOpen`); one whose fields name what is not there fails the round,
  // once: after the stage's one round it is listed (LN385).
  const placed = placeOpen(results.flatMap((x) => x.open), input.filed ?? [], reading, input.file?.classes ?? {}, input.notes ?? []);
  if (placed.wrong.length > 0 && !past) return softRound(s, tx, input, `open items name what is not there: ${placed.wrong.join("; ")}`);
  if (placed.wrong.length > 0) {
    st.listed.defects = [...st.listed.defects, ...placed.wrong];
    tx.log("listed", `listed|wrong|${id}|r${r}`, { stage: id, round: r, defects: placed.wrong, why: "the stage's one round is spent (LN385): open items that name what is not there are listed" });
  }
  const { waiting, onHarness, settled, defects } = placed;
  if (settled.length > 0) tx.log("listed", `settled|${id}|r${r}`, { stage: id, round: r, settled: settled.map((d) => ({ what: d.what, band: d.band })), why: "its band, or the gate check it says is failing, passed at this gate" });
  // What waits is this gate's reading alone: an item an earlier reading listed as waiting, and this one settled (its
  // ask answered and its band in), is no longer listed.
  const waits = [...waiting, ...onHarness].sort((a, b) => b.worst - a.worst);
  st.listed.defects = [...st.listed.defects.filter((x) => !/ \(waits on ask /.test(x)), ...waits.map((d) => `${d.what} (waits on ask ${d.asks.join(", ")}${d.band !== null && onHarness.includes(d) ? `, band ${d.band}` : ""})`)];
  if (waits.length > 0) tx.log("listed", `listed|waiting|${id}|r${r}`, { stage: id, round: r, waiting: waits.map((d) => ({ what: d.what, asks: d.asks, ...(onHarness.includes(d) ? { band: d.band } : {}) })) });
  if (defects.length > 0) {
    if (L.look < LOOK_ROUNDS && !past) {
      L.look += 1;
      return nextRound(s, tx, id, "look-fix", `${defects.length} defect${defects.length === 1 ? "" : "s"} still open: ${defects.map((d) => d.what).join("; ")}`);
    }
    tx.log("ceiling", `ceiling|look-fix|${id}|r${r}`, { stage: id, round: r, loop: "look-fix", mode: mode(run, id), then: past ? "Its one fix round is spent (LN377, LN385): open defects go to the page, worst first. A defect that blocks play is a gate." : "Open defects go to the page, worst first. A defect that blocks play is a gate." });
    const blocks = defects.filter((d) => d.worst >= BLOCKS_PLAY);
    if (blocks.length > 0) return fixLoop(s, tx, input, `${blocks.length === 1 ? "a defect blocks" : `${blocks.length} defects block`} play past the look rounds, so the gate fails: ${blocks.map((d) => d.what).join("; ")}`);
    st.listed.defects = [...defects.map((d) => d.what), ...st.listed.defects.filter((x) => / \(waits on ask /.test(x))];
    tx.log("listed", `listed|defects|${id}|r${r}`, { stage: id, round: r, defects: st.listed.defects });
  }

  // Art redo (2.5): three rounds of at most 15% of a batch, then the packet is amended.
  const redo = results.find((x) => x.redo !== null && x.redo.keys.length > 0)?.redo ?? null;
  if (redo !== null) {
    if (L.redo < REDO_ROUNDS) {
      L.redo += 1;
      const n = Math.min(redo.keys.length, Math.ceil((redo.batch * REDO_SHARE) / 100));
      return nextRound(s, tx, id, "redo", `redo ${n} of ${redo.keys.length} pictures still failing (at most ${REDO_SHARE}% of a batch of ${redo.batch} a round)`);
    }
    if (!L.amended) {
      L.amended = true;
      tx.log("ceiling", `ceiling|art-redo|${id}|r${r}`, { stage: id, round: r, loop: "art-redo", mode: mode(run, id), then: "Amend the packet. A card or relic still without a picture is drawn in code and listed. An enemy or person without one fails coverage." });
      return nextRound(s, tx, id, "amend-packet", `${redo.keys.length} pictures still fail after ${REDO_ROUNDS} redo rounds: the style packet is amended`);
    }
    st.listed.pictures = [...redo.drawn.map((k) => `${k}: drawn in code`), ...redo.missing.map((k) => `${k}: no picture (fails coverage)`)];
    tx.log("listed", `listed|pictures|${id}|r${r}`, { stage: id, round: r, pictures: st.listed.pictures });
  }

  st.listed.advisories = reading.advisories;
  // A failed band whose every open fault waits on asks to the harness is no round's work: no lane can mend the
  // harness's reading (harness unit HW, gap 1). With no other band out, the stage holds at its gate until the asks are
  // answered (below the band ceiling, where a round would otherwise open); beside a band of the lane's own, the round
  // opens for that band alone.
  const faultsOf = (band: string): readonly BandFault[] => (input.file?.verdicts.find((v) => v.check === band)?.faults ?? []).map((f) => ({ code: f.code, path: f.path ?? "" }));
  const held = bandsOnHarness(placed, faultsOf);
  const own = reading.bands.filter((b) => !held.bands.includes(b.check));
  if (held.bands.length > 0) tx.log("listed", `on-harness|${id}|r${r}`, { stage: id, round: r, bands: held.bands, asks: held.asks, why: "every open fault of these bands waits on asks to the harness" });
  if (held.unnamed.length > 0) tx.log("listed", `unnamed-faults|${id}|r${r}`, { stage: id, round: r, bands: held.unnamed.map((u) => ({ band: u.band, faults: u.faults.map((f) => `${f.code}${f.path ? ` ${f.path}` : ""}`) })), why: "a fault of a band no item that waits on the harness names is the band round's work" });
  // Past the stage's one fix round (LN377, LN385): every gate that does not hold the game and every band still failing
  // is carried to the stage that owns it (a measured gate's bands and advisories to its tuning stage), and the stage
  // passes. A failure that holds the game held it above.
  const ownerOf = input.measured?.ownerOf ?? input.ownerOf ?? (() => null);
  if (past && (reading.soft.length > 0 || reading.bands.length > 0 || reading.frozen.length > 0 || (input.measured !== undefined && failedAdvisories(input.file).length > 0))) return endCarried(s, tx, input, reading, placed.banded, ownerOf);
  if (g.loop === "tuning" && reading.soft.length > 0 && own.length === 0 && held.bands.length === 0) return endCarried(s, tx, input, reading, placed.banded, ownerOf);
  if (held.bands.length > 0 && own.length === 0 && (g.loop === "tuning" || L.band < g.fix.length)) return holdOnAsks(s, tx, id, held);
  const opens: Reading = { ...reading, bands: own };
  if (opens.bands.length > 0) {
    if (g.loop === "tuning") return tuning(s, tx, input, opens, ownerOf);
    // A band does not hold the game: no premise attack for it (LN385), one band round at the stage's first reading.
    if (L.band < g.fix.length && !past) {
      L.band += 1;
      const unnamed = held.unnamed.map((u) => `${u.band}'s ${u.faults.map((f) => `${f.code}${f.path ? ` ${f.path}` : ""}`).join(", ")}, which no item that waits on the harness names`);
      return nextRound(s, tx, id, "band", `${bandWhy(opens, placed.banded)}${unnamed.length > 0 ? `; ${unnamed.join("; ")}` : ""}${held.bands.length > 0 ? `; ${held.bands.join(", ")} wait${held.bands.length === 1 ? "s" : ""} on the harness (ask${held.asks.length === 1 ? "" : "s"} ${held.asks.join(", ")}), no round's work` : ""}`);
    }
  }
  if (reading.bands.length > 0) {
    tx.log("ceiling", `ceiling|band|${id}|r${r}`, { stage: id, round: r, loop: "fix", mode: mode(run, id), then: "At the ceiling the gap is listed and the run goes on." });
    return endListed(s, tx, input, reading, placed.banded);
  }
  if (reading.frozen.length > 0) return endListed(s, tx, input, reading);
  const listed = st.listed.defects.length + st.listed.pictures.length > 0;
  return endStage(s, tx, run, id, listed ? "listed" : "passed", input.commit);
}

/**
 * Holds a stage at its gate for asks to the harness (ASKS_HOLD): no round is opened or counted. The first advance after
 * the last of `asks` is answered reads the gate again (cmd/advance.ts `gate`).
 */
function holdOnAsks(s: RunState, tx: Tx, id: StageId, held: { readonly bands: readonly string[]; readonly asks: readonly string[] }): void {
  const st = s.stages[id]!;
  st.hold = ASKS_HOLD;
  st.waitsOn = { round: st.round, bands: held.bands, asks: held.asks, since: tx.at };
  st.progress = tx.at;
  tx.log("gate", `held-asks|${id}|r${st.round}`, { stage: id, round: st.round, bands: held.bands, asks: held.asks, then: "no round: the stage waits at its gate until each ask is answered, and the next advance reads its gate again" });
}

/** The line a stage held for asks to the harness says, on STATUS.md, `advance`'s output and a stop page. */
export function asksWaitLine(id: StageId, w: AsksWait, open: readonly string[], game: string): string {
  const shown = w.asks.map((a) => `${a}${open.includes(a) ? "" : " (answered)"}`).join(", ");
  return `${id} waits on the harness: band${w.bands.length === 1 ? "" : "s"} ${w.bands.join(", ")} fail${w.bands.length === 1 ? "s" : ""} only on faults the harness's reading makes, so no round is opened (round ${w.round}'s gate, since ${w.since}). Asks: ${shown}. A harness unit answers each (\`pnpm yard ask --game ${game} --answer <id> --by "<unit>" --how "<what mended it>"\`); the first \`pnpm yard advance --game ${game}\` after the last reads the gate again, with no round spent.`;
}

/** The fixers' words on a band, once each, after the band's own gap: the band round reads what the look round saw. */
const fixersOn = (check: string, banded: readonly OpenItem[]): string => {
  const words = [...new Set(banded.filter((d) => d.band === check).map((d) => d.what))];
  return words.length > 0 ? ` (the fixer: ${words.join(" / ")})` : "";
};

const bandWhy = (reading: Reading, banded: readonly OpenItem[] = []): string =>
  `bands open: ${reading.bands.map((b) => `${b.check} ${Math.round(b.size * 100) / 100} out${fixersOn(b.check, banded)}`).join(", ")}${reading.blindBands.length ? `; measure where the player loses for ${reading.blindBands.join(", ")}, and change nothing from the blind reading` : ""}`;

/** Open bands listed, ranked by how far out they are, and the stage done. */
function endListed(s: RunState, tx: Tx, input: GateInput, reading: Reading, banded: readonly OpenItem[] = []): void {
  const st = s.stages[input.id]!;
  const ranked = [...reading.bands].sort((a, b) => inIntervals(b) - inIntervals(a)).map((b) => `${b.check}: ${Math.round(b.size * 100) / 100} out${b.half > 0 ? ` (${Math.round(inIntervals(b) * 10) / 10} intervals)` : ""}${fixersOn(b.check, banded)}`);
  st.listed.bands = [...ranked, ...reading.frozen.map((c) => `${c}: no change may be made from its reading`)];
  tx.log("listed", `listed|bands|${input.id}|r${st.round}`, { stage: input.id, round: st.round, bands: st.listed.bands });
  endStage(s, tx, input.run, input.id, "listed", input.commit);
}

/** The advisory checks of a verdict file that did not pass, with what each said. */
const failedAdvisories = (file: VerdictFile | null): readonly { readonly check: string; readonly what: string }[] =>
  (file?.verdicts ?? []).filter((v) => file?.classes[v.check] === "advisory" && v.state !== "pass").map((v) => ({ check: v.check, what: v.faults?.[0]?.message ?? v.evidence }));

/**
 * Adds to a stage's carried checks each one this loop has not carried yet (from its first reading on), and returns those
 * added: a check carried once is one late note, however many readings it still fails at.
 */
function addCarried(st: StageState, checks: readonly CarriedCheck[]): CarriedCheck[] {
  const since = st.loop.read ?? st.round;
  const had = new Set((st.carried ?? []).filter((c) => c.round >= since).map((c) => c.check));
  const fresh = checks.filter((c) => !had.has(c.check));
  st.carried = [...(st.carried ?? []), ...fresh];
  return fresh;
}

/**
 * Past the stage's one fix round while a failure that holds the game keeps it in rounds (LN385): each gate that does not
 * hold and each band whose failure does not hold, still failing, is carried now. Returns every check carried in this loop
 * that still fails, for the round's why.
 */
function carryOpen(s: RunState, tx: Tx, input: GateInput, reading: Reading, ownerOf: (check: string) => StageId | null): readonly string[] {
  const st = s.stages[input.id]!;
  const holding = new Set(reading.blocking.map((b) => b.check));
  const checks: CarriedCheck[] = [
    ...reading.soft.map((c): CarriedCheck => ({ check: c.check, cls: "gate", round: st.round, what: c.why, to: (input.ownerOf ?? ownerOf)(c.check), note: null })),
    ...reading.bands.filter((b) => !holding.has(b.check)).map((b): CarriedCheck => ({ check: b.check, cls: "band", round: st.round, what: input.file?.verdicts.find((v) => v.check === b.check)?.faults?.[0]?.message ?? b.check, to: ownerOf(b.check), note: null })),
  ];
  const fresh = addCarried(st, checks);
  if (fresh.length > 0) tx.log("listed", `carried|${input.id}|r${st.round}`, { stage: input.id, round: st.round, carried: fresh.map((c) => ({ check: c.check, cls: c.cls, to: c.to })), why: "its one fix round is spent (LN385): what still fails and does not hold the game is carried to the stage that owns it, while a failure that holds keeps the stage in rounds" });
  return checks.map((c) => c.check);
}

/** A tuning stage's gates that do not hold the game, carried at its loop's end (LN385). */
function carrySoft(s: RunState, tx: Tx, input: GateInput, reading: Reading, ownerOf: (check: string) => StageId | null): void {
  const st = s.stages[input.id]!;
  const checks = addCarried(st, reading.soft.map((c): CarriedCheck => ({ check: c.check, cls: "gate", round: st.round, what: c.why, to: ownerOf(c.check), note: null })));
  tx.log("listed", `carried|${input.id}|r${st.round}`, { stage: input.id, round: st.round, carried: checks.map((c) => ({ check: c.check, cls: c.cls, to: c.to })), why: "its tuning loop ended and these gates do not hold the game (LN385): each is carried to the stage that owns it" });
}

/**
 * A stage past its one fix round (LN377, LN385): each gate that does not hold the game and each band still failing (a
 * measured gate's failing advisories too) is carried, a late note at the stage that owns it (`ownerOf`; run/carry.ts
 * `fileCarried` files the notes once the stage merges), listed on the stage's row as open, and the stage ends.
 */
function endCarried(s: RunState, tx: Tx, input: GateInput, reading: Reading, banded: readonly OpenItem[], ownerOf: (check: string) => StageId | null): void {
  const st = s.stages[input.id]!;
  const verdict = (c: string) => input.file?.verdicts.find((v) => v.check === c);
  const said = (c: string) => verdict(c)?.faults?.[0]?.message ?? verdict(c)?.evidence ?? "";
  const bands = [...reading.bands.map((b) => b.check), ...reading.frozen].filter((c, i, all) => all.indexOf(c) === i);
  const checks: CarriedCheck[] = [
    // A gate goes to the first later stage whose gate reads it; a measured gate's bands and advisories to its tuning stage.
    ...reading.soft.map((c): CarriedCheck => ({ check: c.check, cls: "gate", round: st.round, what: c.why, to: (input.ownerOf ?? ownerOf)(c.check), note: null })),
    ...bands.map((c): CarriedCheck => ({ check: c, cls: "band", round: st.round, what: `${said(c)}${fixersOn(c, banded)}`, to: ownerOf(c), note: null })),
    ...(input.measured === undefined ? [] : failedAdvisories(input.file).map((a): CarriedCheck => ({ check: a.check, cls: "advisory", round: st.round, what: a.what, to: ownerOf(a.check), note: null }))),
  ];
  addCarried(st, checks);
  const why = input.measured !== undefined ? "its measured gate's fix round is spent (LN377): what is still open is the tuning stages' work, and the stage passes" : "its one fix round is spent and nothing still failing holds the game (LN385): each is carried to the stage that owns it, and the stage passes";
  tx.log("listed", `carried|${input.id}|r${st.round}`, { stage: input.id, round: st.round, carried: checks.map((c) => ({ check: c.check, cls: c.cls, to: c.to })), why });
  if (reading.bands.length > 0 || reading.frozen.length > 0) {
    const ranked = [...reading.bands].sort((a, b) => inIntervals(b) - inIntervals(a)).map((b) => `${b.check}: ${Math.round(b.size * 100) / 100} out${b.half > 0 ? ` (${Math.round(inIntervals(b) * 10) / 10} intervals)` : ""}, carried to ${ownerOf(b.check) ?? "the page"}`);
    st.listed.bands = [...ranked, ...reading.frozen.map((c) => `${c}: no change may be made from its reading, carried to ${ownerOf(c) ?? "the page"}`)];
  }
  endStage(s, tx, input.run, input.id, "listed", input.commit);
}

/**
 * The one fix round a stage gets for what does not hold the game (LN385): its fix ladder's first rung that keeps the
 * round's work, with no premise attack and no fresh drafts.
 */
function softRound(s: RunState, tx: Tx, input: GateInput, why: string): void {
  const g = stageOf(input.id);
  const L = s.stages[input.id]!.loop;
  const role = g.fix.find((x) => !FRESH_DRAFTS.has(x)) ?? g.fix[0] ?? "fix";
  L.fix += 1;
  nextRound(s, tx, input.id, role, why);
}

function fixLoop(s: RunState, tx: Tx, input: GateInput, why: string): void {
  const { id } = input;
  const g = stageOf(id);
  const st = s.stages[id]!;
  const L = st.loop;
  if (L.cost === "due") return premiseRound(s, tx, id, `${id} is at twice its plan in agent-hours`);
  if (L.fix < g.fix.length) {
    let role = g.fix[L.fix]!;
    const run = input.gateWordsRun ?? 2;
    if (FRESH_DRAFTS.has(role) && run < 2) {
      // Fresh drafts throw the round's work out: only for the gate's own words, failed twice running. Else the round
      // is kept and revised, its count spent as the rung's.
      const kept = g.fix.slice(0, L.fix).reverse().find((r) => !FRESH_DRAFTS.has(r));
      if (kept !== undefined) {
        tx.log("listed", `kept|${id}|r${st.round}`, { stage: id, round: st.round, what: `the fix ladder's ${role} rung waits for a second failure of the gate's own words in a row (this is ${run === 0 ? "not a failure of the gate's words" : "the first"}): round ${st.round + 1} revises the round's work (${kept}) instead of throwing it out` });
        role = kept;
      }
    }
    L.fix += 1;
    return nextRound(s, tx, id, role, why);
  }
  if (!L.premise) {
    tx.log("ceiling", `ceiling|fix|${id}|r${st.round}`, { stage: id, round: st.round, loop: "fix", mode: mode(input.run, id), then: "A premise attack, then one step back along the fail edge, then 2.7 or a halt." });
    return premiseRound(s, tx, id, `${g.fix.length} fix rounds and the first try failed the gate: ${why}`);
  }
  switch (g.end) {
    case "back": {
      const to = g.back!.to;
      if (stepBack(s, tx, id, to, why, "step-back", input.evidence)) return;
      tx.log("ceiling", `ceiling|step-back|${id}|r${st.round}`, { stage: id, round: st.round, loop: "step-back", mode: mode(input.run, id), then: "Halt." });
      return haltRun(s, tx, "step-back-bound", id, `${id} failed its gate past its fix rounds and its premise attack, and its step back to ${to} is at its bound. ${why}`);
    }
    case "degraded":
      degrade(s, tx, id, why, input.evidence);
      return endStage(s, tx, input.run, id, "degraded", input.commit);
    case "drop":
      tx.decide(id, "owner-seat", `Dropped ${id}'s variant: ${why}`, "halt the run", input.evidence, "ask for the variant again", `drop|${id}|r${st.round}`);
      return endStage(s, tx, input.run, id, "dropped", input.commit);
    case "halt":
      return haltRun(s, tx, "gate-red", id, `${id} failed its gate past its fix rounds and its premise attack, and it has no step back. ${why}`);
  }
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

/** `spent`: a certificate that does not hold the game past its one round (LN385) goes to the loop's end at once. */
async function gettingGood(s: RunState, tx: Tx, input: GateInput, reading: Reading, why: string, spent = false): Promise<void> {
  const { id, run } = input;
  const st = s.stages[id]!;
  const L = st.loop;
  L.good += 1;
  const m = mode(run, id);
  if (spent) tx.log("ceiling", `ceiling|getting-good|${id}|r${st.round}`, { stage: id, round: st.round, loop: "getting-good", mode: m, then: "Its certificate does not hold the game and its one round is spent (LN385): the flat-game check (2.7), then one return to the pool, or the degraded mode." });
  else if (m === "stop waiting") {
    if (L.good < GOOD_ROUNDS) return L.cost === "due" ? premiseRound(s, tx, id, `${id} is at twice its plan in agent-hours`) : nextRound(s, tx, id, "get-good", why);
    tx.log("ceiling", `ceiling|getting-good|${id}|r${st.round}`, { stage: id, round: st.round, loop: "getting-good", mode: m, then: "The flat-game check (2.7), then one return to the pool, or the degraded mode." });
  } else {
    const next = progressRule(tx, id, L, st.round, reading.gaps);
    if (next === "premise" || (next === "go on" && L.cost === "due")) return premiseRound(s, tx, id, next === "premise" ? "two flat rounds in a row" : `${id} is at twice its plan in agent-hours`);
    if (next === "go on") return nextRound(s, tx, id, "get-good", why);
    tx.log("ceiling", `ceiling|getting-good|${id}|r${st.round}`, { stage: id, round: st.round, loop: "getting-good", mode: m, then: "The progress rule: a third flat round ends the loop. The flat-game check (2.7), then one return to the pool, or the degraded mode." });
  }
  // 2.7, step 1: the flat-game check decides.
  const flat = await input.flatGame();
  const isFlat = flat !== null && flat.state !== "pass";
  tx.log("gate", `flat-game|${id}|r${st.round}`, { stage: id, round: st.round, check: PLAYER_CHECKS.flatGame, state: flat?.state ?? "not registered", flat: isFlat, evidence: flat?.evidence ?? "no flat-game check is registered (Q4b): read as not flat" });
  if (isFlat) {
    const to = stageOf(id).back!.to;
    const why = `the flat-game check finds no depth: ${flat.evidence}`;
    // The return to the pool undoes the work after it unless the flat game holds the game (LN384, LN385): carried then.
    const undoes = undoneBy(s, id, to);
    const holds = input.holdsOf?.(PLAYER_CHECKS.flatGame, flat) ?? false;
    if (undoes.length > 0 && !holds) carryBack(s, tx, { from: id, to, why, cause: "flat", undoes });
    else if (stepBack(s, tx, id, to, why, "bold-lens", input.evidence)) return;
  }
  degrade(s, tx, id, isFlat ? `the game is flat and its one return to the pool is spent: ${flat.evidence}` : `the certificate still fails after its loop: ${why}`, input.evidence);
  endStage(s, tx, run, id, "degraded", input.commit);
}

function tuning(s: RunState, tx: Tx, input: GateInput, reading: Reading, ownerOf: (check: string) => StageId | null = () => null): void {
  const { id, run } = input;
  const st = s.stages[id]!;
  const L = st.loop;
  L.good += 1;
  const m = mode(run, id);
  let end: string | null = null;
  if (m === "stop waiting") {
    const phase = stageOf(id).phase;
    const cap = phase === "act1" ? TUNE_ACT1 : TUNE_RUN;
    const hours = hoursBetween(L.since ?? tx.at, tx.at);
    const phaseStart = s.phases[phase].started;
    const phaseOut = phaseStart !== null && hoursBetween(phaseStart, tx.at) >= PHASE_HOURS[PHASES.indexOf(phase)]! && L.good >= 2;
    if (hours >= cap) end = `${Math.round(hours * 10) / 10} hours of tuning, at its ceiling of ${cap}`;
    else if (phaseOut) end = `the ${phase} phase's ${PHASE_HOURS[PHASES.indexOf(phase)]} hours are spent, after ${L.good} tuning rounds`;
    else return L.cost === "due" ? premiseRound(s, tx, id, `${id} is at twice its plan in agent-hours`) : nextRound(s, tx, id, "tune", bandWhy(reading));
  } else {
    const next = progressRule(tx, id, L, st.round, reading.gaps);
    if (next === "premise" || (next === "go on" && L.cost === "due")) return premiseRound(s, tx, id, next === "premise" ? "two flat rounds in a row" : `${id} is at twice its plan in agent-hours`);
    if (next === "go on") return nextRound(s, tx, id, "tune", bandWhy(reading));
    end = "the progress rule: a third flat round ends the loop";
  }
  tx.log("ceiling", `ceiling|tuning|${id}|r${st.round}`, { stage: id, round: st.round, loop: "tuning", mode: m, why: end, then: "Open bands listed, ranked." });
  // A gate that does not hold the game, failing beside the tuning, is carried at its end (LN385).
  if (reading.soft.length > 0) carrySoft(s, tx, input, reading, ownerOf);
  endListed(s, tx, input, reading);
}

// ---- which stages can launch, and where the run stands ----------------------------------------------------------

const BUSY: readonly Status[] = ["ready", "running", "gating"];

/** Pending stages whose needs are done: ready when their lanes are free and no stop holds them, else held. */
export function readyStages(s: RunState): readonly StageId[] {
  if (haltsRun(s)) return [];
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
    const waits = [...g.needs, ...(st.after ? [st.after] : [])].filter((n) => s.stages[n]!.status !== "done");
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

/** A halt that holds one stage alone is "halted" only once nothing else in the run moves: until then the run goes on. */
export function standingOf(s: RunState): Standing {
  if (haltsRun(s)) return "halted";
  if (s.finished !== null) return "finished";
  if (STAGES.some((g) => s.stages[g.id]!.status === "ready")) return "launches printed";
  if (STAGES.some((g) => ["running", "gating"].includes(s.stages[g.id]!.status) && !heldAtGate(s.stages[g.id]!))) return "waiting";
  if (([1, 2, 3] as const).some((n) => s.stops[`${n}`].reached !== null && s.stops[`${n}`].left === null)) return "at a stop";
  if (s.halt !== null) return "halted";
  return "waiting";
}

// ---- the grade (2.8) ------------------------------------------------------------------------------------------------

export type Grade = { grade: "tuned" | "complete, untuned" | "not done"; why: string[] };

/** The grade so far. A proposed number never decides it: † targets are advisory and never reach a band. */
export function gradeOf(s: RunState): Grade {
  if (s.halt !== null) return { grade: "not done", why: [`${haltsRun(s) ? "halted" : "held at its gate"}: ${HALTS[s.halt.reason]} at ${s.halt.stage ?? "the run"}`] };
  const red = STAGES.filter((g) => s.stages[g.id]!.status === "failed").map((g) => g.id);
  if (red.length > 0) return { grade: "not done", why: [`a gate is red at ${red.join(", ")}`] };
  const why: string[] = [];
  if (s.trust.closed) why.push(`the reference level is closed since ${s.trust.since} round ${s.trust.round} (2.7): ${s.trust.why}`);
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status === "done" && st.listed.bands.length > 0) why.push(`bands open at ${g.id}: ${st.listed.bands.join("; ")}`);
  }
  if (s.goLine !== "go") why.push(s.goLine === null ? "the go line was not read in this run" : "the player stands short of go");
  return why.length === 0 ? { grade: "tuned", why: [] } : { grade: "complete, untuned", why };
}

/** Exported for tests and for `yard stop` (N5): the stages that ran for the first time. */
export const firstRuns = (s: RunState): readonly StageId[] => STAGES.filter((g) => s.stages[g.id]!.firstRun && s.stages[g.id]!.status === "done").map((g) => g.id);

export type { JournalRow, Verdict };
