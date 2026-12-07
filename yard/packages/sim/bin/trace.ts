// The trace gate (src/trace.ts): plays its fixed seeds by every named skill and compares each item's digest with the
// recorded one, printing every item that differs; exits 1 on any. With --write, records them instead (only when the
// game or the bots are meant to change, never for a speed-up).
//
//   node packages/sim/bin/trace.ts [--write] [--workers N] [--tuning NAME]
//
// --tuning (or YARD_TUNING) plays the game under a named tuning against that tuning's own record (BRIEF 5.11).

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defaultTuning } from "@yard/core";
import { NOIR, defaultWorkers, loadGame, runJobs, traceFile, traceItems, traceLabel, traceLines, tuningFromEnv } from "../src/index.ts";

const args = process.argv.slice(2);
const write = args.includes("--write");
const wi = args.indexOf("--workers");
const workers = wi < 0 ? defaultWorkers() : Number(args[wi + 1]);
const ti = args.indexOf("--tuning");
const base = await loadGame(NOIR);
const named = ti < 0 ? tuningFromEnv(base) : args[ti + 1] === defaultTuning(base) ? undefined : args[ti + 1];
const game = named === undefined ? NOIR : { ...NOIR, tuning: named };

const t0 = performance.now();
const items = traceItems();
const got = (await runJobs("trace", items.map((it) => ({ game, items: [it] })), workers)).flatMap((r) => r ?? []);
const secs = ((performance.now() - t0) / 1000).toFixed(1);
const file = fileURLToPath(traceFile(named));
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
