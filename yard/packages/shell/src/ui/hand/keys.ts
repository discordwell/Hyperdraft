// The keys of a hand a game draws itself (Hand.tsx has its own), by the same rule: 1 to 9 and 0 pick the card in that
// place of the row, the same number puts it back, the arrows go between the things it can go to, and Enter plays it where
// it goes one way. A game whose cards keep their places leaves an empty one where a card was played. It hands its keys
// over by `takeHandKeys` (now.ts).

import type { ActionKey } from "../../game.ts";
import { HAND_KEYS } from "./now.ts";

/** What the row holds as a key comes: a card's uid in each place, undefined where one was played. */
export type HandRow = {
  readonly at: readonly (number | undefined)[];
  /** The card picked up. */
  readonly aim: number | null;
  /** Every way a card can be played now. */
  readonly playsOf: (uid: number) => readonly { readonly key: ActionKey; readonly target: number | null }[];
  /** A question is asked of the hand ("put a card back"): a number goes to its card, and Enter answers with it. */
  readonly choosing: boolean;
};

/**
 * What a key does: picks a card up, puts it back, goes to a card that can't be picked up (its words say why) or that
 * answers the question asked, goes to a place `step` along, or plays a card. Null: the key is not the hand's.
 */
export type KeyDoes = { readonly t: "pick" | "drop" | "read"; readonly uid: number } | { readonly t: "place"; readonly step: -1 | 0 | 1 } | { readonly t: "play"; readonly key: ActionKey } | null;

const STEPS: Readonly<Record<string, -1 | 1>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function keyDoes(key: string, row: HandRow): KeyDoes {
  const n = key.length === 1 ? HAND_KEYS.indexOf(key) : -1;
  if (n >= 0) {
    const uid = row.at[n];
    if (uid === undefined) return null;
    if (row.aim === uid) return { t: "drop", uid };
    return { t: row.choosing || row.playsOf(uid).length === 0 ? "read" : "pick", uid };
  }
  if (row.aim === null) return null;
  const step = STEPS[key];
  if (step !== undefined) return { t: "place", step };
  if (key !== "Enter") return null;
  const plays = row.playsOf(row.aim);
  return plays.length === 1 ? { t: "play", key: plays[0]!.key } : { t: "place", step: 0 };
}
