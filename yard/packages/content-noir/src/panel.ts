// The cutscenes between the acts (rule 186): how an act's file writes one panel.

import type { EndingSlot, Line } from "@yard/core";

/** A cutscene's picture with one choice (an empty `when` always holds) and its lines. */
export const panel = (id: string, ...says: [] | [Line] | [Line, Line]): EndingSlot => [{ when: [], panel: `panel.${id}`, says }];
