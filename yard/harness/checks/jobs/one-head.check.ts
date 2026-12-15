// The jobs that run every step at one head of the trunk (DESIGN 2.2's J1, F4 and F6 rows: "every loop green at one trunk
// head", "every loop green on each variant", "every gating check at one head"; P10: a claim of green names what ran).
// Before this check no gate read their results: in the HD check's walk F6's gate passed although its job's `yard check
// --all` never ran. It reads the latest result of the stage's job (harness/jobs/head.ts writes it) and fails:
//
// - a result that is missing, halted, unfinished, or another game's or stage's;
// - a refusal it does not know by name: the parts the job, as built for the game now, refuses (JOIN_LACKS for a client
//   with a build of its own, VARIANTS_LACKS, INTEGRATION_LACKS), which the gate lists for the stage's seats;
// - a step that is red, one that did not run (no exit: it could not start or was stopped), and one the job defines
//   for this game now that the result does not hold;
// - steps that ran at two heads or on two trees, or a head the job did not read;
// - a variant whose runs did not all end, or that played fewer than its bill;
// - a result this machine's job runner did not sign (harness/cmd/job.ts), or one whose round is not its file's;
// - a result measured elsewhere than the head it gates (the HE check, 2026-12-09: F4's gate passed a result measured
//   three code commits back): the job's head must be the head the gate reads or an ancestor of it, and the tree its
//   steps read (harness/jobs/tree.ts: the checkout, committed or not, less the run's records) must be the tree the gate
//   reads now. A fix made after the job, or the trunk's code merged since, is a change since; records are not.
//
// With a stage named it reads that stage's job. With none (`yard check --all`, which F6's own job runs as a step) it
// reads the join's and the variants' jobs: F6's result is written only after its steps, so it is read at F6 alone. Their
// heads are not held to the head `--all` runs at: they were gated at their own stages, and F6's own job measures the
// loops, the build and the browser run again at its head.

import { join } from "node:path";
import type { Check, Fault, Game, Verdict } from "../types.ts";
import type { Lack } from "../../cmd/job.ts";
import type { HeadStep } from "../../jobs/head.ts";
import { latestJobResult, resultFaults, runsOf } from "../players/job-result.ts";
import { keyFile, signerAt } from "../../readers/sign.ts";
import { type ReadTree, changedBetween, isAncestor, readTree } from "../../jobs/tree.ts";

const ROWS = ["P10", "L87"] as const;

/** The stages whose job runs its steps at one head. */
export const ONE_HEAD_STAGES = ["J1", "F4", "F6"] as const;
export type OneHeadStage = (typeof ONE_HEAD_STAGES)[number];

/** The record head.ts `foldHead` writes as the result's `measured`, as far as this check reads it. */
export type HeadRecord = {
  readonly head: string;
  /** The tree the steps read (tree.ts), "" or absent in a result from before it was read. */
  readonly tree?: string;
  /** The tree at the last read, when the head was the same and the tree was not. */
  readonly treeAfter?: string;
  readonly oneHead: boolean;
  readonly green?: boolean;
  readonly steps: readonly HeadStep[];
  readonly measured?: readonly { readonly chunk: string; readonly what: string; readonly kept: unknown }[];
};

/** What a stage's job is now for a game: the ids of its steps and measured chunks, and the parts it refuses by name. */
export type JobShape = { readonly steps: readonly string[]; readonly measured: readonly string[]; readonly known: readonly Lack[]; readonly variantRuns: number };

/**
 * The job the stage defines for the game, built from its job file as the runner builds it: the game's manifest, and the
 * variants of the game the check is handed (the runner reads the same pack).
 */
export async function jobShape(stage: OneHeadStage, gameId: string, game: Game): Promise<JobShape | { readonly why: string }> {
  const { clientOf, readManifest } = await import("../../../packages/core/node/manifest.ts");
  const { variantsOf } = await import("../../../packages/core/src/variant.ts");
  const j1 = await import("../../jobs/J1.job.ts");
  let spec: Record<string, unknown>;
  try {
    const m = readManifest(gameId);
    const g = { m, client: clientOf(m) !== null, variants: variantsOf(game).map((v) => v.name) };
    if (stage === "J1") spec = j1.joinJob(g);
    else if (stage === "F4") spec = (await import("../../jobs/F4.job.ts")).variantsJob(g);
    else spec = (await import("../../jobs/F6.job.ts")).integrationJob(g, null);
  } catch (e) {
    return { why: e instanceof Error ? e.message : String(e) };
  }
  // The parts the job as built for this game refuses (a shell game's join refuses none of JOIN_LACKS: the pilot is a
  // step there), not every part its file names (the HE check, 2026-12-09).
  const known = (spec["lacks"] as readonly Lack[] | undefined) ?? [];
  const ids = (spec["chunks"] as readonly { readonly id: string; readonly cmd?: readonly string[] }[]).map((c) => c.id).filter((id) => id !== "head" && id !== "head-after");
  // A measured chunk runs its own command, not step.ts.
  const stepIds = (spec["chunks"] as readonly { readonly id: string; readonly cmd?: readonly string[] }[]).filter((c) => c.cmd?.includes("harness/jobs/step.ts") === true).map((c) => c.id).filter((id) => id !== "head" && id !== "head-after");
  return { steps: stepIds, measured: ids.filter((id) => !stepIds.includes(id)), known, variantRuns: j1.VARIANT_RUNS };
}

