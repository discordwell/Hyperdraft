// The page checks' plants (harness/checks/page/): a root whose manifest names a planted page of the frame fixture
// (games/stub-frame/client/planted/), or the client template on a planted pack. The check reads the game's manifest
// under its root (checks/page/pages.ts `manifestUnder`), so it draws the planted page as it would the game's own.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Ctx } from "../../checks/types.ts";

/** The fixture the plants draw: the client template's game on the scaffold's pack, dressed as a video. */
export const FIXTURE = "stub-frame";

/** A root for `plant` under the check's own, whose manifest of the fixture names `client` and `pack` (paths from the repository's root). */
export function plantedRoot(ctx: Ctx, plant: string, client: string, pack = "yard/harness/scaffold/content/index.ts"): Ctx {
  const root = join(ctx.root, "loops", ".cache", "plants", plant);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(join(root, "games", FIXTURE), { recursive: true });
  const manifest = { id: FIXTURE, title: "Stub, dressed", hook: "The scaffold's pack, dressed as a video.", pack: { module: pack, export: "game" }, client };
  writeFileSync(join(root, "games", FIXTURE, "game.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  return { ...ctx, root, gameId: FIXTURE, plant };
}
