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
};
