// The dare on an empty hand (2026-12-24: Nothing Up My Sleeve): the next door shuts with no card left in his hand. It is
// taken, judged, forfeited and owed as every dare is (index.ts); what is its own is here: what wins it, and its words. The
// cage counts the hand as the door shuts (cage/rules.ts `handAtDoor`). Its card says `betEmpty`.

import type { TurnMark } from "../types.ts";
import { numberWord } from "../cage/words.ts";

/** Whether a door wins it: one that shut with no card in his hand, held or not, on however many heads. */
export const emptyDoor = (mark: TurnMark): boolean => mark.kind === "door" && mark.hand === 0;

/** What the next door must do, as every place that names the dare says it. In these words, as asked, 2026-12-24. */
export const SHUTS_EMPTY = "shuts with your hand empty";
export const EMPTY_DOOR = `the next door ${SHUTS_EMPTY}`;
/** What his hand holds now, which such a dare is judged by. */
export const handNow = (cards: number): string => (cards === 0 ? "It's empty now." : cards === 1 ? "One card is in it now." : `${numberWord(cards).replace(/^./, (c) => c.toUpperCase())} cards are in it now.`);
