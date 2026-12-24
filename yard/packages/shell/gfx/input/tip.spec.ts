// A tooltip inside another's anchor, by the mouse (ui/Tip.tsx; ask T7-tip-nested, the second game's slice, 2026-12-09:
// a card's tooltip was lost once its rarity corner had been hovered). On the game served, the first frame whose page
// holds an anchor inside another (a status chip in its plate, a rarity corner in its card): the mouse rests on the
// outer, moves onto the inner, and back onto the outer; each one's tooltip is open in turn. The store's rule is
// test/tip.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };

/** The first of the game's frames that draws a fight, at rest. */
async function toFight(page: Page): Promise<void> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.every((t) => !t.startsWith("drawer:"))).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.evaluate(() => document.body.getAttribute("data-page-kind"))) === "fight") return;
  }
  throw new Error("no scripted frame draws a fight");
}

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

// Regression (a lead's look at a hand, 2026-12-23): the browser says no leave of a thing whose part under the mouse was taken
// from the page where the mouse goes straight off it, and its words stayed, or opened later from far away.
test("a thing left as its part under the mouse is taken from the page is pointed at no more", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("index.html?hooks=1&motion=off");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await toFight(page);
  const spots = await page.evaluate(() => {
    const hit = (x: number, y: number) => document.elementFromPoint(x, y)?.closest("[data-tip]") ?? null;
    const thing = [...document.querySelectorAll<HTMLElement>("[data-tip]")].find((el) => {
      const b = el.getBoundingClientRect();
      return el.getAttribute("data-tip") !== "" && el.closest('[data-zone="hand"]') === null && b.width > 20 && b.height > 12 && getComputedStyle(el).position !== "static" && hit(b.left + b.width / 2, b.top + b.height / 2) === el;
    });
    if (thing === undefined) return null;
    const b = thing.getBoundingClientRect();
    const part = document.createElement("span");
    part.id = "part";
    part.style.cssText = "position:absolute;inset:0;";
    thing.append(part);
    for (let y = 40; y < innerHeight; y += 20) for (let x = 40; x < innerWidth; x += 20) if (hit(x, y) === null) return { title: thing.getAttribute("data-tip"), on: { x: b.left + b.width / 2, y: b.top + b.height / 2 }, off: { x, y } };
    return null;
  });
  expect(spots, "a thing with words, and a place with none").not.toBeNull();
  const { title, on, off } = spots!;
  const open = () => page.evaluate(() => document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open") ?? null);
  await page.mouse.move(on.x, on.y, { steps: 3 });
  await expect.poll(open).toBe(title);
  // The page is at work as the mouse goes: with time to spare a browser finds out by itself that the part is gone.
  const busy = page.evaluate(() => {
    document.getElementById("part")!.remove();
    for (const till = performance.now() + 400; performance.now() < till; );
  });
  await page.mouse.move(off.x, off.y);
  await busy;
  await expect.poll(open, "its words, with the mouse far from it").toBeNull();
  await page.mouse.move(off.x + 3, off.y + 3);
  await page.waitForTimeout(500);
  expect(await open(), "its words, later").toBeNull();
});

// Regression (a lead's look at a hand, 2026-12-23): a card's words were placed by it while it still grew out of its row, and
// stood up to 17 px from where they belong.
test("words opened by a card still on its way up stand, once it is there, where they stand by a card at rest", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("index.html?hooks=1&motion=off");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await toFight(page);
  const card = page.locator("[data-hand-card]").first();
  test.skip((await card.count()) === 0, "this game's hand is its own");
  const b = (await card.boundingBox())!;
  const at = { x: b.x + Math.min(20, b.width / 2), y: b.y + b.height * 0.6 };
  const box = () => page.evaluate(() => {
    const r = document.querySelector("[data-tip-open]")?.getBoundingClientRect();
    return r === undefined ? null : { x: Math.round(r.x), y: Math.round(r.y) };
  });
  await page.mouse.move(at.x, at.y, { steps: 3 });
  const up = page.locator("[data-raised]");
  test.skip(!(await up.waitFor({ timeout: 3000 }).then(() => true, () => false)), "no card is raised in its row here");
  await up.evaluate((el) => void el.animate([{ translate: "120px 90px", scale: 0.6 }, {}], { duration: 1500 }));
  await page.mouse.click(at.x, at.y, { button: "right" });
  await expect.poll(box).not.toBeNull();
  const early = await box();
  await up.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).then(() => undefined));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const late = await box();
  await page.keyboard.press("Escape");
  await expect.poll(box).toBeNull();
  await page.mouse.click(at.x, at.y, { button: "right" });
  await expect.poll(box).not.toBeNull();
  const rest = await box();
  expect(late, "where they stand by a card at rest").toEqual(rest);
  expect(early, "they were placed by a card on its way").not.toEqual(rest);
});
