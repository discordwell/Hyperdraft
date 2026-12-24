// A press closes the tooltip over the control pressed, and none opens while the replay it starts plays (ui/Tip.tsx
// `pressed`, `quiet`; ask T7-tip-press, the second game's slice, 2026-12-11: pressed with a still mouse, Work's tooltip
// stayed open through the whole replay over the foes' statuses and the forecast, after 56 of 66 Works at 1024 by 768).
// On a fight frame at rest, the pointer moves onto the control that moves the fight on until its tooltip opens, presses
// it without moving, and the page is read through the replay: no tooltip is open while it plays, nor after it while the
// pointer stays still; once the pointer moves, the tooltip opens again. The store's rule is test/tip.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

/** Longer than a hover's wait (TIP_HOVER_MS). */
const QUIET_MS = 900;

const open = (page: Page) => page.evaluate(() => document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open") ?? null);

/**
 * A fight frame at rest whose control that moves the fight on is enabled and anchors a tooltip, and that control. The one
 * that ends a choice (`done`) is passed by: a choice of nothing sets nothing playing.
 */
async function fightWithMoveOn(page: Page): Promise<{ readonly save: unknown; readonly at: { readonly x: number; readonly y: number; readonly title: string } }> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && !f.tags.some((t) => /^(moment|drawer|intro|names|rest|scene)/.test(t))).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    if ((await page.evaluate(() => document.body.getAttribute("data-page-kind"))) !== "fight" || (await page.evaluate(() => document.body.getAttribute("data-page-over"))) !== null) continue;
    const at = await page.evaluate(() => {
      const el = [...document.querySelectorAll<HTMLButtonElement>('button[data-move-on][data-action-key]:not([data-move-on="done"])')].find((b) => !b.disabled && b.hasAttribute("data-tip"));
      if (el === undefined) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, title: el.getAttribute("data-tip") ?? "" };
    });
    if (at !== null) return { save, at };
  }
  throw new Error("no scripted frame draws a fight at rest whose control that moves it on is enabled and anchors a tooltip");
}

for (const size of SIZES)
  test(`at ${size.width} by ${size.height}, a press closes the control's tooltip and none opens while its replay plays`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(size);
    // Without the 3D stage, which draws no tooltip and takes a second a frame without a GPU.
    await page.goto("index.html?hooks=1&motion=light&nowebgl=1");
    await page.waitForFunction(() => "__yard" in window);
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    const { at } = await fightWithMoveOn(page);
    await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));

    await page.mouse.move(at.x - 3, at.y, { steps: 2 });
    await page.mouse.move(at.x, at.y, { steps: 2 });
    await expect.poll(() => open(page), { message: `${at.title}'s tooltip once the pointer is on it` }).toBe(at.title);

    // The press, the pointer still: read the page every frame until the replay ends.
    await page.evaluate(() => {
      const w = window as unknown as { __seen: { busy: number; openWhileBusy: string[] } };
      w.__seen = { busy: 0, openWhileBusy: [] };
      const look = () => {
        if (document.body.getAttribute("data-busy") === "true") {
          w.__seen.busy++;
          const o = document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open");
          if (o !== undefined && o !== null) w.__seen.openWhileBusy.push(o);
        }
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForFunction(() => document.body.getAttribute("data-busy") === "true", undefined, { timeout: 10_000 });
    await page.waitForFunction(() => (window as unknown as Win).__yard.idle(), undefined, { timeout: 60_000 });
    const seen = await page.evaluate(() => (window as unknown as { __seen: { busy: number; openWhileBusy: string[] } }).__seen);
    expect(seen.busy, "frames read while the replay played").toBeGreaterThan(0);
    expect(seen.openWhileBusy, "tooltips open while the replay played").toEqual([]);
    await page.waitForTimeout(QUIET_MS);
    expect(await open(page), "a tooltip open after the replay, the pointer still since the press").toBeNull();

    // The pointer moves: the anchor under it opens its tooltip again.
    const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("[data-tip]")?.getAttribute("data-tip") ?? null, at);
    if (under === null) return;
    await page.mouse.move(at.x + 2, at.y + 1, { steps: 2 });
    await expect.poll(() => open(page), { message: `${under}'s tooltip once the pointer moves on it` }).toBe(under);
  });
