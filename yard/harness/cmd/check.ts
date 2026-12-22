// `pnpm yard check --stage <id> | --check <id> | --all [--game <id>]`: runs registered checks on a game, writes
// `runs/<game>/verdicts/<stage>.json` (or `check.<id>.json`, `all.json`) with every verdict and its full stamp, and
// exits 1 only when a verdict is unplayable or private, or a check is refused (DESIGN 2.6, 3.1): the rest is advice.
//
// --game <id>       four-dollars (default), or any game with a manifest, yard/games/<id>/game.json
// --workers N       threads a check may start for sims or the lab (default 2)
// --harness <dir>   another harness folder (a toy registry)
// --runs <dir>      the run folder: where verdicts go, and the job results a check reads (default yard/runs). Run in
//                   a lane with no --runs, the verdicts go outside the lane, under the game's scratch, and the
//                   results are read from the lane's yard/runs (run/scratch.ts verdictsHome)
// --record          a gate's: build the game's client and make again each record the checks read that is not this
//                   tree's before reading it (harness/run/records.ts). Without it a record that is not this tree's
//                   leaves its checks with nothing examined.
// --side S          only the checks on that side of the line: unplayable, private or advice
// --measured yes|no only the checks that read a long measure, or only those that read none
// --verdicts <file> write the verdicts to this file instead
// --root <dir>      another yard/ folder whose records the checks read (a test's); not with --record, whose steps make
//                   this folder's records

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import type { Check, Ctx, Falls, Game, Plan, Verdict } from "../checks/types.ts";
import { ManifestError, onCore, packUrl, readManifest } from "../../packages/core/node/manifest.ts";
import { openHarness, sideOf } from "../checks/registry.ts";
import type { VerdictFile } from "../run/verdict.ts";
import { failedByMaker, readRecords, recordAtGate } from "../run/records.ts";
import { verdictsHome } from "../run/scratch.ts";
import { RECORDS_CHECK, machineStamp, nothingExamined, settle, stampFor, unbuiltVerdict, writeVerdictFile, writeVerdictsTo } from "../run/verdict.ts";

export const about = "--stage <id> | --check <id> | --all [--game <id>]: run checks, write their verdicts";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");

/** Game `id`, from its manifest (packages/core/src/manifest.ts). An unknown id is a ManifestError that names the known ones. */
export async function loadGame(id: string): Promise<Game> {
  const m = onCore(readManifest(id));
  const mod = (await import(packUrl(m))) as Record<string, unknown>;
  const game = mod[m.pack.export] as Game | undefined;
  if (typeof game !== "object" || game === null || !("content" in game) || !("rules" in game)) throw new Error(`${m.pack.module} has no game export '${m.pack.export}'`);
  return game;
}

/**
 * Where a game's plan is, from `root` (the yard/ folder): `games/<id>/bible/plan.ts`, its export `plan`. One path, which
 * the scaffold's brief, the gameplay lane's paths (`bible/**`) and the stage that writes it (T4, from the mechanic's
 * synthesis) all name (T3-plan-path, 2026-12-08: this read `games/<id>/plan.ts`, outside every lane).
 */
export const planPath = (id: string, root = YARD): string => join(root, "games", id, "bible", "plan.ts");

/** The game's plan (`planPath`), or counts derived from the content until it has one. */
export async function loadPlan(id: string, game: Game, root = YARD): Promise<Plan> {
  const file = planPath(id, root);
  if (existsSync(file)) {
    const { plan } = (await import(pathToFileURL(file).href)) as { readonly plan?: Plan };
    if (plan !== undefined) return plan;
  }
  const counts: Record<string, number> = {};
  for (const [k, v] of Object.entries(game.content)) {
    if (Array.isArray(v)) counts[k] = v.length;
    else if (typeof v === "object" && v !== null && Object.values(v).every((x) => typeof x === "object" && x !== null)) counts[k] = Object.keys(v).length;
  }
  return { source: `counts derived from the content (games/${id}/bible/plan.ts does not exist)`, counts };
}

