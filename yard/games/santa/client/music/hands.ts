// The same pieces in another hand: Act 1 is an old house with a box, a piano and a clock; Act 2 is strings of gut over a fan, with water on the roof;
// Act 3 is what is awake at night in a hall of machines, and the thing on somebody's belt keeps the four notes going. What a piece calls
// `voice` sings its tune, `tolls` has the tune of a boss, and `says` is alone at a desk.

import type { Note, Piece, Where } from "./band.ts";
import type { Name } from "./instruments.ts";

export type Part = Name | "voice" | "tolls" | "says";
export type Told = Omit<Note, "on"> & { readonly on: Part };
export type Score = Omit<Piece, "bar"> & { readonly bar: (w: Where) => readonly Told[] };
export type Act = 1 | 2 | 3;
/** On what, how much higher, how much harder, and how long where the piece lets it ring, in beats. */
type Hand = Readonly<Partial<Record<Part, readonly [on: Name, up?: number, hard?: number, held?: number]>>>;
const HANDS: Readonly<Record<Act, Hand & Readonly<Record<Exclude<Part, Name>, readonly [on: Name, up?: number, hard?: number, held?: number]>>>> = {
  1: { voice: ["piano"], tolls: ["bell"], says: ["piano"] },
  2: { voice: ["pluck", 0, 1.1], tolls: ["bass", 0, 1.05], says: ["pluck"], box: ["pluck", 0, 0.95], piano: ["pluck", 0, 0.95], celesta: ["pluck", 0, 0.9], tick: ["fan"], tock: ["fan", -4, 0.8] },
  // A bell still says that the limit is whole: it is the clock's, wherever he is.
  3: { voice: ["piano"], tolls: ["drone", 0, 0.95, 1.45], says: ["pager"], box: ["pager", -12, 1, 0.8], piano: ["pulse"], celesta: ["pager", -12, 0.72, 0.3], tick: ["relay", 6, 0.8], tock: ["relay", 0, 0.6], floor: ["relay", -26, 1.2] },
};
/** A piece as it is played in an act, with what goes on under it there. */
export const by = (act: Act, p: Score, under = p.under): Piece => ({
  ...p,
  ...(under === undefined ? {} : { under }),
  bar: (w) => p.bar(w).map((t): Note => {
    const [on, up = 0, hard = 1, held] = HANDS[act][t.on] ?? [t.on as Name], long = t.held ?? held;
    return { at: t.at, on, key: t.key + up, hard: Math.min(1, t.hard * hard), ...(long === undefined ? {} : { held: long }) };
  }),
});
