// What goes down under the hand stays down until what the press began is seen (packages/shell/src/ui/pressed.ts), in the game's
// own sheet as in the shell's: its rules for a button under the pointer stand over the shell's.

import { expect, it } from "vitest";
import { DOWN } from "../../../../packages/shell/src/ui/pressed.ts";
import { SHEET } from "../sheet.ts";

// Regression (filmed on a line of 75 KB a second, 2026-12-24): let go, REGULAR and CONTINUE stood lit up as if nobody had pressed them while the next page came.
it("a control that a press moves stays there after it is let go", () => {
  const moves = [...SHEET.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, who, how]) => who!.includes(":active") && /transl/.test(how!));
  expect(moves.length).toBeGreaterThan(4);
  for (const [, who] of moves) expect(who).toContain(`[${DOWN}]`);
});

// Regression (filmed on the same line, 2026-12-24): what lifts SKIP under the pointer stood over what presses it down, so for four tenths of a second nothing showed that it was pressed.
it("a control that lifts under the pointer goes down under a press", () => {
  const rules = [...SHEET.matchAll(/([^{}]+)\{([^{}]*)\}/g)], lifts = rules.filter(([, who, how]) => /button:hover/.test(who!) && /transform/.test(how!));
  const lifted = lifts.map(([, who]) => who!.trim().replace(/^:where\(.*?\)\)\s*/, "").replace(/:hover.*/s, ""));
  expect(lifted.length).toBeGreaterThan(1);
  for (const who of lifted) expect(rules.some(([, on, how]) => on!.includes(`${who}:is(:active, [${DOWN}])`) && /transform/.test(how!)), who).toBe(true);
});
