// The game's wiki by a finger (ui/Words.tsx, ui/card/Card.tsx, ui/Tip.tsx, wiki/Panel.tsx; the YARD kit's design 2.2 and
// 2.3 under the touch rules, DESIGN 1.1), for a game that gives its terms, at a tablet's size and on a phone held
// landscape. A term inside a hand card takes nothing from the card: a tap on it opens no words and the card is dragged
// by it as by any other part; a hold opens the card's words, whose popout lists the terms they hold, each with its
// short, and a tap on one opens its page, a sheet over the fight that scrolls by the finger while the fight does not
// move, and closes to the same moment. A finger's popout of a term's own (a tap on a term that stands in no card or
// control) has its `more`, which opens the page. The popout and the sheet stand whole on the screen at each phone size.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point, Win } from "./finger.ts";
import { ACT_MS, fightWhere, finger, hold, opened, openTip, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

/** The phone sizes the brief names (a phone held landscape), and the tablet's the project gives. */
const SIZES = [
  { width: 844, height: 390 },
  { width: 800, height: 360 },
  { width: 932, height: 430 },
] as const;

type Held = Point & { readonly id: string; readonly card: string; readonly uid: string };

/** A term on a hand card that is in sight at its centre, and the card. */
const termOnHandCard = (): Held | null => {
  for (const el of document.querySelectorAll<HTMLElement>('[data-card-zone="hand"] [data-term]')) {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (r.width === 0 || document.elementFromPoint(x, y)?.closest("[data-term]") !== el) continue;
    const card = el.closest<HTMLElement>("[data-card]")!;
    return { x, y, id: el.getAttribute("data-term")!, card: card.getAttribute("data-card")!, uid: card.getAttribute("data-card-uid")! };
  }
  return null;
};

const moment = (page: Page) => page.evaluate(() => ({ here: (window as unknown as Win).__yard.here(), revision: (window as unknown as Win).__yard.revision() }));

async function heldFight(page: Page): Promise<Held> {
  await opened(page);
  const t = await fightWhere(page, termOnHandCard).catch(() => null);
  test.skip(t === null, "the game gives no terms, or no hand card says one");
  return t!;
}

for (const size of SIZES) {
  test.describe(`a phone held landscape at ${size.width} by ${size.height}`, () => {
    test.use({ viewport: size });

    test("a tap on a term in a hand card opens no words and presses nothing; a hold opens the card's words and its terms, each a way to its page", async ({ page, browserName }) => {
      const t = await heldFight(page);
      const f = await finger(page, browserName);
      const before = await moment(page);
      await tap(f, t);
      await page.waitForTimeout(500);
      expect(await openTip(page)).toBeNull();
      expect(await moment(page)).toEqual(before);
      await hold(page, f, t);
      await expect.poll(() => openTip(page)).toBe(t.card);
      const box = await page.evaluate(() => {
        const r = document.getElementById("yard-tip")!.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: innerWidth, h: innerHeight };
      });
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(box.w);
      expect(box.bottom).toBeLessThanOrEqual(box.h);
      // The finger's spot is left clear where the screen has room beside it.
      const under = t.x >= box.left && t.x <= box.right && t.y >= box.top && t.y <= box.bottom;
      const room = box.h - (box.bottom - box.top) >= 60;
      if (room) expect(under).toBe(false);
      const row = await page.evaluate((id) => {
        const el = document.querySelector(`#yard-tip [data-tip-term="${id}"]`);
        if (el === null) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height };
      }, t.id);
      expect(row).not.toBeNull();
      expect(row!.h).toBeGreaterThanOrEqual(44);
      await tap(f, row!);
      await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page]")?.getAttribute("data-wiki-page") ?? null)).toBe(`t:${t.id}`);
      expect(await moment(page)).toEqual(before);
      // The sheet: whole on the screen, every control a finger wide, its words 12 px or more, and it scrolls by the
      // finger (pan-y) while the fight under it does not move.
      const sheet = await page.evaluate(() => {
        const d = document.querySelector("[data-region=wiki] [role=dialog]")!.getBoundingClientRect();
        const small = [...document.querySelectorAll<HTMLElement>("[data-region=wiki] button, [data-region=wiki] input")].filter((el) => !el.classList.contains("kw-link")).map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.height < 44);
        const body = document.querySelector<HTMLElement>("[data-region=wiki] [data-wiki-body]")!;
        const tiny = [...body.querySelectorAll<HTMLElement>("p, button, h3")].filter((el) => parseFloat(getComputedStyle(el).fontSize) < 12);
        return { inside: d.left >= -1 && d.top >= -1 && d.right <= innerWidth + 1 && d.bottom <= innerHeight + 1, small: small.length, tiny: tiny.length, pan: getComputedStyle(body).touchAction };
      });
      expect(sheet).toEqual({ inside: true, small: 0, tiny: 0, pan: "pan-y" });
      await page.click("[data-region=wiki] [data-wiki-close]");
      await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
      expect(await moment(page)).toEqual(before);
    });

    test("a hand card is dragged by its term onto a slot, as by any part of it", async ({ page, browserName }) => {
      const t = await heldFight(page);
      const slot = await page.evaluate(() => {
        const el = document.querySelector('[data-drop^="slot:"]');
        if (el === null) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      test.skip(slot === null, "no slot takes a card here");
      const f = await finger(page, browserName);
      const was = await revision(page);
      await f.down(t);
      for (let i = 1; i <= 8; i++) await f.move({ x: t.x + ((slot!.x - t.x) * i) / 8, y: t.y + ((slot!.y - t.y) * i) / 8 });
      await f.up();
      await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(was);
      expect(await openTip(page)).toBeNull();
    });
  });
}

test("a term's own popout, opened by a tap where it stands in no card or control, has its more, which opens its page", async ({ page, browserName }) => {
  await opened(page);
  const t = await fightWhere(page, termOnHandCard).catch(() => null);
  test.skip(t === null, "the game gives no terms");
  const f = await finger(page, browserName);
  // The Rules control's list: each term opens its page; on its page a term another term's lines name is a link.
  const rules = await page.evaluate(() => {
    const r = document.querySelector('[data-region=run-bar] [data-control="rules"]')!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await tap(f, rules);
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page=index]") !== null)).toBe(true);
  await page.click("[data-region=wiki] [data-wiki-close]");
  // A bare term: the hand card's words' popout marks its terms; a tap on a term in the panel's own words is a link. A
  // term standing alone on the fight's page (in no card and no control) opens its own popout by a tap, with its more.
  const bare = await page.evaluate(() => {
    const el = [...document.querySelectorAll<HTMLElement>("[data-term]")].find((e) => e.closest("[data-card], button, [data-control], [role=button], [data-action-key], #yard-tip, [data-region=wiki]") === null);
    if (el === undefined) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, id: el.getAttribute("data-term")!, name: el.getAttribute("data-tip")! };
  });
  test.skip(bare === null, "no term stands alone on this fight");
  await tap(f, bare!);
  await expect.poll(() => openTip(page)).toBe(bare!.name);
  const more = await page.evaluate(() => {
    const r = document.querySelector("#yard-tip [data-tip-more]")!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await tap(f, more);
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page]")?.getAttribute("data-wiki-page") ?? null)).toBe(`t:${bare!.id}`);
});
