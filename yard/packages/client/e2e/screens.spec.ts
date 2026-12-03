// The screens a greedy run rarely reaches, by the hooks' driveTo (SPEC §14.2):
// the Fence, Study, the scry tray and the crowded cellar, each photographed,
// plus the 1024 by 768 encounter and board, the stage without WebGL, and a
// reload in the middle of a run. Each fails on any console error.

import { expect, test } from "@playwright/test";
import { perform, waitIdle } from "./drive.ts";
import { hooks, shot, watchErrors } from "./helpers.ts";

test("the Fence and Study, reached by driveTo", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular" } }));
  expect(await hooks(page, (y) => y.driveTo("fence"))).toBe(true);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "fence");
  await shot(page, "fence");
  await page.locator("[data-open=remove]").click();
  await shot(page, "fence-remove");
  await page.getByRole("button", { name: "BACK" }).click();
  const leave = await hooks(page, (y) => y.observation().legal.find((l) => l.action.t === "leaveFence")!);
  await perform(page, leave.key, leave.action);
  await waitIdle(page);
  expect(await hooks(page, (y) => y.driveTo("study"))).toBe(true);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "study");
  await shot(page, "study");
  expect(errors).toEqual([]);
});

test("the crowded cellar and a scry, at both sizes", async ({ page }) => {
  const errors = watchErrors(page);
  for (const size of [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.load({ cellar: { shuffles: 1, emptyTurns: 2 } }));
    await expect(page.locator("[data-enemy-uid]")).toHaveCount(6);
    await shot(page, "encounter-crowded");
    // Snoop scries: the tray covers the left column and the hand (S5).
    const snoop = await hooks(page, (y) => {
      const o = y.observation();
      if (o.screen.view !== "encounter") return null;
      const card = o.screen.hand.find((h) => h.name === "Snoop");
      return card === undefined ? null : (o.legal.find((l) => l.action.t === "play" && l.action.card === card.uid) ?? null);
    });
    if (snoop !== null) {
      await perform(page, snoop.key, snoop.action);
      await waitIdle(page);
      await expect(page.locator("[data-region=scry-tray]")).toBeVisible();
      await shot(page, "encounter-scry");
    }
  }
  expect(errors).toEqual([]);
});

test("the board at 1024 by 768, and a reload mid-run", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }, { save: true }));
  await shot(page, "encounter");
  expect(await hooks(page, (y) => y.driveTo("board"))).toBe(true);
  await shot(page, "board");
  const before = await hooks(page, (y) => y.observation());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=continue]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "board");
  expect(await hooks(page, (y) => y.observation())).toEqual(before);
  expect(errors).toEqual([]);
});

test("a lost run shows Room 9, then the summary", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 2, difficulty: "hard" } }, { save: true }));
  // driveTo's simple policy loses on Hard; Room 9 plays before the summary (SPEC §7.8).
  expect(await hooks(page, (y) => y.driveTo("over", 3000))).toBe(true);
  const result = await hooks(page, (y) => y.observation().screen);
  if (result.view === "over" && result.result === "lost") {
    await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
    // S18. Regression (2026-12-03): the panel re-chose its scene after marking it seen and fell back to a log line.
    await page.waitForTimeout(400);
    await expect(page.getByText("From the Top")).toBeVisible();
    await expect(page.getByText("Again, from the four dollars.", { exact: false })).toBeVisible();
    await shot(page, "room9");
    await page.locator("[data-control=room9-next]").click();
  }
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  await shot(page, "over-lost");
  expect(errors).toEqual([]);
});

test("the stage without WebGL still draws", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1&nowebgl=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  await expect(page.locator("[data-stage=fallback]")).toBeVisible();
  await shot(page, "no-webgl");
  expect(errors).toEqual([]);
});
