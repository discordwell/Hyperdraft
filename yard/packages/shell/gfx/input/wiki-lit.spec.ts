// The page the wiki was opened over, with all of it still lit (src/wiki/frame/Table.tsx), by the mouse: what is pointed at and
// pressed is what is seen there. tall-page.tsx puts the frame up over a page with two foes that stand close.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Entries, FoeEntry } from "../../../wiki/src/entries.ts";
import { noEntries } from "../../../wiki/src/entries.ts";
import { bundled } from "./part.ts";

let code = "";
test.beforeAll(async () => void (code = await bundled("tall-page.tsx", "Tall")));
test.use({ viewport: { width: 1200, height: 750 } });

const foe = (id: string, name: string): FoeEntry => ({ id, name, act: 1, role: "plain", health: { regular: "20" }, rule: "It hits you every turn.", fights: [] });
const ENTRIES = { ...noEntries({ id: "tiny", title: "Tiny" }), sections: { foes: {} }, foes: [foe("wren", "Wren"), foe("bear", "Bear")] } as unknown as Entries;

type Win = { Tall: typeof import("./tall-page.tsx"); told: string[] };
/** The middle of what is drawn of a foe: its figure, then its plate. */
const drawn = (page: Page, i: number) => page.locator(`.host [data-of="${i}"]`).evaluateAll((all) => all.map((el) => ((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height }))(el.getBoundingClientRect())));
const open = (page: Page) => page.evaluate(() => (window as unknown as Win).Tall.at());

test.beforeEach(async ({ page }) => {
  await page.setContent("<!doctype html><title>Lit</title>");
  await page.addScriptTag({ content: code });
  await page.evaluate((e) => (window as unknown as Win).Tall.putUp(e, true), ENTRIES);
  await expect(page.locator("[data-wk-lit]")).toHaveCount(2);
  // They come in for a moment, and stand still then.
  await page.waitForTimeout(500);
});

// Regression (a player by hand, 2026-12-28): the box round a small foe and its long plate lay over the edge of the one beside it, and a press there opened the wrong page.
test("a press on a foe opens that foe's page, wherever its neighbour's plate ends", async ({ page }) => {
  const [wren, plate] = await drawn(page, 0), [bear] = await drawn(page, 1);
  // On the large one, over the end of the small one's plate.
  await page.mouse.click(plate!.x + plate!.w - 8, wren!.y + wren!.h / 2);
  expect(plate!.x + plate!.w - 8).toBeGreaterThan(bear!.x);
  expect(await open(page)).toBe("e:bear");
  await page.evaluate(() => (window as unknown as Win).Tall.go(null));
  await expect(page.locator("[data-wk-lit]")).toHaveCount(2);
  await page.waitForTimeout(500);
  const [, foot] = await drawn(page, 0);
  await page.mouse.click(foot!.x + foot!.w / 2, foot!.y + foot!.h / 2);
  expect(await open(page)).toBe("e:wren");
});

// Regression (a player by hand, 2026-12-28): the first answer opened at once, of the foe the pointer crossed, and lay over the one it was going to.
test("crossed on the way to another, a foe answers nothing", async ({ page }) => {
  // Its own first moves say where the mouse is: till then whatever lies under it was brought there.
  await page.mouse.move(600, 700);
  await page.mouse.move(604, 700);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
  await page.evaluate(() => {
    const w = window as unknown as Win, root = document.querySelector(".wk-root")!;
    w.told = [];
    new MutationObserver(() => root.querySelectorAll(".wk-peek").forEach((p) => w.told.push(p.textContent!))).observe(root, { childList: true, subtree: true });
  });
  const comes = async (i: number, stays: number): Promise<void> => {
    await page.locator(`[data-wk-lit="${i}"]`).dispatchEvent("pointerover", { bubbles: true, pointerType: "mouse", clientX: 300 + 100 * i, clientY: 300 });
    await page.clock.runFor(stays);
  };
  await comes(0, 30);
  await comes(1, 600);
  const told = (): Promise<string[]> => page.evaluate(() => (window as unknown as Win).told);
  await expect.poll(async () => (await told()).length).toBeGreaterThan(0);
  expect((await told()).filter((t) => !t.includes("Bear"))).toEqual([]);
});
