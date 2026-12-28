// What a player may be told beside the rules: how to play, ways to win, a beginner's mistakes, a line against each foe. Every line is true of the
// rules as they are; numbers are read from them where a line has one.

import type { Hints } from "../../../packages/wiki/src/hints.ts";
import { BOX, BUMP, CLINGS } from "../fight/beam.ts";
import { PLAYED } from "./questions.ts";

export const hints: Hints = {
  play: [
    "On every floor people stand on the piano and want it put down. The number over a head says how much. At 0 he goes home, and when nobody is left on it and nobody behind the doors, you go on up.",
    "In a turn you play keys to put people and crates where you want them. Then you pull one end down, and they slide. Each place takes off as much as the piano slopes.",
    "You have one pull a turn that moves somebody or a crate. While nothing moves, pulling is free.",
    "When the turn ends whoever fell gets on again, most of them where they fell. All that weighs on an end has to be carried there, and so has each rung it hangs low. What nobody carries breaks a rung.",
    "Rungs are your health for the whole run. Minutes are your money: open doors, resting and offers take them.",
    "After a floor you take a new key. At the top of the way waits the lift, in one of two ways. Either it goes down when it is just full of people who fell into it, or it hangs too low, and takes her end up a rung at a time.",
  ],
  ways: [
    { name: "There and back", lines: ["Throw them to one end, then back over the whole lid in the same turn. You need keys that let you throw once more, and then To and Fro, which counts how many of those your deck has."], cards: ["seesaw", "foot", "geton", "otherside", "rock", "seasick", "again"], relics: ["oil"] },
    { name: "Crates", lines: [`Put a crate down right beside somebody: it takes ${BUMP} off him. Then pull the other end down. It rolls through everybody, and takes ${BOX} and its way off each. The more keys with a crate your deck has, the more Mind Your Heads adds.`, "What a Racket makes music of each crate that falls off, and each one takes more than the one before: then it is worth throwing them off, and not only through somebody."], cards: ["upstairs", "aside", "counter", "through", "round", "longway", "racket"], relics: ["truck"] },
    { name: "Music", lines: ["Get everybody on the lid and keep them there. The more often there was music, the more Encore and Keep Playing take off each."], cards: ["hum", "quiet", "play", "middle", "tune", "encore"], relics: ["sewing"] },
    { name: "The middle seat", lines: ["Get somebody onto the fifth of the nine seats, with Shove or In the Middle. Then the lid can open under him, and every key you play strikes him, each one harder than the last. Or have the Best Seat in the House, and a slide that begins there or right beside it counts four times."], cards: ["inyougo", "bestseat", "three", "afteryou", "shove", "middle"], relics: ["sewing"] },
    { name: "One deep pull", lines: ["Pull an end down to its last rung, with a key that has it taken up again for nothing. Or have him put his back into it: all his strength goes into the slide, and none is left to carry, so throw them to her end.", "Nobody Saw That puts the end on the floor itself: nothing there has to be carried, and the steeper it stood, the more each place counts. Heavier Than He Looks wants the heaviest of them above the others."], cards: ["heave", "useful", "yourback", "near", "straps", "nosaw", "heavier"], relics: ["oil"] },
    { name: "No deeper than it must be", lines: ["Whoever slides at the gentlest slope that moves him wants it half as much with That'll Do: count the dots over his head, and stop there. Do it while his number is still high, and pull again from there."], cards: ["thatlldo", "near", "second", "aswere"], relics: ["oil"] },
    { name: "Rungs to spend", lines: ["Break a few of your own rungs for more black keys and one more throw. Then play what counts them, end the floor quickly, and mend where nobody is home."], cards: ["myback", "second", "allgot", "worn", "guilt"], relics: ["ladder", "rice"] },
  ],
  mistakes: [
    "You pull first and look at your keys afterwards. Play them first: a pull that moves somebody is your throw for this turn.",
    "You pull as deep as it goes. Watch END TURN while you drag: from some rung on, each one more costs you one of yours.",
    "You throw all of them off the same end. They get on again there, and together they are too heavy.",
    "You throw somebody off the end he stands at. That is two places. Send him over the whole lid.",
    "You shove somebody into an empty place. Shove him into the next one, and both of them lose.",
    "You put the crate at the end you pull down. It drops off and hits nobody on the lid. Put it at the other end.",
    "You keep black keys for later. What is not spent when the turn ends is gone.",
    "You want everybody off the piano. Whoever has the middle seat weighs on neither end.",
    "You take no new keys. The first ten alone seldom get to the lift: take one after nearly every floor, and most of them for the same way to win.",
    "You forget UNDO. It takes back pulls and keys, and on Regular whole turns too.",
  ],
  helps: {
    sitter: "Throw him off early. He grows heavier each turn he sits, and is as light as he came once he has fallen.",
    aunt: "She brings a crate each time a turn ends. Roll it through her and the others before the next one comes.",
    boy: "The first throw of a turn passes under him. Throw twice, shove him, or have somebody or a crate run into him. Left with nobody but boys he slides at any slope.",
    widow: `Have her off the lid when the turn ends, or everybody else wants it ${PLAYED}. A slope of 3 takes her.`,
    keeper: "While he hangs from an end, pull the other one down: that pulls him onto the lid, and he slides with the rest.",
    sailor: `Pull 3 or ${CLINGS} rungs and no more: where it is steeper he holds on by his rope. Or let somebody run into him.`,
    night: "A slide takes nothing off him while he sleeps. Send others and crates into him: he loses as much as they do. The last one here he wakes, and slides like anybody from a slope of 4 on.",
    cage: "Let the small stops go by and throw them off his end meanwhile: one rung makes the piano as much heavier as five do. Keep for a deep stop what has it level again, and take it twice.",
    lift: "Whoever falls off her end lights as many squares as he weighs. Each of her rungs says how full it would be: look for the one that is just enough, and throw off his end first whoever is too many.",
  },
};
