// tmp.test.ts's test file for a run stopped while it runs: it makes its folders, says where, and waits to be stopped.

import { appendFileSync } from "node:fs";
import { it } from "vitest";
import { testDir } from "../../src/test.ts";

const top = testDir("yard-tmp-top-");

it("waits to be stopped", async () => {
  appendFileSync(process.env["TMP_FIXTURE_OUT"]!, `${top}\n${testDir("yard-tmp-test-")}\n${process.pid}\n`);
  await new Promise(() => {});
}, 600_000);
