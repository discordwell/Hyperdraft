// The journal (SPEC §3.1): each committed action with its name and the
// narration lines @yard/protocol's `narrate` writes for it. The LOG drawer,
// the calendar's past days and the run summary read it. Plain data, saved
// with the run.

import type { ActNo, ActionType } from "@yard/core";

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
};
