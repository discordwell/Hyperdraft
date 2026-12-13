// pnpm discover:chunks status <progress file>
// pnpm discover:chunks missing <progress file>
// pnpm discover:chunks one <chunk file> [--watch N]
//
// A lab measure's chunks (harness unit HW-b, gap 2; the session's missing.ts, one.ts and trace.ts for the second game's
// growth chunk that sat five hours, made one tool). Each lab tool's pool writes a progress file (sim progress.ts) and
// keeps each started chunk's job beside it until the chunk ends.
//
// - status: where the measure is: chunks done of how many, the oldest running chunk with its arm, seeds and age, the
//   fence over the finished chunks' times, each chunk named stuck with the command that plays it alone, and whether the
//   writer still lives.
// - missing: the chunks a stopped or killed measure left unfinished (each started chunk's job still kept), each with
//   its arm, seeds and replay command.
// - one: plays one kept chunk alone on this thread, as its worker would, and prints how long it took. With --watch N
//   every Nth step of each run and rollout prints where it is, and any decision over 3 s (sim step-watch.ts).
//
// A flag on each tool was set aside: the three readings work on any tool's chunks the same way, and a kept chunk's job
// is the tool's own input, so one tool reads them all.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { KeptChunk, Progress } from "@yard/sim";
import { chunkNamed, chunksDir, watchSteps } from "@yard/sim";

const YARD = fileURLToPath(new URL("../../..", import.meta.url));
const USAGE = "usage: pnpm discover:chunks status|missing <progress file> | one <chunk file> [--watch N]";

const ago = (s: number): string => (s < 10 ? `${s.toFixed(1)} s` : s < 120 ? `${Math.round(s)} s` : s < 7200 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const seedsSaid = (x: { readonly seeds: readonly [number, number] }): string => (x.seeds[0] === x.seeds[1] ? `seed ${x.seeds[0]}` : `seeds ${x.seeds[0]} to ${x.seeds[1]}`);

/** Whether a process lives. */
function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function status(file: string): number {
  const p = JSON.parse(readFileSync(file, "utf8")) as Progress;
  const writer = p.state === "running" && !alive(p.pid) ? "; its writer is gone (stopped without a word)" : "";
  console.log(`${p.tool} on ${p.game}: ${p.state}${writer}; ${p.done} of ${p.total} chunks done (${p.cached} from the cache); started ${p.started}, written ${p.updated}`);
  const oldest = p.running[0];
  if (oldest !== undefined) console.log(`oldest running: ${oldest.key} (${oldest.arm}, ${seedsSaid(oldest)}) for ${ago(oldest.seconds)}; ${p.running.length} running`);
  console.log(p.fence === null ? `no fence: ${p.fenceWhy}` : `fence over ${p.fence.basis} chunks: Q3 ${ago(p.fence.q3)}, IQR ${ago(p.fence.iqr)}; stuck past ${ago(p.fence.stuck)}${p.fence.stop === null ? `, no stop (${p.fenceWhy})` : `, stopped past ${ago(p.fence.stop)}`}`);
  for (const s of p.stuck) console.log(`STUCK ${s.key} (${s.arm}, ${seedsSaid(s)}) for ${ago(s.seconds)}: ${s.replay}`);
  if (p.stopped !== null) console.log(`STOPPED ${p.stopped.fault}: ${p.stopped.key} (${p.stopped.arm}, ${seedsSaid(p.stopped)}) after ${ago(p.stopped.seconds)}: ${p.stopped.replay}`);
  if (p.error !== null) console.log(`failed: ${p.error}`);
  return p.stopped !== null || p.state === "failed" ? 1 : 0;
}

function missing(file: string): number {
  const dir = chunksDir(file);
  const kept = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : [];
  if (kept.length === 0) {
    console.log(`no chunk left unfinished beside ${relative(YARD, file)}`);
    return 0;
  }
  for (const f of kept) {
    const c = JSON.parse(readFileSync(join(dir, f), "utf8")) as KeptChunk;
    const n = chunkNamed(c.job.kind, c.job.input);
    console.log(`${c.pool} ${c.job.kind} (${n.arm}, ${seedsSaid(n)}): node packages/discover/bin/chunks.ts one ${relative(YARD, join(dir, f))}`);
  }
  console.log(`${kept.length} unfinished`);
  return 0;
}

async function one(file: string, watch: string | undefined): Promise<number> {
  if (watch !== undefined) watchSteps(Number(watch));
  const c = JSON.parse(readFileSync(file, "utf8")) as KeptChunk;
  const n = chunkNamed(c.job.kind, c.job.input);
  console.log(`${c.pool} ${c.job.kind} (${n.arm}, ${seedsSaid(n)}): playing alone`);
  const t0 = performance.now();
  const run = c.pool === "discover" ? (await import("../src/jobs.ts")).runJob : (await import("../../sim/src/jobs.ts")).runJob;
  await run(c.job as never);
  console.log(`done in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  return 0;
}

const argv = process.argv.slice(2);
const [cmd, arg] = argv;
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
if (arg === undefined || !existsSync(resolve(arg))) {
  console.error(arg === undefined ? USAGE : `no such file: ${arg}\n${USAGE}`);
  process.exit(2);
}
const file = resolve(arg);
const code = cmd === "status" ? status(file) : cmd === "missing" ? missing(file) : cmd === "one" ? await one(file, flag("--watch")) : (console.error(USAGE), 2);
process.exit(code);
