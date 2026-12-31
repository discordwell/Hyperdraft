// What a card says besides its own words, for the page's notes and for whoever plays without a page (packages/players).

import { stays } from "./cards.ts";
import { ALL as CARDS } from "./joins.ts";

/** Verbs that look for whoever is highest in his row (page.tsx `HIGHEST` shows whom). */
const HIGHEST: ReadonlySet<string> = new Set(["month", "highest", "party", "nepotism", "standup"]);
const LEFTMOST = "Of several on the same step it is the first from the left.";
const STAYS = "It stays until the fight is over.";
/** What a card says besides that lies on the table from then on; and whom one can't outdo: two players had counted on a chain of three, and two of them had the same job (2026-12-30). On the card it was a line too much for a phone. */
const SAME_JOB = "Nobody outdoes somebody with the same job: then it is the next one before him.";
const ONE_ONLY = "One can only outdo one, and the new one takes the place of whoever it was until now.";
const BESIDES: Readonly<Record<string, string>> = { conference: "Nobody makes new calls because of a call. Somebody whose job that is works once, and these go on ringing.", exit: "Whoever came today does nothing first. You can send anybody of yours home: drag them onto your cards.", seating: SAME_JOB, openplan: SAME_JOB, package: SAME_JOB, team: ONE_ONLY, groupchat: ONE_ONLY, olympics: ONE_ONLY, thread: "It is that much longer each time you play it, for the rest of the run." };
export const noteOf = (id: string): string => [...(CARDS[id]?.does.some((u) => HIGHEST.has(u.v)) ? [LEFTMOST] : []), ...(stays(id) ? [STAYS] : []), ...(BESIDES[id] === undefined ? [] : [BESIDES[id]])].join(" ");
/** Whether it shows him something new, and so can't be taken back: with Fingerless Gloves on the last card of the hand draws one, and nothing had said so before UNDO was gone (a player on Hard, 2026-12-30). */
export const SHOWS = "A new card is drawn then, so you can't undo it.";
