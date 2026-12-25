// The pages and the hand as they are heard (pages.ts, hand.ts, told.ts).

import { describe, expect, it } from "vitest";
import type { Page } from "../../src/audio/pages.ts";
import { pageSounds } from "../../src/audio/pages.ts";

const OFFICE: Page = { screen: "board", hub: "office", lead: null, drawer: null, phase: null, picture: null, act: null, shop: false, ask: null, resting: false, picked: null, noes: 0, read: 0, session: 1, back: 0, outside: false };
const from = (was: Partial<Page>, now: Partial<Page>) => pageSounds({ ...OFFICE, ...was }, { ...OFFICE, ...now }).map((h) => h.sound);

describe("a page", () => {

  // Regression (2026-12-23, a watcher): the shop was the office until something was bought in it.
  it("the shop's bell rings as its page opens, and not again as the first thing is bought", () => {
    expect(from({}, { shop: true, ask: "fence" })).toEqual(["shop.bell"]);
    expect(from({ shop: true, ask: "fence" }, { shop: true, screen: "fence" })).not.toContain("shop.bell");
  });
});
