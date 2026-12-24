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
import { ACT_MS, centre, fightWhere, finger, handOfTabs, hold, moveOn, opened, openTip, pressable, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");
// A 3D game drawn by the processor alone takes a minute over a page a real card draws at once.
test.beforeEach(() => test.setTimeout(150_000));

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
  const t = await fightWhere(page, termOnHandCard, handOfTabs).catch(() => null);
  test.skip(t === null, "the game gives no terms, or no hand card says one");
  return t!;
}

for (const size of SIZES) {
  test.describe(`a phone held landscape at ${size.width} by ${size.height}`, () => {
    test.use({ viewport: size });

    test("a tap on a term in a hand card opens no words and presses nothing; a hold opens the card's words and its terms, each a way on to its own words and its page", async ({ page, browserName }) => {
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
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, name: el.textContent ?? "" };
      }, t.id);
      expect(row).not.toBeNull();
      expect(row!.h).toBeGreaterThanOrEqual(44);
      // The term's tap goes in, to its own words (the kit's GRAMMAR.md rule 3), whose Wiki control opens its page (rule 4).
      await tap(f, row!);
      await expect.poll(() => page.evaluate(() => [...document.querySelectorAll("[data-explain]")].at(-1)?.getAttribute("data-tip-open") ?? null)).toBe(row!.name);
      const wiki = await page.evaluate(() => {
        const el = document.querySelector('[data-explain] [data-tip-wiki]');
        if (el === null) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, page: el.getAttribute("data-tip-wiki") };
      });
      expect(wiki?.page).toBe(`t:${t.id}`);
      expect(wiki!.h).toBeGreaterThanOrEqual(44);
      await tap(f, wiki!);
      await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page]")?.getAttribute("data-wiki-page") ?? null)).toBe(`t:${t.id}`);
      expect(await moment(page)).toEqual(before);
      // The sheet: whole on the screen, every control a finger wide, its words 12 px or more, and it scrolls by the
      // finger (pan-y) while the fight under it does not move.
      const sheet = await page.evaluate(() => {
        const d = document.querySelector("[data-region=wiki] [role=dialog]")!.getBoundingClientRect();
        const small = [...document.querySelectorAll<HTMLElement>("[data-region=wiki] button, [data-region=wiki] input")].filter((el) => !el.classList.contains("kw-link")).map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.height < 44);
        const body = document.querySelector<HTMLElement>("[data-region=wiki] [data-wiki-body]")!;
        // Every word drawn, a card face's in "Makes it" too (regression, shell-wiki verify round 1: a face's name and
        // kind were 11 px on the sheet).
        const tiny = [...body.querySelectorAll<HTMLElement>("*")].filter((el) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "") && el.getClientRects().length > 0 && parseFloat(getComputedStyle(el).fontSize) < 12).map((el) => `${el.textContent}:${getComputedStyle(el).fontSize}`);
        return { inside: d.left >= -1 && d.top >= -1 && d.right <= innerWidth + 1 && d.bottom <= innerHeight + 1, small: small.length, tiny, pan: getComputedStyle(body).touchAction };
      });
      expect(sheet).toEqual({ inside: true, small: 0, tiny: [], pan: "pan-y" });
      await page.click("[data-region=wiki] [data-wiki-close]");
      await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
      expect(await moment(page)).toEqual(before);
    });

    // Regression (2026-12-22): asked on a phone, the box kept the keyboard, which stands over most of the sheet, and an
    // answer stood over the page pressed under it, which was out of sight.
    test("a question asked lets go of the keyboard, its answer in sight, and a page pressed under it is in sight too", async ({ page }) => {
      await opened(page);
      await page.locator('[data-control="rules"]').filter({ visible: true }).first().tap();
      const box = page.locator("[data-region=wiki] [data-wiki-question]");
      test.skip(!(await box.waitFor({ timeout: 15_000 }).then(() => true, () => false)), "no wiki file stands beside the page");
      const word = await page.locator('[data-region=wiki] [data-wiki-page=index] [data-wiki-link^="t:"] .kw').first().textContent();
      await box.tap();
      await box.fill(`how do I get ${word}`);
      await page.tap("[data-region=wiki] [data-wiki-ask] button[type=submit]");
      const inSight = (sel: string) =>
        page.evaluate((sel) => {
          const b = document.querySelector("[data-region=wiki] [data-wiki-body]")!.getBoundingClientRect();
          const r = document.querySelector(sel)!.getBoundingClientRect();
          return { top: Math.round(r.top - b.top), some: Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 40 };
        }, sel);
      await expect(page.locator("[data-region=wiki] [data-wiki-answer]")).toHaveCount(1);
      expect(await inSight("[data-region=wiki] [data-wiki-answer]")).toEqual({ top: 0, some: true });
      expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("INPUT");
      const link = page.locator("[data-region=wiki] [data-wiki-answer] [data-wiki-link]").first();
      const to = (await link.getAttribute("data-wiki-link"))!;
      await link.tap();
      await expect(page.locator(`[data-region=wiki] [data-wiki-page="${to}"]`)).toHaveCount(1);
      expect(await inSight("[data-region=wiki] [data-wiki-page]")).toEqual({ top: 0, some: true });
      // The ask box stands in the panel's own head, beside the way back and the close mark.
      expect(await page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-head] [data-wiki-question]") !== null)).toBe(true);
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

// Regression (shell-wiki verify, round 1): a tap on the Rules control during the foe's replay was taken as a tap that
// skips the replay, and the wiki stayed shut.
// Regression (shell-wiki verify, round 2): read 100 ms after the tap, the busy flag raced the replay's own end under
// load. Time is held now (`frozen=1`), so the replay ends only by skips: the first plays the rest faster, which a held
// clock does not move, the second ends it (store.ts `skip`).
test.describe("a phone held landscape at 844 by 390, during the foe's turn", () => {
  test.use({ viewport: SIZES[0] });
  test("a tap on the Rules control opens the wiki, and the replay is not skipped by it", async ({ page, browserName }) => {
    await opened(page, "hooks=1&motion=light&frozen=1");
    const t = await fightWhere(page, termOnHandCard, handOfTabs).catch(() => null);
    test.skip(t === null, "the game gives no terms, or no hand card says one");
    await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
    const end = await moveOn(page);
    test.skip(end === null, "no control moves the fight on here");
    const rules = await centre(page, ':is([data-region=run-bar], [data-region=corner]) [data-control="rules"]');
    const away = await page.evaluate(() => {
      const a = document.querySelector("[data-region=app]")!.getBoundingClientRect();
      return { x: a.left + a.width * 0.3, y: a.top + a.height * 0.45 };
    });
    const f = await finger(page, browserName);
    const busy = () => page.evaluate(() => document.body.getAttribute("data-busy"));
    await tap(f, end!);
    await expect.poll(busy, { timeout: ACT_MS }).toBe("true");
    await tap(f, rules);
    await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page]")?.getAttribute("data-wiki-page") ?? null)).toBe("index");
    await tap(f, await centre(page, "[data-region=wiki] [data-wiki-close]"));
    await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
    // One skip: had the tap on the Rules control been a skip too, this one would end the replay.
    await tap(f, away);
    await page.waitForTimeout(400);
    expect(await busy(), "one skip, the Rules control's tap none").toBe("true");
    await tap(f, away);
    await expect.poll(busy, { message: "the second skip ends the replay" }).toBe("false");
  });
});

test("a term in the run's introduction, in no card and no control, opens its own popout by a tap, whose Wiki control opens its page", async ({ page, browserName }) => {
  await opened(page);
  test.skip((await page.locator('[data-control="new-run"]').count()) === 0, "the game draws its own title");
  await page.tap('[data-control="new-run"]');
  await page.tap('[data-setting="difficulty-regular"]');
  await pressable(page);
  await page.tap('[data-control="start"]');
  const term = await page
    .waitForSelector("[data-region=intro] [data-term]", { timeout: 5_000 })
    .then(() => page.evaluate(() => {
      const el = document.querySelector<HTMLElement>("[data-region=intro] [data-term]")!;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, id: el.getAttribute("data-term")!, name: el.getAttribute("data-tip")! };
    }))
    .catch(() => null);
  test.skip(term === null, "the game's introduction names no term");
  const f = await finger(page, browserName);
  await tap(f, term!);
  await expect.poll(() => openTip(page)).toBe(term!.name);
  const more = await page.evaluate(() => {
    const r = document.querySelector("#yard-tip [data-tip-wiki]")!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await tap(f, more);
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page]")?.getAttribute("data-wiki-page") ?? null)).toBe(`t:${term!.id}`);
  await page.tap("[data-region=wiki] [data-wiki-close]");
  // The introduction is where it was, under the closed page.
  await expect(page.locator("[data-region=intro]")).toHaveCount(1);
});
