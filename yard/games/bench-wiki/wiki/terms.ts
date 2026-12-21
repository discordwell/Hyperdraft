// The bench's terms (the shell's in-game wiki fixture; packages/wiki/src/registry.ts): the scaffold pack's Block and
// Drunk as its registry writes them, a Draw keyword its cards say, and a planted Guard, a word that stands only inside a
// thing's name ("Scaffold Guard"), which a name read first keeps unmarked. `names`: the pack's things, read before any
// term (registry.ts `thingNames`).
//
// And a walk three explanations deep (the kit's GRAMMAR.md rule 3): the trophy the fight's bar holds (client/index.tsx
// `BELL`) says Steady, Steady's short says Block, and Block's says Steady again, which on the third level is marked and
// opens nothing more.

import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import { terms as scaffold } from "../../../harness/scaffold/wiki/terms.ts";
import { game } from "../../../harness/scaffold/content/index.ts";

export const terms: GameTerms = {
  game: "bench-wiki",
  names: thingNames(game),
  terms: [
    // Block as the scaffold writes it, its short naming Steady: a word on the walk's third level.
    ...scaffold.terms.map((t) => (t.id === "block" ? { ...t, short: "Taken off a hit before health. Steady brings more of it." } : t)),
    {
      id: "steady",
      name: "Steady",
      kind: "keyword",
      forms: ["Steady"],
      short: "Your first card each turn gains 2 Block.",
      page: ["Steady comes from the Bench Bell.", "Your first card each turn gains 2 Block."],
      rules: [],
      makes: [],
      reads: [],
    },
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
