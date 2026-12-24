// The aim fixture's terms (the explanation grammar's fixture; packages/wiki/src/registry.ts): the scaffold's, and Damage,
// a word the cards with a target say ("Deal 6 damage."), so a word stands inside a hand card that is picked up and played
// on a foe (the kit's GRAMMAR.md rule 6: the word takes no click; the card is picked up, LN503).

import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import { terms as scaffold } from "../../../harness/scaffold/wiki/terms.ts";
import { game } from "../../../harness/scaffold/content/index.ts";

export { reading } from "../../../harness/scaffold/wiki/terms.ts";

export const terms: GameTerms = {
  game: "bench-aim",
  names: thingNames(game),
  terms: [
    ...scaffold.terms,
    {
      id: "damage",
      name: "Damage",
      kind: "keyword",
      forms: ["damage"],
      short: "What a hit takes: Block first, then health.",
      page: ["A hit's damage takes Block first, then health."],
      rules: [],
      makes: [],
      reads: [],
    },
  ],
};
