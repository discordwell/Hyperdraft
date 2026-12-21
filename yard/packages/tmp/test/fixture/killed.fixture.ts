// A process killed outright, which no hook of its own removes after: only the run's ledger does.

import { spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { expect, it } from "vitest";

const INDEX = new URL("../../src/index.ts", import.meta.url).href;

it("starts a process that is killed outright", () => {
  const killed = spawnSync(process.execPath, ["--input-type=module", "-e", `import { tempDir } from ${JSON.stringify(INDEX)}; console.log(tempDir("yard-tmp-killed-")); process.kill(process.pid, "SIGKILL");`], { encoding: "utf8" });
  expect(killed.signal).toBe("SIGKILL");
  appendFileSync(process.env["TMP_FIXTURE_OUT"]!, `killed ${killed.stdout}`);
});
