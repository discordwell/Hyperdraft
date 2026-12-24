// A hand on the game's page in Chrome, for the tools that play it as a player would: a mouse, or a finger on a phone.

import type { launch } from "../../../packages/shell/gfx/browser.ts";
import { holding } from "../../../packages/shell/gfx/holding.ts";

type Browser = Awaited<ReturnType<typeof launch>>;
export type Page = Awaited<ReturnType<Browser["newPage"]>>;
type CDPSession = Awaited<ReturnType<ReturnType<Page["context"]>["newCDPSession"]>>;
export type Point = { readonly x: number; readonly y: number };
/** A hand: a mouse, or a finger. */
export type Hand = { press(at: Point): Promise<void>; drag(from: Point, to: Point, held?: () => Promise<void>): Promise<void> };

/** The moves a drag is made in. */
const STEPS = 14;

export const mouse = (page: Page): Hand => ({
  async press(at) {
    await page.mouse.move(at.x, at.y, { steps: 5 });
    await page.mouse.down();
    await page.mouse.up();
  },
  async drag(from, to, held) {
    await page.mouse.move(from.x, from.y, { steps: 5 });
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: STEPS });
    const end = await holding(page, to);
    await page.mouse.move(end.x, end.y, { steps: 2 });
    await held?.();
    await page.mouse.up();
  },
});

export const finger = (page: Page, cdp: CDPSession): Hand => ({
  press: (at) => page.touchscreen.tap(at.x, at.y),
  async drag(from, to, held) {
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: Point) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x: at.x, y: at.y }] });
    await touch("touchStart", from);
    for (let i = 1; i <= STEPS; i++) {
      await touch("touchMove", { x: from.x + ((to.x - from.x) * i) / STEPS, y: from.y + ((to.y - from.y) * i) / STEPS });
      await page.waitForTimeout(16);
    }
    await touch("touchMove", await holding(page, to));
    await held?.();
    await touch("touchEnd");
  },
});
