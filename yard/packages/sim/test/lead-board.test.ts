// Rule 149's lead board (lead-board.suite.ts) over 6 whole greedy runs: `pnpm game`'s sample, over 1000 boards in
// about 3 s. The same checks over 40 runs are the slow tier's (lead-board.soak.test.ts; L1, 2026-12-07).

import { leadBoardSuite } from "./lead-board.suite.ts";

leadBoardSuite("rule 149 over 6 whole runs", 6);
