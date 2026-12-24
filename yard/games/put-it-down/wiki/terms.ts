// The words RULES lists, each marked wherever a card or a page says it.

import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { OWN, TIRE, TOP } from "../fight/beam.ts";

const word = (id: string, name: string, forms: readonly string[], short: string, ...page: readonly string[]): GameTerm => ({ id, name, kind: "keyword", forms, short, page: [short, ...page], rules: [], makes: [], reads: [] });

export const terms: GameTerms = {
  game: "put-it-down",
  terms: [
    word("end", "End", ["end up", "end down", "[Bb]oth ends"], "He holds the left end, she the right one.", "Once a turn you tip the piano by hand: the low end goes down 1, and the other comes up by the strength that is not needed to carry whoever stands there, 3 at most.", "When the turn ends they hold it level again."),
    word("strength", "Strength", ["strength"], "What he and she can carry: he 5, she 4, every turn.", "No key and no tip uses it up. What is not needed to carry whoever stands at an end lifts that end when the piano is tipped.", "Keys are paid with the black keys beside the hand: 2 of his and 2 of hers each turn."),
    word("rung", "Rung", ["[Rr]ungs?"], "Your health. Each square of weight without a dot to carry it breaks one when the turn ends.", "What one of them has no rung left for, the other pays. When none is left the piano is put down, and the run is lost.", "A broken rung stays broken until you rest where nobody is home, or eat something."),
    word("weight", "Weight", ["[Ww]eighs?", "[Cc]arr(?:y|ies)"], "When the turn ends, each weight on an end needs one strength there to carry it. One that nobody carries breaks a rung.", `The piano itself weighs ${OWN} on each end, and 1 more every ${TIRE} turns. Whoever sits in the middle weighs on neither end.`),
    word("slide", "Slide", ["[Ss]lides?"], "Whoever can't hold on at a slope slides to the low end, until somebody or nothing stops him.", "Each place he slides takes off as much as the piano slopes: 7 places at a slope of 4 take 28. If he runs into somebody, that one loses as much, and lets go.", "Off the end he falls on whoever stands nearest there, who loses as much too. When the turn ends he gets on again at that end."),
    word("slope", "Slope", ["[Ss]lopes?"], "How many rungs one end hangs higher than the other.", "The number beside the slope over each head is the slope from which he slides: 1 for the boy, 2 for most, 3 for the widow, the caretaker and the sailor, 4 for the man off the night shift."),
    word("hit", "Hit", ["is hit"], "Run into on the lid, or fallen on beside it."),
    word("tips", "Tips over", ["tips it over", "tips over"], "It slopes the other way than it last did."),
    word("stays", "From now on", ["[Ff]rom now on"], "Played once, it holds for the whole fight, and the key does not come back."),
    word("want", "Want", ["wants? it"], "How much one wants it put down. At 0 he goes home."),
    word("level", "Level", ["level"], "Both ends hang equally high. Nothing slides.", "A key that asks for it at the turn's end looks when everything else is done."),
    word("crate", "Crate", ["[Cc]rates?"], "Weighs 1 when the turn ends, and rolls at any slope: through everybody in its way. Each of them loses 10 and the way it came, and lets go. Off the end it is gone."),
    word("tune", "Tune", ["[Tt]uned?"], "Makes one key better, for the rest of the run. A tuning fork stands on it."),
    word("lid", "Thing on the lid", ["[Tt]hings? to take up", "[Tt]hings? on the lid"], "What people give you to take up stands in the middle of the lid until the run is over. It helps, and it weighs on neither end."),
  ],
  // What a player may call them who comes from another game: the ask finds the page, and nothing here says the word.
  asks: { "t:tune": ["upgrade", "upgraded", "improve"], "t:rung": ["health", "life", "hearts", "hp"], "t:lid": ["artifact", "relic"], "u:key": ["card", "cards", "cost"] },
};
