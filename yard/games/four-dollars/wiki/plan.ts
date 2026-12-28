// What a run of Harrow, 1931 is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`). The board of
// cases, the days off and what each case pays are read from the pack.

import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanLook } from "../../../packages/wiki/src/plan/look.ts";
import { ON_PAPER } from "../../../packages/wiki/src/plan/look.ts";

/** His wiki is a case's file, paper with ink on it, where his table is dark: the light words of the one can't be read on the other. */
export const look: PlanLook = ON_PAPER;
/** In the wiki's frame too, on the frame's own ground: the frame's bar would be his marker's yellow, and a cell's light number can't be read on that. */
export const css = `:root.pl-in { ${Object.entries(ON_PAPER).filter(([of]) => of !== "paper").map(([of, ink]) => `--pl-${of}: ${ink};`).join(" ")} }`;

export const own: OwnPlan = {
  taken: "No case has gone sour, a case that pays by how it ends is ended for its cards, and neither what you find by an extra step nor what a morning's visitor asks or gives is counted.",
  // A case he has closed is not dealt again, and most of Act 2's hard ones have a relic of their own on the table (relics/tables.ts).
  stops: { hard: { once: true } },
};
