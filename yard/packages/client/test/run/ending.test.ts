// Regression (the page after a first win, 2026-12-24): after a win on Regular, REGULAR again was the lit press, and eight
// dark shapes stood beside HARD with nothing that said what they were but a tooltip.

import { expect, it } from "vitest";
import { noir, noirStory } from "@yard/content-noir";
import { LEDGER_PAGES } from "../../src/run/Ledger.tsx";
import { assets, frameAt, renderWithCutscene, tagsWith } from "../encounter/helpers.ts";
import { win } from "../shared/ends.ts";
import { testStore } from "../shared/store-runs.ts";

it("the page after a win on Regular lights HARD till he has won there, and says how many tell it another way", async () => {
  await assets();
  const p = testStore();
  win(p);
  p.store.goHub({ at: "walk" });
  p.store.advanceCutscene(true);
  const page = renderWithCutscene(p.store, frameAt(1024, 768));
  expect(tagsWith(page, { "data-move-on": "again" }).map((t) => [/data-control="(\w+)"/.exec(t)![1], /data-first/.test(t)])).toEqual([["hard", true], ["regular", false]]);
  expect(page.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).toContain("Win, and these eight each tell it another way.");
});

// Regression (a stranger, 28 December 2026): the ending began as Ashworth fell, and no page showed his last word or what was left of him.
it("Ashworth's last word stands before the ending, and one press goes on", async () => {
  await assets();
  const p = testStore();
  win(p);
  const page = renderWithCutscene(p.store, frameAt(1024, 768));
  expect(tagsWith(page, { "data-region": "close-card" })).toHaveLength(1);
  expect(tagsWith(page, { "data-speech": "bust/ashworth" })).toHaveLength(1);
  expect(tagsWith(page, { "data-region": "close-slip" })).toEqual([]);
  p.store.goHub({ at: "walk" });
  expect(p.store.getSnapshot().cutscene).toMatchObject({ id: "ending", at: 0 });
  p.store.advanceCutscene(true);
  expect(p.store.getSnapshot()).toMatchObject({ screen: "over", seam: null, cutscene: null });
});

// Regression (a stranger, 28 December 2026): the last headline read ALDERMAN ASHWORTH DEAD, and no page before it had called him that.
it("a headline gives nobody a title the story has not given him before", () => {
  const said = JSON.stringify([noirStory, noir.content.enemies, noir.content.cases]).toLowerCase();
  const surnames = new Set(Object.values(noir.content.enemies).map((e) => e.name.split(" ").at(-1)!.toLowerCase()));
  expect(surnames).toContain("ashworth");
  const titled = Object.values(LEDGER_PAGES).flatMap((p) => [p.headline, p.below]).flatMap((line) => {
    const words = line.toLowerCase().split(" ");
    return words.flatMap((w, i) => (i > 0 && surnames.has(w) ? [`${words[i - 1]} ${w}`] : []));
  });
  expect(titled.filter((t) => !said.includes(t))).toEqual([]);
});
