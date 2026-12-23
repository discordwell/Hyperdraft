// What he finds in a case, step by step: a step that asks something, and its answer once it is filled. By the case's id,
// then the step's own id (the first word given to `step(...)`). A step that is a deed ("Get them over the wall") has
// none. The client shows it as the step fills, on the case's receipt and in the casebook. Outside `content`, so no hash,
// seed or trace moves.
//
// Seven words at the most, 56 letters, and only what the case itself shows or its people say.

import type { CaseId } from "@yard/core";
import { caseId } from "@yard/core";
import { ANCHOR, ASHWORTH_STUDY, CLEAN_HANDS } from "../act1/cases.ts";

export const found: Readonly<Record<CaseId, Readonly<Record<string, string>>>> = {
  // --- Act 1
  [ANCHOR]: { who_wants_the_letter: "Ashworth sends silver up the Hill, Fridays." },
  // Burned or not: with the letter in the fire he reads the same in the other papers.
  [ASHWORTH_STUDY]: { the_locked_cabinet: "Ashworth sends silver up the Hill, Fridays." },
  [CLEAN_HANDS]: { the_coat_lining: "A harmonica, sewn into the lining.", who_he_was: "Whistling Joe Mercer. He played for nickels." },
  [caseId("two_undertakers")]: { who_he_was: "Emil Benes, docker. He owed the Ragman." },
  [caseId("four_pieces_of_a_letter")]: { put_it_together: "\"Ma, don't let the gray gloves in.\"" },
  [caseId("the_eleventh_day_of_the_dance")]: { number_thirty_ones_locker: "Her dance card. Nine days, one partner." },
  [caseId("five_on_the_stairs")]: { over_the_tracks: "In the bag: stolen silver, for the Hill." },
};

/** What a step of a case told him once it was filled, or null for one that asks nothing. */
export const foundIn = (id: CaseId | null, step: string): string | null => (id === null ? null : (found[id]?.[step] ?? null));
