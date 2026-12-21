// Launcher of the take-or-skip probes (branch probe/take-or-skip, 2026-12-21; scratch, never merged).
//
// The running queues (lanes.sh, lanes2.sh) call `node probes-take/tree.ts OUT FAMILY FROM N -- <flags>` once per block.
// While probes-take/plan.txt exists, a call ignores its own arguments and takes the next unclaimed line of the plan, so
// the order of work can change without stopping a queue. PROBE_DIRECT=1 runs the arguments as given.
//
// A plan line: `<tool> <OUT.jsonl> <FAMILY> <source shift> <FROM> <N> [extra flags]`, tool `tree` (tree-main.ts, the cheap fighter), `expert`
// (the same, played by the shipped expert), or
// `bench <args...>` (bench.ts, its arguments as given). A line is claimed by making out-take/claims/<its text>.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";

const PLAN = "probes-take/plan.txt";
const EXPERT = ["--hard", "--seeds", "dev", "--bot", "t2", "--boss-c3", "4,6,4"];
const XC = ["--hard", "--seeds", "dev", "--bot", "t2", "--beam", "2", "--max-nodes", "6", "--samples", "0"];

function claim(): string[] | null {
  mkdirSync("out-take/claims", { recursive: true });
  for (const raw of readFileSync(PLAN, "utf8").split("\n")) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    try {
      mkdirSync(`out-take/claims/${line.replace(/[^A-Za-z0-9._+-]+/g, "_")}`);
    } catch {
      continue;
    }
    return line.split(/\s+/);
  }
  return null;
}

let main = "./tree-main.ts";
if (process.env["PROBE_DIRECT"] !== "1" && existsSync(PLAN)) {
  const c = claim();
  if (c === null) process.exit(0);
  const log = (what: string): void => appendFileSync("out-take/plan.log", `${new Date().toISOString()} ${what} ${process.pid} ${c.join(" ")}\n`);
  log("start");
  process.on("exit", (code) => log(`end(${code})`));
  if (c[0] === "bench") {
    main = "./bench.ts";
    process.argv.splice(2, process.argv.length, ...c.slice(1));
  } else {
    const [, out, fam, shift, from, n, ...extra] = c;
    process.env["PELAGIC_PROBE_SOURCES"] = shift;
    process.argv.splice(2, process.argv.length, `out-take/${out}`, fam!, from!, n!, "--", ...(c[0] === "expert" ? EXPERT : XC), ...extra);
  }
}
await import(main);
