// Runs one command under `n` slots of the machine's worker lock, covering what it starts, as `yard job` covers a chunk
// whose command does not take its slots itself (harness/cmd/job.ts): on a second machine a measure's chunk runs this
// way, so a game's fork tool's own lease and its pool's are not counted twice there.
//
//   node harness/jobs/slots-run.ts <n> -- <command...>
// Exits as the command does.

import { spawn } from "node:child_process";
import { withSlots } from "../../packages/lock/src/index.ts";

const argv = process.argv.slice(2);
const dash = argv.indexOf("--");
const n = Number(argv[0]);
if (dash < 0 || !Number.isInteger(n) || n < 1 || dash + 1 >= argv.length) {
  console.error("usage: node harness/jobs/slots-run.ts <n> -- <command...>");
  process.exit(2);
}
const [cmd, ...args] = argv.slice(dash + 1);
const code = await withSlots(
  n,
  ({ slots, env }) =>
    new Promise<number>((done) => {
      const child = spawn(cmd!, args, { stdio: "inherit", env: { ...process.env, ...env, YARD_JOB_WORKERS: String(slots) } });
      for (const s of ["SIGTERM", "SIGINT"] as const) process.once(s, () => child.kill(s));
      child.on("close", (c, sig) => done(c ?? (sig === null ? 1 : 128)));
    }),
  { what: `a measure's chunk (${process.env["YARD_JOB_CHUNK"] ?? "?"})`, kind: "measure" },
);
process.exit(code);
