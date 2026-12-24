// What each foe means to do, while the turn is told: its sign lights as it sets off and is gone as its blow lands (one of several
// counts down with them); none stands over anybody then until her turn begins, and with it come the next ones.

import type { Beat } from "../../../../packages/shell/src/game.ts";
import { readMove } from "./told.ts";

export type Meant = {
  /** Who is at it, and how many of its blows are still to land. */
  readonly at: string | null;
  readonly left: number;
  /** Whose is done. */
  readonly done: readonly string[];
  /** Nobody's stands there any more: she lies there. */
  readonly over: boolean;
  /** Her turn has begun: the next ones are known. */
  readonly next: boolean;
  /** Who has got into another shell: what is written at his feet is of that one from then on. */
  readonly into: readonly string[];
};
export const STAND: Meant = { at: null, left: 0, done: [], over: false, next: false, into: [] };
const lands = (m: Meant): Meant => (m.at === null ? m : { ...m, at: null, left: 0, done: [...m.done, m.at] });

/** What a beat does to them. `same`: it is told together with the one before it. */
export function meantAfter(m: Meant, b: Beat, same: boolean): Meant {
  if (b.beat === "own" && b.move.startsWith("puts:")) return { ...m, into: [...m.into, b.who] };
  if (m.over || m.next) return m;
  if (b.beat === "own" && b.move === "dies") return { ...lands(m), over: true };
  if (b.beat === "turn") return b.who === "player" ? { ...STAND, into: m.into, next: true } : lands(m);
  if (b.beat === "own") {
    // Her card has made it another: a door that shuts does not butt.
    if (b.move === "means") return { ...m, done: [...m.done, b.who] };
    const move = readMove(b.move);
    if (move !== null) return { ...lands(m), at: b.who, left: move.hits };
    // What it says or what a rule of it does is told as it sets off.
    return m;
  }
  if (m.at === null || (b.beat === "hit" ? same && m.left > 0 : m.left > 0)) return m;
  return m.left > 1 ? { ...m, left: m.left - 1 } : lands(m);
}
