// What each word means for somebody who knows none of the others: one or two sentences, one worked example, no other word of the game's. Where
// it is listed, its sign, and which of them one needs first. The words themselves are terms.ts. Worked out as it is asked for (ask.ts).

import type { Address } from "../../../packages/wiki/src/entries.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { BOOK, HITS } from "../content/house.ts";
import { words } from "../content/words.ts";
import { BOX, MID } from "../fight/beam.ts";
import { wants } from "../fight/door.ts";
import { KINDS } from "../fight/foes.ts";
import { num } from "./numbers.ts";

export const AMONG = { people: "Who is on it", piano: "The piano and the two", keys: "Your keys" } as const;
export type Plain = { readonly plain: string; readonly group: keyof typeof AMONG; readonly sign?: string; readonly first?: number; readonly shows?: Address; readonly asks?: readonly string[] };

/** The fifth of nine, and so on: the places are few. */
const NTH = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"] as const;

export function plains(): Readonly<Record<string, Plain>> {
  const of = (id: string) => KINDS[id]!, lunch = Math.round(of("sitter").want * HITS.regular * wants(0, false)), shove = num("shove", "push"), [each, tuned] = [num("shove", "push", "push"), num("shove", "push", "push", 1)];
  const both = of("sitter").weight + of("boy").weight, came = 5, steep = 4, rolls = 4, tilt = 3;
  return {
    want: { plain: `The number over a head: how much he minds that the two carry on. The man with his lunch begins with ${lunch}, and when it is at 0 he goes home.`, group: "people", sign: "putdown", first: 1, shows: "e:sitter", asks: ["number", "numbers", "health of the people"] },
    slope: { plain: `How crooked the piano hangs. With one side ${of("widow").grip} steps lower it is ${of("widow").grip}: enough for the widow to lose her hold, and the boy needs only ${of("boy").grip}.`, group: "piano", sign: "slope", first: 2, shows: "e:widow", asks: ["tilt", "steep", "angle"] },
    slide: { plain: `Somebody loses his hold and goes down the piano, and every place he goes takes something off his number. ${came} places on a piano that hangs ${steep} crooked take ${came * steep}.`, group: "people", sign: "far", first: 3, shows: "e:boy", asks: ["throw", "fall"] },
    weight: { plain: `How heavy somebody is for whoever holds that side. The man with his lunch is ${of("sitter").weight} and the boy ${of("boy").weight}: both on her side are ${both} more for her to hold.`, group: "piano", sign: "down", first: 4, shows: "e:sitter", asks: ["heavy", "squares", "load"] },
    strength: { plain: "How much each of the two can hold up when the turn is over: he 6, she 5. If 8 lie on his side, that is 2 too many for him.", group: "piano", sign: "energy", first: 5, shows: "c:brace", asks: ["dots", "strong"] },
    rung: { plain: `The health of the two: ${BOOK.rungs}, for the whole run. If there is 2 more to hold than they can, 2 of them break, and ${BOOK.rungs - 2} are left.`, group: "piano", sign: "health", first: 6, shows: "c:worn", asks: ["health", "hp", "hearts", "ladder", "life", "lives"] },
    crate: { plain: `A box that rolls down the piano as soon as it is tipped, right through whoever is in its way. After ${rolls} places on a piano that hangs ${tilt} crooked it takes ${BOX} and ${rolls * tilt}: ${BOX + rolls * tilt}.`, group: "people", sign: "crate", first: 7, shows: "c:toolbox", asks: ["box", "oranges"] },
    end: { plain: "The side of the piano that one of the two holds: he has the left one, she the right one. Pull hers down, and everybody goes towards her.", group: "piano", sign: "level", first: 8, shows: "c:heave", asks: ["side", "handle"] },
    middle: { plain: `The ${NTH[MID]!} of the nine places on the piano. Whoever is there is a load for neither of the two: the man with his lunch is ${of("sitter").weight} heavy, and nobody has to hold him.`, group: "piano", sign: "middle", shows: "c:middle", asks: ["centre", "center"] },
    lid: { plain: `Something people ask you to take up for them. It stands on the piano, is no load and helps in every fight: with the ${words.name("rice")} he can hold ${ARTIFACTS.rice.always[0].n} more every turn.`, group: "piano", sign: "find", shows: "r:rice", asks: ["relic", "artifact", "trinket", "item"] },
    hit: { plain: `Somebody runs into another one, or falls on him, and both lose the same. If ${came * steep} came off him on the way, ${came * steep} comes off the other one too.`, group: "people", sign: "hitBy", shows: "c:heavier", asks: ["bump", "collide"] },
    swing: { plain: "They go down to one side, and the next time to the other one. His side and then hers makes one, and hers twice makes none.", group: "people", sign: "rock", shows: "c:seasick" },
    inwards: { plain: `Towards the middle of the piano. Somebody at the very left who goes ${shove} places that way has the ${NTH[shove]!} place from the left then.`, group: "people", shows: "c:shove" },
    music: { plain: `A key plays something, and everybody on the piano minds less. ${words.name("hum")} takes ${num("hum", "chorus")} off each of them, wherever they are on it.`, group: "keys", sign: "note", shows: "c:hum", asks: ["song", "play"] },
    stays: { plain: `You play such a key once, and it goes on for the whole fight. After ${words.name("straps")} each of the two can hold ${num("straps", "straps")} more in this turn, and in every turn after it.`, group: "keys", shows: "c:straps", asks: ["permanent", "power"] },
    tune: { plain: `A key is made better for the rest of the run, and gets a + behind its name. ${words.name("shove")} takes ${each} off for each place, and ${words.name("shove")}+ takes ${tuned}.`, group: "keys", sign: "upgrade", shows: "c:shove", asks: ["upgrade", "upgraded", "improve", "plus", "fork", "better"] },
  };
}
