// The pages of a run already played in Node (legs.ts), as the frames the gfx specs open (gfx/frames.ts, YARD_FRAMES): what
// lies between its cases and the start of each case. In seconds, where loops/frames.ts plays a run of its own first, which
// takes minutes on a busy machine and longer with every act that is added.
//
//   node packages/client/e2e/frames-of.ts hard:17 /tmp/frames.jsonl
//
// Where a run has no page of a kind every spec asks for, the runs of the seeds after it are taken too.

import { writeFileSync } from "node:fs";
import type { Observation } from "@yard/core";
import { ByKeys, nameOf, parseRun, runOf } from "./legs.ts";

const EVERY: Readonly<Record<string, (o: Observation) => boolean>> = {
  case: (o) => o.screen.view === "encounter" && o.screen.pending === null,
  office: (o) => o.screen.view === "board",
  "card reward": (o) => o.screen.view === "reward" && o.screen.choice.choice === "card",
  shop: (o) => o.screen.view === "fence" && o.legal.length > 3,
  study: (o) => o.screen.view === "study",
};
const MOST_RUNS = 8;

const [name, out] = process.argv.slice(2);
if (name === undefined || out === undefined) throw new Error("frames-of.ts <run> <file>");
const first = parseRun(name);
const lines: string[] = [];
const wanted = new Map(Object.entries(EVERY));
let runs = 0;
for (; runs < MOST_RUNS && (runs === 0 || wanted.size > 0); runs++) {
  const run = runOf({ ...first, seed: first.seed + runs });
  const copy = new ByKeys(run.acts[0]!.state, run.keys);
  for (let fight = ""; ; copy.apply(copy.next().action)) {
    const o = copy.obs();
    const at = o.screen.view === "encounter" ? `${o.run.act} ${o.run.day} ${o.screen.case.id}` : "";
    if (at === "" || at !== fight) lines.push(JSON.stringify({ id: `${nameOf(run)}@${copy.at}`, tags: [], save: copy.state }));
    fight = at;
    for (const [kind, is] of wanted) if (is(o)) wanted.delete(kind);
    if (copy.done()) break;
  }
}
if (wanted.size > 0) throw new Error(`no ${[...wanted.keys()].join(", ")} in ${runs} runs from ${name}`);
writeFileSync(out, `${lines.join("\n")}\n`);
console.log(`${lines.length} frames of ${runs} runs from ${name}: ${out}`);
