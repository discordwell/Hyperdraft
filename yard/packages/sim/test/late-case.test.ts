// R2's property (late-case.suite.ts) on `pnpm game`'s sample: dev[0..20), every fight won as it starts, Regular and
// Hard, the expert's run choices and the deferrer's. The whole dev[0..300), and the expert's own fights, are the slow
// tier's (late-case.soak.test.ts).

import { devSeeds, lateCaseSuite, wonRun } from "./late-case.suite.ts";

lateCaseSuite("R2's late case over 20 runs with every fight won", devSeeds(20), wonRun, true, 120_000);
