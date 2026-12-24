// A tooltip inside another's anchor, by the mouse (ui/Tip.tsx; ask T7-tip-nested, the second game's slice, 2026-12-09:
// a card's tooltip was lost once its rarity corner had been hovered). On the game served, the first frame whose page
// holds an anchor inside another (a status chip in its plate, a rarity corner in its card): the mouse rests on the
// outer, moves onto the inner, and back onto the outer; each one's tooltip is open in turn. The store's rule is
// test/tip.test.ts.

import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no nested anchors");

test("leaving an inner anchor for its outer one opens the outer's tooltip again", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("index.html?hooks=1&motion=off");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => !f.tags.some((t) => t === "intro" || t.startsWith("drawer:") || t.startsWith("moment:"))));
  let pair: { readonly outer: string; readonly inner: string; readonly o: { x: number; y: number }; readonly i: { x: number; y: number } } | null = null;
  for (const f of frames) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
    await page.evaluate((t) => (window as unknown as Win).__yard.place(t), f.tags);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    pair = await page.evaluate(() => {
      for (const inner of document.querySelectorAll<HTMLElement>("[data-tip]")) {
        const outer = inner.parentElement?.closest<HTMLElement>("[data-tip]");
        if (outer == null || inner.getAttribute("data-tip") === "" || outer.getAttribute("data-tip") === "") continue;
        // A card of a hand comes up large instead, and its words say themselves there (explain.spec.ts).
        if (outer.closest('[data-zone="hand"]') !== null) continue;
        const ib = inner.getBoundingClientRect();
        const ix = ib.left + ib.width / 2;
        const iy = ib.top + ib.height / 2;
        if (ib.width < 2 || document.elementFromPoint(ix, iy)?.closest("[data-tip]") !== inner) continue;
        const ob = outer.getBoundingClientRect();
        for (let fy = 0.1; fy < 1; fy += 0.1)
          for (let fx = 0.1; fx < 1; fx += 0.1) {
            const x = ob.left + ob.width * fx;
            const y = ob.top + ob.height * fy;
            if (document.elementFromPoint(x, y)?.closest("[data-tip]") === outer) return { outer: outer.getAttribute("data-tip")!, inner: inner.getAttribute("data-tip")!, o: { x, y }, i: { x: ix, y: iy } };
          }
      }
      return null;
    });
    if (pair !== null) break;
  }
  expect(pair, "a page with an anchor inside another").not.toBeNull();
  const { outer, inner, o, i } = pair!;
  const open = () => page.evaluate(() => document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open") ?? null);
  await page.mouse.move(o.x, o.y, { steps: 3 });
  await expect.poll(open).toBe(outer);
  await page.mouse.move(i.x, i.y, { steps: 3 });
  await expect.poll(open).toBe(inner);
  await page.mouse.move(o.x, o.y, { steps: 3 });
  await expect.poll(open, `back on ${outer} from ${inner}`).toBe(outer);
});
