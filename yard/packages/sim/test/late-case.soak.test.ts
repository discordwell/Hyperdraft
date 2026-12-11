// R2's property (late-case.suite.ts) over dev[0..300) on Regular and Hard, the expert's run choices and the deferrer's:
// every fight won as it starts, so every run reaches Act 2's day 11 (15 s); then the expert's own fights (T2) on
// dev[0..2), whose runs that reach Act 2's day 11 must meet it the same way (about 4 minutes on one thread: 30 s a run).

import { devSeeds, foughtRun, lateCaseSuite, wonRun } from "./late-case.suite.ts";

lateCaseSuite("R2's late case over dev[0..300) with every fight won", devSeeds(300), wonRun, true, 1_200_000);
lateCaseSuite("R2's late case over dev[0..2) with the expert's own fights", devSeeds(2), foughtRun, false, 1_200_000);
