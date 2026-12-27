// The words RULES lists, each marked wherever a card or a page says it.

import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";

const word = (id: string, name: string, forms: readonly string[], short: string, ...page: readonly string[]): GameTerm => ({ id, name, kind: "keyword", forms, short, page: [short, ...page], rules: [], makes: [], reads: [] });

export const terms: GameTerms = {
  game: "make-them-work",
  terms: [
    word("hours", "Hours", ["hours?"], "What each of them still has free this week.", "They can't say no to work. Whoever has no hour left free works for you."),
    word("patience", "Patience", ["[Pp]atience"], "What they cost you.", "At 0 you give in, and the run is over."),
    word("shrug", "Shrug", ["[Ss]hrug(?:s|ging)?"], "Keeps that much of what they do off your patience, until your next turn."),
    word("energy", "Energy", ["energy"], "Pays for the cards you play. It comes back each turn."),
    word("underline", "Underline", ["[Uu]nderlined?"], "Makes that card better, for good. Its name gets a +."),
    word("list", "Your list", ["[Yy]our list"], "All the cards you have, a line each.", "New ones are written under the others in another pen. What you got rid of stays on it, crossed out."),
  ],
};
