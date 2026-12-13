// The trace gate (src/trace.ts): plays its fixed seeds by every named skill and compares each item's digest with the
// recorded one, printing every item that differs; exits 1 on any. With --write, records them instead (only when the
// game or the bots are meant to change, never for a speed-up). The recorded lines are the file the game's manifest
// names as its `trace`; a game whose manifest names none has no gate, and this says so and plays nothing.
//
//   node packages/sim/bin/trace.ts [--write] [--workers N] [--game ID] [--tuning NAME]
//
// --tuning (or YARD_TUNING) plays the game under a named tuning against that tuning's own record (BRIEF 5.11): the
// manifest's file with the tuning's name before its extension (digest.NAME.txt).

import { readFileSync, writeFileSync } from "node:fs";
import { defaultTuning } from "@yard/core";
import { gameArg, needPart, pathIn } from "../../core/node/manifest.ts";
import { defaultWorkers, gameRefOf, inItemOrder, loadGame, manifestOf, runJobs, traceItemsFor, traceJobsOf, traceLabel, traceLines, tuningFromEnv } from "../src/index.ts";

const args = process.argv.slice(2);
const write = args.includes("--write");
const wi = args.indexOf("--workers");
const workers = wi < 0 ? defaultWorkers() : Number(args[wi + 1]);
const manifest = manifestOf(gameArg(args));
const ref = gameRefOf(manifest);
const ti = args.indexOf("--tuning");
const base = await loadGame(ref);
const named = ti < 0 ? tuningFromEnv(base) : args[ti + 1] === defaultTuning(base) ? undefined : args[ti + 1];
const own = pathIn(manifest, needPart(manifest, "trace", "the trace gate"));
const file = named === undefined ? own : own.replace(/\.txt$/, `.${named}.txt`);

const t0 = performance.now();
const items = traceItemsFor(base);
const got = inItemOrder(items, (await runJobs("trace", traceJobsOf(named === undefined ? ref : { ...ref, tuning: named }, items), workers)).flatMap((r) => r ?? []));
const secs = ((performance.now() - t0) / 1000).toFixed(1);
if (write) {
  writeFileSync(file, `# The trace gate (packages/sim/src/trace.ts), recorded by bin/trace.ts --write${named === undefined ? "" : ` --tuning ${named}`}. Never re-record for a speed-up.\n${got.join("\n")}\n`);
  console.log(`trace gate: ${got.length} items recorded to ${file} in ${secs} s on ${workers} workers`);
  process.exit(0);
}
const want = traceLines(readFileSync(file, "utf8"));
const wantBy = new Map(want.map((l) => [l.slice(0, l.indexOf(":")), l]));
const differ = got.filter((l) => wantBy.get(l.slice(0, l.indexOf(":"))) !== l);
const missing = items.map(traceLabel).filter((k) => !wantBy.has(k));
for (const l of differ) console.log(`differs: ${l}\n   was: ${wantBy.get(l.slice(0, l.indexOf(":"))) ?? "(not recorded)"}`);
const ok = differ.length === 0 && missing.length === 0 && want.length === got.length;
console.log(`trace gate: ${got.length} items, ${differ.length} differ, ${ok ? "identical" : "CHANGED"} (${secs} s on ${workers} workers)`);
process.exit(ok ? 0 : 1);
