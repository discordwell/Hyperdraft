// A job chunk of T5's (harness/jobs/T5.job.ts causeChunk): the reading of whether the measuring player is the cause
// (`pnpm sim:cause`, discover's bin/cause.ts; content.player-cause), written where the gate reads it and stamped with the
// engine and the players it was read by, so the gate reads it as the tree's own and does not make it again. With
// `--estimate` it prints what a start would spend now (the job's estimate, harness/jobs/estimate.ts) and stamps nothing.
//   node harness/jobs/cause-chunk.ts -- <sim:cause's own arguments, --game and --out among them>

import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { CAUSE_BIN, stampReading } from "../checks/content/lab-result.ts";

const [dash, ...rest] = process.argv.slice(2);
if (dash !== "--") throw new Error("usage: cause-chunk.ts -- <sim:cause arguments>");
const root = resolve(import.meta.dirname, "..", "..");
const run = spawnSync(process.execPath, [join(root, CAUSE_BIN), ...rest], { cwd: root, stdio: ["ignore", "inherit", "inherit"] });
if (run.status !== 0) process.exit(run.status ?? 1);
if (rest.includes("--estimate")) process.exit(0);
const at = (f: string): string => {
  const v = rest[rest.indexOf(f) + 1];
  if (!rest.includes(f) || v === undefined) throw new Error(`cause-chunk.ts: sim:cause's arguments name no ${f}`);
  return v;
};
await stampReading(resolve(root, at("--out")), root, at("--game"));
