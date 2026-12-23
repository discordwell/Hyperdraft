// The words of the rules, each with one meaning, for the shell to find and to explain (packages/wiki/src/registry.ts):
// those of the game's one table of words, play/grid/names/shadow.json. The client bundles this file.

import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import given from "../play/grid/names/shadow.json" with { type: "json" };

export const terms: GameTerms = {
  game: "broadside",
  names: [...Object.values(given.cards), ...Object.values(given.parts), ...Object.values(given.foes)].map((x) => x.name),
  terms: given.words.map(({ name, means }) => ({ id: name.replaceAll(" ", "-"), name, kind: "keyword" as const, forms: [`${name}s?`], short: means, page: [means], rules: [], makes: [], reads: [] })),
};
