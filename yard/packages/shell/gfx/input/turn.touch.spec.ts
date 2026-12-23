// One page gives way to the next in the browser itself (src/app/turn.ts; test/turn.test.ts holds its rules on stand-ins):
// the page that goes is seen fading over the one that comes, and the one that comes takes a press meanwhile. A browser that
// draws a page as a picture lets no press through to it, and both engines did that to the page that comes as well at first
// (2026-12-23), so a quick player's press would have been lost. The turn is slowed by the page's own sheet, as a game's may.

import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { finger, tap } from "./finger.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no pages to turn");

test("the page that goes fades over the one that comes, which takes a press at once", async ({ page, browserName }) => {
  await page.goto("index.html?hooks=1");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  test.skip(await page.evaluate(() => typeof document.startViewTransition !== "function"), "this browser has no such thing, and cuts");
  await page.addStyleTag({ content: ":root { --turn-ms: 4000ms !important; }" });
  const f = await finger(page, browserName);
  const now = () =>
    page.evaluate(() => {
      const root = document.documentElement;
      const { turnFrom, turnTo } = root.dataset;
      return { kind: document.body.getAttribute("data-page-kind"), turn: turnFrom === undefined ? null : `${turnFrom} > ${turnTo}`, seen: Number(getComputedStyle(root, "::view-transition-old(root)").opacity), idle: (window as unknown as Win).__yard.idle() };
    });
  const press = async (control: string) => {
    const at = (await page.locator(`[data-control="${control}"]`).first().boundingBox())!;
    await tap(f, { x: at.x + at.width / 2, y: at.y + at.height / 2 });
  };
  await press("new-run");
  await expect.poll(async () => (await now()).turn).toBe("title > newRun");
  await expect.poll(async () => ((n) => n.kind === "newRun" && n.seen < 0.9)(await now())).toBe(true);
  const half = await now();
  expect(half.seen, "the page that goes is still seen").toBeGreaterThan(0);
  expect(half.idle, "a page that turns is not at rest").toBe(false);
  await press("start");
  await expect.poll(async () => (await now()).kind, { message: "the page that came took the press" }).not.toBe("newRun");
  await expect.poll(async () => ((n) => n.turn === null && n.idle)(await now()), { timeout: 30_000, message: "the turn is over" }).toBe(true);
});
