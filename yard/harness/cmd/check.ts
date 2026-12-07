// `pnpm yard check --stage <id> | --check <id> | --all [--game <id>]`: runs registered checks on a game, writes
// `runs/<game>/verdicts/<stage>.json` (or `check.<id>.json`, `all.json`) with every verdict and its full stamp, and
// exits 0 only when no gate fails and no check is refused (DESIGN 2.6, 3.1).
//
// --game <id>       four-dollars (default), anchor or probe
// --workers N       threads a check may start for sims or the lab (default 2)
// --harness <dir>   another harness folder (a toy registry)
// --runs <dir>      where verdicts go (default yard/runs)

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import type { Check, Ctx, Game, Plan, Verdict } from "../checks/types.ts";
import { openHarness } from "../checks/registry.ts";
import type { VerdictFile } from "../run/verdict.ts";
import { blocks, machineStamp, settle, stampFor, writeVerdictFile } from "../run/verdict.ts";

export const about = "--stage <id> | --check <id> | --all [--game <id>]: run checks, write their verdicts";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");

/** The games a check can run on, by module and export, until X1's `games/<id>/game.json` names them. */
export const GAMES: Readonly<Record<string, { readonly module: string; readonly export: string }>> = {
  "four-dollars": { module: "packages/content-noir/src/index.ts", export: "noir" },
  anchor: { module: "packages/content-anchor/src/index.ts", export: "anchor" },
  probe: { module: "packages/content-probe/src/index.ts", export: "probe1" },
};

export async function loadGame(id: string): Promise<Game> {
  const ref = GAMES[id];
  if (ref === undefined) throw new Error(`no game '${id}'; the games are ${Object.keys(GAMES).join(", ")}`);
  const mod = (await import(pathToFileURL(join(YARD, ref.module)).href)) as Record<string, unknown>;
  const game = mod[ref.export] as Game | undefined;
  if (typeof game !== "object" || game === null || !("content" in game) || !("rules" in game)) throw new Error(`${ref.module} has no game export '${ref.export}'`);
  return game;
}

/** The game's plan: `games/<id>/plan.ts` (its export `plan`), or counts derived from the content until it has one. */
export async function loadPlan(id: string, game: Game): Promise<Plan> {
  const file = join(YARD, "games", id, "plan.ts");
  if (existsSync(file)) {
    const { plan } = (await import(pathToFileURL(file).href)) as { readonly plan?: Plan };
    if (plan !== undefined) return plan;
  }
  const counts: Record<string, number> = {};
  for (const [k, v] of Object.entries(game.content)) {
    if (Array.isArray(v)) counts[k] = v.length;
    else if (typeof v === "object" && v !== null && Object.values(v).every((x) => typeof x === "object" && x !== null)) counts[k] = Object.keys(v).length;
  }
  return { source: `counts derived from the content (games/${id}/plan.ts does not exist)`, counts };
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
    },
  });
  const picked = [values.stage !== undefined, values.check !== undefined, values.all === true].filter(Boolean).length;
  const workers = Number(values.workers);
  const named = [values.stage, values.check].filter((x) => x !== undefined);
  if (picked !== 1 || !Number.isInteger(workers) || workers < 1 || named.some((x) => !/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(x))) {
    console.error("usage: pnpm yard check --stage <id> | --check <id> | --all [--game <id>] [--workers N] [--harness <dir>] [--runs <dir>]");
    return 2;
  }
  if (GAMES[values.game] === undefined) {
    console.error(`yard check: no game '${values.game}'; the games are ${Object.keys(GAMES).join(", ")}`);
    return 2;
  }
  const h = await openHarness(resolve(values.harness ?? HARNESS));
  const { registry } = h;
  const all = [...registry.checks.values()];
  const ran: VerdictFile["ran"] = values.stage !== undefined ? { stage: values.stage } : values.check !== undefined ? { check: values.check } : { all: true };
  const selected: readonly Check[] = "stage" in ran ? all.filter((c) => c.stages.includes(ran.stage)) : "check" in ran ? all.filter((c) => c.id === ran.check) : all;
  if ("check" in ran && selected.length === 0 && !registry.refused.some((r) => r.id === ran.check)) {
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

  const verdicts: Verdict[] = [];
  for (const check of selected) {
    const stamp = stampFor(check, machine);
    const ctx: Ctx = { gameId, plan, root: YARD, stamp, workers, plant: null };
    let result: { readonly value: unknown } | { readonly error: unknown };
    try {
      result = { value: await check.run(game, ctx) };
    } catch (error) {
      result = { error };
    }
    const v = settle(check, result, stamp, plan);
    verdicts.push(v);
    const first = v.state === "pass" || !v.faults?.length ? "" : `: ${v.faults[0]!.message}${v.faults.length > 1 ? ` (and ${v.faults.length - 1} more)` : ""}`;
    console.log(`  ${pad(v.state, 9)} ${pad(check.cls, 8)} ${pad(check.id, 32)} examined ${v.examined}${first}`);
  }
  const blocking = selected.filter((c, i) => blocks(c, verdicts[i]!)).map((c) => c.id);
  const file: VerdictFile = {
    game: gameId,
    ran,
    at: new Date().toISOString(),
    machine,
    plan,
    classes: Object.fromEntries(selected.map((c) => [c.id, c.cls])),
    verdicts,
    refused: registry.refused,
    blocking,
  };
  const path = writeVerdictFile(resolve(values.runs ?? join(YARD, "runs")), file);
  console.log(`  wrote ${path}`);
  for (const r of registry.refused) console.error(`  refused ${r.id}: ${r.reason}`);
  if (blocking.length > 0) console.error(`  gates that block: ${blocking.join(", ")}`);
  const ok = blocking.length === 0 && registry.refused.length === 0;
  console.log(ok ? "ok" : "FAIL");
  return ok ? 0 : 1;
}
