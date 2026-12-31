// The rules of the game in sentences: a page for each, and what is said of somebody. Every number and every name is read from where the rules
// read it. book.ts makes the wiki of them. What needs ../content/index.ts is worked out as it is asked for, and not as the file loads: the
// game's pack leads here (ask.ts).

import type { Pic, Waits } from "../../../packages/wiki/src/entries.ts";
import { BOOK } from "../content/house.ts";
import { MORNING, TURN_MINUTES, book } from "../content/index.ts";
import { TO_AN_ACT } from "../content/says.ts";
import { STOPS } from "../content/words.ts";
import { CLINGS, OWN, PLAYS, START, TIRE } from "../fight/beam.ts";
import { BREATH } from "../fight/door.ts";
import type { Kind, Way } from "../fight/foes.ts";
import { CAGE, CORNER, HEAVIER, KINDS, NOON, RISES, TAKES, TRIPS, UPPER, WET, everySo, tiredOn } from "../fight/foes.ts";
import { loudest, strengths, wanted } from "./numbers.ts";

/** What each way of being is: the line that tells him from everybody else first, and what he does when the turn ends at the latest second. */
export const DOES: Readonly<Record<Exclude<Way, "lift" | "none">, readonly [string, ...string[]]>> = {
  settle: ["Sits, and weighs 1 more each turn, twice.", "Fallen off, he is as light as he came."],
  put: ["Puts a crate on at the other end each time a turn ends, also when she fell off and gets on again."],
  play: [`Plays each time a turn ends that finds her on it: everybody else on the floor wants it ${PLAYS} more.`, "Throw her off and she does not."],
  jump: ["Jumps as the piano tips: the first throw of a turn passes under him, as long as somebody who is no boy sits on it too.", "At the end of one turn he runs to the other end. At the end of the next he hops on the spot there, and weighs 2 more for that turn. Then he runs again.", "Whoever runs into him takes him along.", "Fallen off, he runs round and gets on at the other end."],
  tug: ["Hangs from the end he is nearer to when the turn ends, and pulls: 1 more than he weighs.", "Pull the other end down and he is pulled up onto the lid, or throw somebody off where he hangs: he is hit.", "Alone he gets on like everybody."],
  rope: [`Has a rope round him: where it slopes more than ${CLINGS} he holds on by it, and only somebody or a crate that runs into him takes him along.`, "When the turn ends he does nothing."],
  sleep: ["Is asleep: no slide of his takes anything off him, nor does a push. What runs into him does, and so do music and every key that takes it off him itself.", "When a turn ends he goes 3 places towards the middle seat, and lies there.", "Whoever runs into him stops, and he does not wake. On the middle seat he weighs on neither end.", "With nobody else left he wakes, and a slide takes it off him like anybody."],
};
/** From which slope somebody slides. */
export const slidesOf = (k: Kind): string => `Slides ${k.way === "rope" ? `where it slopes ${k.grip} to ${CLINGS}` : `from a slope of ${k.grip} on`}.`;
/** What one of the two says of each: it points at a door, and does not walk through it. */
export const ASKS: Readonly<Record<string, string>> = {
  sitter: "Better now than when he has eaten up.", aunt: "Look whom her crate will roll through.", boy: "Somebody has to run into him, or we throw twice.", widow: "She has to be off before she plays.", keeper: "Pull the other end, and up he comes.",
  sailor: "Not too deep, or he holds on by his rope.", night: "He feels nothing. Send somebody into him.", lift: "Not one too many, and not one too few.", cage: "We need not take every stop.",
};

// ---- what is still ahead ---------------------------------------------------------------------------------------------

/**
 * What is still ahead, and until when. Whoever is met in the first act is told of from the first day on, for all of them can stand on the
 * second floor. By these names the wiki is told that one has stood before a last fight (../client/kept.ts).
 */
export const waits: Readonly<Record<"afternoon" | "lift" | "cage" | "corner", Waits>> = { afternoon: { act: 2 }, lift: { met: ["lift"] }, cage: { met: ["cage"] }, corner: { act: 2, met: ["corner"] } };

// ---- the three last fights -------------------------------------------------------------------------------------------

