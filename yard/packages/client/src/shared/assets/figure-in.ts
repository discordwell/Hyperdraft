// Which painting of a bystander a case shows.

import { ASLEEP_IN } from "../../assets/cast.ts";
import { isReal } from "./resolve.ts";

/**
 * A bystander painted again for one case as the words build's pictures carry what its words no longer say (BUILD-WORDS
 * section 4, W13; the art's people.ts `cases`), where content stands the same person in the same place: Dot's room's
 * landlady in her doorway caught mid-word (first-run.new.md 3). Presentation only: the content and its hash are the same.
 */
const CASE_FIGURES: Readonly<Record<string, Readonly<Record<string, string>>>> = { somebodys_been_in_her_room: { landlady: "landlady_word" }, the_midnight_incline: { tuesday: "tuesday_afoot" } };

/** The figure a bystander is drawn as in a case: asleep where they sleep, else the one they stand there in awake. */
export const figureIn = (caseId: string, p: { readonly who: string; readonly figure?: string }): string => {
  const asleep = ASLEEP_IN[caseId]?.[p.who];
  return asleep !== undefined && isReal(`person/${asleep}`) ? asleep : awakeIn(caseId, p);
};

/** Awake: the figure content names, else the case's own painting of them, else theirs. */
export const awakeIn = (caseId: string, p: { readonly who: string; readonly figure?: string }): string => {
  const own = CASE_FIGURES[caseId]?.[p.who];
  // The case's own painting of them only where it is on disk: a drawing never stands in for a painting they have.
  return p.figure?.replace(/^person\./, "") ?? (own !== undefined && (isReal(`person/${own}`) || !isReal(`person/${p.who}`)) ? own : p.who);
};
