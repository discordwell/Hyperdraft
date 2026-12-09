// What the wiring check's plants start from: the game's own encounters, each with a frame tagged for it, as a wired
// client records them. A plant takes one thing away.

import type { Ctx, Game } from "../../checks/types.ts";
import type { Wiring } from "../../checks/screen/wired.check.ts";

/** Every encounter of the game, by act, each with one frame tagged `case:<id>`. */
export function framesOf(game: Game): Wiring["frames"] {
  return Object.values(game.content.cases)
    .sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((c) => ({ id: `encounter-${c.id}`, tags: ["page:fight", `case:${c.id}`] }));
}

/** The first encounter of the first act. */
export function firstCase(game: Game): string {
  const c = Object.values(game.content.cases).filter((x) => x.act === 1).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0];
  if (c === undefined) throw new Error("the game has no encounter in its first act to plant on");
  return c.id;
}

/** The game a plant is made on: the one given, or, given none (a screen plant run with no game), the context's game. */
export async function gameOf(game: Game, ctx: Ctx): Promise<Game> {
  if (typeof game === "object" && game !== null && "content" in game) return game;
  const { loadGame } = await import("../../cmd/check.ts");
  return loadGame(ctx.gameId);
}