/** What each does, in one plain line, and then the rest of it. */
export const LAST: Readonly<Record<"lift" | "cage" | "corner", readonly [line: string, ...rest: string[]]>> = {
  lift: [
    `Whoever falls off at her end stands in it. When they weigh exactly ${TAKES.regular} together, on Hard ${TAKES.hard}, it goes down with them. ${TRIPS.length} trips, and you have won.`,
    "Each of them lights as many squares of its sign as he weighs. A crate lights none.",
    "The rungs of her end say beforehand how full a pull to each of them would make it.",
    "It goes once the throw is over, and only if it is just full then. Too full it stays where it is, and they get on again when the turn ends.",
    "When it has gone down it is back at the end of the turn with the next people, more than it takes, who get on at once. Every turn one more comes up in it, and stands in it as the next one begins.",
  ],
  cage: [
    `It hangs under her end, some turns higher and some lower. Pull her end down to it, and it takes that end up again. ${CAGE.squares} rungs in all, and you have won.`,
    `It hangs ${CAGE.stops.join(", ")} rungs down, another one every turn, and then begins with the first again. Her end goes down as far as the cage and no further.`,
    "Each rung lights a square when the piano is level again, and she carries nothing for it. Pull his end down first, and it was his end that took hers up: those rungs light nothing.",
    `Each time it has taken her end up the piano weighs ${HEAVIER.regular} more at each end, on Hard ${HEAVIER.hard}, for the rest of the fight, whether it was one rung or five.`,
    `Sending them home wins nothing here, but whoever is home stands at her end no more. ${everySo(RISES.regular)} one more gets out, on Hard ${everySo(RISES.hard).toLowerCase()}, and at once when nobody is left up here.`,
    "A key that says it is level again has the lift take her end up too: so there can be squares twice in one turn, and it grows heavier twice.",
  ],
  corner: [
    `The stairs are too narrow to turn. Bring each end down once to its mark, and the piano comes round a bit. After ${CORNER.takes.regular} bits, on Hard ${CORNER.takes.hard}, you have won. Or send everybody home.`,
    `The mark is the disc beside each ladder, ${CORNER.mark} rungs down. The two ends need not go down in the same turn.`,
    `One end always hangs ${CORNER.awry} rungs lower than the other, and after each bit it is the other one. Whoever can't hold on slides to it as the turn ends, and loses nothing by that.`,
  ],
};

// ---- the rules -------------------------------------------------------------------------------------------------------

export type RulePage = { readonly id: string; readonly name: string; readonly lines: readonly string[]; readonly pic: Pic; readonly asks?: readonly string[]; readonly waits?: Waits };
/** The head they stand under at the end of how it goes. */
export const RULES = "The rules, one by one";

