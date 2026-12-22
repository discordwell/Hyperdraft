// R4's property (kit.suite.ts) on `pnpm game`'s sample: dev[0..20), every fight won as it starts, Regular and Hard, the
// expert's run choices, the deferrer's and the every-elite policy's. The whole dev[0..1000), and the bots' own fights,
// are the slow tier's (kit.soak.test.ts).

import { devSeeds, kitSuite, wonRun } from "./kit.suite.ts";

kitSuite("R4's kit over 20 runs with every fight won", devSeeds(20), wonRun, ["expert", "deferrer", "every-elite"], true, 120_000);
