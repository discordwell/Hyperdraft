// A verdict as the runner records it (DESIGN 2.6, 3.1). The runner gives each check a stamp of what ran, settles what
// the check returned (a check that examined fewer than its least has failed; a gate cannot be undecided; a check
// that throws or returns a malformed verdict has failed), and writes `runs/<game>/verdicts/<name>.json`.
//
// Green names what ran (P10): every verdict carries the commit, the mechanics and content hashes, the player,
// difficulty, acts and seeds it read, and the machine's load.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { join, relative } from "node:path";
import type { Check, CheckId, Fault, Plan, Stamp, Verdict, VerdictState } from "../checks/types.ts";
import type { Refusal } from "../checks/registry.ts";

const STATES: readonly VerdictState[] = ["pass", "fail", "blind", "undecided", "untrusted"];

/** The stamp fields the runner knows for every check: the commit, the hashes, the load. */
export type MachineStamp = Pick<Stamp, "mechanicsHash" | "contentHash" | "commit" | "load">;

/** Where the engine's rules live. A change to any file under them changes the mechanics hash. */
export const MECHANICS = ["packages/core/src", "packages/mechanics/src"] as const;

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith(".ts"))
    .map((e) => join(e.parentPath, e.name))
    .sort();
}

/** A hash of the engine's source, so a verdict or a certificate is tied to the rules it read (Z2 keys `cert.json` to it). */
export function mechanicsHash(root: string): string {
  const h = createHash("sha256");
  for (const dir of MECHANICS) for (const f of filesUnder(join(root, dir))) h.update(relative(root, f)).update("\0").update(readFileSync(f)).update("\0");
  return h.digest("hex").slice(0, 16);
}

