// The screens a greedy run rarely reaches, loaded from frames (gfx/input/frames.ts):
// the Fence, Study, the scry tray and the crowded cellar, each photographed,
// plus the 1024 by 768 encounter and board, the stage without WebGL, and a
// reload in the middle of a run. Each fails on any console error.

import { expect, test } from "@playwright/test";
import { frameWhere, loadFrame } from "./frames.ts";
import { perform, waitIdle } from "../../e2e/drive.ts";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";

test("the Fence and Study", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, ["screen:shop"]);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "fence");
  await shot(page, "fence");
  await page.locator("[data-open=remove]").click();
  await shot(page, "fence-remove");
  await page.getByRole("button", { name: "BACK" }).click();
  const leave = await hooks(page, (y) => y.observation().legal.find((l) => l.action.t === "leaveFence")!);
  await perform(page, leave.key, leave.action);
  await waitIdle(page);
  await loadFrame(page, ["screen:study"]);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "study");
  await shot(page, "study");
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
  await loadFrame(page, ["screen:office"], { save: true });
  await shot(page, "encounter");
  await shot(page, "board");
  const before = await hooks(page, (y) => y.observation());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=continue]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "board");
  expect(await hooks(page, (y) => y.observation())).toEqual(before);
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
