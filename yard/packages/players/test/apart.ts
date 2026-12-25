// What a session keeps out of its player's folder (src/kept.ts) goes to a test's own folder, not to this person's.

import { afterAll, beforeAll } from "vitest";
import { testDir } from "../../tmp/src/test.ts";

export function keepApart(): void {
  const was = process.env["YARD_SESSIONS"];
  beforeAll(() => void (process.env["YARD_SESSIONS"] = testDir("yard-kept-")));
  afterAll(() => {
    if (was === undefined) delete process.env["YARD_SESSIONS"];
    else process.env["YARD_SESSIONS"] = was;
  });
}