const pad = (s: string, n: number) => s.padEnd(n);

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      stage: { type: "string" },
      check: { type: "string" },
      all: { type: "boolean" },
      game: { type: "string", default: "four-dollars" },
      workers: { type: "string", default: "2" },
      harness: { type: "string" },
      runs: { type: "string" },
      record: { type: "boolean" },
      root: { type: "string" },
      side: { type: "string" },
      measured: { type: "string" },
      verdicts: { type: "string" },
    },
  });
  const picked = [values.stage !== undefined, values.check !== undefined, values.all === true].filter(Boolean).length;
  const workers = Number(values.workers);
  const named = [values.stage, values.check].filter((x) => x !== undefined);
  if (picked !== 1 || !Number.isInteger(workers) || workers < 1 || named.some((x) => !/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(x)) || (values.record === true && values.root !== undefined) || !["unplayable", "private", "advice", undefined].includes(values.side) || !["yes", "no", undefined].includes(values.measured)) {
    console.error("usage: pnpm yard check --stage <id> | --check <id> | --all [--game <id>] [--workers N] [--harness <dir>] [--runs <dir>] [--side unplayable|private|advice] [--measured yes|no] [--verdicts <file>] [--record | --root <dir>]");
    return 2;
  }
  try {
    readManifest(values.game);
  } catch (e) {
    if (!(e instanceof ManifestError)) throw e;
    console.error(`yard check: ${e.message}`);
    return 2;
  }
  const h = await openHarness(resolve(values.harness ?? HARNESS));
  const { registry } = h;
  const all = [...registry.checks.values()];
  const ran: VerdictFile["ran"] = values.stage !== undefined ? { stage: values.stage } : values.check !== undefined ? { check: values.check } : { all: true };
  const inScope: readonly Check[] = "stage" in ran ? all.filter((c) => c.stages.includes(ran.stage)) : "check" in ran ? all.filter((c) => c.id === ran.check) : all;
  const selected = inScope.filter((c) => (values.side === undefined || c.side.is === values.side) && (values.measured === undefined || (c.measures !== undefined) === (values.measured === "yes")));
  if ("check" in ran && inScope.length === 0 && !registry.refused.some((r) => r.id === ran.check)) {
    console.error(`yard check: no check '${ran.check}'; registered: ${all.map((c) => c.id).join(", ") || "none"}`);
    return 2;
  }

  const gameId = values.game;
  const game = await loadGame(gameId);
  const plan = await loadPlan(gameId, game);
  const { contentHash } = await import("../../packages/core/src/index.ts");
  const machine = machineStamp(YARD, contentHash(game.content));
  const what = "stage" in ran ? `stage ${ran.stage}` : "check" in ran ? `check ${ran.check}` : "every check";
  console.log(`yard check: ${what} on ${gameId}, ${selected.length} of ${all.length} registered checks, at ${machine.commit}`);
  if (selected.length === 0) console.log("  no registered check runs here");

  // The records the checks read, made for this tree at a gate, or as they stand: a check none of whose records can be
  // read for this tree is not run, and says it examined nothing.
  const kinds = [...new Set(selected.flatMap((c) => c.reads ?? []))];
  const root = resolve(values.root ?? YARD);
  const records = values.record === true ? await recordAtGate({ root, gameId, kinds, stage: values.stage ?? null }) : await readRecords(root, gameId, kinds);

  const verdicts: Verdict[] = [];
  const sides: Record<string, Falls> = {};
  for (const check of selected) {
    const stamp = stampFor(check, machine);
    const ctx: Ctx = { gameId, plan, root, stamp, workers, plant: null, stage: values.stage ?? null, runs: resolve(values.runs ?? join(YARD, "runs")) };
    const unread = (check.reads ?? []).map((k) => records.unread.get(k)).find((w) => w !== undefined);
    let result: { readonly value: unknown } | { readonly error: unknown };
    if (unread !== undefined) result = { value: nothingExamined(check, stamp, unread) };
    else
      try {
        result = { value: await check.run(game, ctx) };
      } catch (error) {
        result = { error };
      }
    let v = settle(check, result, stamp, plan);
    // A record made for this tree whose maker then failed rules of its own on it fails the check that reads it, in the
    // maker's words: the screens a game's tool composed and found wrong (run/records.ts; 2026-12-21, only-skating T7 r5).
    if (unread === undefined) for (const f of (check.reads ?? []).flatMap((k) => records.failed.get(k) ?? [])) v = failedByMaker(v, f);
    verdicts.push(v);
    const side = sideOf(check, v);
    if (side !== null) sides[check.id] = side;
    const first = v.state === "pass" || !v.faults?.length ? "" : `: ${v.faults[0]!.message}${v.faults.length > 1 ? ` (and ${v.faults.length - 1} more)` : ""}`;
    console.log(`  ${pad(v.state, 9)} ${pad(side ?? "-", 14)} ${pad(check.cls, 8)} ${pad(check.id, 32)} examined ${v.examined}${first}`);
  }
  // A client that does not build from the tree read is a finding of its own, and unplayable.
  if (records.unbuilt !== null) {
    verdicts.push(unbuiltVerdict(machine, gameId, records.unbuilt));
    sides[RECORDS_CHECK] = "unplayable";
    console.log(`  ${pad("fail", 9)} ${pad("unplayable", 14)} ${pad("gate", 8)} ${pad(RECORDS_CHECK, 32)} examined 1: ${records.unbuilt}`);
  }
  const file: VerdictFile = {
    game: gameId,
    ran,
    at: new Date().toISOString(),
    machine,
    plan,
    classes: { ...Object.fromEntries(selected.map((c) => [c.id, c.cls])), ...(records.unbuilt === null ? {} : { [RECORDS_CHECK]: "gate" as const }) },
    sides,
    verdicts,
    refused: registry.refused,
  };
  const path = values.verdicts === undefined ? writeVerdictFile(resolve(values.runs ?? verdictsHome(YARD)), file) : writeVerdictsTo(resolve(values.verdicts), file);
  console.log(`  wrote ${path}`);
  for (const r of registry.refused) console.error(`  refused ${r.id}: ${r.reason}`);
  const holding = Object.entries(sides).filter(([, side]) => side === "unplayable" || side === "private").map(([id, side]) => `${id} (${side})`);
  if (holding.length > 0) console.error(`  hold a stage's work back: ${holding.join(", ")}`);
  const advice = Object.keys(sides).length - holding.length;
  const ok = holding.length === 0 && registry.refused.length === 0;
  console.log(ok ? `ok${advice === 0 ? "" : `; ${advice} finding${advice === 1 ? "" : "s"}, advice`}` : "FAIL");
  return ok ? 0 : 1;
}
