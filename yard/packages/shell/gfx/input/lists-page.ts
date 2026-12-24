// A page of the built game with the shell's list of cards and something to do to them (ui/CardsBeside.tsx), and what
// stands on it: for the specs of a list by the mouse and the keys (lists.spec.ts) and by a finger (lists.touch.spec.ts).

import type { Page } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { loadFrame } from "../resize.ts";
import { pageFrames } from "../frames.ts";

type Win = { __yard: ShellHooks };
export const LIST = "[data-cards-beside]";
export const CARDS = `${LIST} [data-list-card]`;
export const PICK = '[data-control^="pick-out:"]';
/** The button by the large card. */
export const DOES = `${LIST} [data-list-act] button`;

/** Opens the first frame whose page is such a list; false where the game scripts none. */
export async function openList(page: Page): Promise<boolean> {
  await page.goto("index.html?hooks=1&frozen=1&motion=off");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  for (const f of (await pageFrames(page)).filter((x) => x.save !== null && !x.tags.some((t) => /^page:(?:fight|run)/.test(t)))) {
    await loadFrame(page, f);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.locator(DOES).count()) > 0 && (await page.locator(`${LIST} ${PICK}`).count()) > 1) return true;
  }
  return false;
}

export const revision = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Win).__yard.revision());

/** The cards that stand large now, where, and whether any part of them lies over a card of the list. */
export const largeOn = (page: Page) =>
  page.evaluate(
    ([list, cards]) => {
      const rect = (e: Element) => (({ x, y, width, height }) => ({ x, y, w: width, h: height }))(e.getBoundingClientRect());
      const places = [...document.querySelectorAll(`${list} [data-beside]`)].map((e) => ({ is: e.getAttribute("data-beside"), at: rect(e), title: e.querySelector("[data-card]")?.getAttribute("data-card") ?? null, marks: e.querySelectorAll(".card-new, .card-cost[data-new]").length }));
      const over = [...document.querySelectorAll(cards!)].map(rect).filter((c) => places.some(({ at }) => Math.min(c.x + c.w, at.x + at.w) - Math.max(c.x, at.x) > 1 && Math.min(c.y + c.h, at.y + at.h) - Math.max(c.y, at.y) > 1)).length;
      return { places, over };
    },
    [LIST, CARDS] as const,
  );

/** The words of every card of the list: the least size they are drawn at, in px of the page's design, and whether any part of them is cut off. */
export const wordsOn = (page: Page) =>
  page.evaluate((cards) => {
    return [...document.querySelectorAll<HTMLElement>(cards)].map((card) => {
      const words = card.querySelector<HTMLElement>("[data-words=rules]")!, box = card.getBoundingClientRect(), r = document.createRange();
      r.selectNodeContents(words);
      const at = r.getBoundingClientRect();
      return { text: words.textContent, px: parseFloat(getComputedStyle(words).fontSize), cut: at.bottom > box.bottom + 1 || at.right > box.right + 1 || at.left < box.left - 1 };
    });
  }, CARDS);
