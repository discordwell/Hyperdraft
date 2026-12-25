// The title for a player with a run to go on with and runs behind him, the most a title ever has to hold, on a small laptop and
// on the shortest phone, the browser's own bars there: every control on it stands whole in the window, and its words in it.
// Regression (2026-12-23): with a line under CONTINUE that says where the run stands, four titles of seven cut that line, or
// the buttons under it, at an edge.

import type { Locator } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { begin, wayTo } from "../drive.ts";

const NONE = { now: 0, best: 0, wins: 0, runs: 0 };
const PAST = {
  streaks: { regular: NONE, hard: { now: 2, best: 3, wins: 9, runs: 12 } },
  last: [true, false, true].map((won) => ({ won, difficulty: "hard", at: null, where: "in act two", by: won ? null : "A foe" })),
};

const SIZES = [{ width: 1280, height: 640 }, { width: 712, height: 300 }];
const press = (what: Locator) => what.click({ timeout: 40_000 });

test("every control of the title stands whole in the window, and its words in it", async ({ page }) => {
  test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no title");
  test.setTimeout(120_000);
  await page.setViewportSize(SIZES[0]!);
  await page.goto("index.html");
  await begin(page, { press: (at) => press(page.locator(at).first()) });
  const slot = () => page.evaluate(() => Object.keys(localStorage).find((k) => k.startsWith("yard.") && k.endsWith(".save")) ?? null);
  await expect.poll(slot, { timeout: 40_000 }).not.toBeNull();
  await page.evaluate(([save, past]) => localStorage.setItem(save!.replace(/\.save$/, ".past"), past!), [await slot(), JSON.stringify(PAST)]);
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await page.reload();
    await page.locator('[data-control="continue"]:not([data-early] *)').waitFor({ timeout: 40_000 });
    await page.waitForTimeout(700);
    const cutNow = () => page.evaluate(() => {
      const out: string[] = [];
      const inside = (r: DOMRect, by: { left: number; top: number; right: number; bottom: number }, slack = 1, over = slack) => r.left >= by.left - slack && r.top >= by.top - over && r.right <= by.right + slack && r.bottom <= by.bottom + slack;
      const box = (r: DOMRect) => `${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)}`;
      const glass = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
      for (const el of document.querySelectorAll('[data-region="app"] button, [data-region="streak"], [data-region="last-runs"]')) {
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || getComputedStyle(el).visibility === "hidden") continue;
        const name = `${el.getAttribute("data-control") ?? el.getAttribute("data-region")} "${el.textContent}"`;
        if (!inside(r, glass)) out.push(`${name} stands at ${box(r)}`);
        // Its letters alone: what is drawn behind them may stand out over its edges.
        for (const each = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); each.nextNode() !== null; ) {
          const letters = document.createRange();
          letters.selectNodeContents(each.currentNode);
          const w = letters.getBoundingClientRect();
          if (!each.currentNode.parentElement!.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
          // A face's own box stands over its letters, by as much as a third of them.
          if (w.width > 0 && !inside(w, r, 4, parseFloat(getComputedStyle(each.currentNode.parentElement!).fontSize) / 3)) out.push(`${name}: its words at ${box(w)}, it at ${box(r)}`);
        }
      }
      return out;
    });
    expect(await cutNow(), `at ${size.width} by ${size.height}`).toEqual([]);
    // Regression (2026-12-24): on the shell's own title the button to press looked like every other. A game's own title draws it its own way.
    const grounds = (lit: boolean) => page.evaluate((lit) => [...document.querySelectorAll('[data-region="starts"] button')].filter((el) => el.hasAttribute("data-lit") === lit).map((el) => getComputedStyle(el).backgroundColor), lit);
    for (const ground of await grounds(true)) expect(await grounds(false), "the one to press has a ground of its own").not.toContain(ground);
    // 2026-12-24, the owner's rule for every title: a button that asks about the saved run asks in its own place, and nothing moves.
    const stands = () => page.evaluate(() => [...document.querySelectorAll('[data-region="app"] :is(button, h1)')].map((el) => [el.getAttribute("data-control"), ...(({ x, y, width, height }) => [x, y, width, height])(el.getBoundingClientRect())]));
    for (const way of ["regular", "hard"] as const) {
      const button = page.locator(wayTo(way)).first();
      if ((await button.count()) === 0) continue;
      // One that rises to the pointer has risen.
      await button.hover();
      await page.waitForTimeout(400);
      const before = await stands();
      await press(button);
      await expect(button).toHaveAttribute("data-asking", "");
      // The button comes up again from the press by itself.
      await expect.poll(stands, { message: `${way} asks at ${size.width} by ${size.height}` }).toEqual(before);
      expect(await cutNow(), `${way} asks at ${size.width} by ${size.height}`).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(button).not.toHaveAttribute("data-asking", "");
    }
  }
});
