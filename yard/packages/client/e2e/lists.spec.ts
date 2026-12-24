// Every list of cards in a real browser, by the boxes it draws: each card's words whole and at 15 px or more without
// pointing, equal cards once, and the card pointed at large in one place beside the list, over none of the others, an
// upgrade's two sides together.
//
// Regression (the owner, 2026-12-23: "seeing the list of cards (e.g. when to upgrade) just doesn't work very well"):
// Study shrank its cards till all of them fitted, and the card pointed at came up over its neighbours.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { waitIdle } from "./drive.ts";
import { hooks, watchErrors } from "./helpers.ts";

test.use({ viewport: { width: 1728, height: 934 } });

/** What is wrong with a list's cards at rest. */
const faults = (page: Page, card: string): Promise<readonly string[]> =>
  page.locator(card).evaluateAll((all) => {
    const wrong: string[] = [];
    const seen = new Set<string>();
    for (const el of all) {
      const face = el.querySelector<HTMLElement>("[data-card]")!;
      const words = face.querySelector<HTMLElement>(".enc-text")!;
      const name = `${face.dataset["card"]}${face.dataset["upgraded"] === "true" ? "+" : ""}`;
      const px = (parseFloat(getComputedStyle(words).fontSize) * face.getBoundingClientRect().width) / face.offsetWidth;
      if (px < 15) wrong.push(`${name}'s words are ${px} px`);
      if (words.scrollHeight > words.clientHeight + 1 || words.scrollWidth > words.clientWidth + 1) wrong.push(`${name}'s words are cut`);
      const tag = face.querySelector(".enc-type-tag")?.getBoundingClientRect();
      const said = face.querySelector("[data-card-name]")!.getBoundingClientRect();
      if (tag !== undefined && tag.top < said.bottom - 1) wrong.push(`${name}'s type lies on its name`);
      if (seen.has(name)) wrong.push(`${name} stands there twice`);
      seen.add(name);
    }
    return wrong;
  });

/** Points at the list's second card and at its last one: where the large card stands for each, and how many of the list it lies over. */
async function beside(page: Page, card: string): Promise<readonly { readonly at: string; readonly faces: number; readonly over: number; readonly shows: string | null }[]> {
  const out = [];
  for (const nth of [1, (await page.locator(card).count()) - 1]) {
    await page.locator(card).nth(nth).hover();
    await page.waitForTimeout(700); // longer than an explanation takes to open
    out.push(
      await page.evaluate(
        ([card, nth]) => {
          const cards = [...document.querySelectorAll(card)];
          // The list's own place: under an open drawer the page has another.
          const place = cards[0]!.closest(".card-room")!.querySelector("[data-region=beside]")!;
          const large = [place, ...document.querySelectorAll("[data-region=tooltip], [role=tooltip]")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
          const over = cards.filter((c) => large.some((r) => { const q = c.getBoundingClientRect(); return q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1; })).length;
          const shown = place.querySelector<HTMLElement>("[data-shows]");
          const r = place.getBoundingClientRect();
          return { at: [r.left, r.top, r.width, r.height].map(Math.round).join(), faces: shown?.querySelectorAll("[data-card]").length ?? 0, over, shows: shown?.dataset["shows"] === (cards[nth] as HTMLElement).closest<HTMLElement>("[data-listed]")?.dataset["listed"] ? "it" : (shown?.dataset["shows"] ?? null) };
        },
        [card, nth] as const,
      ),
    );
  }
  return out;
}

test("a list of cards is read at once, and the one pointed at stands large beside it", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  const found = await hooks(page, async (y) => {
    for (let at = 0; at < 80; at++) {
      await y.load({ example: "study", at });
      if (y.observation().screen.view === "study") return true;
    }
    return false;
  });
  expect(found).toBe(true);
  await waitIdle(page);
  const upgrades = ".study-grid .study-slot";
  expect(await faults(page, upgrades)).toEqual([]);
  const [one, other] = await beside(page, upgrades);
  expect(one).toMatchObject({ faces: 2, over: 0, shows: "it" });
  expect(other).toEqual(one);

  await page.keyboard.press("k");
  const deck = "[data-region=drawer-deck] .drawer-cards > *";
  await expect(page.locator(deck).first()).toBeVisible();
  expect(await faults(page, deck)).toEqual([]);
  const [first, second] = await beside(page, deck);
  expect(first).toMatchObject({ faces: 1, over: 0, shows: "it" });
  expect(second).toEqual(first);
  expect(errors).toEqual([]);
});