/** The faults of a one-head record against the job the stage defines now. */
export function headFaults(rec: HeadRecord | undefined, shape: JobShape, file: string, stage: string): Fault[] {
  const out: Fault[] = [];
  const fault = (code: string, path: string, message: string, fix: string | null): void => void out.push({ code, path, message, row: ROWS[0], fix });
  const again = `run the ${stage} job again at one head (advance prints its line); it continues from its chunks, so remove its chunks folder to measure afresh`;
  if (rec === undefined || rec === null || !Array.isArray(rec.steps) || typeof rec.head !== "string") {
    fault("jobs.no-steps", file, "the result holds no steps (measured.steps): it is not a one-head job's", again);
    return out;
  }
  if (rec.head === "") fault("jobs.no-head", file, "the job did not read the head it ran at", again);
  else if (rec.tree === undefined || rec.tree === "") fault("jobs.no-tree", file, `the job read its head (${rec.head.slice(0, 12)}) but not the tree its steps read: a result from before the job read it`, again);
  else if (!rec.oneHead)
    fault("jobs.two-heads", file, rec.treeAfter !== undefined ? `the steps did not run on one tree: the head stayed ${rec.head.slice(0, 12)}, and the files the steps read changed while they ran` : `the steps did not run at one head: the job began at ${rec.head.slice(0, 12)} and its last read of the head was not the same`, again);
  const ran = new Map(rec.steps.map((s) => [s.step, s]));
  for (const id of shape.steps) {
    const s = ran.get(id);
    if (s === undefined) fault("jobs.not-run", id, `the step ${id} is not in the result: the job as it stands runs it, and this result does not show it ran`, again);
    else if (s.code === null) fault("jobs.not-run", id, `the step ${id} (${s.what}) did not run to an exit: it could not start or was stopped${s.tail.length > 0 ? `: ${s.tail.at(-1)}` : ""}`, again);
    else if (s.code !== 0) fault("jobs.red", id, `the step ${id} (${s.what}) is red: exit ${s.code}${s.failed.length > 0 ? `; ${s.failed.slice(0, 3).join("; ")}` : s.tail.length > 0 ? `; ${s.tail.at(-1)}` : ""}`, `mend what it names in the lane that owns it, then ${again}`);
  }
  const kept = new Map((rec.measured ?? []).map((m) => [m.chunk, m]));
  for (const id of shape.measured) {
    const m = kept.get(id);
    const k = m?.kept as { readonly runs?: number; readonly capped?: number } | null | undefined;
    if (m === undefined) fault("jobs.not-run", id, `the measured part ${id} is not in the result`, again);
    else if (k === null || k === undefined || typeof k.runs !== "number") fault("jobs.not-run", id, `the measured part ${id} (${m.what}) kept nothing`, again);
    else if (k.runs < shape.variantRuns) fault("jobs.short", id, `${m.what}: ${k.runs} of ${shape.variantRuns} runs`, again);
    else if ((k.capped ?? 0) > 0) fault("jobs.red", id, `${m.what}: ${k.capped} of ${k.runs} runs never ended`, "find the run that does not end (pnpm sim:runs with the variant) and mend it");
  }
  return out;
}

/**
 * The faults of a result against the checkout the gate reads (`yard`): measured at another head, or at an ancestor
 * with a change since to what the job's steps read. `now` is read once a gate (tree.ts `readTree`).
 */
export function gatedFaults(rec: HeadRecord, now: ReadTree | { readonly why: string }, yard: string, file: string, stage: string): Fault[] {
  if (rec.head === "" || rec.tree === undefined || rec.tree === "") return [];
  const fix = `run the ${stage} job again at this head, in a new round or with its result and chunks folder removed: a result counts only for the tree it measured`;
  const fault = (code: string, message: string): Fault => ({ code, path: file, message, row: ROWS[0], fix });
  if ("why" in now) return [fault("jobs.no-head-here", `the gate cannot read the head it runs at: ${now.why}`)];
  if (!isAncestor(yard, rec.head, now.commit)) return [fault("jobs.other-head", `the job ran at ${rec.head.slice(0, 12)}, which is neither the head this gate reads (${now.commit.slice(0, 12)}) nor an ancestor of it`)];
  if (rec.tree === now.tree) return [];
  const changed = changedBetween(yard, rec.tree, now.tree);
  const where = rec.head === now.commit ? `at this head (${now.commit.slice(0, 12)}), on files since changed` : `at ${rec.head.slice(0, 12)}, an ancestor of this head (${now.commit.slice(0, 12)})`;
  const what = changed === null ? "what its steps read has changed since" : `${changed.length} file${changed.length === 1 ? "" : "s"} its steps read changed since: ${changed.slice(0, 4).join(", ")}${changed.length > 4 ? ", ..." : ""}`;
  return [fault("jobs.stale", `the job ran ${where}; ${what}`)];
}

