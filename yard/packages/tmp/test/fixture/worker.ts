// tmp.test.ts's worker thread: test code run outside a test file makes a folder and says where.

import { parentPort } from "node:worker_threads";
import { testDir } from "../../src/test.ts";

parentPort!.postMessage(testDir("yard-tmp-worker-"));
