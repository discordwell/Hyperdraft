// The trace gate (src/trace.ts): plays its fixed seeds by every named skill and compares each item's digest with the
// recorded one, printing every item that differs; exits 1 on any. With --write, records them instead (only when the
// game or the bots are meant to change, never for a speed-up). The recorded lines are the file the game's manifest
// names as its `trace`; a game whose manifest names none has no gate, and this says so and plays nothing.
//
//   node packages/sim/bin/trace.ts [--write] [--workers N] [--game ID]

import { readFileSync, writeFileSync } from "node:fs";
import { gameArg, needPart, pathIn } from "../../core/node/manifest.ts";
import { defaultWorkers, gameRefOf, manifestOf, runJobs, traceItems, traceLabel, traceLines } from "../src/index.ts";

const args = process.argv.slice(2);
const write = args.includes("--write");
const wi = args.indexOf("--workers");
const workers = wi < 0 ? defaultWorkers() : Number(args[wi + 1]);
const manifest = manifestOf(gameArg(args));
const file = pathIn(manifest, needPart(manifest, "trace", "the trace gate"));

const t0 = performance.now();
const items = traceItems();
const got = (await runJobs("trace", items.map((it) => ({ game: gameRefOf(manifest), items: [it] })), workers)).flatMap((r) => r ?? []);
const secs = ((performance.now() - t0) / 1000).toFixed(1);
if (write) {
  writeFileSync(file, `# The trace gate (packages/sim/src/trace.ts), recorded by bin/trace.ts --write. Never re-record for a speed-up.\n${got.join("\n")}\n`);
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
