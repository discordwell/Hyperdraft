// The page of a phone held upright (src/app/Upright.tsx) in a built game: what most who are sent a link see of it first.
// Regression (ADDENDUM-776, looked at in every live game, 2026-12-26): one's figure stood before three lines of its
// sentence, one's sentence showed the marks of its stress and lay over a crown, and one's button had dark letters on black.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

/** What is drawn of the page within this box, its letters away: how far apart the lights of nearly all of it are (0 to 255), and its middle colour. */
async function drawnIn(page: Page, clip: { readonly x: number; readonly y: number; readonly width: number; readonly height: number }): Promise<{ readonly apart: number; readonly colour: readonly number[] }> {
  const off = await page.addStyleTag({ content: `[data-region="upright"] * { color: transparent !important; text-shadow: none !important; }` });
  await page.waitForTimeout(250); // a button's own colours glide
  const png = (await page.screenshot({ clip })).toString("base64");
  await off.evaluate((e) => (e as Element).remove());
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const pen = Object.assign(document.createElement("canvas"), { width: img.naturalWidth, height: img.naturalHeight }).getContext("2d")!;
    pen.drawImage(img, 0, 0);
    const all = pen.getImageData(0, 0, img.naturalWidth, img.naturalHeight).data, dots: number[][] = [];
    for (let i = 0; i < all.length; i += 4) dots.push([all[i]!, all[i + 1]!, all[i + 2]!]);
    const light = (c: readonly number[]) => 0.3 * c[0]! + 0.59 * c[1]! + 0.11 * c[2]!;
    dots.sort((a, b) => light(a) - light(b));
    const at = (share: number) => dots[Math.floor(share * (dots.length - 1))]!;
    return { apart: light(at(0.98)) - light(at(0.02)), colour: at(0.5) };
  }, png);
}

/** How well the one colour is read on the other (WCAG). */
function readOn(a: readonly number[], b: readonly number[]): number {
  const light = (c: readonly number[]) => {
    const [r, g, blue] = c.map((v) => ((s) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4))(v / 255));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * blue!;
  };
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

for (const [width, height] of [[320, 568], [390, 664], [430, 740]] as const)
  test(`at ${width} by ${height} name, sentence, picture and buttons stand one under the other, and every word can be read`, async ({ page }) => {
    test.skip((process.env["YARD_GAME"] ?? "") === "", "no game is served");
    await page.setViewportSize({ width, height });
    await page.goto("index.html");
    const upright = page.locator('[data-region="upright"]:not([data-early] *)');
    await upright.waitFor();
    await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>('[data-upright="picture"] img')].every((i) => i.complete && !i.hasAttribute("data-art-coming")));
    const parts = [upright.locator("h1"), upright.locator('[data-words="story"]'), upright.locator('[data-upright="picture"]'), upright.getByRole("alert"), upright.locator('[data-control="play-sideways"]')];
    const boxes = (await Promise.all(parts.map((p) => p.boundingBox()))).map((b) => b!);
    boxes.forEach((b, i) => {
      expect(b.height, `part ${i}`).toBeGreaterThan(16);
      expect(b.y, `part ${i} begins under the one before it`).toBeGreaterThanOrEqual(i === 0 ? 0 : boxes[i - 1]!.y + boxes[i - 1]!.height - 0.5);
      expect(b.y + b.height, `part ${i}`).toBeLessThanOrEqual(height);
    });
    expect(await parts[1]!.innerText()).not.toContain("*");
    expect.soft((await drawnIn(page, boxes[1]!)).apart, "nothing is drawn behind the sentence").toBeLessThan(16);
    const letters = (await parts[4]!.evaluate((e) => getComputedStyle(e).color)).match(/[\d.]+/g)!.slice(0, 3).map(Number), face = boxes[4]!;
    const ground = await drawnIn(page, { x: face.x + 8, y: face.y + 8, width: face.width - 16, height: face.height - 16 });
    expect.soft(readOn(letters, ground.colour), "the button's word is read").toBeGreaterThanOrEqual(4.5);
  });
