// The globalSetup entry of every vitest config in yard/: the backstop. The run's workers, and every process they start,
// write each folder makeDir gives them to this run's ledger; when the run ends, the folders it lists are removed, and
// only those: other runs and jobs share the temp folder. It ends at its teardown, or at its process's end when the run
// is stopped before it (vitest exits on SIGINT and SIGTERM without a teardown).

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { LEDGER_ENV, atEnd, makeDir, removeDir } from "./index.ts";

export default function setup(): () => void {
  const home = makeDir("yard-tmp-ledger-");
  const ledger = join(home, "made");
  writeFileSync(ledger, "");
  const outer = process.env[LEDGER_ENV];
  process.env[LEDGER_ENV] = outer === undefined || outer === "" ? ledger : `${outer}${delimiter}${ledger}`;
  const end = (): void => {
    if (!existsSync(ledger)) return;
    for (const dir of new Set(readFileSync(ledger, "utf8").split("\n"))) if (dir !== "") removeDir(dir);
    removeDir(home);
    if (outer === undefined) delete process.env[LEDGER_ENV];
    else process.env[LEDGER_ENV] = outer;
  };
  atEnd(end);
  return end;
}
