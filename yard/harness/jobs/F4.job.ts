// F4's measuring job (DESIGN 2.2's F4 row: "`solo`, a job"; gate "every loop green on each variant; 5.6";
// harness/stages/F4.md "Then the job"): each variant the pack lists, through the gameplay loop's slow tier under its
// name, whole runs by random and greedy play on both difficulties, and the shell's save rule (a save names its variant
// and loads under it alone) at one head (head.ts). The variants are the game's own: its pack's `tunings`. They are the
// harness's tests, loaded by name (the sim's `--variant`, the page's `?variant=`, a blind name): the game shows one
// tuning, Regular and Hard the only choice (the maintainer's ruling, 2026-12-08; the check `screen.one-tuning`).
//
// Each variant's pages are drawn and read by the graphics loop's facts pass under its name (`pnpm gfx:facts --variant`).
// Refused by name, in the bill and the result: the input specs and resize record under a variant, the breakers' blind
// reading of each step (model players: the stage's seat sizes a step with them), and for a client with a build of its
// own the facts pass and the save rule on each variant, which are the shell's.
//
//   pnpm yard job F4 --game <id> --round <n> --out <file>

import type { JobCtx, Lack } from "../cmd/job.ts";
import { clientOf } from "../../packages/core/node/manifest.ts";
import { type JobGame, jobGame } from "./common.ts";
import { type Step, headJob } from "./head.ts";
import { keepRuns, variantRuns } from "./J1.job.ts";

/** The parts of the variants' measurement the job refuses by name, which the one-head gate lists and does not fail. */
export const VARIANTS_LACKS: readonly Lack[] = [
  { part: "the graphics loop's input specs and resize record on each variant", tool: "a variant flag on `pnpm gfx:input`: its specs open the page at the default; the facts pass draws each variant (`pnpm gfx:facts --variant`)" },
  { part: "the breakers' blind reading of each step", tool: "model players, which a job does not start: the stage's seat sizes each step with them" },
];

/**
 * Refused by name for a client with a build of its own (the HE check, 2026-12-09: the job ran no graphics pass on a
 * variant of such a client and did not say so; nor the save rule, which is the shell's).
 */
export const OWN_BUILD_LACKS: readonly Lack[] = [
  { part: "the graphics loop's facts pass on each variant", tool: "a variant on a client with a build of its own: `pnpm gfx:facts --variant` draws a shell game's pages, whose page takes the variant's name" },
  { part: "the save rule on each variant: a save names its variant and loads under it alone", tool: "a save test for a client with a build of its own: the shell's tests hold the shell's saves" },
];

export function variantsJob(g: JobGame): Record<string, unknown> {
  const id = g.m.id;
  if (g.variants.length === 0) throw new Error(`${id}'s pack lists no variant in its \`tunings\`: this stage writes them (yard/games/${id}/variants/<name>.ts, the base first) before its job runs`);
  const soak: Step[] = g.variants.map((v) => ({ id: `soak-${v}`, what: `the gameplay loop's slow tier under the variant ${v}`, cmd: ["pnpm", "game:soak", "--game", id, "--tuning", v, "--workers", "{workers}"], seconds: 360 * 4 }));
  // The graphics loop's facts pass under each variant: the variant's own scripted states, drawn and read at every size,
  // its live plants shown (loops/facts.ts --variant). A shell game's; a client with a build of its own draws no variant.
  const shell = clientOf(g.m)?.kind === "shell";
  const gfx: Step[] = shell ? g.variants.map((v) => ({ id: `gfx-${v}`, what: `the graphics loop's facts pass under the variant ${v}`, cmd: ["pnpm", "gfx:facts", "--game", id, "--variant", v], seconds: 300 })) : [];
  const saves: Step[] =
    shell ? [{ id: "saves", what: "the shell's save rule: a save names its variant and loads under it alone", cmd: ["pnpm", "shell:test", "test/game.test.ts", "test/save.test.ts"], seconds: 60 }] : [];
  return headJob({
    what: `the variants of ${id}, ${g.variants.join(", ")}, each loaded by name for the harness's own tests (the game shows one tuning), at one head`,
    steps: [{ id: "game", what: "the gameplay loop", cmd: ["pnpm", "game", "--game", id, "--workers", "{workers}"], seconds: 90 * 4 }, ...soak, ...gfx, ...saves],
    measured: variantRuns(g, ["random", "greedy"], ["regular", "hard"]),
    keep: keepRuns,
    lacks: shell || !g.client ? VARIANTS_LACKS : [...VARIANTS_LACKS, ...OWN_BUILD_LACKS],
  });
}

export async function job(ctx: JobCtx): Promise<Record<string, unknown>> {
  return variantsJob(await jobGame(ctx.game));
}
