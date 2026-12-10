// The cutscene player in a real browser (rule 186; story-v3 BUILD 5, K1): every picture of the four cutscenes between
// acts at 1024, each line under its picture in two lines or fewer and holding rule-of-contrast against what is behind
// it; a press goes to the next picture, Esc ends the cutscene, and the notebook (the office's case file) plays one
// again. Fails on any console error.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";
import { loadFrame } from "./frames.ts";

type Y = { observation(): { legal: { key: string; action: { t: string } }[] }; act(k: string): Promise<unknown>; contrast(png: string): Promise<readonly string[]>; place(t: readonly string[]): Promise<void>; settled(): Promise<void> };

/**
 * The cutscenes, their pictures, and the pictures that carry a line (story v3 7.2, 7.3; since the words table,
 * 2026-12-09, a picture may carry none: Act 1's closing speaks only on its third, Augie's line).
 */
const CUTSCENES = [
  { id: "1-closing", n: 4, said: [2] },
  { id: "2-opening", n: 3, said: [0, 1] },
  { id: "2-closing", n: 3, said: [] },
  { id: "3-opening", n: 4, said: [1] },
] as const;

/** Loads the act before `act` at its boss's reward and answers it as hooks: the seam into `act` begins. */
async function intoSeam(page: Page, act: 2 | 3): Promise<void> {
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((a) => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load({ seam: { act: a } }), act);
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => {
      const y = (window as unknown as { __yard: Y }).__yard;
      const l = y.observation().legal;
      return y.act((l.find((x) => x.action.t === "takeRelic") ?? l.find((x) => x.action.t === "skipCard"))!.key);
    });
  }
}

/** Each line under the picture: its box, its rows as laid out, and the picture's box. */
async function lines(page: Page): Promise<{ readonly pic: { x: number; w: number; bottom: number }; readonly lines: readonly { text: string; rows: number; x: number; w: number; top: number; bottom: number }[]; readonly vh: number }> {
  return page.evaluate(() => {
    const pic = document.querySelector("[data-region=cutscene] .cutscene-pic")!.getBoundingClientRect();
    return {
      pic: { x: pic.x, w: pic.width, bottom: pic.bottom },
      vh: innerHeight,
      lines: [...document.querySelectorAll<HTMLElement>("[data-region=cutscene] .cutscene-line")].map((el) => {
        // The rows the line's words lay out in: its text's client rects, one a row, joined by their tops.
        const range = document.createRange();
        const words = el.firstChild ?? el;
        range.selectNodeContents(words);
        const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
        const r = el.getBoundingClientRect();
        return { text: el.textContent ?? "", rows: tops.size, x: r.x, w: r.width, top: r.top, bottom: r.bottom };
      }),
    };
  });
}

test("every picture's line fits under it at 1024 in two lines or fewer, and holds its contrast", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await intoSeam(page, 3);
  for (const c of CUTSCENES) {
    for (let n = 0; n < c.n; n++) {
      await page.evaluate((t) => (window as unknown as { __yard: Y }).__yard.place(t), ["screen:cutscene", `cutscene:${c.id}`, `panel:${n}`]);
      await hooks(page, (y) => y.settled());
      await expect(page.locator(`[data-region=cutscene][data-cutscene="${c.id}"][data-panel="${n}"]`)).toBeVisible();
      const m = await lines(page);
      if (!(c.said as readonly number[]).includes(n)) {
        expect(m.lines.length, `${c.id} ${n}: no line`).toBe(0);
        continue;
      }
      expect(m.lines.length, `${c.id} ${n}`).toBeGreaterThan(0);
      for (const l of m.lines) {
        expect(l.rows, `${c.id} ${n}: "${l.text}" in ${l.rows} rows`).toBeLessThanOrEqual(2);
        expect(l.x >= m.pic.x - 1 && l.x + l.w <= m.pic.x + m.pic.w + 1, `${c.id} ${n}: "${l.text}" under its picture`).toBe(true);
        expect(l.top >= m.pic.bottom && l.bottom <= m.vh, `${c.id} ${n}: "${l.text}" under the picture, in the window`).toBe(true);
      }
      const png = (await page.screenshot()).toString("base64");
      const contrast = await page.evaluate((p) => (window as unknown as { __yard: Y }).__yard.contrast(p), png);
      expect(contrast, `${c.id} ${n}`).toEqual([]);
      await shot(page, `cutscene-${c.id}-${n}`);
    }
  }
  expect(errors).toEqual([]);
});

test("a press goes to the next picture, Esc ends the cutscene, and the notebook plays one again", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await intoSeam(page, 2);
  // The boss's close, then Act 1's closing from its first picture.
  await expect(page.locator("body")).toHaveAttribute("data-seam", "close");
  await page.keyboard.press("Escape");
  const scene = page.locator("[data-region=cutscene]");
  await expect(scene).toHaveAttribute("data-cutscene", "1-closing");
  await expect(scene).toHaveAttribute("data-panel", "0");
  await scene.click();
  await expect(scene).toHaveAttribute("data-panel", "1");
  await page.keyboard.press("Enter");
  await expect(scene).toHaveAttribute("data-panel", "2");
  // Esc ends it: the heal comes, no picture of the closing left.
  await page.keyboard.press("Escape");
  await expect(scene).toHaveCount(0);
  await expect(page.locator("body")).toHaveAttribute("data-seam", "heal");
  // Through the act card and the opening to the cold open's fight: no office on an act's day 1 (BUILD-WORDS W3).
  for (let i = 0; i < 10 && (await page.locator("body").getAttribute("data-seam")) !== null; i++) await page.keyboard.press("Escape");
  await expect.poll(() => page.locator("body").getAttribute("data-seam")).toBeNull();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "encounter");
  // The notebook plays a scene again from the office's case file, Act 2's first office on.
  await loadFrame(page, ["screen:office", "act:2"]);
  await page.keyboard.press("f");
  const scenes = page.locator("[data-region=scenes] [data-scene]");
  await expect(scenes).toHaveCount(2);
  await shot(page, "notebook-scenes");
  await page.locator("[data-region=scenes] [data-scene='1-closing']").click();
  await expect(scene).toHaveAttribute("data-cutscene", "1-closing");
  await expect(scene).toHaveAttribute("data-panel", "0");
  await page.keyboard.press("Escape");
  await expect(scene).toHaveCount(0);
  await expect(page.locator("[data-region=case-file]")).toBeVisible();
  expect(errors).toEqual([]);
});
