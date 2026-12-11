// Acts 2 and 3's moments no save holds (notes/acts-client-asks.md items 1, 2 and 10): the card between acts over each
// later act's cold open (rule 186: its number alone, no name and no line, BUILD-WORDS W3), the Ball's wordless panel as its second beat opens, and the won run's ending pictures one
// by one before Room 9's win (R9), the Ledger's type set over its blank bands. Each is photographed into
// gfx/out/shots/drawn/ at 1440 by 900 with every check the frames pass makes that applies.

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { noir } from "@yard/content-noir";
import { observe } from "@yard/core";
import type { CheckReport } from "../../src/shared/hooks/checks.ts";
import { FROZEN_PAGE } from "../browser.ts";
import { watchErrors } from "../../e2e/helpers.ts";
import { frame, loadFrame } from "../input/frames.ts";

const OUT = new URL("../out/shots/drawn/", import.meta.url).pathname;

type Hooks = { __yard: { ready(): Promise<void>; settled(): Promise<void>; check(o?: unknown): Promise<CheckReport>; actCard(c: unknown): void; ending(n: number): void; beatPanel(p: string | null): void } };

async function open(page: Page, tags: readonly string[]): Promise<void> {
  await page.goto(FROZEN_PAGE);
  await page.evaluate("window.__yard.ready()");
  await loadFrame(page, tags);
  await page.evaluate("window.__yard.settled()");
}

async function shoot(page: Page, name: string): Promise<CheckReport> {
  await page.evaluate("window.__yard.settled()");
  const report = await page.evaluate(() => (window as unknown as Hooks).__yard.check({ words: false }));
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: `${OUT}${name}.png` });
  return report;
}

for (const act of [2, 3] as const)
  test(`the card between acts over Act ${act}'s cold open`, async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, [`act-card:${act}`]);
    await page.evaluate((c) => (window as unknown as Hooks).__yard.actCard(c), { act });
    await shoot(page, `act-card-${act}`);
    await expect(page.locator("[data-region=act-card]")).toBeVisible();
    await expect(page.locator("[data-region=act-card] h1")).toHaveText(act === 2 ? "ACT TWO" : "ACT THREE");
    // Rule 186 and BUILD-WORDS W3: the act's number alone, no name, no quoted line.
    await expect(page.locator("[data-region=act-card]")).not.toContainText(noir.content.acts[act - 1]!.name.toUpperCase());
    await expect(page.locator("[data-region=act-card] blockquote")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

test("the Ball's panel as its second beat opens", async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, ["case:the_civic_improvement_ball", "beat:2"]);
  await page.evaluate(() => (window as unknown as Hooks).__yard.beatPanel("panel.ball"));
  await shoot(page, "ball-panel");
  await expect(page.locator("[data-region=beat-panel] img")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the won run's ending, picture by picture, then Room 9's win", async ({ page }) => {
  const errors = watchErrors(page);
  const won = frame(["screen:won"]);
  const o = observe(noir, won.save);
  const ending = o.screen.view === "over" ? o.screen.ending : [];
  // The Ledger, the court (Her Mark stage 1's look, defect 3), Ida's doorstep, the last image.
  expect(ending.map((p) => p.panel).slice(0, 3)).toEqual(["panel.ledger", "panel.end.court", "panel.doorstep_home"]);
  expect(ending.length).toBe(4);
  await open(page, ["screen:won"]);
  for (const [n, p] of ending.entries()) {
    await page.evaluate((i) => (window as unknown as Hooks).__yard.ending(i), n);
    await shoot(page, `ending-${n + 1}-${p.panel.replace("panel.", "")}`);
    // The ending plays through the cutscene player (story v2 K7).
    await expect(page.locator(`[data-cutscene="ending"][data-panel-id="${p.panel}"]`)).toBeVisible();
    // The ending's front page in the words table's words (2026-12-09).
    if (p.panel === "panel.ledger") await expect(page.locator("[data-ledger=headline]")).toContainText("ASHWORTH TRUST CLOSES ITS DOORS");
  }
  await page.evaluate(() => (window as unknown as Hooks).__yard.ending(99));
  const report = await shoot(page, "ending-won");
  // The words build (BUILD-WORDS W10, 2026-12-09): Strand closes a won run only on a profile that has lost one (her-mark.test.ts);
  // a recorded frame opens on a new profile, so no line, no seed and no COPY.
  await expect(page.locator("[data-region=strand]")).toHaveCount(0);
  await expect(page.locator("[data-region=over]")).not.toContainText("SEED");
  expect(report.results).toEqual([]);
  expect(errors).toEqual([]);
});