/** The commit at HEAD, with "+dirty" when a tracked file under `root` differs from it; "unknown" outside git. */
export function commitOf(root: string): string {
  try {
    const head = execFileSync("git", ["rev-parse", "--short=12", "HEAD"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no", "--", "."], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() !== "";
    return dirty ? `${head}+dirty` : head;
  } catch {
    return "unknown";
  }
}

export function machineStamp(root: string, contentHash: string): MachineStamp {
  return { mechanicsHash: mechanicsHash(root), contentHash, commit: commitOf(root), load: Math.round(loadavg()[0]! * 100) / 100 };
}

/** The stamp a check starts from: the machine's fields and what its record says it reads. */
export function stampFor(check: Check, machine: MachineStamp): Stamp {
  return {
    player: check.on?.player ?? "none",
    difficulty: check.on?.difficulty ?? "none",
    acts: check.on === undefined ? "none" : `${check.on.acts[0]}-${check.on.acts[1]}`,
    seeds: check.bill === undefined ? "none" : `${check.bill.seeds}`,
    ...machine,
  };
}

const fault = (code: string, message: string, fix: string | null = null): Fault => ({ code, path: "", message, row: null, fix });

const failed = (check: Check, stamp: Stamp, f: Fault, examined = 0): Verdict => ({ check: check.id, state: "fail", examined, stamp, faults: [f], evidence: f.message });

/** Why a value is not a verdict a check may return, or null. */
function malformed(v: unknown): string | null {
  if (typeof v !== "object" || v === null) return "returned no verdict";
  const r = v as Record<string, unknown>;
  if (!STATES.includes(r["state"] as VerdictState)) return `state '${String(r["state"])}' is not one of ${STATES.join(", ")}`;
  if (typeof r["examined"] !== "number" || !Number.isInteger(r["examined"]) || r["examined"] < 0) return "examined is not a count";
  if (typeof r["evidence"] !== "string") return "evidence is not a string";
  if (r["faults"] !== undefined && !Array.isArray(r["faults"])) return "faults is not a list";
  if (r["entries"] !== undefined && !Array.isArray(r["entries"])) return "entries is not a list";
  return null;
}

const STAMP_FIELDS = ["player", "difficulty", "acts", "seeds", "mechanicsHash", "contentHash", "commit"] as const;

/**
 * The verdict the runner records for what a check returned (or threw). `least` is the check's least on the plan.
 * Under it the verdict is `fail` (2.6). A gate that returns `undecided` fails: a gate must be decidable.
 */
export function settle(check: Check, result: { readonly value: unknown } | { readonly error: unknown }, base: Stamp, plan: Plan): Verdict {
  if ("error" in result) {
    const e = result.error;
    return failed(check, base, fault("check.threw", `threw: ${e instanceof Error ? e.message : String(e)}`));
  }
  const bad = malformed(result.value);
  if (bad) return failed(check, base, fault("verdict.malformed", `its verdict is malformed: ${bad}`));
  const v = result.value as Verdict;
  const stamp: Stamp = { ...base, ...(typeof v.stamp === "object" && v.stamp !== null ? v.stamp : {}) };
  const empty = STAMP_FIELDS.filter((k) => typeof stamp[k] !== "string" || stamp[k] === "");
  if (empty.length > 0 || typeof stamp.load !== "number") return failed(check, base, fault("verdict.stamp", `its stamp is missing ${[...empty, ...(typeof stamp.load === "number" ? [] : ["load"])].join(", ")}`), v.examined);
  let verdict: Verdict = { ...v, check: check.id, stamp };
  let least: number | null = null;
  try {
    least = check.least === undefined ? null : check.least(plan);
  } catch (e) {
    return failed(check, stamp, fault("check.least-threw", `its least threw on the plan (${plan.source}): ${e instanceof Error ? e.message : String(e)}`), v.examined);
  }
  // A check not run for a record it could not read has said so: it fails as nothing examined, not as under its least.
  if (least !== null && verdict.examined < least && !verdict.faults?.some((f) => UNREAD.has(f.code))) {
    const f = fault("verdict.under-least", `examined ${verdict.examined} of a least of ${least} (the plan: ${plan.source}); a check that looked at too little has not passed`);
    verdict = { ...verdict, state: "fail", faults: [...(verdict.faults ?? []), f] };
  }
  if (check.cls === "gate" && verdict.state === "undecided") {
    verdict = { ...verdict, state: "fail", faults: [...(verdict.faults ?? []), fault("verdict.gate-undecided", "a gate returned undecided; a gate must be decidable (DESIGN 2.6)")] };
  }
  return verdict;
}

/**
 * The fault of a check that was not run because a record it reads is not the tree's and could not be made for it
 * (run/records.ts). It examined nothing; a gate failed for it alone holds its stage at its gate (state.ts `afterGate`).
 */
export const NOTHING_EXAMINED = "verdict.nothing-examined";

/** The verdict of a check not run for a record it could not read: `why` says which and why. */
export function nothingExamined(check: Pick<Check, "id">, stamp: Stamp, why: string): Verdict {
  const message = `nothing examined: ${why}`;
  return { check: check.id, state: "fail", examined: 0, stamp, faults: [{ code: NOTHING_EXAMINED, path: check.id, message, row: null, fix: null }], evidence: message };
}

/**
 * The fault of a check that met a declaration of the game's it cannot read (a module's pay at a map's stop, a field
 * written in a shape the check has no reading of): HU-a's class E. The second game's slice failed `screen.harder-way`
 * on a pay the harness could not read and was sent round again (T7 r10, 2026-12-11), though no lane could mend a
 * reading the harness lacks. A gate failed for it alone holds its stage, as for a record, until the harness reads it.
 */
export const HARNESS_UNREAD = "verdict.harness-unread";

/** The verdict of a check that cannot read `what` the game declares: `why` says what the harness lacks. */
export function harnessUnread(check: Pick<Check, "id">, stamp: Stamp, what: string, why: string): Verdict {
  const message = `nothing examined: the harness cannot read ${what}: ${why}`;
  return { check: check.id, state: "fail", examined: 0, stamp, faults: [{ code: HARNESS_UNREAD, path: check.id, message, row: null, fix: null }], evidence: message };
}

/**
 * Set to "1" in the environment of a gate's checks run by `advance` (run/stage.ts `gateInLane`): a check that finds a
 * long measure it reads missing or stale makes nothing in line (lab-result.ts `readOrMake`, bold/strength-make.ts,
 * fights' `makeEnds`) and reads `harnessUnread`. The gate's measures job (harness/jobs/gate.ts) made them before the
 * checks ran; a census made in line there ran five hours on 2026-12-14, printing nothing, with no clean way to stop it.
 * A check run by hand (`pnpm yard check`) still makes what it lacks.
 */
export const NO_INLINE_MEASURE = "YARD_NO_INLINE_MEASURE";

/** Whether this process is a gate's check run by `advance`, which makes no measure in line (NO_INLINE_MEASURE). */
export const inlineMeasureBarred = (env: NodeJS.ProcessEnv = process.env): boolean => env[NO_INLINE_MEASURE] === "1";

/** The codes of a verdict that read nothing, for a record or for the harness: it holds its stage and opens no round. */
export const UNREAD: ReadonlySet<string> = new Set([NOTHING_EXAMINED, HARNESS_UNREAD]);

/** The gate a gate adds when the client does not build from the tree it gates: the stage's own defect. */
export const RECORDS_CHECK = "run.records";

/** That gate's verdict. */
export function unbuiltVerdict(machine: MachineStamp, gameId: string, why: string): Verdict {
  return {
    check: RECORDS_CHECK,
    state: "fail",
    examined: 1,
    stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", ...machine },
    faults: [{ code: "records.unbuilt", path: `games/${gameId}`, message: why, row: null, fix: `make the client build with the trunk merged: pnpm gfx --game ${gameId} builds it` }],
    evidence: why,
  };
}

/** A gate blocks the merge on anything but a pass (2.6). A band or an advisory check never blocks. */
export const blocks = (check: Check, v: Verdict): boolean => check.cls === "gate" && v.state !== "pass";

/**
 * Whether a check's failure, this verdict, holds its stage (LN385): the registry's `holds` (builder B's field: `stage`,
 * and `only`, the fault codes that hold for a check that reads a holding thing beside others). Until a check states it, a
 * gate holds and nothing else does, as before.
 */
export function holdsStageOf(check: Check, v?: Pick<Verdict, "faults">): boolean {
  const h = (check as { readonly holds?: unknown }).holds;
  const fact = typeof h === "object" && h !== null ? (h as { readonly stage?: unknown; readonly only?: unknown }) : null;
  if (fact === null || typeof fact.stage !== "boolean") return check.cls === "gate";
  if (!fact.stage) return false;
  const only = Array.isArray(fact.only) ? (fact.only as readonly unknown[]) : null;
  return only === null || v === undefined || (v.faults ?? []).some((f) => only.includes(f.code));
}

/** What one `yard check` wrote. */
export type VerdictFile = {
  readonly game: string;
  readonly ran: { readonly stage: string } | { readonly check: CheckId } | { readonly all: true };
  /** When it finished, ISO. */
  readonly at: string;
  readonly machine: MachineStamp;
  readonly plan: Plan;
  /** The class of each check run, by id, so a reader of the file needs no registry. */
  readonly classes: Readonly<Record<CheckId, Check["cls"]>>;
  /**
   * Whether each check's failure holds its stage (LN385), by id. Absent in a file written before it existed: the runner
   * asks the registry, else reads a gate as holding (run/state.ts `holdsIn`).
   */
  readonly holds?: Readonly<Record<CheckId, boolean>>;
  readonly verdicts: readonly Verdict[];
  readonly refused: readonly Refusal[];
  /** The gates that block. */
  readonly blocking: readonly CheckId[];
};

/** The file name for what ran: `<stage>.json`, `check.<id>.json` or `all.json`. */
export function verdictFileName(ran: VerdictFile["ran"]): string {
  if ("stage" in ran) return `${ran.stage}.json`;
  if ("check" in ran) return `check.${ran.check}.json`;
  return "all.json";
}

export const verdictDir = (runs: string, game: string): string => join(runs, game, "verdicts");

export function writeVerdictFile(runs: string, file: VerdictFile): string {
  const dir = verdictDir(runs, file.game);
  mkdirSync(dir, { recursive: true });
  const path = join(dir, verdictFileName(file.ran));
  writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`);
  return path;
}

/**
 * Each advisory check's list as a stage's last `yard check` wrote it (`<run>/verdicts/<stage>.json`), by check: its
 * entries' paths. A stop shows the lines themselves, not only their count (the cold read's list at the slice, BRIEF
 * 5.21). Empty where the stage wrote no such file, or the file does not parse.
 */
export function advisoryListsOf(runDir: string, stage: string): ReadonlyMap<CheckId, readonly string[]> {
  const file = join(runDir, "verdicts", verdictFileName({ stage }));
  if (!existsSync(file)) return new Map();
  try {
    const v = JSON.parse(readFileSync(file, "utf8")) as VerdictFile;
    return new Map(v.verdicts.filter((x) => v.classes[x.check] === "advisory" && (x.entries?.length ?? 0) > 0).map((x) => [x.check, x.entries!.map((e) => e.path)]));
  } catch {
    return new Map();
  }
}

/** Every verdict file of a game, oldest first. A file that does not parse is skipped and named. */
export function readVerdictFiles(runs: string, game: string): { readonly files: readonly VerdictFile[]; readonly unreadable: readonly string[] } {
  const dir = verdictDir(runs, game);
  if (!existsSync(dir)) return { files: [], unreadable: [] };
  const files: VerdictFile[] = [];
  const unreadable: string[] = [];
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    try {
      const v = JSON.parse(readFileSync(join(dir, f), "utf8")) as VerdictFile;
      if (typeof v.at !== "string" || !Array.isArray(v.verdicts)) throw new Error("not a verdict file");
      files.push(v);
    } catch {
      unreadable.push(join(dir, f));
    }
  }
  return { files: files.sort((a, b) => a.at.localeCompare(b.at)), unreadable };
}
