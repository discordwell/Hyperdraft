// The client's own screens, which no save holds (the frames pass draws every screen a save does): the title at first
// launch and NEW RUN, held to their words (screen R4's RUN_TARGETS, run-words.spec's title and new-run counts), and the
// settings and credits drawers, each in both skins (skins.spec's "every screen in skin A and B"), photographed into
// gfx/out/shots/drawn/ with every check the frames pass makes that applies.

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { CheckReport } from "../../src/shared/hooks/checks.ts";
import { FROZEN_PAGE } from "../browser.ts";
import { watchErrors } from "../../e2e/helpers.ts";

const OUT = new URL("../out/shots/drawn/", import.meta.url).pathname;

/** Each screen, and whether its words are the title's and NEW RUN's to count (a drawer's are not); `query` adds to the address. */
const SCREENS: readonly { readonly name: string; readonly go: (p: Page) => Promise<void>; readonly words: boolean; readonly query?: string }[] = [
  { name: "title", go: async () => {}, words: true },
  { name: "new-run", go: (p) => p.locator("[data-control=new-run]").click(), words: true },
  // BUILD.md V1: NEW RUN with the address's variant chosen (the owner, 2026-12-06, BRIEF 5.11).
  { name: "new-run-extra-loose", go: (p) => p.locator("[data-control=new-run]").click(), words: true, query: "&variant=extra-loose" },
  { name: "settings", go: (p) => p.locator("[data-control=settings]").click(), words: false },
  { name: "credits", go: (p) => p.locator("[data-control=credits]").click(), words: false },
];

for (const look of ["B", "A"] as const)
  for (const size of [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
  ])
    test(`the title, NEW RUN and the drawers in skin ${look} at ${size.width} by ${size.height}`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.setViewportSize(size);
      mkdirSync(OUT, { recursive: true });
      for (const s of SCREENS) {
        await page.goto(`${FROZEN_PAGE}&skin=${look}${s.query ?? ""}`);
        await page.evaluate(() => localStorage.clear());
        await page.reload();
        await page.evaluate("window.__yard.ready()");
        await s.go(page);
        await page.evaluate("window.__yard.settled()");
        const report = (await page.evaluate((w) => (window as unknown as { __yard: { check(o: unknown): Promise<CheckReport> } }).__yard.check({ words: w }), s.words)) as CheckReport;
        await page.screenshot({ path: `${OUT}${s.name}-${look}-${size.width}x${size.height}.png` });
        expect(report.results, `${s.name} in ${look} at ${size.width}`).toEqual([]);
      }
      expect(errors).toEqual([]);
    });
