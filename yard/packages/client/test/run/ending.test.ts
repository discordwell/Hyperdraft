// Regression (the page after a first win, 2026-12-24): after a win on Regular, REGULAR again was the lit press, and eight
// dark shapes stood beside HARD with nothing that said what they were but a tooltip.

import { expect, it } from "vitest";
import { assets, frameAt, renderWithCutscene, tagsWith } from "../encounter/helpers.ts";
import { win } from "../shared/ends.ts";
import { testStore } from "../shared/store-runs.ts";

it("the page after a win on Regular lights HARD till he has won there, and says how many tell it another way", async () => {
  await assets();
  const p = testStore();
  win(p);
  p.store.advanceCutscene(true);
  const page = renderWithCutscene(p.store, frameAt(1024, 768));
  expect(tagsWith(page, { "data-move-on": "again" }).map((t) => [/data-control="(\w+)"/.exec(t)![1], /data-first/.test(t)])).toEqual([["hard", true], ["regular", false]]);
  expect(page.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).toContain("Win, and these eight each tell it another way.");
});
