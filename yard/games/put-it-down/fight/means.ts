// What each of them means to do when the turn ends: a sign over his number, with the weight that comes by it as squares, and the same in words
// for whoever points at him.

import { type Body, CLINGS, type Fight, MID, asleep, gripOf, halfOf, helpers, hops, isThing, kindOf, letGo, onFloor, playsIn, sleeps, strikesFor, towards } from "./beam.ts";
import { CROSS, KINDS, type Way } from "./foes.ts";

/** The slope from which he slides, for whoever is on the lid, and the one up to which he does (the sailor); or that the next pull passes under him (the boy). Whoever has let go slides at any. */
export type Slides = { readonly at: number; readonly to: number; readonly hops: boolean; /** One rung sooner than on dry stairs. */ readonly wet?: true };
export const slidesAt = (f: Fight, w: Body): Slides | null => (w.place < 0 || isThing(w) ? null : letGo(f, w) ? { at: 1, to: Infinity, hops: false } : { at: gripOf(f, w), to: kindOf(w).way === "rope" ? CLINGS : Infinity, hops: hops(f, w), ...(gripOf(f, w) < kindOf(w).grip && { wet: true }) });
/** `glyph`: ../client/glyphs.tsx. `back`: it points to his end. `weight`: so many squares more on an end than stand on it now. `more`: so much more everybody else will want it. */
export type Means = { readonly glyph: string; readonly back: boolean; readonly weight: number; readonly more?: number; /** And what he does as the turn ends, a second sign. */ readonly ends?: string };

/** He has finished his lunch and is as heavy as he gets. */
const settled = (w: Body): boolean => w.plan?.do === "settle" && w.weight >= kindOf(w).weight + 2;
/** He stands already where he means to go. */
const there = (w: Body): boolean => w.plan?.do === "walk" && w.place === MID;

export function meansOf(f: Fight, uid: string): Means | null {
  const w = f.who.find((x) => x.uid === uid);
  if (w !== undefined && (sleeps(w) || w.nap !== undefined) && w.inside === undefined) return { glyph: "sleeps", back: false, weight: 0 };
  // The number the next key takes stands over the opened lid.
  if (w?.inside !== undefined) return { glyph: "hammer", back: false, weight: 0, more: strikesFor(w.inside), ...(w.plan?.do === "out" ? { ends: "climbsout" } : {}) };
  if (w === undefined || w.plan === null || isThing(w) || settled(w) || there(w)) return null;
  // He stays, and his weight is on the side of those who carry.
  if (helpers(f).includes(w)) return { glyph: "carries", back: false, weight: w.weight };
  // Where three and more wait at one end each has room for his sign alone: what they weigh is in the squares by that end.
  const many = onFloor(w) && f.who.filter((x) => !isThing(x) && onFloor(x) && x.side === w.side).length > 2;
  const sign = (glyph: string, weight = 0, back = false): Means => ({ glyph, back, weight: many ? 0 : weight });
  if (w.hung === true) return sign("hangs");
  // In the middle he weighs on neither end, whatever he does there.
  const his = halfOf(w.place) === null, end = towards(w);
  switch (w.plan.do) {
    case "on": return w.fell === true && w.plan.end !== w.side && f.stay.across > 0 ? sign("walksround", w.weight, w.plan.end === 0) : kindOf(w).way === "jump" && w.plan.end !== w.side ? sign("runs", w.weight, w.plan.end === 0) : sign("geton", w.weight, w.plan.end === 1);
    case "play": return { ...sign("plays"), more: playsIn(f) };
    case "put": return sign("crate", KINDS["crate"]!.weight);
    case "tug": return sign("tugs", 1 + (his ? w.weight : 0));
    case "walk": return sign(kindOf(w).way === "sleep" ? "tobed" : "uphill", 0, end === 0);
    case "run": return sign("runs", 0, end === 0);
    case "settle": return sign("settles", his ? 0 : 1);
    case "jump": return sign("jumps", his ? 0 : 2);
    case "out": return sign("climbsout");
  }
}

