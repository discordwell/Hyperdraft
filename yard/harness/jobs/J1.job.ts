// J1's measuring job (DESIGN 2.2's J1 row: "one art top-up, `pnpm full` once, one model pilot on the first 20 minutes
// in the browser, the variants built"; harness/stages/J1.md "The job"): at one head, each once, every lane's loop, the
// build to play, the whole game in a real browser, and each variant loaded and played (head.ts). The game's own data:
// its manifest (whether it has a client) and its pack (its variants).
//
// Both are steps now: the art top-up (`yard art-topup --paint`: it paints and measures; accepting a picture stays a
// looker's) and the model pilot on the served build (`pnpm pilot`, a shell game's). A client with a build of its own
// has no pilot: that part is refused by name, in the bill and the result, and left to the round's seats.
//
//   pnpm yard job J1 --game <id> --round <n> --out <file>

import type { JobCtx, Lack } from "../cmd/job.ts";
import { clientOf } from "../../packages/core/node/manifest.ts";
import { type JobGame, jobGame } from "./common.ts";
import { type Measured, type Step, buildStep, fullStep, headJob, loopSteps } from "./head.ts";
import { runsSummary } from "./ladder.ts";

/**
 * The parts of the join the job refuses by name, which the one-head gate (`jobs.one-head`) lists for the round's seats
 * and does not fail. Any other refusal fails it.
 */
export const JOIN_LACKS: readonly Lack[] = [
  { part: "one model pilot on the first twenty minutes in the browser", tool: "a model pilot for a client with a build of its own: `pnpm pilot` plays a shell game's build" },
];

/** One model pilot on the served build for the row's twenty minutes (loops/pilot.ts), after the build. */
export const pilotStep = (game: string): Step => ({ id: "pilot", what: "one model pilot on the first twenty minutes in the browser: the intro, the home, fights, a shop", cmd: ["pnpm", "pilot", "--game", game, "--minutes", "20"], seconds: 1200 });

/** One art top-up (harness/cmd/art-topup.ts): the keys still without a picture, painted as one small batch and measured. */
export const artTopupStep = (game: string): Step => ({ id: "art", what: "one art top-up: the content keys still without a picture, painted as one small batch, finals through the tool, and the art check", cmd: ["pnpm", "yard", "art-topup", "--game", game, "--paint"], seconds: 1800 });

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
  const shell = clientOf(g.m)?.kind === "shell";
  return headJob({
    what: `the join of ${id} at one head`,
    // The top-up writes pictures into the tree: it runs before the head is read, so every loop measures what it leaves.
    first: [artTopupStep(id)],
    steps: [...loopSteps(id, g.client), ...(g.client ? [buildStep(id), ...(shell ? [pilotStep(id)] : []), fullStep(id, "J1")] : [])],
    measured: variantRuns(g),
    keep: keepRuns,
    lacks: g.client && !shell ? JOIN_LACKS : [],
  });
}

export async function job(ctx: JobCtx): Promise<Record<string, unknown>> {
  return joinJob(await jobGame(ctx.game));
}
