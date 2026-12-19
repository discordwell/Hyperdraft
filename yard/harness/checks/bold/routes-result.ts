// The scaling measure's result, as the bold checks read it (BRIEF 5.24; DESIGN 5.5). `pnpm discover:routes --game <id>`
// writes `<runs>/<game>/lab/routes.json`: raw readings, which each check judges at the line in targets.ts with the
// measure's own judgement (packages/discover/src/routes.ts `judge`), so a check reads a result as the tool printed it. A
// result that is missing, of other content, measured at another line, or that left module cards unread is a fault by
// name: a check that read nothing has not passed.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { RoutesJudged, RoutesMeasured } from "../../../packages/discover/src/routes.ts";
import { LIMITS, TARGETS } from "../../targets.ts";
import { recordShown, runsOf } from "../players/job-result.ts";
import type { Ctx, Fault, Game, RowId, Stamp } from "../types.ts";

/** Where a game's scaling measure is kept. */
export const routesPath = (ctx: Ctx): string => join(runsOf(ctx), ctx.gameId, "lab", "routes.json");
/**
 * Where its reading at the tier a run reaches is kept (`--tier reached`; asks delve T3-routes-tier, A3-scaler-as-run-plays):
 * read beside the starter's where it stands, so a scaler that counts raised cards is read in decks that hold them.
 */
export const routesTierPath = (ctx: Ctx): string => join(runsOf(ctx), ctx.gameId, "lab", "routes-tier.json");

/** The command that writes it. */
export const routesCommand = (ctx: Ctx): string => `pnpm discover:routes --game ${ctx.gameId}`;

export type RoutesRead = { readonly measured: RoutesMeasured | null; readonly judged: RoutesJudged | null; readonly faults: Fault[]; readonly file: string };

/** Reads and judges the result, or says why it cannot. `unread`: whether module cards no statement reached are a fault here. */
export async function readRoutes(game: Game, ctx: Ctx, row: RowId, unread: boolean, file = routesPath(ctx)): Promise<RoutesRead> {
  const faults: Fault[] = [];
  // A verdict names the file from the yard folder, never the machine's absolute folder (harness unit HY, gap 2).
  const shown = recordShown(runsOf(ctx), file);
  const fault = (code: string, message: string, fix: string): void => void faults.push({ code, path: shown, message, row, fix });
  if (!existsSync(file)) {
    fault("bold.no-routes", `no scaling measure for ${ctx.gameId}`, `run it: ${routesCommand(ctx)}`);
    return { measured: null, judged: null, faults, file: shown };
  }
  let measured: RoutesMeasured;
  try {
    measured = JSON.parse(readFileSync(file, "utf8")) as RoutesMeasured;
  } catch (e) {
    fault("bold.no-routes", `the scaling measure does not parse: ${e instanceof Error ? e.message : String(e)}`, `run it again: ${routesCommand(ctx)}`);
    return { measured: null, judged: null, faults, file: shown };
  }
  const line = TARGETS["routes.line"].value;
  if (measured.tool !== "discover:routes" || !Array.isArray(measured.reads)) fault("bold.no-routes", "the file is not the scaling measure's result", `run it: ${routesCommand(ctx)}`);
  else if (measured.contentHash !== contentHash(game.content)) fault("bold.stale-routes", `the measure read content ${measured.contentHash}; the game's is ${contentHash(game.content)}`, `run it again: ${routesCommand(ctx)}`);
  else if (measured.line !== line) fault("bold.routes-line", `the measure searched partners at the line ${measured.line}; the line is ${line} (routes.line)`, `run it again: ${routesCommand(ctx)}`);
  // Filler read as one draw (before HP-A): a scaler's verdict among filler turned on the tool's seed.
  else if (measured.reads.some((r) => !Array.isArray((r.filler as { hands?: unknown }).hands))) fault("bold.stale-routes", "the measure read filler as one draw of a few hands, so a verdict among filler turned on its seed; it reads each scaler over many hands now", `run it again: ${routesCommand(ctx)}`);
  if (unread && measured.census?.unread?.length > 0)
    fault(
      "bold.unread",
      `${measured.census.unread.length} cards carry a module's data that no module statement reaches (${measured.census.unread.join(", ")}): the lab cannot say whether they scale`,
      "the defining module states what each of its cards reads (the contract member `scales`), then run the measure again",
    );
  if (faults.some((f) => f.code !== "bold.unread")) return { measured, judged: null, faults, file: shown };
  const { judge } = await import("../../../packages/discover/src/routes.ts");
  return { measured, judged: judge(measured, line, LIMITS["routes.least-decks"].value, TARGETS["bold.spike-proved"].value), faults, file: shown };
}

/** The stamp of a check that read the measure. */
export function routesStamp(ctx: Ctx, m: RoutesMeasured | null, player: string): Stamp {
  return { ...ctx.stamp, player, difficulty: m?.difficulty ?? "none", acts: m === null ? "none" : `${m.fights.length} bosses and elites`, seeds: m === null ? "none" : `${m.shape.fights} fights an arm`, contentHash: m?.contentHash ?? ctx.stamp.contentHash };
}
