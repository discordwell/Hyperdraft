// The pages of a game with the wiki's frame are known once its entries are here, whoever asked for them.
//   node_modules/.bin/vitest run --project "shell*" packages/shell/test/wiki-comes.test.ts

import { afterEach, expect, it, vi } from "vitest";
import { ENTRIES } from "../src/wiki/entries.ts";
import { forgetPages, hasPage, opensPage, setFramed, wantPages } from "../src/wiki/pages.ts";

afterEach(() => {
  forgetPages();
  vi.unstubAllGlobals();
});

// Regression (Mothlight in the frame, 2026-12-24): the entries came behind the title, as the frame's parts do, before
// anything asked for the pages. Nobody told the pages, so the page the wiki opened on had its words lit and its cards and
// foes dark.
it("knows the cards and foes of entries that came behind the title", async () => {
  vi.stubGlobal("document", { baseURI: "http://x/" });
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ v: 1, game: { id: "g", title: "G" }, cards: [{ id: "wall", name: "Wall", kind: "Skill", rarity: "common", tiers: [{ cost: "1", text: [{ text: "Gain 5." }] }], does: [], words: [] }] })));
  setFramed(true);
  expect(hasPage("c:wall")).toBe(false);
  // Regression (2026-12-24): a press on what stood on the page did nothing until they were here. The wiki says that it opens.
  expect(opensPage("c:wall")).toBe(true);
  expect(await ENTRIES.want()).toBe(true);
  wantPages();
  expect(hasPage("c:wall")).toBe(true);
  expect([opensPage("c:wall"), opensPage("c:door")]).toEqual([true, false]);
});
