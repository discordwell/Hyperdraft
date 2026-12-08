// A loader hook for game-arg.soak.test.ts: started with `node --import <this file>`, it fails any import whose URL holds
// one of the comma-separated folders in YARD_GAME_TRAP, on the main thread and on every worker thread (a worker inherits
// the --import). So a command told `--game probe` that loads another game's pack anywhere fails, naming the pack.

import { registerHooks } from "node:module";
import { isMainThread } from "node:worker_threads";

const banned = (process.env["YARD_GAME_TRAP"] ?? "").split(",").filter((s) => s !== "");

registerHooks({
  resolve(specifier, context, next) {
    const r = next(specifier, context);
    for (const b of banned) if (r.url.includes(b)) throw new Error(`game trap (${isMainThread ? "main thread" : "a worker"}): loaded ${r.url}`);
    return r;
  },
});
