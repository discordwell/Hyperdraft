// Every enemy shows its pattern by pointing and its wiki page by a press, wherever it stands: its plate, its figure, its
// chips, a figure waiting for its wave; and the Scene by its chips (the owner's late notes, 2026-12-06, item 10: "only
// some enemies have the Wiki and the mouseover showing their attack patterns"). Regressions: a waiting figure's tooltip
// said "Not in the fight yet." and a press opened nothing; an enemy's figure had no tooltip; the Scene showed only its
// move now. test/encounter/patterns.test.ts draws every content enemy's and Scene's pattern; here the screen shows it.

import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { waitIdle } from "../../e2e/drive.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { frameObs, loadFrame } from "./frames.ts";

const SHOTS = new URL("../../shots/tidy/patterns/", import.meta.url).pathname;

async function ready(page: Page, tags: readonly string[], want: (o: Observation) => boolean): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [frameObs(tags, want).id]);
  await waitIdle(page);
  return errors;
}

/** A point of `at` that nothing stands over (a figure waiting behind a fighter shows only its uncovered part). */
async function openPoint(at: Locator): Promise<{ readonly x: number; readonly y: number }> {
  const p = await at.evaluate((el) => {
    const r = el.getBoundingClientRect();
    for (let fy = 0.5; fy > 0.05; fy -= 0.05) {
      for (const fx of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]) {
        const x = r.left + fx * r.width;
        const y = r.top + fy * r.height;
        const hit = document.elementFromPoint(x, y);
        if (hit !== null && (hit === el || el.contains(hit))) return { x, y };
      }
    }
    return null;
  });
  if (p === null) throw new Error("nothing of it can be pointed at");
  return p;
}

/** Points at `at`, then the open tooltip shows a pattern; a press opens a panel with the pattern and a wiki link. */
async function readsPattern(page: Page, at: Locator, wiki: RegExp, shot: string): Promise<void> {
  await page.mouse.move(0, 0);
  const p = await openPoint(at);
  await page.mouse.move(p.x, p.y);
  const tip = page.locator("[data-tip-open]");
  await expect(tip.locator("[data-pattern-move]").first()).toBeVisible();
  await page.screenshot({ path: `${SHOTS}${shot}-tip.png` });
  await page.mouse.click(p.x, p.y);
  const panel = page.locator("[data-region=inspect]");
  await expect(panel).toBeVisible();
  await expect(panel.locator("[data-inspect-pattern] [data-pattern-move]")).not.toHaveCount(0);
  await expect(panel.getByRole("link", { name: "WIKI" })).toHaveAttribute("href", wiki);
  await page.screenshot({ path: `${SHOTS}${shot}-panel.png` });
  await panel.getByRole("button", { name: "Close" }).click();
}

const encounter = (o: Observation) => (o.screen.view === "encounter" ? o.screen : null);

test("a figure waiting for its wave shows its pattern and its wiki page", async ({ page }) => {
  const errors = await ready(page, ["tier:normal"], (o) => (encounter(o)?.stage.waiting.length ?? 0) > 0);
  const figure = page.locator("[data-stander=waiting]").first();
  const id = await figure.getAttribute("data-stander-id");
  await readsPattern(page, figure, new RegExp(`enemies/${id!.replace(/_/g, "-")}\\.html$`), "waiting");
  expect(errors).toEqual([]);
});

test("an enemy's figure, plate and chips each show its pattern and its wiki page", async ({ page }) => {
  const errors = await ready(page, ["turn-start", "enemies:2"], (o) => encounter(o)?.enemies.some((e) => e.intent !== null) === true);
  const o = await hooks(page, (y) => y.observation());
  const e = encounter(o)!.enemies.find((x) => x.intent !== null)!;
  const wiki = new RegExp(`enemies/${e.enemy.replace(/_/g, "-")}\\.html$`);
  await readsPattern(page, page.locator(`[data-enemy-hit="${e.uid}"]`), wiki, "figure");
  await readsPattern(page, page.locator(`[data-enemy-uid="${e.uid}"] [data-enemy-hp]`).first(), wiki, "plate");
  await readsPattern(page, page.locator(`[data-intent-of="${e.uid}"] [data-chip-sym]`).first(), wiki, "chips");
  // The plate's tooltip names the move it shows now: ringed in the row.
  await page.locator(`[data-enemy-uid="${e.uid}"] [data-enemy-hp]`).first().hover();
  await expect(page.locator("[data-tip-open] [data-pattern-move][data-now=true]")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("the Scene's chips show its pattern and its case's wiki page", async ({ page }) => {
  const errors = await ready(page, ["turn-start"], (o) => encounter(o)?.scene.intent != null);
  const o = await hooks(page, (y) => y.observation());
  const kase = encounter(o)!.case.id.replace(/_/g, "-");
  await readsPattern(page, page.locator("[data-scene-chips] [data-chip-sym]").first(), new RegExp(`cases/${kase}\\.html#scene$`), "scene");
  expect(errors).toEqual([]);
});
