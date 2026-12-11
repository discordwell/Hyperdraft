// The map rules a map plant breaks: the game's own, or, for a game whose run has none, a map of the scaffold's kinds over
// the game's own cases (a fight, a harder fight, a rest, a shop and a study), so a plant breaks a map whatever game it
// is given.

import type { Game, MapRules } from "../../../packages/core/src/index.ts";

export const SOUND_MAP: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5 },
    elite: { does: { does: "fight", tier: "elite" }, word: "Elite fight", weight: 2 },
    rest: { does: { does: "rest" }, word: "Rest", weight: 2 },
    shop: { does: { does: "fence" }, word: "Shop", weight: 1 },
    study: { does: { does: "study" }, word: "Study", weight: 1 },
  },
  last: { word: "Last fight" },
  rows: 6,
  width: [2, 4],
};

/** The game with its map rules changed by `change`. */
export const withMap = (game: Game, change: (rules: MapRules) => MapRules): Game => ({ ...game, content: { ...game.content, map: change(game.content.map ?? SOUND_MAP) } });
