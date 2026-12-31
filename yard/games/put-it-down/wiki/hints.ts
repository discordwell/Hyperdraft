// What a player may be told beside the rules: ways to win, a beginner's mistakes, a line against each of them. All of it is what players met
// (../hands.md) or what the programs in ../players have counted (../own.md); each says where it is from. Whoever changes a rule reads them again.
//
// - A way names two or three keys to begin with, and never all: finding out what goes together is the player's. Of the Deck Chair and the
//   Velvet Cushion, which are good for anybody (../own.md), no line says what they go best with.
// - Numbers are read from the rules.

import type { Hints } from "../../../packages/wiki/src/hints.ts";
import { BOX, BUMP, CLINGS, MID, PLAYS } from "../fight/beam.ts";

/** `build`: the keys of which build of ../fight/cards.ts it is about; two ways may share one. */
export type OurHints = Omit<Hints, "ways" | "play"> & { readonly ways: readonly (Hints["ways"][number] & { readonly build: string })[] };

export const hints: OurHints = {
  ways: [
    // Own.md: three strangers of three built their deck round it. Hands.md, D: three throws in one turn on floor 11.
    { name: "There and back", build: "rock", lines: ["Throw them to one end, and in the same turn back over the whole lid. For that you need keys that let you throw once more, and then one that counts how many of those you have."], cards: ["seesaw", "foot", "rock"], relics: ["oil"] },
    // Hands.md, P, run 2: each one hit twice, 152 a hit on floor 6 and 268 on floor 10, and fights of two turns.
    { name: "Crates", build: "crates", lines: [`Put a crate down right beside somebody, and it takes ${BUMP} off him. Then pull the other end down: it rolls through everybody, and takes ${BOX} and its way off each.`], cards: ["upstairs", "aside", "longway"], relics: ["truck"] },
    // Hands.md: "Music that stays is the strongest thing a new player finds without looking for it." D won two runs so.
    { name: "Music", build: "music", lines: ["Keep everybody on the piano and hold it level, while every song takes something off all of them. The later ones count how much music there has been."], cards: ["hum", "play", "tune"], relics: ["sewing"] },
    // Hands.md, H, floors 6 and 9 on Hard: everybody round the middle seat, and then the pull.
    { name: "The middle seat", build: "seat", lines: ["The one on it weighs on nobody, and some keys are about nobody but him. First get him there, then play them."], cards: ["middle", "inyougo", "bestseat"], relics: ["sewing"] },
    // Hands.md, L, floors 11 and 13: the deepest pull and not a rung for it.
    { name: "One deep pull", build: "one", lines: ["Pull an end down as deep as it goes, with a key that takes the price of it away. And look first who will stand at that end when the turn is over."], cards: ["heave", "startle", "nosaw"], relics: ["oil"] },
    // Own.md, "That'll Do": 63 off the man with his lunch on the first floor, 470 on the twelfth.
    { name: "No deeper than it must be", build: "one", lines: ["Count the dots over his head and stop at just that rung. Do it while his number is still high: the more he wants it, the more it takes."], cards: ["thatlldo", "near"] },
    // Own.md, the lift: rungs to spend won every fight counted there.
    { name: "Rungs to spend", build: "low", lines: ["Break a rung or two of your own for more keys and one more throw. End the floor quickly, and mend where nobody is home."], cards: ["myback", "second", "worn"], relics: ["ladder"] },
  ],
  mistakes: [
    // Under.md and the lesson: "first a key, then the piano".
    "You pull first and look at your keys afterwards. Play them first: a pull that moves somebody is your throw for this turn.",
    // Hands.md, H, floor 1 on Hard: as deep a pull as there is strength for.
    "You pull as deep as it goes. Watch END TURN while you drag: from some rung on, each one more costs you one of yours.",
    // Hands.md, D, floor 9: too much weight on both ends.
    "You throw all of them off the same end. They get on again there, and together they are too heavy.",
    "You throw somebody off the end he stands at. That is two places. Send him over the whole lid.",
    // Hands.md, H, run 2, floors 6 and 7: the heavy ones into the others.
    "You shove somebody into an empty place. Shove him into the next one, and both of them lose.",
    "You put the crate at the end you pull down. It drops off and hits nobody on the lid. Put it at the other end.",
    // Hands.md, L, floor 13: sent people home by damage for four turns before looking at the squares.
    "You go on sending everybody home at the lift. Look at the squares over its door first: they say what wins there.",
    "You keep black keys for later. What is not spent when the turn ends is gone.",
    // Hands.md, H, floors 6 and 9: people round the middle before the throw.
    `You want everybody off the piano. Whoever has the middle seat weighs on neither end, and from there he slides ${MID + 1} places whichever end you pull.`,
    // Own.md: with the first ten alone none of 60 runs was won on Hard, with keys picked 47.
    "You take no new keys. The first ten alone seldom get to the lift: take one after nearly every floor, and most of them for the same way to win.",
    "You forget UNDO. It takes back pulls and keys, and on Regular whole turns too.",
  ],
  helps: {
    sitter: "Throw him off early. He grows heavier each turn he sits, and is as light as he came once he has fallen.",
    aunt: "She brings a crate each time a turn ends. Roll it through her and the others before the next one comes.",
    boy: "The first throw of a turn passes under him. Throw twice, shove him, or have somebody or a crate run into him. When only boys are left on it he does not jump any more.",
    widow: `Have her off the lid when the turn ends, or everybody else wants it ${PLAYS} more. A slope of 3 takes her.`,
    keeper: "While he hangs from an end, pull the other one down: that pulls him onto the lid, and he slides with the rest.",
    sailor: `Pull 3 or ${CLINGS} rungs and no more: where it is steeper he holds on by his rope. Or let somebody run into him.`,
    night: "A slide takes nothing off him while he sleeps. Send others and crates into him: he loses as much as they do. The last one here he wakes, and slides like anybody from a slope of 4 on.",
    // Own.md, "Mind the Step": which stops, and how few.
    cage: "Let the small stops go by and throw them off his end meanwhile: one rung makes the piano as much heavier as five do. Keep for a deep stop what has it level again, and take it twice.",
    // Hands.md, P and D, floor 13: one of three had to be sent home first.
    lift: "Look along her rungs for the one that makes it just full. If there is none, somebody has to go home first, or be thrown off his end.",
  },
};
