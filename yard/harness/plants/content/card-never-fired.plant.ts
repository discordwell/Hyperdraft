// A card no player fires (P6: "a card is done when a player fires it in play, not when its effect is correct"): the
// game's fire census, read on its content as it stands, finds its first card never played in whole runs, and the plan
// says nothing of why. `content.fire-census` must fail it. `censusRoot(..., [])` is the same census with every card fired.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Game } from "../../../packages/core/src/index.ts";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";
import { censusPath } from "../../checks/content/fire-census.check.ts";

/** A runs folder whose census of the game found these cards never played; it returns the runs folder. */
export function censusRoot(root: string, game: Game, gameId: string, plant: string, never: readonly string[]): string {
  const runs = join(root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const cards = Object.keys(game.content.cards).filter((id) => !never.includes(id));
  const census = { runs: 300, t2Runs: 500, contentHash: contentHash(game.content), coverage: { played: Object.fromEntries(cards.map((id) => [id, 12])), held: {}, triggered: {} }, report: { cardsNeverPlayed: never, relicsNeverFired: [], habitsNeverFired: [] }, problems: [] };
  const file = censusPath(runs, gameId);
  mkdirSync(join(runs, gameId, "lab"), { recursive: true });
  writeFileSync(file, JSON.stringify(census));
  return runs;
}

const plant: Plant = {
  id: "content.card-never-fired",
  rows: ["P6"],
  what: "the fire census of the game as it stands finds its first card never played, and the plan says nothing of why",
  async make(game, ctx) {
    const first = Object.values(game.content.cards).find((d) => d.type !== "junk")!.id;
    return { game, ctx: { ...ctx, runs: censusRoot(ctx.root, game, ctx.gameId, plant.id, [first]), plant: plant.id } };
  },
};

export default plant;
