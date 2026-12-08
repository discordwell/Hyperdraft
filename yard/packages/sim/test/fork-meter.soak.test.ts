// The fork meter's checks (fork-meter.suite.ts) on two whole T2 runs by the prior table, and a third with pairs off.
// The slow tier: about a minute now that a run is three acts (11 to 51 s a run). Until L1 (2026-12-07) these were
// fork-meter.test.ts, in `pnpm game`, which now holds the same checks on greedy runs.

import { forkMeterSuite } from "./fork-meter.suite.ts";

forkMeterSuite("fork meter", { bot: "t2", policy: "prior" }, 2);
