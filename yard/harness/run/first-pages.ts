// `node harness/run/first-pages.ts --game <id> --out <file>`: a game's first pages, every card kind drawn in the first
// place at one size, in a process of their own for `pnpm yard playable` (playable.ts), which stops it at its time limit.
// It writes the pages that failed and how many it drew, or what threw before a page was drawn, and exits 0.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readManifest } from "../../packages/core/node/manifest.ts";
import type { RenderFault, SweepFn, SweepOut } from "../../packages/shell/node/sweep-types.ts";
import type { GameClient, GameShape } from "../../packages/shell/src/game.ts";
import { thrown } from "../../packages/sim/bin/walk-run.ts";
import { loadGame } from "./load-game.ts";

export type FirstPages = { readonly pages: number; readonly kinds: number; readonly failed: readonly RenderFault[]; readonly threw: string | null };

async function firstPages(gameId: string): Promise<SweepOut> {
  // The shell's loader imports vite. It loads the client and the sweep in one module graph: one React for both.
  const { loadClientWith } = await import("../../packages/shell/node/load.ts");
  const r = await loadClientWith<{ readonly sweep: SweepFn }, GameClient<GameShape>>(readManifest(gameId), fileURLToPath(new URL("../../packages/shell/node/sweep.tsx", import.meta.url)));
  return r.other.sweep(r.client, await loadGame(gameId), {});
}

if (import.meta.main) {
  const at = (k: string): string => process.argv[process.argv.indexOf(k) + 1]!;
  let out: FirstPages;
  try {
    const o = await firstPages(at("--game"));
    out = { pages: o.pages, kinds: o.kinds, failed: o.renders, threw: null };
  } catch (e) {
    out = { pages: 0, kinds: 0, failed: [], threw: thrown(e) };
  }
  writeFileSync(at("--out"), `${JSON.stringify(out)}\n`);
  process.exit(0);
}
