// A test file that starts worker processes calls this once: it gets a worker-lock folder of its own (packages/lock), so
// its short runs never wait for the machine's slots, and the variables go back as they were when the file ends.

import { afterAll, beforeAll, vi } from "vitest";
import { testDir } from "../../tmp/src/test.ts";

export function ownLock(): void {
  const dir = testDir("yard-test-lock-");
  beforeAll(() => {
    vi.stubEnv("YARD_LOCK_DIR", dir);
    vi.stubEnv("YARD_LOCK_COVER", undefined);
    vi.stubEnv("YARD_LOCK_KIND", undefined);
  });
  afterAll(() => vi.unstubAllEnvs());
}
