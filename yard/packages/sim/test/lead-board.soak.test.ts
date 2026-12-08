// Rule 149's lead board (lead-board.suite.ts) over 40 whole greedy runs. The slow tier: about 15 s. Until L1
// (2026-12-07) this was lead-board.test.ts, in `pnpm game`, which now holds the same checks over 6 runs.

import { leadBoardSuite } from "./lead-board.suite.ts";

leadBoardSuite("rule 149 over whole runs", 40);
