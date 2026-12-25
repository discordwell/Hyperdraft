// The words of the limit as cards and foes say them; limit.ts and deeds.ts are what they do.

import type { Amount, CardFace, Op } from "../../../packages/core/src/index.ts";

/** On a card: `owe`, `onlyEmpty`, `later` (it does nothing this turn, and both next turn), `minutes` (it costs some of the night). In a foe's move: the rest. */
type OfTheLimit = "owe" | "onlyEmpty" | "later" | "minutes" | "eats" | "owes" | "letters" | "around" | "rises" | "gone" | "warmsFirst" | "warmsLast" | "warms" | "reads" | "takes" | "links" | "passes" | "splits" | "couples" | "lifts" | "pours" | "greens" | "lamps" | "ants" | "prints" | "skips" | "fetches" | "queues" | "flattens";
/** The cards' own: what each does is in deeds.ts, what it says there too. */
export type DeedWord =
  | "gain" | "alarm" | "lights" | "cached" | "onTop" | "stays" | "above" | "outlasts" | "push" | "unfault" | "cascade" | "delegate" | "weakest" | "home" | "callHome" | "dryFree" | "bothNext" | "pays" | "forGood" | "thrown" | "stash" | "triage" | "redraw" | "mine"
  | "firstCard" | "lessPlayed" | "plug" | "stopAll" | "clear" | "skip" | "cherry" | "squash" | "more" | "split" | "half" | "stake" | "present" | "reboot" | "shift" | "put" | "paste"
  | "allLeft" | "memo" | "build" | "fan" | "playsHome" | "refund" | "friday";
/** On no card: what a play does beside its own words. */
type OfThePlay = "note" | "press" | "joins";
export type LimitWord = OfTheLimit | DeedWord | OfThePlay;
export const limit = (ev: LimitWord, n: Amount): Op => ({ op: "mech", id: "limit", ev, n });
/** Paid for a part at a time (`put`): what each part takes is chosen as it is played. Nothing makes it cheaper or dearer, and a part put into it uses up nothing that waits for the next card. */
export const inParts = (face: CardFace | null): boolean => face?.effect.some((o) => o.op === "mech" && o.id === "limit" && o.ev === "put") === true;
/** The same at a foe one chooses. */
export const limitAt = (ev: LimitWord, n: Amount): Op => ({ op: "mech", id: "limit", ev, n, target: { sel: "chosen" } });
