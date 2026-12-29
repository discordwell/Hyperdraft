// What the keys of a way have made in this fight, and what the keys that count it are worth now: a sign and its number under the piano (board.tsx `Counts`),
// and the words for whoever points at it. A count is shown from the first turn on where a key of the deck counts it, and nowhere else.

import { words } from "../content/words.ts";
import { type Count, type Fight, furtherNow, nextTimes, strengthOf } from "./beam.ts";
import { cardOf, countsOf, inHand } from "./door.ts";

/** `glyph`: ../client/glyphs.tsx. */
const SAYS: Readonly<Record<Count, { readonly glyph: string; readonly title: string; readonly line: string }>> = {
  swing: { glyph: "rock", title: "Swings", line: "How often you threw them the other way than the time before." },
  crate: { glyph: "crate", title: "Crates that fell", line: "How many crates went off an end of the piano." },
  music: { glyph: "note", title: "Music", line: "How often there was music." },
  rung: { glyph: "crack", title: "Rungs your keys broke", line: "Those that broke under a weight do not count." },
};
/** What keys of the new ten have begun that holds for the fight, and that nothing else shows while nobody is there whom it is about: a sign beside the counts. */
type Holds = "heavy" | "racket" | "across" | "next";
/** `slide`: how many places more every slide counts now. `first`: whether the first slide of this turn is made, where a key counts those after it. */
export type Counted = { readonly what: Count | "slide" | Holds; /** `null`: the sign says all. */ readonly n: number | null; readonly first?: boolean; readonly glyph: string; readonly title: string; readonly line: string };

export function countedIn(f: Fight): readonly Counted[] {
  return [...slides(f), ...(Object.keys(SAYS) as Count[]).flatMap((what): Counted[] => {
    const ids = new Map(f.cards.filter((c) => countsOf(f, c.uid).includes(what)).map((c) => [`${c.id}+${c.level}`, c.uid]));
    if (ids.size === 0) return [];
    const n = f.made[what], { glyph, title, line } = SAYS[what];
    return [{ what, n, glyph, title: `${title}: ${n}`, line: `${line} ${[...ids.values()].map((uid) => ((c, [once, each]) => `${words.name(c.id)}${"+".repeat(c.level)} ${racketOf(c.id, c.level) > 0 ? `${each} for each: ${each * (n + 1)} for the next crate, which is one itself.` : `${once} and ${each} for each: ${once + each * n} now.`}`)(cardOf(f, uid), paysOf(f, uid))).join(" ")}` }];
  })];
}
/** A key was played on an empty lid, the iron weights stand only at people, and nothing said that it held. */
export function heldIn(f: Fight): readonly Counted[] {
  const { heavy, racket, across, next: comes } = f.stay, times = nextTimes(f), next = racket * (f.made.music + 1 + f.rules["beat"]!), on = (id: string): string => `${words.name(id)} holds for this fight`;
  return [
    ...(heavy > 0 ? [{ what: "heavy", n: heavy > 1 ? heavy - 1 : null, glyph: "heavy", title: on("heavier"), line: `Every hit is multiplied by the weight of the one who hits${heavy > 1 ? ", plus 1" : ""}.` } as const] : []),
    ...(racket > 0 ? [{ what: "racket", n: next, glyph: "racket", title: on("racket"), line: `The next crate that falls off takes ${next} off everybody on the piano, and each one after it more.` } as const] : []),
    ...(comes > 0 ? [{ what: "next", n: times > 1 ? times : null, glyph: "whosnext", title: on("whosnext"), line: `${times > 1 ? `The next throw counts ${times} times as much. ` : ""}When a throw sends somebody home, ${comes > 1 ? "everybody on the floor and the next one get" : "the next one gets"} on at once and you get one more, which counts twice as much as that one.` } as const] : []),
    ...(across > 0 ? [{ what: "across", n: null, glyph: "walksround", title: on("otherside"), line: `Whoever fell off gets on again at the other end${across > 1 ? ", as soon as it is level" : ""}.` } as const] : []),
  ];
}
/** What every slide counts more now, by the key or the thing it comes from; and with AND AGAIN whether the first of the turn is made. A stranger could not tell which slides were second (12-24). */
function slides(f: Fight): readonly Counted[] {
  const n = furtherNow(f), waits = f.just.again > 0 || inHand(f, "again"), again = words.name("again");
  if (n === 0 && !waits) return [];
  const from = [[words.name("rock"), f.stay.fro], [words.name("oil"), f.stay.far], ["Keys of this turn", f.just.soap], [words.name("yourback"), f.just.back * strengthOf(f, 0)], [again, f.slid === true ? f.just.again : 0]].flatMap(([name, k]) => (Number(k) > 0 ? [`${name}: ${k}.`] : []));
  return [{ what: "slide", n, glyph: "far", title: `Every slide counts ${n} ${n === 1 ? "place" : "places"} more`, line: [...from, ...(waits ? [f.slid === true ? `The first slide of this turn is made: ${again} counts from now on.` : `Nothing has slid yet this turn: ${again} counts from the second slide on.`] : [])].join(" "), ...(waits && { first: f.slid === true }) }];
}
/** What each time there was music is worth to a crate that falls off, by WHAT A RACKET; 0 for any other key. */
const racketOf = (id: string, level: number): number => (words.face(id, level).does as readonly { readonly v: string; readonly n?: number }[]).find((u) => u.v === "racket")?.n ?? 0;
/** What a key gives once, and for each it counts. */
function paysOf(f: Fight, uid: string): readonly [once: number, each: number] {
  const { id, level } = cardOf(f, uid);
  for (const u of words.face(id, level).does as readonly { readonly v: string; readonly n: number; readonly each?: number; readonly more?: number }[]) {
    if (u.each !== undefined) return [u.n, u.each];
  }
  return [0, racketOf(id, level)];
}
