// Every word of the language with its row (rows.ts), joined from the families' files. A family writes its own file and no
// other; a word that has no row, or two, fails to compile here.
//
// The families' files and the engine import each other in a circle, so the join is made at the first look-up, never as
// this file loads.

import type { ActKind, Hears, StandingName, Tally } from "../types.ts";
import { BASE } from "./family/base.ts";
import { GUARD } from "./family/guard.ts";
import { HAND } from "./family/hand.ts";
import { LOAD } from "./family/load.ts";
import { PASS } from "./family/pass.ts";
import { PLAY } from "./family/play.ts";
import { ROAD } from "./family/road.ts";
import type { ActRow, ActRows, HearsRow, HoldRow, HoldRows, TallyRow } from "./rows.ts";

type Table = {
  readonly acts: ActRows<ActKind>;
  readonly tallies: Readonly<Record<Tally, TallyRow>>;
  readonly hears: Readonly<Record<Hears, HearsRow>>;
  readonly holds: HoldRows<StandingName>;
};

/** Each family's file, by the name the builders know it by. `base` is what every card is made of, `play` what is done with one. */
const families = () => ({ base: BASE, play: PLAY, pass: PASS, hand: HAND, guard: GUARD, load: LOAD, road: ROAD });

/** One part of every family, side by side: a word in two of them is an error of the build. */
type Apart<A, B> = keyof A & keyof B extends never ? A & B : never;
const beside = <A extends object, B extends object>(a: A, b: Apart<A, B> extends never ? never : B): A & B => ({ ...a, ...b }) as A & B;

let joined: Table | null = null;
function table(): Table {
  joined ??= {
    acts: beside(beside(beside(beside(BASE.acts, PASS.acts), HAND.acts), GUARD.acts), LOAD.acts),
    tallies: beside(beside(beside(beside(beside(BASE.tallies, PLAY.tallies), PASS.tallies), HAND.tallies), GUARD.tallies), LOAD.tallies),
    hears: beside(beside(beside(beside(beside(BASE.hears, PLAY.hears), PASS.hears), HAND.hears), GUARD.hears), LOAD.hears),
    holds: beside(beside(beside(beside(beside(beside(BASE.holds, PLAY.holds), PASS.holds), HAND.holds), GUARD.holds), LOAD.holds), ROAD.holds),
  };
  return joined;
}

export const actRow = <K extends ActKind>(kind: K): ActRow<K> => table().acts[kind] as unknown as ActRow<K>;
export const tallyRow = (of: Tally): TallyRow => table().tallies[of];
export const hearsRow = (what: Hears): HearsRow => table().hears[what];
export const holdRow = <S extends StandingName>(what: S): HoldRow<S> => table().holds[what] as unknown as HoldRow<S>;

/** The words that have no row yet, by family: what is left to build. Empty when the language is whole. */
export function notBuiltYet(): Readonly<Record<string, readonly string[]>> {
  const out: Record<string, string[]> = {};
  for (const [name, f] of Object.entries(families())) {
    const parts = { act: f.acts, tally: f.tallies, hears: f.hears, holds: f.holds } as Readonly<Record<string, Readonly<Record<string, { readonly unbuilt?: true }>>>>;
    const left = Object.entries(parts).flatMap(([part, rows]) => Object.entries(rows).flatMap(([word, r]) => (r.unbuilt === true ? [`${part} ${word}`] : [])));
    if (left.length > 0) out[name] = left;
  }
  return out;
}
