// R4's property (kit.suite.ts) over dev[0..1000) on Regular and Hard (the split's ruling 23): every fight won as it
// starts, the expert's run choices, the deferrer's and the every-elite policy's (mid's run choices are the expert's, so
// this plays it as the expert's). About 80 s on one thread. Each prints the kits' counts by size, by kind, by form and
// how many the boss topped up. The bots' own fights are kit.suite.ts's `foughtRun`: a run that reaches the last boss
// costs minutes (the house's fight is long), so the soak holds none; engine's measurement for the tuning wave plays
// them (notes/her-mark-4c.engine.notes.md).

import { devSeeds, kitSuite, wonRun } from "./kit.suite.ts";

kitSuite("R4's kit over dev[0..1000) with every fight won", devSeeds(1000), wonRun, ["expert", "deferrer", "every-elite"], true, 1_200_000);
