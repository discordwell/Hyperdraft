// `node harness/run/first-pages.ts --game <id> --out <file>`: a game's first pages, every card kind drawn in the first
// place at one size, in a process of their own for `pnpm yard playable` (playable.ts), which stops it at its time limit.
// It writes the pages that failed and how many it drew, with the lines of advice that read the same game and client
// (page-advice.ts), or what threw before a page was drawn, and exits 0.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readManifest } from "../../packages/core/node/manifest.ts";
import type { RenderFault, SweepFn, SweepOut } from "../../packages/shell/node/sweep-types.ts";
import type { GameClient, GameShape } from "../../packages/shell/src/game.ts";
import { thrown } from "../../packages/sim/bin/walk-run.ts";
import { loadGame } from "./load-game.ts";
import { type CreditsShown, pageAdvice } from "./page-advice.ts";
import type { Fault } from "./playable.ts";

export type FirstPages = { readonly pages: number; readonly kinds: number; readonly failed: readonly RenderFault[]; readonly threw: string | null; readonly advice: readonly Fault[] };

const node = (file: string): string => fileURLToPath(new URL(`../../packages/shell/node/${file}`, import.meta.url));

async function firstPages(gameId: string): Promise<{ readonly swept: SweepOut; readonly advice: readonly Fault[] }> {
  // The shell's loader imports vite. It loads the client, the sweep and the credits page in one module graph: one React for all.
  const { loadClientWith } = await import("../../packages/shell/node/load.ts");
  const m = readManifest(gameId);
  type Client = GameClient<GameShape>;
  const r = await loadClientWith<{ readonly sweep: SweepFn }, Client, { readonly creditsMarkup: (client: Client) => CreditsShown }>(m, node("sweep.tsx"), node("credits-page.tsx"));
  const game = await loadGame(gameId);
  const swept = r.other.sweep(r.client, game, { drawOnly: true });
  // Advice that cannot be read is a line of its own, never a page that failed.
  const advice = await Promise.resolve()
    .then(() => pageAdvice(m, game, r.client, r.also!.creditsMarkup(r.client)))
    .catch((e: unknown) => [{ code: "page.advice", path: m.client!, message: `its words, credits and sound could not be read: ${thrown(e)}` }]);
  return { swept, advice };
}

if (import.meta.main) {
  const at = (k: string): string => process.argv[process.argv.indexOf(k) + 1]!;
  let out: FirstPages;
  try {
    const { swept, advice } = await firstPages(at("--game"));
    out = { pages: swept.pages, kinds: swept.kinds, failed: swept.renders, threw: null, advice };
  } catch (e) {
    out = { pages: 0, kinds: 0, failed: [], threw: thrown(e), advice: [] };
  }
  writeFileSync(at("--out"), `${JSON.stringify(out)}\n`);
  process.exit(0);
}
