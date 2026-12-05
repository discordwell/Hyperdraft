// `pnpm full`: integration, neither loop (BRIEF 5.6, the owner: "We'll do the full integration test once at the very
// end"). Whole runs clicked through a real browser and the independent looks that play the game in one. Run once
// before a review stop, never in a loop. Owned by the graphics side (README.md).
//
// Today it is the browser suite exactly as `pnpm client:e2e` runs it (build the client, then every e2e spec), its
// arguments and environment passed through (YARD_ART_OUT, YARD_E2E_PORT, YARD_E2E_SKIN, a spec's name).

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const yard = fileURLToPath(new URL("..", import.meta.url));
const r = spawnSync("pnpm", ["client:e2e", ...process.argv.slice(2)], { cwd: yard, stdio: "inherit" });
process.exit(r.status ?? 1);
