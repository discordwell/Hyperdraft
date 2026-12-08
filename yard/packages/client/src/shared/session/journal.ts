// The journal (SPEC §3.1): each committed action with its name and the
// narration lines @yard/protocol's `narrate` writes for it. The LOG drawer,
// the calendar's past days and the run summary read it. Plain data, saved
// with the run.

import type { ActNo, ActionType, LeadId, LeadView } from "@yard/core";
import { actionKey } from "@yard/core";
import type { Told } from "@yard/content-noir";

export type JournalEntry = {
  readonly key: string;
  /** The action's name, as `actionNames` gives it: the words the text game prints. */
  readonly name: string;
  readonly t: ActionType;
  /** The run's act and day when the action was taken. */
  readonly act: ActNo;
  readonly day: number;
  /** The encounter's case name, when the action was taken in one. */
  readonly caseName: string | null;
  readonly lines: readonly string[];
  /**
   * The run summary's account (§7.8), absent in older saves: HP after the
   * action, the encounter's turn when it was taken in one, and, when it closed
   * a case, the HP the case's rewards healed.
   */
  readonly hp?: number;
  readonly turn?: number;
  readonly closeHeal?: number;
  /**
   * The story the step told, on a step that turned the day or started an act (office-and-city.md §9.2, §11.4): the
   * close scene of what the player did and the passages that reached the office. The notebook replays them and a
   * resumed run reopens on the last.
   */
  readonly told?: Told;
  /** The picture the told close scene stands on (the closed case's place, a day off's building), or absent. */
  readonly place?: string;
  /** A followed lead and what it paid as the board showed it: the case card's opening and pays read them (§7). */
  readonly followed?: { readonly lead: LeadId; readonly pays: LeadView["pays"] };
};

/**
 * Whether the newest telling's close scene was already said on its day off's own screen: Rest's beat speaks the rest
 * line and the Fence's host speaks hers. The close card then shows only what was handed on, or nothing (hub look,
 * defect 10: the Rest line played at the cot and again in the card; Sorkin's line again after LEAVE).
 */
export function sceneSaid(journal: readonly JournalEntry[]): boolean {
  const i = journal.findLastIndex((e) => e.told !== undefined);
  if (i < 0) return false;
  const told = journal[i]!;
  for (let j = i; j >= 0; j--) {
    const e = journal[j]!;
    if (e.act !== told.act || e.day !== told.day) return false;
    if (e.t === "offDuty") return e.key === actionKey({ t: "offDuty", what: "rest" }) || e.key === actionKey({ t: "offDuty", what: "fence" });
  }
  return false;
}
