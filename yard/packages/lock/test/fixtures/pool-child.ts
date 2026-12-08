// A process that starts one pool asking for 8 workers: the sim's (`sim`, greedy runs of the first game) or the lab's
// (`lab`, greedy harvests of the plant game). It prints "ready" once the threads it has before its pool are all
// started, waits for a line on stdin, runs, prints {"done": n} and exits. pools.soak.test.ts counts its threads.
//   node pool-child.ts <sim|lab> <jobs>

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const kind = process.argv[2];
const jobs = Number(process.argv[3] ?? 20);

// libuv's thread pool starts on the first file call made off the main thread; start it now so that every thread
// added after "ready" is a pool worker.
await Promise.all(Array.from({ length: 8 }, () => readFile(fileURLToPath(import.meta.url))));
process.stdout.write("ready\n");
await new Promise((r) => process.stdin.once("data", r));

let done = 0;
if (kind === "sim") {
  const { runJobs } = await import("../../../sim/src/pool.ts");
  const { NO_OVERRIDES } = await import("../../../sim/src/overrides.ts");
  const tasks = Array.from({ length: jobs }, (_, i) => ({ game: { module: "@yard/content-noir", export: "noir" }, spec: { bot: "greedy" as const }, seeds: [2 * i + 1, 2 * i + 2], difficulty: "regular" as const, overrides: NO_OVERRIDES }));
  done = (await runJobs("runs", tasks, 8)).filter((r) => r !== undefined).length;
} else if (kind === "lab") {
  const { Pool } = await import("../../../discover/src/pool.ts");
  const pool = new Pool(8);
  const seeds = (i: number): number[] => Array.from({ length: 6 }, (_, k) => 6 * i + k + 1);
  const out = await pool.all(
    "harvest",
    Array.from({ length: jobs }, (_, i) => ({ game: { module: "@yard/content-plant", export: "plant1" }, shape: { masks: [], stress: 1 }, bot: { bot: "greedy" as const }, rules: [], seeds: seeds(i), difficulty: "regular" as const, act: 1, force: [], guide: null, uses: false })),
  );
  await pool.close();
  done = out.length;
} else throw new Error(`pool-child: sim or lab, got ${kind}`);
process.stdout.write(`${JSON.stringify({ done })}\n`);
process.exit(0);
