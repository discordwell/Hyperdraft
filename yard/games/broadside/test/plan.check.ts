// How near the plan's chances come to what the game deals: node games/broadside/test/plan.check.ts [runs, 300], from yard/.
// About a tenth of a second for each run. It tells, and never fails: what the plan cannot say is that a card left lying
// stays away for a while.

import { held } from "../../../packages/wiki/src/plan/held.ts";
import { deal, plan } from "../wiki/plan.ts";

const { widest, apart } = held(plan, deal, { runs: Number(process.argv[2] ?? 300) });
console.log(`The widest gap of a group is ${widest.toFixed(1)} points.\n${apart.filter((l) => l.startsWith("the ")).join("\n")}`);
