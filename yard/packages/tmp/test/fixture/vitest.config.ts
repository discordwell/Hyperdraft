// tmp.test.ts runs this in a vitest of its own: the *.fixture.ts files one after the other in one worker, or with
// TMP_FIXTURE_STOP=1 the run it stops; TMP_FIXTURE_LEDGER=1 adds the run's ledger (global.ts).

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const src = (f: string): string => fileURLToPath(new URL(`../../src/${f}`, import.meta.url));

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: process.env["TMP_FIXTURE_STOP"] === "1" ? ["*.stop.ts"] : ["*.fixture.ts"],
    isolate: false,
    fileParallelism: false,
    maxWorkers: 1,
    setupFiles: [src("setup.ts")],
    globalSetup: process.env["TMP_FIXTURE_LEDGER"] === "1" ? [src("global.ts")] : [],
  },
});
