// The game's wiki in the game, by the mouse (ui/Words.tsx, wiki/frame/), on a fight of the game served, for a game that gives
// its terms. The owner, 2026-12-19: "if I hover over them it pulls up a popout and if I click on the keyword it opens up the
// wiki page for that mechanic".

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { wikiOpen } from "../explain.ts";
import type { Point, Win } from "./finger.ts";
import { SHUTS_WIKI, fightWhere, opened, openTip } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

// A fight on the 3D stage takes 10 to 20 s to load without a graphics card, and a test may try three before one fits.
test.beforeEach(() => test.setTimeout(150_000));

type Term = Point & { readonly id: string; readonly name: string; readonly card: string | null };

/**
 * A term in sight on the fight, not in a control's label, at its centre; a hand card's first when there is one. A card may
 * stand whole in its own control (ui/hand/): its words count, and a click on one is the card's.
 */
const termInSight = (): Term | null => {
  const LABEL = "button, a[href], input, select, textarea, summary, label";
  const inLabel = (el: HTMLElement): boolean => {
    const control = el.closest(LABEL);
    const card = el.closest("[data-card]");
    return control !== null && (card === null || !control.contains(card));
  };
  const all = [...document.querySelectorAll<HTMLElement>("[data-term]")].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("[data-term]") === el && !inLabel(el) && el.closest("[data-region=wiki]") === null;
  });
  const el = all.find((e) => e.closest('[data-card-zone="hand"]') !== null) ?? all[0];
  if (el === undefined) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, id: el.getAttribute("data-term")!, name: el.getAttribute("data-tip") ?? "", card: el.closest("[data-card]")?.getAttribute("data-card") ?? null };
};

/** What the player sees now and how many steps the page has taken: equal before and after a look at the wiki. */
const moment = (page: Page) => page.evaluate(() => ({ here: (window as unknown as Win).__yard.here(), revision: (window as unknown as Win).__yard.revision() }));

async function termFight(page: Page, query?: string): Promise<Term> {
  await opened(page, query);
  const t = await fightWhere(page, termInSight).catch(() => null);
  test.skip(t === null, "the game gives no terms, or draws none on its fights");
  return t!;
}

/**
 * Opens a term's page by the mouse: a click on it, where it stands in nothing that acts; in a card (a hand card), whose
 * click and right click are the card's (the kit's GRAMMAR.md rule 6, LN503, LN528), a right click holds the card's
 * explanation and a click on the term there opens its page (rules 2 and 4).
 */
async function clickToPage(page: Page, t: Term): Promise<void> {
  if (t.card === null) {
    await page.mouse.click(t.x, t.y);
    return;
  }
  await page.mouse.click(t.x, t.y, { button: "right" });
  await expect.poll(() => page.evaluate(() => document.querySelector('#yard-tip[data-pinned="true"][data-explain-page^="c:"]') !== null), { message: "a right click on a term in a card holds the card's explanation" }).toBe(true);
  // The first in sight: a skin may leave out the card's own sentence, where the card stands drawn beside it.
  const word = await page.evaluate((id) => {
    const r = [...document.querySelectorAll(`#yard-tip[data-pinned="true"] [data-in-page="t:${id}"]`)].find((e) => e.getClientRects().length > 0)!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, t.id);
  await page.mouse.click(word.x, word.y);
}

test("a term rested on opens its popout, and a click opens its page over the fight, which closes to the same moment", async ({ page }) => {
  const t = await termFight(page), before = await moment(page);
  await page.mouse.move(t.x - 3, t.y);
  await page.mouse.move(t.x, t.y);
  await expect.poll(() => openTip(page)).toBe(t.name);
  if (t.card !== null) {
    // Regression (LN503, the owner, 2026-12-19): a click on a word in a hand card opened the word's page and took the card's click.
    await page.mouse.click(t.x, t.y);
    await page.waitForTimeout(300);
    expect([await wikiOpen(page), await moment(page)]).toEqual([null, before]);
    // The card is up now, and the other button would lay it back.
    await page.keyboard.press("Escape");
  }
  for (const shut of [() => page.keyboard.press("Escape"), () => page.click(SHUTS_WIKI)]) {
    await page.mouse.move(t.x - 3, t.y);
    await clickToPage(page, t);
    await expect.poll(() => wikiOpen(page)).toBe(`t:${t.id}`);
    expect(await moment(page)).toEqual(before);
    await shut();
    await expect(page.locator("[data-region=wiki]")).toHaveCount(0);
    expect(await moment(page)).toEqual(before);
  }
});

/** A foe or a relic in sight on the fight that a click does nothing else to, at its centre. */
const thingInSight = (): (Point & { readonly id: string }) | null => {
  // Where a card picked up waits for a place, or a game wants no page over its fight, the clicks are the room's (ui/Tip.tsx `TAKES_CLICKS`).
  const ACTS = 'button, a[href], [role=button], [data-card], [data-tip-acts="true"], [data-takes-clicks]';
  for (const el of document.querySelectorAll<HTMLElement>('[data-thing^="e:"], [data-thing^="r:"]')) {
    const r = el.getBoundingClientRect();
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (at !== null && at.closest("[data-thing]") === el && at.closest(ACTS) === null) return { id: el.getAttribute("data-thing")!, x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return null;
};

// Regression (2026-12-21): the wiki file was read when an explanation was first held, so in a fresh session a click on a
// thing (a foe, a relic) opened nothing until then. The owner (LN496): "clicking should bring up the wiki".
test("the first click on a thing opens its page, with nothing held before it", async ({ page }) => {
  const file = await page.request.get("wiki/ask.json");
  test.skip(!file.ok(), "no wiki file stands beside the page");
  const reads = page.waitForResponse((r) => /\/wiki\/(ask|entries)\.json$/.test(new URL(r.url()).pathname), { timeout: 50_000 });
  await opened(page);
  const thing = await fightWhere(page, thingInSight).catch(() => null);
  await reads;
  const pages = ((await file.json()) as { pages: { id: string }[] }).pages.map((p) => p.id);
  test.skip(thing === null || !pages.includes(thing.id), "no foe or relic with a page stands on its fights where a click does nothing else");
  await page.mouse.move(thing!.x - 2, thing!.y);
  await page.mouse.move(thing!.x, thing!.y);
  await page.mouse.click(thing!.x, thing!.y);
  await expect.poll(() => wikiOpen(page)).toBe(thing!.id);
});

