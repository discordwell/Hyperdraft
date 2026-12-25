// The `client` project's setup file (vitest.config.ts), read again before each of its test files. They share a worker, and the
// page asks for parts of itself without waiting for them: the sounds with the first press, a drawer's words. One still on its
// way as a file ends is refused, and the next file, asking for the same just then, was refused with it: `audio/heard` did not
// load behind `encounter/first-lift` in one run of four (25 December 2026). So a file is over when all it asked for is here.

import { afterAll, vi } from "vitest";

afterAll(() => vi.dynamicImportSettled());
