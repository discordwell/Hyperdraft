// The words RULES lists, each marked wherever a card or a page says it.

import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { OWN, TIRE, TOP } from "../fight/beam.ts";

const word = (id: string, name: string, forms: readonly string[], short: string, ...page: readonly string[]): GameTerm => ({ id, name, kind: "keyword", forms, short, page: [short, ...page], rules: [], makes: [], reads: [] });

export const terms: GameTerms = {
  game: "put-it-down",
  terms: [
    word("end", "End", ["end up", "end down", "[Bb]oth ends"], "He holds the left end, she the right one.", "Letting an end down costs nothing. Lifting it costs its holder 1 strength a step.", "An end that touches the floor is put down, and the run is over."),
    word("strength", "Strength", ["strength"], "His pays for his keys and for lifting his end, hers for hers.", "What is left at the end of the turn holds the weight on that end. It comes back each turn.", "A key that comes back into the hand in the turn in which it was played costs 1 more for each time it was played this turn."),
    word("rung", "Rung", ["[Rr]ungs?"], `Each end has a ladder of ${TOP}: that high it can still be lifted.`, "A weight that nobody holds breaks the top one. It stays broken until you put the piano down where nobody is home, or eat something.", "The heart counts the rungs of both ladders."),
    word("weight", "Weight", ["[Ww]eighs?", "[Hh]olds?"], "Each weight on an end needs one strength left to hold it. One that nobody holds sinks that end by 1, and it can't be lifted that high again.", `The piano itself weighs ${OWN} on each end, and 1 more every ${TIRE} turns.`),
    word("slide", "Slide", ["[Ss]lides?"], "Whoever can't hold on at a slope slides to the low end, until somebody or nothing stops him.", "Each place he slides takes off as much as the piano slopes: 7 places at a slope of 4 take 28. If he runs into somebody, that one loses as much, and lets go.", "Off the end he falls on whoever stands nearest there, who loses as much too. Then he gets on again at that end, unless it slopes too steeply: then he hangs from it, and his weight with him."),
    word("slope", "Slope", ["[Ss]lopes?"], "How many rungs one end hangs higher than the other.", "Most people hold on at a slope of 1. The boy and the crates don't, and the widow, the caretaker and the sailor hold on at 2."),
    word("hit", "Hit", ["is hit"], "Run into on the lid, or fallen on beside it."),
    word("tips", "Tips over", ["tips it over", "tips over"], "It slopes the other way than it last did."),
    word("stays", "From now on", ["[Ff]rom now on"], "Played once, it holds for the whole fight, and the key does not come back."),
    word("want", "Want", ["wants? it"], "How much one wants it put down. At 0 he goes home."),
    word("level", "Level", ["level"], "Both ends hang equally high. Nothing slides.", "A key that asks for it at the turn's end looks when everything else is done; Quiet Now looks first."),
    word("crate", "Crate", ["[Cc]rates?"], "Weighs 1 and slides at any slope. It wants nothing."),
    word("tune", "Tune", ["[Tt]uned?"], "Makes one key better, for the rest of the run. A tuning fork stands on it."),
    word("lid", "Thing on the lid", ["[Tt]hings? to take up", "[Tt]hings? on the lid"], "What people give you to take up stands in the middle of the lid until the run is over. It helps, and it weighs on neither end."),
  ],
  // What a player may call them who comes from another game: the ask finds the page, and nothing here says the word.
  asks: { "t:tune": ["upgrade", "upgraded", "improve"], "t:rung": ["health", "life", "hearts", "hp"], "t:lid": ["artifact", "relic"], "u:key": ["card", "cards", "cost"] },
};
