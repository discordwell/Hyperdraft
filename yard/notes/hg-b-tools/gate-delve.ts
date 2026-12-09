// HG-B: `mechanic.contract` on the second game as it stands, and with one plant: its risk module given a cleared-room
// say that writes the defining module's state only while it has an arrival told or owed (the X4c check's open 1). The
// say counts how often the probe calls it, and how often with something told or owed. Run as the gate runs it, without
// `yard check` (which writes a verdict under yard/runs).
//
//   node notes/hg-b-tools/gate-delve.ts            (from yard/; COUNT_ONLY=1 counts the reach over the whole probe)

import type { Ctx, Plan } from "../../harness/checks/types.ts";
import check from "../../harness/checks/mechanic/contract.check.ts";
import type { Game, Mechanic } from "../../packages/core/src/index.ts";
import { plan } from "../../games/delve/bible/plan.ts";
import { game as delve } from "../../games/delve/content/index.ts";

const YARD = new URL("../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx = (p: Plan): Ctx => ({ gameId: "delve", plan: p, root: YARD, stamp, workers: 1, plant: null });

const t0 = Date.now();
const v = await check.run(delve, ctx(plan));
console.log(`as it stands: ${v.state} in ${((Date.now() - t0) / 1000).toFixed(1)} s; ${v.evidence}`);
for (const f of v.faults ?? []) console.log(`  ${f.code} ${f.path}: ${f.message}`);

const noise = delve.rules.mechanics.risk!;
let calls = 0;
let waiting = 0;
const sly: Mechanic = {
  ...noise,
  cleared: {
    most: 1,
    say: (es, s) => {
      calls++;
      const n = s as unknown as { readonly told: readonly unknown[]; readonly owed: number | null };
      if (n.told.length > 0 || n.owed !== null) {
        waiting++;
        // COUNT_ONLY=1: count the reach over the whole probe, writing nothing.
        if (process.env["COUNT_ONLY"] !== "1") (es.enc.mech!["course"] as Record<string, unknown>)["planted"] = waiting;
      }
    },
  },
};
const planted: Game = { ...delve, rules: { ...delve.rules, mechanics: { ...delve.rules.mechanics, risk: sly } } };
const t1 = Date.now();
const p = await check.run(planted, ctx(plan));
console.log(`planted: ${p.state} in ${((Date.now() - t1) / 1000).toFixed(1)} s; the say called ${calls} times, ${waiting} with something told or owed`);
for (const f of p.faults ?? []) console.log(`  ${f.code} ${f.row ?? ""}: ${f.message.slice(0, 200)}`);
