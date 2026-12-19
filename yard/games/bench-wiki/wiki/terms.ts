// The bench's terms (the shell's in-game wiki fixture; packages/wiki/src/registry.ts): the scaffold pack's Block and
// Drunk as its registry writes them, a Draw keyword its cards say, and a planted Guard, a word that stands only inside a
// thing's name ("Scaffold Guard"), which a name read first keeps unmarked. `names`: the pack's things, read before any
// term (registry.ts `thingNames`).

import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import { terms as scaffold } from "../../../harness/scaffold/wiki/terms.ts";
import { game } from "../../../harness/scaffold/content/index.ts";

export const terms: GameTerms = {
  game: "bench-wiki",
  names: thingNames(game),
  terms: [
    ...scaffold.terms,
    {
      id: "draw",
      name: "Draw",
      kind: "keyword",
      forms: ["draw", "draws"],
      short: "Take cards from the top of your pile into your hand.",
      page: ["Draw 2 takes the top two cards of your pile into your hand.", "An empty pile is the discard shuffled."],
      rules: [],
      makes: [],
      reads: [],
    },
    {
      id: "guard",
      name: "Guard",
      kind: "keyword",
      short: "A word no card says alone: it stands only in a card's name, which is never marked.",
      page: ["Scaffold Guard is a card's name: the word Guard in it is no term."],
      rules: [],
      makes: [],
      reads: [],
    },
  ],
};
