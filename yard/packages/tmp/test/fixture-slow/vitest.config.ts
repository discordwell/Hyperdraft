// slow.test.ts runs this in a vitest of its own: what ran out of time and what is wrong, in one run. The shared setup is named
// once and the tests stand in a project, as in yard/vitest.config.ts.

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "../../src/vitest.ts";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({ test: { root, globalSetup: tmpTest.globalSetup, projects: [{ test: { name: "one", root, setupFiles: tmpTest.setupFiles, include: ["*.fixture.ts"] } }] } });
