// A game's pages as the generated sweep draws them (sweep.tsx; WHY.md asks 7, 8 and 9): every card
// kind of the pack, in every place it names, in hand, laid or played, and offered, through the shell's own Page over the
// game's own client, loaded in Node as the build loads it. The page checks read it: `page.says-true`,
// `page.every-card-renders` and `page.look-alike`. One sweep a process for a game, however many of them a gate runs.
//
// The client is the one the game's manifest names under the check's root (`<root>/games/<id>/game.json`), so a plant
// hands a check a root whose manifest names a planted page (a fixture's page that keeps its own rule), as the screen
// checks' plants hand them planted facts.

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { clientOf, parseManifest, readManifest } from "../../../packages/core/node/manifest.ts";
import type { GameClient, GameShape } from "../../../packages/shell/src/game.ts";
import type { SweepFn, SweepOut } from "./sweep-types.ts";
import type { Ctx, Game } from "../types.ts";

/** The repository's root, which every manifest's paths start from: yard/harness/checks/page -> four folders up. */
const REPO = resolve(import.meta.dirname, "../../../..");

/** The game's manifest under the check's root, or the repository's when the root holds none. */
export function manifestUnder(ctx: Pick<Ctx, "root" | "gameId">): Manifest {
  const file = join(ctx.root, "games", ctx.gameId, "game.json");
  if (!existsSync(file)) return readManifest(ctx.gameId);
  return parseManifest(JSON.parse(readFileSync(file, "utf8")), ctx.gameId, `yard/games/${ctx.gameId}/game.json`, REPO, (p) => existsSync(join(REPO, p)));
}

export type Pages = { readonly out: SweepOut; readonly client: string } | { readonly state: "blind"; readonly why: string };

const memo = new Map<string, Promise<Pages>>();

/** The sweep of the game's pages, or why there are none: no client yet, or one the shell does not draw. */
export function pagesOf(game: Game, ctx: Pick<Ctx, "root" | "gameId" | "plant">): Promise<Pages> {
  const m = manifestUnder(ctx);
  const key = `${JSON.stringify(m)}|${ctx.plant ?? ""}`;
  let p = memo.get(key);
  if (p === undefined) {
    p = (async (): Promise<Pages> => {
      const c = clientOf(m);
      if (c === null) return { state: "blind", why: `${m.id} has no client yet: yard/games/${m.id}/game.json names none, so no page of it is drawn` };
      if (c.kind !== "shell") return { state: "blind", why: `${m.id}'s client is its own app, not drawn by the shell, so the generated sweep does not reach it` };
      const { client, sweep } = await loadSweep(m);
      return { out: sweep(client, game, { whole: true }), client: c.module };
    })();
    memo.set(key, p);
  }
  return p;
}

/** The game's client and the sweep, in one module graph (the shell's node/load.ts `loadClientWith`): one React for both. */
async function loadSweep(m: Manifest): Promise<{ readonly client: GameClient<GameShape>; readonly sweep: SweepFn }> {
  // The shell's loader imports vite: only here, inside a run.
  const { loadClientWith } = await import("../../../packages/shell/node/load.ts");
  const r = await loadClientWith<{ readonly sweep: SweepFn }, GameClient<GameShape>>(m, join(import.meta.dirname, "sweep.tsx"));
  return { client: r.client, sweep: r.other.sweep };
}

/**
 * The pages a stage's end draws (harness/run/playable.ts): every card kind in the first place, at one size. Whether a page
 * throws or draws nothing is seen there; the check reads every place and size.
 */
export async function firstPages(gameId: string): Promise<SweepOut> {
  const { loadGame } = await import("../../cmd/check.ts");
  const m = readManifest(gameId);
  const { client, sweep } = await loadSweep(m);
  return sweep(client, await loadGame(gameId), {});
}

/** The sweep's reach, for a verdict's evidence. */
export const reachLine = (o: SweepOut): string => `${o.pages} pages: ${o.kinds} card kinds in ${o.places} places, each in hand, laid or played, and offered, at two sizes`;
