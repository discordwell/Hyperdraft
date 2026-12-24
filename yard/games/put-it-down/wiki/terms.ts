// The words RULES lists, each marked wherever a card or a page says it.

import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { BOX, BUMP, OWN, START, TIRE } from "../fight/beam.ts";

const word = (id: string, name: string, forms: readonly string[], short: string, ...page: readonly string[]): GameTerm => ({ id, name, kind: "keyword", forms, short, page: [short, ...page], rules: [], makes: [], reads: [] });

export const terms: GameTerms = {
  game: "put-it-down",
  terms: [
    word("end", "End", ["end up", "end down", "[Bb]oth ends"], "He holds the left end, she the right one.", `Pull one of them down as far as you like, ${START - 1} rungs at most. If somebody or a crate moves, that was your throw for this turn. If nothing moves it costs nothing: it hangs there, and you can pull on or put it back.`, "When the turn ends they lift it level again, and each rung it hung low asks one strength of whoever holds that end."),
    word("strength", "Strength", ["strength"], "What he and she can carry when the turn ends: he 6, she 5, every turn.", "It carries what stands at their end, and lifts that end back up, one for each rung it hangs low. No key uses it up.", "Keys are paid with the black keys beside the hand: 2 of his and 2 of hers each turn."),
    word("rung", "Rung", ["[Rr]ungs?"], "Your health. Each square of weight and each arrow without a dot breaks one when the turn ends.", "What one of them has no rung left for, the other pays. When none is left the piano is put down, and the run is lost.", "A broken rung stays broken until you rest where nobody is home, or eat something."),
    word("weight", "Weight", ["[Ww]eighs?", "[Cc]arr(?:y|ies)"], "When the turn ends, each weight on an end needs one strength there to carry it, and so does each rung it hangs low. One that nobody carries breaks a rung.", `The piano itself weighs ${OWN} on each end, and 1 more every ${TIRE} turns. Whoever has the middle seat weighs on neither end.`),
    word("middle", "The middle seat", ["[Mm]iddle seat"], "The fifth of the nine seats. Whoever has it weighs on neither end.", "Shove sends somebody 3 seats inwards: from where he sits as a fight begins that is the middle one. All nine are marked on the lid while you hold a key that moves somebody."),
    word("slide", "Slide", ["[Ss]lides?"], "Whoever can't hold on at a slope slides to the low end, until somebody or nothing stops him.", "Each place he slides takes off as much as the piano slopes: 7 places at a slope of 4 take 28. If he runs into somebody, that one loses as much, and lets go.", "Off the end he falls on whoever stands nearest there, who loses as much too. When the turn ends he gets on again at that end."),
    word("slope", "Slope", ["[Ss]lopes?"], "How many rungs one end hangs higher than the other.", "The dots beside the slope over each head say from which slope he slides: 1 for the boy, 2 for most, 3 for the widow, the caretaker and the sailor, 4 for the man off the night shift. They fill as the piano slopes, and while one is empty he holds on. The sailor holds on again above 4."),
    word("inwards", "Inwards", ["inwards"], "Away from the end he is nearer to. If somebody sits right before him, that one goes instead."),
    word("hit", "Hit", ["is hit", "a hit"], "Run into on the lid, or fallen on beside it. A crate hits whoever it rolls through, and whoever stands right beside it as it comes down."),
    word("stays", "From now on", ["[Ff]rom now on"], "Played once, it holds for the whole fight, and the key does not come back.", "Such a key lies in your first hand, besides those you draw. Some count the keys of your deck, and say what that comes to now."),
    word("want", "Want", ["wants? it"], "How much one wants it put down. At 0 he goes home."),
    word("crate", "Crate", ["[Cc]rates?"], `Where your key puts it, whoever stands right beside it loses ${BUMP}. It rolls at any slope, through everybody in its way: each loses ${BOX} and the way it came, and lets go. Off the end it is gone. It weighs 1 when the turn ends.`),
    word("swing", "Swing", ["[Ss]wings?"], "A throw the other way than the one before it, in the same turn or a later one.", "Throw to his end and then to hers, and it has swung once. A pull that moves nobody and no crate is none."),
    word("music", "Music", ["[Mm]usic"], "Every key that says Music, and Keep Playing each time a turn ends; with What a Racket each crate that falls off as well. Encore counts how often there was any in this fight, Keep Playing how many such keys your deck has."),
    word("tune", "Tune", ["[Tt]uned?"], "Makes one key better, for the rest of the run. It has a + behind its name."),
    word("lid", "Thing on the lid", ["[Tt]hings? to take up", "[Tt]hings? on the lid"], "What people give you to take up stands in the middle of the lid until the run is over. It helps, and it weighs on neither end."),
  ],
  // What a player may call them who comes from another game: the ask finds the page, and nothing here says the word.
  asks: { "t:tune": ["upgrade", "upgraded", "improve"], "t:rung": ["health", "life", "hearts", "hp"], "t:lid": ["artifact", "relic"], "u:key": ["card", "cards", "cost"] },
};
