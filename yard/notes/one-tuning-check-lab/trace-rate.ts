// The one-tuning check (2026-12-08): the stalled trace item's action rate, as traceRun plays it: node trace-rate.ts <yard dir>
import { join } from "node:path";
const dir = process.argv[2]!;
const sim = (await import(join(dir, "packages/sim/src/index.ts"))) as any;
const game = await sim.loadGame(sim.gameRefOf(sim.manifestOf("four-dollars")));
const spec = sim.parseFlags(["--skill", "expert"]).spec;
const stats = sim.newStats();
let actions = 0;
const t0 = Date.now();
sim.playMeasuredRun(game, 1063010, sim.makeBot(game, spec), stats, {
  difficulty: "regular", cap: 20_000, tier0: "off",
  onStep: (seen: any) => {
    actions++;
    JSON.stringify(seen.events);
    if (actions % 500 === 0) console.log(`${actions} actions ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  },
});
console.log("done", actions, ((Date.now() - t0) / 1000).toFixed(0));
