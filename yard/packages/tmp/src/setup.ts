// The setupFiles entry of every vitest config in yard/: vitest evaluates it again before each test file.

import { armTestFile } from "./test.ts";

armTestFile();
