// J1's measuring job (DESIGN 2.2's J1 row: "one art top-up, `pnpm full` once, one model pilot on the first 20 minutes
// in the browser, the variants built"; harness/stages/J1.md "The job"): at one head, each once, every lane's loop, the
// build to play, the whole game in a real browser, and each variant loaded and played (head.ts). The game's own data:
// its manifest (whether it has a client) and its pack (its variants).
//
// Two parts of the row are refused by name, in the bill and the result, and left to the round's seats: the art top-up
// (painting and accepting pictures is an art batch's work, under the slot file's image jobs) and the model pilot in the
// browser (no model pilot drives a browser yet).
//
//   pnpm yard job J1 --game <id> --round <n> --out <file>

import type { JobCtx, Lack } from "../cmd/job.ts";
import { type JobGame, jobGame } from "./common.ts";
import { type Measured, buildStep, fullStep, headJob, loopSteps } from "./head.ts";
import { runsSummary } from "./ladder.ts";

/**
 * The parts of the join the job refuses by name, which the one-head gate (`jobs.one-head`) lists for the round's seats
 * and does not fail. Any other refusal fails it.
 */
export const JOIN_LACKS: readonly Lack[] = [
  { part: "one art top-up: the content keys still without a picture, painted as one small batch and checked", tool: "a top-up command that paints only the keys without a final and publishes the accepted ones; the art tool batches a whole catalog, and accepting a picture is a looker's" },
  { part: "one model pilot on the first twenty minutes in the browser", tool: "a model pilot that plays the served build in a browser; the model-player runner (`yard/packages/players`) plays the text game" },
];

/** Whole runs a variant is played for, by random play: it loads, and its runs end. */
export const VARIANT_RUNS = 20;

/** Each variant loaded under its name and played by random runs to their end (the sim's `--variant`). */
export function variantRuns(g: JobGame, bots: readonly string[] = ["random"], difficulties: readonly ("regular" | "hard")[] = ["regular"]): readonly Measured[] {
  return g.variants.flatMap((v) =>
    bots.flatMap((bot) =>
      difficulties.map((d) => ({
        chunk: {
          id: `runs-${v}-${bot}-${d}`,
          cmd: [process.execPath, "packages/sim/bin/sim-runs.ts", "--game", g.m.id, "--variant", v, "--bot", bot, ...(d === "hard" ? ["--hard"] : []), "--runs", String(VARIANT_RUNS), "--seeds", "dev", "--workers", "{workers}", "--out", "{out}"],
        },
        what: `the variant ${v}, loaded, ${bot} play on ${d}: every run ends`,
        seconds: VARIANT_RUNS * (bot === "random" ? 1 : 3),
      })),
    ),
  );
}

/** What a variant's runs kept: how many, won, and capped (a run that never ended). */
export const keepRuns = (_id: string, out: unknown): unknown => {
  const s = runsSummary([(out ?? {}) as Parameters<typeof runsSummary>[0][number]]);
  return { runs: s.runs, won: s.won, capped: s.capped };
};

export function joinJob(g: JobGame): Record<string, unknown> {
  const id = g.m.id;
  return headJob({
    what: `the join of ${id} at one head`,
    steps: [...loopSteps(id, g.client), ...(g.client ? [buildStep(id), fullStep(id, "J1")] : [])],
    measured: variantRuns(g),
    keep: keepRuns,
    lacks: JOIN_LACKS,
  });
}

export async function job(ctx: JobCtx): Promise<Record<string, unknown>> {
  return joinJob(await jobGame(ctx.game));
}