const WILL = {
  on: "When the turn ends he gets on.", put: "When the turn ends she puts a crate on at the other end.", walk: "Goes three places towards the middle seat.",  run: "Runs to the other end.",
  settle: "Settles down, and weighs 1 more.", jump: "Jumps: 2 more weight for this turn.", out: "Climbs out of the piano when the turn ends, onto the middle seat or the free one nearest to it.", tug: "Gets off when the turn ends, hangs from the end he is nearer to, and pulls: 1 more than he weighs. Pull the other end down and he is pulled up onto the lid; throw somebody off there and he is hit.",
} as const;
/** How some of them get on again who fell off. */
const BACK: Partial<Record<Way, string>> = {
  play: "When the turn ends she gets on.",
  jump: "Runs round, and gets on at the other end when the turn ends.", put: "Gets on again here when the turn ends, and puts a crate on at the other end.",
};
/** What they are like while it tips. */
const like = (f: Fight, w: Body): string => {
  if (hops(f, w)) return " Run somebody or a crate into him, or throw twice: he jumps the first throw of a turn, while somebody who is no boy sits here too.";
  if (kindOf(w).way === "rope" && w.place >= 0 && !letGo(f, w)) return ` Where it slopes more than ${CLINGS} he holds on by his rope.`;
  if (asleep(f, w)) return " He is asleep: no slide of his takes anything off him, nor does a push. Everything else does. Left alone he wakes.";
  return "";
};
export function willOf(f: Fight, uid: string): string {
  const w = f.who.find((x) => x.uid === uid);
  return `${does(f, uid)}${w === undefined ? "" : like(f, w)}${f.wet === undefined || w === undefined || w.place < 0 ? "" : " The stairs are wet: everybody lets go one rung sooner."}`;
}
function does(f: Fight, uid: string): string {
  const w = f.who.find((x) => x.uid === uid);
  if (w?.nap !== undefined && w.inside === undefined) return `Sleeps, and does nothing. Whoever is hit wakes up, and wants it ${Math.round(w.max * CROSS)} more. Nobody wakes from music.`;
  if (w !== undefined && sleeps(w)) return "Lies across the middle seat. Whoever runs into him stops there.";
  if (w?.inside !== undefined) return `Sits in the piano among its strings, and weighs on nobody. The next key you play takes ${strikesFor(w.inside)} off him, and each one after it ${w.inside.each} more than the last. ${w.inside.turns > 1 ? "He climbs out when the next turn ends." : WILL.out}`;
  if (w === undefined || w.plan === null || there(w)) return w !== undefined && kindOf(w).way === "rope" ? "Does nothing when the turn ends." : "Does nothing this turn.";
  if (helpers(f).includes(w)) return `Stays there when the turn ends and carries ${w.weight}${f.just.sweat > 0 ? `, and wants it ${f.just.sweat} less` : ""}.`;
  if (w.hung === true) return "Hangs from this end and pulls. Pull the other one down and he is pulled up onto the lid; throw somebody off here and he is hit.";
  if (kindOf(w).way === "sleep" && w.plan.do === "walk") return "Goes three places towards the middle seat, and lies down on it.";
  if (w.fell === true && f.stay.across > 0 && w.plan.do === "on" && w.plan.end !== w.side) return `Walks round, and gets on at the other end ${f.stay.across > 1 ? "as soon as the piano is level" : "when the turn ends"}${kindOf(w).way === "put" ? ". When the turn ends she puts a crate on here too" : ""}.`;
  // A boy who got out of the lift gets on where he stands.
  if (w.place < 0 && w.plan.do === "on" && (kindOf(w).way !== "jump" || w.plan.end !== w.side)) return BACK[kindOf(w).way] ?? WILL.on;
  if (w.plan.do === "play") return `Plays when the turn ends: everybody else here wants it ${playsIn(f)} more. Throw her off and she does not.`;
  return settled(w) ? "Sits, and is as heavy as he gets." : WILL[w.plan.do];
}
