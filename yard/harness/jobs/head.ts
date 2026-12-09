// A job of steps at one head of the trunk (the join's, the variants' and the integration's: DESIGN 2.2's J1, F4 and F6
// rows). Each step is a command run once, in order, by step.ts, which records how it ended and never judges; the gate
// reads the result. The first and last steps read the lane's head, so the result says whether every step ran at one
// commit, and which.

import type { JobChunk, Lack } from "../cmd/job.ts";
import { jobWorkers, startBudget, stepChunk } from "./common.ts";
import type { StepResult } from "./step.ts";

/** A step: its chunk id, what it is, its command from the lane's yard/, and its estimated thread-seconds. */
export type Step = { readonly id: string; readonly what: string; readonly cmd: readonly string[]; readonly seconds: number };

/** A chunk of the job that is not a step: it writes its own JSON to {out} (a sim's runs). */
export type Measured = { readonly chunk: JobChunk; readonly what: string; readonly seconds: number };

const HEAD: readonly string[] = ["git", "rev-parse", "HEAD"];

/** The commonest steps, by name, for a game: its lanes' loops, its build, the whole game in a browser. */
export const loopSteps = (game: string, client: boolean): readonly Step[] => [
  { id: "game", what: "the gameplay loop", cmd: ["pnpm", "game", "--game", game, "--workers", "{workers}"], seconds: 90 * 4 },
  ...(client
    ? [
        { id: "gfx", what: "the graphics loop", cmd: ["pnpm", "gfx", "--game", game], seconds: 360 * 2 },
        { id: "gfx-input", what: "the graphics loop's resize record and input specs", cmd: ["pnpm", "gfx:input", "--game", game], seconds: 360 * 2 },
      ]
    : []),
];

export const buildStep = (game: string): Step => ({ id: "build", what: "the build to play", cmd: ["pnpm", "client:build", "--game", game], seconds: 120 * 2 });
/** The whole game in a browser, held to the acts `stage` holds built (graph.ts `heldActs`). */
export const fullStep = (game: string, stage: string): Step => ({ id: "full", what: `the whole game in a real browser, once (\`pnpm full\`), held to the acts ${stage} holds built`, cmd: ["pnpm", "full", "--game", game, "--stage", stage], seconds: 1800 * 2 });

export type HeadStep = { readonly step: string; readonly what: string; readonly green: boolean; readonly code: number | null; readonly seconds: number; readonly failed: readonly string[]; readonly tail: readonly string[] };

/** The steps' record: each step green or not, the head they ran at, whether it held, and what each measured chunk kept. */
export function foldHead(steps: readonly Step[], measured: readonly Measured[], chunks: readonly JobChunk[], results: readonly unknown[], keep: (id: string, out: unknown) => unknown = () => null) {
  const byId = new Map(chunks.map((c, i) => [c.id, results[i]]));
  const sha = (id: string) => ((byId.get(id) as StepResult | undefined)?.tail.at(-1) ?? "").trim();
  const head = sha("head");
  const after = sha("head-after");
  const out: HeadStep[] = steps.map((s) => {
    const r = byId.get(s.id) as StepResult | undefined;
    return { step: s.id, what: s.what, green: r?.code === 0, code: r?.code ?? null, seconds: Math.round((r?.ms ?? 0) / 100) / 10, failed: r?.failed ?? [], tail: r === undefined || r.code === 0 ? [] : r.tail.slice(-8) };
  });
  return {
    head,
    oneHead: head !== "" && head === after,
    green: out.every((s) => s.green),
    steps: out,
    measured: measured.map((m) => ({ chunk: m.chunk.id, what: m.what, kept: keep(m.chunk.id, byId.get(m.chunk.id)) })),
  };
}

/** The job: the head, every step, the measured chunks, the head again. */
export function headJob(o: { readonly what: string; readonly steps: readonly Step[]; readonly measured?: readonly Measured[]; readonly lacks?: readonly Lack[]; readonly keep?: (id: string, out: unknown) => unknown }): Record<string, unknown> {
  const measured = o.measured ?? [];
  const chunks: JobChunk[] = [stepChunk("head", HEAD), ...o.steps.map((s) => stepChunk(s.id, s.cmd)), ...measured.map((m) => m.chunk), stepChunk("head-after", HEAD)];
  const seconds = [...o.steps.map((s) => s.seconds), ...measured.map((m) => m.seconds)];
  return {
    what: `${o.what}: ${[...o.steps.map((s) => s.id), ...measured.map((m) => m.chunk.id)].join(", ")}`,
    arms: 1,
    fixed: o.steps.length + measured.length,
    of: "steps at one head, each run once",
    chunks,
    chunkThreadSeconds: seconds.reduce((a, b) => a + b, 0) / chunks.length,
    workers: jobWorkers(),
    wallBudget: startBudget(),
    combine: (results: readonly unknown[]) => foldHead(o.steps, measured, chunks, results, o.keep),
    ...(o.lacks && o.lacks.length > 0 ? { lacks: o.lacks } : {}),
  };
}
