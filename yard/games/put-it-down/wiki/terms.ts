// The words RULES lists, each marked wherever a card or a page says it.

import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { BUMP } from "../fight/door.ts";

const word = (id: string, name: string, forms: readonly string[], short: string, ...page: readonly string[]): GameTerm => ({ id, name, kind: "keyword", forms, short, page: [short, ...page], rules: [], makes: [], reads: [] });

export const terms: GameTerms = {
  game: "put-it-down",
  terms: [
    word("beside", "Beside you", ["beside you"], "On one of the four squares that touch yours.", "Corners do not count."),
    word("push", "Push", ["[Pp]ush"], `Moves it that many squares away from you. Into a wall or a body it stops and takes ${BUMP}.`, `The body it is pushed into takes ${BUMP} too.`, "Into a hole it falls, and is gone.", "What it meant to do goes with it: it strikes from where it then stands."),
    word("pull", "Pull", ["[Pp]ull"], "Moves it that many squares towards you.", "It stops beside you."),
    word("hole", "Hole", ["[Hh]oles?"], "Nobody walks into one. What is pushed in is gone.", "A foe too heavy to push never falls."),
    word("energy", "Energy", ["energy"], "Pays for the cards you play. It comes back each turn."),
    word("upgrade", "Upgrade", ["[Uu]pgrades?"], "Makes one card better, for good. Its name gets a +."),
    word("artifact", "Artifact", ["[Aa]rtifacts?"], "Works from the moment you have it to the end of the run."),
  ],
};
