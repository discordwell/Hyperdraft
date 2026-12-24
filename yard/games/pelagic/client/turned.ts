// The cards a look turned up while END TURN plays (Whisk's, as he eats): nobody is asked there, and the dearest is taken by
// itself (mechanics/fall/verbs/card.ts `takeLooks`). The rules lay them on the spent pile and take them from it; the page
// has them come out of the deck and stand in the water, as the ones she is asked about do (looking.tsx).

import type { GameEvent } from "../../../packages/core/src/index.ts";
import { FALL, FALL_EV } from "../mechanics/types.ts";

/** `up`: they are the look's, all of them. `took`: the one that went to the hand, once they have gone; else undefined. */
export type Turned = { readonly uids: readonly number[]; readonly up: boolean; readonly took?: number | null };

const laid = (e: GameEvent): number | null => (e.e === "cardMoved" && e.from === "unseen" && e.to === "discard" ? (e.card as number) : null);
const looks = (e: GameEvent): boolean => e.e === "mech" && e.by === FALL && e.ev === FALL_EV.look;
/** A look that found her deck empty. */
export const findsNone = (e: GameEvent): boolean => e.e === "mech" && e.by === FALL && e.ev === FALL_EV.look && e.n === 0;

/** What of them is up after an event. */
export function turnedBy(was: Turned | undefined, e: GameEvent): Turned | undefined {
  const uid = laid(e);
  if (uid !== null) return { uids: was === undefined || was.up ? [uid] : [...was.uids, uid], up: false };
  if (was === undefined || (e.e === "shuffled" && !was.up)) return was;
  if (looks(e)) return was.up ? undefined : { ...was, up: true };
  if (!was.up) return undefined;
  // The one taken goes first; the others have gone with it.
  return e.e === "cardMoved" && was.took === undefined && was.uids.includes(e.card as number) ? { ...was, took: e.to === "hand" ? (e.card as number) : null } : was;
}

/** Of a row of events, those the page tells by itself: the last of such a look's cards is up, the one taken goes, and the rest is told with those. */
export function turnedIn(row: readonly (GameEvent | null)[]): ReadonlyMap<number, "up" | "goes" | "with"> {
  const out = new Map<number, "up" | "goes" | "with">();
  let was: Turned | undefined;
  let mine: number[] = [];
  row.forEach((e, i) => {
    if (e === null) return;
    const now = turnedBy(was, e);
    if (laid(e) !== null) mine = [...(now!.uids.length === 1 ? [] : mine), i];
    else if (now?.up === true && was?.up === false) {
      for (const j of mine) out.set(j, "with");
      out.set(i, "up");
    } else if (now?.up === true && e.e === "cardMoved" && now.uids.includes(e.card as number)) out.set(i, was?.took === undefined ? "goes" : "with");
    was = now;
  });
  return out;
}
