// What every vitest config in yard/ gives its `test`: testDir's folders go when their file ends (setup.ts), and what a
// killed process of the run left, when the run ends (global.ts). A config with setup files of its own lists these first. And
// a failure that only ran out of time is told from one that is wrong (slow.ts).

import { fileURLToPath } from "node:url";

const at = (f: string): string => fileURLToPath(new URL(f, import.meta.url));

export const tmpTest = { setupFiles: [at("./setup.ts")], globalSetup: [at("./global.ts"), at("./slow.ts")] };
