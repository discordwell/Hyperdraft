// What each of them means to do when the turn ends: a sign over his number, with the weight that comes by it as squares, and the same in words
// for whoever points at him.

import { type Body, type Fight, hangs, isThing, kindOf, sleeps } from "./beam.ts";
import { KINDS } from "./foes.ts";

/** `glyph`: ../client/glyphs.tsx. `back`: it points to his end. `weight`: so many squares more on an end than stand on it now. */
export type Means = { readonly glyph: string; readonly back: boolean; readonly weight: number };

/** By how it hangs now, he can't get on when the turn ends: he hangs from it. */
const steep = (f: Fight, w: Body): boolean => w.place < 0 && w.plan?.do === "on" && hangs(f, w, w.plan.end);
/** He means to go to the middle, and somebody who sleeps there has it. */
const waits = (f: Fight, w: Body): boolean => w.plan?.do === "walk" && kindOf(w).way === "sleep" && f.who.some((x) => sleeps(x) && Math.abs(x.place - w.place) === 1);
/** He has finished his lunch and is as heavy as he gets. */
const settled = (w: Body): boolean => w.plan?.do === "settle" && w.weight >= kindOf(w).weight + 2;

export function meansOf(f: Fight, uid: string): Means | null {
  const w = f.who.find((x) => x.uid === uid);
  if (w !== undefined && sleeps(w)) return { glyph: "sleeps", back: false, weight: 0 };
  if (w === undefined || w.plan === null || isThing(w) || settled(w)) return null;
  // Where three and more wait at one end each has room for his sign alone: what they weigh is in the squares by that end.
  const many = w.place < 0 && f.who.filter((x) => !isThing(x) && x.place < 0 && x.side === w.side).length > 2;
  const sign = (glyph: string, weight = 0, back = false): Means => ({ glyph, back, weight: many ? 0 : weight });
  switch (w.plan.do) {
    case "on": return steep(f, w) ? sign("hangs", w.weight) : sign("geton", w.weight, w.side === 1);
    case "put": return sign("crate", KINDS["crate"]!.weight);
    case "tug": return sign("tugs", w.weight);
    case "tie": return sign("ties");
    case "walk": return waits(f, w) ? sign("still") : sign("walks", 0, w.plan.end === 0);
    case "run": return sign("runs", 0, w.plan.end === 0);
    case "settle": return sign("settles", 1);
    case "jump": return sign("jumps", 2);
  }
}

const WILL = {
  on: "When the turn ends he gets on.", put: "When the turn ends a crate goes on at this end, and then it is the other end's turn.", walk: "Goes three places towards the higher end.", run: "Runs to the other end.",
  settle: "Settles down, and weighs 1 more.", jump: "Jumps: 2 more weight for this turn.", tug: "Goes to the end that hung lower when the turn began, and pulls at it.",
  tie: "When the turn is over he ties the end he stands at, and goes to the other one. A tied end moves neither up nor down for a turn.",
} as const;
export function willOf(f: Fight, uid: string): string {
  const w = f.who.find((x) => x.uid === uid);
  if (w !== undefined && sleeps(w)) return "Sleeps, across the middle of the lid. Whoever runs into him stops there, and takes as much off him as off himself.";
  if (w === undefined || w.plan === null) return "Does nothing this turn.";
  if (waits(f, w)) return "Waits for the middle: somebody sleeps there.";
  if (kindOf(w).way === "sleep" && w.plan.do === "walk") return "Goes three places towards the middle, and lies down there.";
  return settled(w) ? "Sits, and is as heavy as he gets." : steep(f, w) ? "Too steep to get on: when the turn ends he hangs from this end, with all his weight." : WILL[w.plan.do];
}
