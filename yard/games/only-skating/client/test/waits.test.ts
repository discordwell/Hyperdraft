// The page that goes while the fight after it is still on its way (turns.ts). Regression (a first visit on a line of 90 KB a
// second, 2026-12-24): after the story's last CONTINUE its picture stood cut off at the kerb's height for fifteen seconds,
// over a bare page with "Loading the fight" in its corner: the cut that lets the kerb stand still in a turn held for the
// wait before it too.

import { expect, it } from "vitest";
import { TURNS } from "../turns.ts";

it("the page that goes is cut at the kerb in its turn, and stands whole down to the chalk line while the next is waited for", () => {
  const cuts = TURNS.split("\n").filter((rule) => rule.includes("::view-transition-old(root)") && rule.includes("clip-path"));
  const waits = cuts.filter((rule) => rule.startsWith("html[data-waits]"));
  expect(cuts.length - waits.length).toBe(1);
  // Where the button she pressed fills there is no chalk line, and it stands whole to its foot.
  expect(waits.map((rule) => /clip-path: (.+?) !important/.exec(rule)?.[1])).toEqual(["inset(0 0 6px 0)", "none"]);
  expect(TURNS).toMatch(/html\[data-waits\] body::after \{[^}]*height: 6px;/);
});
