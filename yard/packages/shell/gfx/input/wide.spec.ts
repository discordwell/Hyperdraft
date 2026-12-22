// Every page of a game that fills its window (game.ts `GameClient.fillsWindow`) uses the width of a wide one. The owner,
// 2026-12-22, who plays in 1728 by 934: the pages were 1440 wide with a bar down each side. On the title and the first
// scripted frame of each page and drawer: the page spans the window; a picture that reached its sides at 1440 by 900
// reaches them at 1728 by 934; and its words and controls stand no further to the left than they did, as a page laid out
// for 1440 stands in a wider one. Rectangles, not pictures.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };
/** The room left and right of something, as shares of the window's width. */
type Gaps = { readonly left: number; readonly right: number };
type Read = { readonly app: Gaps; readonly words: Gaps; readonly pictures: Gaps; readonly scrolls: boolean };

const USUAL = { width: 1440, height: 900 } as const;
const HIS = { width: 1728, height: 934 } as const;
/** A page laid out for 1440 stands 13.5% further to the left in his window; a title's words in their column at the left, 5%. */
const LEANS = 0.08;
/** A picture this near both sides is the page's ground. */
const REACHES = 0.05;

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no pages");

const read = (page: Page): Promise<Read> =>
  page.evaluate(() => {
    const W = innerWidth;
    const gaps = (rs: readonly DOMRect[]): { left: number; right: number } => ({ left: Math.min(W, ...rs.map((r) => r.left)) / W, right: (W - Math.max(0, ...rs.map((r) => r.right))) / W });
    const app = document.querySelector("[data-region=app]")!;
    // The run bar's two ends hold to the page's two sides whatever the page under it does.
    const shown = [...app.querySelectorAll("*")].flatMap((el) => {
      const r = el.getBoundingClientRect();
      const on = r.width > 2 && r.height > 2 && r.right > 0 && r.left < W && r.bottom > 0 && r.top < innerHeight;
      return on && el.closest("[data-region=run-bar], [data-region=bar]") === null && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ? [{ el, r }] : [];
    });
    const says = (el: Element) => el.matches("button, [role=button], .card") || [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== "");
    const pictured = (el: Element) => el.matches("img, svg, canvas") || getComputedStyle(el).backgroundImage !== "none";
    return {
      app: gaps([app.getBoundingClientRect()]),
      words: gaps(shown.filter((x) => says(x.el)).map((x) => x.r)),
      pictures: gaps(shown.filter((x) => pictured(x.el)).map((x) => x.r)),
      scrolls: document.documentElement.scrollWidth > W,
    };
  });

test("every page uses the width of his window", async ({ page }) => {
  test.setTimeout(600_000);
  await page.setViewportSize(USUAL);
  await page.goto("index.html?hooks=1&frozen=1&motion=off");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  test.skip((await page.locator("[data-region=app][data-fills]").count()) === 0, "the game keeps to the usual page");
  const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().map((f) => ({ id: f.id, tags: f.tags, save: f.save })));
  const kinds = new Map<string, (typeof frames)[number]>();
  for (const f of frames) {
    const kind = f.tags.filter((t) => /^(page|drawer):|^intro$/.test(t)).join(" ");
    if (f.save !== null && kind !== "" && !kinds.has(kind)) kinds.set(kind, f);
  }
  expect(kinds.size, "pages to read").toBeGreaterThan(5);
  const lean = (r: Read) => r.words.right - r.words.left;
  for (const f of [null, ...kinds.values()]) {
    if (f !== null) {
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
      await page.evaluate((t) => (window as unknown as Win).__yard.place(t), f.tags);
    }
    const [usual, his] = [USUAL, HIS].map((size) => async () => {
      await page.setViewportSize(size);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      return read(page);
    });
    const was = await usual!();
    const is = await his!();
    const at = f === null ? "the title" : f.id;
    expect.soft(Math.max(Math.abs(is.app.left), Math.abs(is.app.right)), `${at}: the page spans the window`).toBeLessThan(0.002);
    expect.soft(is.scrolls, `${at}: scrolls sideways`).toBe(false);
    if (Math.max(was.pictures.left, was.pictures.right) < REACHES) expect.soft(Math.max(is.pictures.left, is.pictures.right), `${at}: its picture reaches both sides`).toBeLessThan(REACHES);
    expect.soft(lean(is) - lean(was), `${at}: words and controls left standing to the left`).toBeLessThan(LEANS);
  }
});
