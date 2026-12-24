// The `game` project's setup file (vitest.config.ts; L1, 2026-12-07). That project runs its files without isolation:
// a worker evaluates the engine, the content and the sim once and runs file after file in one process. So a file that
// leaves the process changed hands the change to the next file in that worker, which passes alone and fails, or
// quietly runs differently, beside it. The lock's tests did: they left YARD_LOCK_DIR on a folder they had removed and
// YARD_LOCK_COVER deleted, so a pool in a later file would have taken its slots from that folder instead of the
// machine's lock. This file is evaluated again before each test file; its last hook fails the file that changed the
// environment or the working folder without putting it back, and one that left the comparison of L62 off (core's
// compareRiskWrites): the search for endless turns did, and beast's test of that rule was red after it (2026-12-23).

import { afterAll } from "vitest";
import { compareRiskWrites, comparesRiskWrites } from "../packages/core/src/index.ts";

const env: Readonly<Record<string, string | undefined>> = { ...process.env };
const cwd = process.cwd();

afterAll(() => {
  const keys = new Set([...Object.keys(env), ...Object.keys(process.env)]);
  const changed = [...keys].filter((k) => env[k] !== process.env[k]).sort();
  const moved = process.cwd() !== cwd;
  const uncompared = !comparesRiskWrites();
  // On again, so that this file alone is told of it.
  compareRiskWrites(true);
  if (changed.length === 0 && !moved && !uncompared) return;
  const what = [...(changed.length > 0 ? [`process.env (${changed.join(", ")})`] : []), ...(moved ? [`the working folder (${cwd} to ${process.cwd()})`] : []), ...(uncompared ? ["the L62 comparison (compareRiskWrites; `uncompared` puts it back by itself)"] : [])];
  throw new Error(
    `this file left ${what.join(" and ")} changed. The game project's files share a worker (vitest.config.ts), so put it back in afterEach or afterAll, as loops/steps.test.ts does, or mock the module that reads it (a file with vi.mock runs isolated)`,
  );
});
