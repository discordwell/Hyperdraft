// The fork meter's checks (fork-meter.suite.ts) on three greedy runs by the prior table: `pnpm game`'s sample, about
// 2 s. The same checks on whole T2 runs, about a minute, are the slow tier's (fork-meter.soak.test.ts; L1, 2026-12-07).

import { forkMeterSuite } from "./fork-meter.suite.ts";

forkMeterSuite("fork meter on greedy runs", { bot: "greedy", policy: "prior" }, 3);
