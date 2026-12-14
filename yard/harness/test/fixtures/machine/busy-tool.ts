// A measuring tool that holds the machine's worker slots as a lab pool does (packages/discover src/pool.ts): a thread a
// slot it is granted, each playing a job of `job` ms after another, and a thread ended at its job's end while its lease
// is above its share. It plays until stdin closes or `seconds` pass. A job's chunk runs it as `yard job` runs a tool's.
//   node busy-tool.ts --workers <n> --seconds <s> [--job <ms>] [--out <file>]

import { writeFileSync } from "node:fs";
import { lease } from "../../../../packages/lock/src/index.ts";

const flag = (k: string, d: string): string => {
  const i = process.argv.indexOf(k);
  return i < 0 ? d : process.argv[i + 1]!;
};
const workers = Number(flag("--workers", "1"));
const job = Number(flag("--job", "200"));
const until = Date.now() + Number(flag("--seconds", "60")) * 1000;
let threads = 0;
const l = lease(workers, { what: "a busy measuring tool", onGrant: (n) => void (threads += n) });
const tick = setInterval(() => {
  // Each thread ends a job now: one above the lease's share ends and gives its slot back.
  const give = Math.min(l.excess, threads);
  if (give > 0) {
    threads -= give;
    l.give(give);
  }
  if (Date.now() >= until) {
    clearInterval(tick);
    l.release();
    const out = flag("--out", "");
    if (out !== "") writeFileSync(out, JSON.stringify({ played: true }));
    process.exit(0);
  }
}, job);
