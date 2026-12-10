// The map's fixture pack: the scaffold's pack (harness/scaffold/content/index.ts), travelled on a map of branching paths
// in place of the lead board (packages/core/src/run/map.ts). It is the worked example of what a game declares to use the
// map: the content's `map`, the game's own kinds of stop with their words and weights, and nothing else. A second plain
// fight joins the scaffold's three cases, so a map deals more than one. Every key keeps the scaffold's mark
// (harness/scaffold/mark.ts), so no check mistakes it for a game's content.

import type { CaseDef, Content, Game, MapRules } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../harness/scaffold/content/index.ts";

export { SCAFFOLD_NAME, SCAFFOLD_PREFIX, scaffold } from "../../../harness/scaffold/content/index.ts";

/** The game's kinds of stop, in its own words: a fight, a harder fight, a rest, a shop and a study. */
export const MAP: MapRules = {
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

const first = scaffold.content.cases[caseId(`${SCAFFOLD_PREFIX}first`)]!;
const brawl: CaseDef = { ...first, id: caseId(`${SCAFFOLD_PREFIX}brawl`), name: "Scaffold Brawl", place: { ...first.place, plate: `bg/case/${SCAFFOLD_PREFIX}brawl` } };

const content: Content = { ...scaffold.content, cases: { ...scaffold.content.cases, [brawl.id]: brawl }, map: MAP };

/** The game, as the manifest's `pack.export` names it. */
export const game: Game = { ...scaffold, content };
