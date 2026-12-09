// The one-tuning check (2026-12-08).
// Times one trace item at a yard tree: node trace-item.ts <yard dir> "<label>"
import { join } from "node:path";
const [dir, label] = process.argv.slice(2) as [string, string];
const sim = (await import(join(dir, "packages/sim/src/index.ts"))) as any;
const items = sim.traceItems().filter((it: any) => sim.traceLabel(it) === label);
if (items.length !== 1) throw new Error(`no item ${label}`);
const ref = sim.gameRefOf(sim.manifestOf("four-dollars"));
const game = await sim.loadGame(ref);
const t0 = Date.now();
const line = sim.traceLine(game, items[0]);
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s: ${line.slice(0, 160)}`);