/** Why a result's signature does not count, or null: this machine's job runner signed it, as it stands. */
export function unsigned(result: object, yard: string): string | null {
  const signer = signerAt(keyFile(yard), false);
  if (signer === null) return `this machine has no key (${keyFile(yard)}) to verify it with: only the job runner and the reader stage make it`;
  const sig = (result as { readonly sig?: unknown }).sig;
  if (typeof sig !== "string") return "it is not signed: a result the job runner did not write";
  return signer.verify(result as { readonly sig?: string }) ? null : "its signature does not verify: it was edited after the job runner wrote it, or written on another machine";
}

const check: Check = {
  id: "jobs.one-head",
  rows: [...ROWS],
  level: "data",
  cls: "gate",
  holds: { stage: true, for: "loop", why: "a loop red at one head of the trunk", only: ["jobs.red"] },
  stages: [...ONE_HEAD_STAGES],
  plants: ["jobs.one-head-red", "jobs.one-head-unrun", "jobs.one-head-two-heads", "jobs.one-head-refused", "jobs.one-head-variant-stalls", "jobs.one-head-stale", "jobs.one-head-unsigned"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const runs = runsOf(ctx);
    const stages: readonly OneHeadStage[] = ctx.stage == null ? ["J1", "F4"] : (ONE_HEAD_STAGES as readonly string[]).includes(ctx.stage) ? [ctx.stage as OneHeadStage] : [];
    const faults: Fault[] = [];
    const said: string[] = [];
    let examined = 0;
    // The head and tree this gate reads, read once; only a gate of a named stage holds a result to them.
    let now: ReadTree | { readonly why: string } | null = null;
    const nowOf = (): ReadTree | { readonly why: string } => {
      if (now !== null) return now;
      try {
        now = readTree(ctx.root);
      } catch (e) {
        now = { why: e instanceof Error ? e.message : String(e) };
      }
      return now;
    };
    for (const stage of stages) {
      const shape = await jobShape(stage, ctx.gameId, game);
      if ("why" in shape) {
        faults.push({ code: "jobs.no-job", path: join("harness", "jobs", `${stage}.job.ts`), message: `the ${stage} job cannot be built for ${ctx.gameId}: ${shape.why}`, row: ROWS[0], fix: "mend what it names (a variant file, the manifest), then run the job" });
        continue;
      }
      const got = latestJobResult(runs, ctx.gameId, stage);
      const head = resultFaults(got, { runs, game: ctx.gameId, stage, row: ROWS[0], listed: shape.known.map((l) => l.part) });
      faults.push(...head.faults.map((f) => (f.code === "players.refused" ? { ...f, code: "jobs.refused" } : f)));
      if (got === null) {
        said.push(`no result of the ${stage} job`);
        continue;
      }
      const why = unsigned(got.result, ctx.root);
      if (why !== null) faults.push({ code: "jobs.unsigned", path: got.file, message: `the result is not counted: ${why}`, row: ROWS[0], fix: "run the job (`pnpm yard job`): only what its runner signs counts" });
      const round = /[/\\]r(\d+)[/\\]p\d+\.json$/.exec(got.file)?.[1];
      if (round !== undefined && got.result.job?.round !== undefined && String(got.result.job.round) !== round) faults.push({ code: "players.other-result", path: got.file, message: `the result is round ${got.result.job.round}'s, in round ${round}'s file`, row: ROWS[0], fix: "run the job for this round" });
      const raw = got.result.measured as HeadRecord | null | undefined;
      // Another job's result (a ladder, a pilot's runs) holds no head: read as no steps, not thrown on.
      const rec = raw !== null && raw !== undefined && Array.isArray(raw.steps) && typeof raw.head === "string" ? raw : undefined;
      if (!head.faults.some((f) => f.code === "players.halted" || f.code === "players.unfinished")) {
        faults.push(...headFaults(rec, shape, got.file, stage));
        if (rec !== undefined && ctx.stage != null) faults.push(...gatedFaults(rec, nowOf(), ctx.root, got.file, stage));
      }
      const steps = rec?.steps ?? [];
      examined += steps.length + (rec?.measured?.length ?? 0);
      const gated = ctx.stage != null && now !== null && "commit" in now ? (now as ReadTree) : null;
      said.push(`${stage}'s job result ${got.file}: at ${rec?.head.slice(0, 12) || "no head"}${rec?.oneHead === true ? ", one head" : ""}${gated === null ? "" : gated.tree === rec?.tree ? `, the tree this gate reads at ${gated.commit.slice(0, 12)}` : ""}; ${steps.filter((s) => s.code === 0).length} of ${steps.length} steps green`);
      said.push(...head.listed.map((l) => `not measured by the job, for the seats: ${l}`));
    }
    return {
      check: check.id,
      state: faults.length === 0 && stages.length > 0 ? "pass" : "fail",
      examined,
      stamp: { ...ctx.stamp, player: "none", seeds: "none" },
      faults,
      evidence: [...said, stages.length === 0 ? `no one-head job at ${ctx.stage}` : faults.length === 0 ? "no fault" : `${faults.length} faults`].join("; "),
    };
  },
};

export default check;