export function rulePages(): readonly RulePage[] {
  const [his, hers] = strengths(), lunch = (on: "regular" | "hard"): string => `${wanted("sitter", 1, on)} on the first floor and ${wanted("sitter", BOOK.last, on)} on the eleventh`;
  const mend = book.numbers.mend!, share = ({ 0.75: "only three rungs of four are", 1: "all rungs are" } as Readonly<Record<number, string>>)[mend.hard];
  if (share === undefined || mend.regular !== 1) throw new Error("the wiki says what is whole again after the lift, and the rules have changed it (wiki/pages.ts)");
  return [
    { id: "win", name: "How you win a floor", pic: "map/two", asks: ["lose", "game over", "goal", "win"], lines: [
      "Send everybody home: take the number over each head down to 0. When nobody is left on the piano, beside it or behind the doors, you go on up.",
      "With your last rung the piano stays on this floor, and the run is over. Later runs pass it there.",
      `On floor ${TO_AN_ACT} waits the lift, and there it is something else that wins.`] },
    { id: "fight", name: "A turn", pic: "how/pull", asks: ["round", "order", "sequence"], lines: [
      "A turn begins with the piano level. Your keys put people and crates where you want them: along the lid, onto the middle seat, a crate behind them.",
      `Then you pull one end down, up to ${START - 1} rungs. Whoever can't hold on slides, and each place takes as much off him as the piano slopes. The numbers show what will be left before you let go.`,
      "A pull that moves somebody or a crate is a throw, and you have one a turn. As long as nothing moves pulling is free, and you can pull on or put the end back.",
      "Press END TURN, and everybody does what the sign over his head says. Whoever fell gets on again. Then the two lift the piano level, and what they can't carry breaks rungs.",
      `The keys left in your hand go on the discard pile, and you draw ${BOOK.draws} new ones.`] },
    { id: "key", name: "What a key costs", pic: "c:seesaw", asks: ["card", "cards", "cost", "energy", "mana", "black"], lines: [
      `Your cards are the piano's own keys. The black keys on one are what it costs: his at its left, hers at its right. Each of the two has ${BREATH[0]} to spend every turn, and neither can pay for the other.`,
      "One that can't be played now lies pressed down, and says why where you point at it."] },
    { id: "carry", name: "What the end of a turn costs", pic: "how/floor", asks: ["damage", "lose health", "lift", "squares and dots"], lines: [
      `He holds the left end, in red, and can carry ${his}. She holds the right one, in blue, and can carry ${hers}. Three things weigh on an end: whoever is nearer to it than to the other, the piano itself with ${OWN}, and how low the end hangs, 1 for each rung of the ladder beside it.`,
      "Every weight too many breaks a rung, and a broken rung is health you have lost. What he has to spare is no help to her. END TURN says before you press it how many rungs will be left.",
      `The piano grows heavier: every ${TIRE} turns it weighs 1 more at each end, until the fight is over. From floor ${UPPER + 1} on it begins with ${tiredOn(UPPER, false, false)} more.`] },
    { id: "doors", name: "Behind the doors", pic: "glyph:door", asks: ["reinforcements", "waiting", "more enemies", "next one"], lines: [
      "From the second floor on others hear it through the wall, and wait behind their doors. They are the small figures under the bar at the top.",
      "When somebody goes home, the next one comes out and gets on as the turn ends. So as many as began are on it until nobody is left behind the doors.",
      `From floor ${UPPER + 1} on, where the stairs say ${STOPS.hard.name}, the first of them gets on as the first turn ends and waits for nobody.`] },
    { id: "clock", name: "The clock", pic: "glyph:gold", asks: ["time", "minutes", "noon", "late", "money", "gold"], lines: [
      `You have ${MORNING / 60} hours till noon, and they are all your money. A turn of a fight takes ${TURN_MINUTES} minutes, and at a stop each thing says how many it takes. While you think the clock stands still.`,
      "At noon people come home: from then on one more of them is on the piano as each fight begins.",
      `After the lift you have ${MORNING / 60} hours more, and keep what was left.`] },
    { id: "undo", name: "UNDO", pic: "frame:undo", asks: ["take back", "back"], lines: [
      "It takes back what you did last, as often as you like.",
      "On Regular it goes back to where the fight began, even after the last rung has broken, or to when you came to the stop you are at. On Hard it goes back until something new was shown to you: a key drawn, a turn ended, a stop come to."] },
    { id: "hard", name: "What Hard adds", pic: "glyph:hard", asks: ["difficulty", "hard mode", "regular"], lines: [
      `Everybody wants it more. The man with his lunch wants it ${lunch("hard")}. On Regular it is ${lunch("regular")}.`,
      `The lift asks for more, and after it ${share} whole again, on Regular all of them.`,
      "UNDO goes less far back.", "Your first ten keys, your rungs and your minutes are the same."] },
    { id: "afternoon", name: "The afternoon", pic: "bg/fight/siesta", waits: waits.afternoon, asks: ["siesta", "sleepers", "wet", "washing"], lines: [
      `On floors ${NOON + 1} to ${WET} some of them lie asleep on the piano. Whoever sleeps weighs as much as ever and does nothing. A slide, a push or a hit takes it off him like off anybody, and wakes him: he is cross, and wants it a quarter more than he did at first. Music takes it off him and lets him sleep. When only sleepers are left they wake by themselves, and are not cross.`,
      `On floors ${WET + 1} to ${2 * TO_AN_ACT - 1} the stairs have been washed, and everybody lets go one rung sooner. The dots over a head say how steep it has to be for him.`,
      `The piano weighs ${tiredOn(NOON, false, false)} more at each end from the first turn on, on Hard ${tiredOn(NOON, true, false)}. When the widow plays, everybody else wants it ${loudest()[0]} to ${loudest()[1]} more.`,
      `They have eaten, and want it less than on floor ${BOOK.last}: the man with his lunch ${wanted("sitter", NOON + 1, "regular")} on floor ${NOON + 1}. Then it is more again with every floor.`] },
  ];
}

/** How much he wants it on the first floor of an act and on the last one with people on it. */
export const wantsIn = (who: string, act: 1 | 2, on: "regular" | "hard"): readonly [number, number] => [0, BOOK.last - 1].map((row) => wanted(who, (act - 1) * TO_AN_ACT + row + 1, on)) as unknown as readonly [number, number];
