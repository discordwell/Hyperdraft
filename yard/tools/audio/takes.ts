// `node tools/audio/takes.ts --game <id>` (from yard/): of every sound of a game whose takes are not equally loud, how many
// throws of its dice to leave out before it is drawn (the game's audio/patches.ts `THROWS`) so that they are.
//
// A take is levelled by its peak, so one whose grains happen to fall on each other is made softer as a whole: a sound came
// 5 dB softer one time in three. A game's audio test holds its takes to `EVEN` by `takesApart`.

import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Patch } from "../../packages/client/tools/audio/patches.ts";
import { renderPatch } from "../../packages/client/tools/audio/render-sfx.ts";
import { gameArg, readManifest } from "../../packages/core/node/manifest.ts";
import { loudest } from "./session.ts";

/** How far apart the takes of a sound may be in loudness, dB. */
export const EVEN = 1.5;

/** How far apart the takes of a sound are. */
export async function takesApart(id: string, p: Patch): Promise<number> {
  const loud: number[] = [];
  for (let v = 0; v < p.variants; v++) loud.push(loudest([await renderPatch(id, p, v, -10)]));
  return Math.max(...loud) - Math.min(...loud);
}

/** A sound drawn with its first `n` throws of the dice left out. */
export const thrown = (p: Patch, n: number): Patch => (n === 0 ? p : { ...p, draw: (s) => (Array.from({ length: n }, () => s.rng()), p.draw(s)) });

if (import.meta.filename === process.argv[1]) {
  const game = readManifest(gameArg(process.argv.slice(2)));
  const { DRAWN } = (await import(pathToFileURL(join(process.cwd(), "games", game.id, "audio", "patches.ts")).href)) as { readonly DRAWN: Readonly<Record<string, Patch>> };
  const throws: string[] = [];
  for (const [id, p] of Object.entries(DRAWN)) {
    let n = 0;
    while (n < 60 && (await takesApart(id, thrown(p, n))) > (n === 0 ? EVEN : EVEN - 0.3)) n++;
    if (n > 0) throws.push(n === 60 ? `// ${id}: no throw does` : `${JSON.stringify(id)}: ${n}`);
  }
  console.log(`{ ${throws.join(", ")} }`);
}
