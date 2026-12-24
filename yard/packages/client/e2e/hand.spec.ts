// The hand under a mouse in a real browser, by the boxes it draws. Going along it, and along the strips over and under
// it, one card at a time stands up, whole and larger, and covers no more of the others than lay covered before; a press
// on the chain between two cards is the press of the card it hangs over; and what a card says lies on none of them.
//
// Asked for by the owner of every game, 2026-12-23: "how cards display in the hand". Regression (played, 2026-12-23): the
// chain took the press on the edge of the card beside it.

import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { waitIdle } from "./drive.ts";
import { hooks, watchErrors } from "./helpers.ts";

test.use({ viewport: { width: 1728, height: 934 } });

type Box = { readonly uid: string; readonly up: boolean; readonly l: number; readonly t: number; readonly r: number; readonly b: number };

/** The first hand of a case in which two cards hang on a chain. */
async function chained(page: Page, query: string): Promise<Locator> {
  await page.goto(`index.html?hooks=1${query}`);
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  const tie = page.locator("[data-pair-tie]");
  for (let seed = 1; seed <= 12 && (await tie.count()) === 0; seed++)
    await page.evaluate((seed) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ firstTurn: "somebodys_been_in_her_room", hard: true, seed, cards: ["blackjack"] }), seed);
  await expect(tie.first()).toBeVisible();
  return tie.first();
}

test("one card at a time stands up under the pointer, and none is covered more for it", async ({ page }) => {
  const errors = watchErrors(page);
  // Nothing takes time on a frozen page: a card stands where it goes at once.
  await chained(page, "&frozen=1");

  const boxes = (): Promise<readonly Box[]> =>
    page.locator("[data-hand-uid]").evaluateAll((all) =>
      all.map((el) => {
        const q = el.querySelector(".enc-card")!.getBoundingClientRect();
        return { uid: el.getAttribute("data-hand-uid")!, up: el.getAttribute("data-up") === "true", l: q.left, t: q.top, r: q.right, b: q.bottom };
      }),
    );
  /** How much of `b` lies under `a`, across. */
  const over = (a: Box, b: Box): number => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l));
  const point = async (x: number, y: number): Promise<void> => {
    await page.mouse.move(x, y);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  };
  await point(5, 5);
  const rest = await boxes();
  const [left, right] = [Math.min(...rest.map((b) => b.l)), Math.max(...rest.map((b) => b.r))];
  const [top, foot] = [Math.min(...rest.map((b) => b.t)), Math.max(...rest.map((b) => b.b))];
  const wrong: string[] = [];
  for (const y of [(top + foot) / 2, top - 8, foot + 8]) {
    const order: string[] = [];
    for (let x = left + 3; x < right - 3; x += 24) {
      await point(x, y);
      const now = await boxes();
      const up = now.filter((b) => b.up);
      if (up.length !== 1) wrong.push(`${up.length} stand up at ${Math.round(x)}, ${Math.round(y)}`);
      for (const u of up) {
        if (order.at(-1) !== u.uid) order.push(u.uid);
        const was = rest.find((b) => b.uid === u.uid)!;
        if (u.r - u.l < 1.1 * (was.r - was.l)) wrong.push(`${u.uid} is no larger than it lay`);
        if (u.l < 0 || u.t < 0 || u.r > 1728 || u.b > 934) wrong.push(`${u.uid} leaves the window`);
        for (const b of now) if (b !== u && over(u, b) > 4) wrong.push(`${u.uid} covers ${Math.round(over(u, b))} px of ${b.uid}`);
      }
    }
    expect(order).toEqual(rest.map((b) => b.uid));
  }
  expect(wrong).toEqual([]);

  expect(errors).toEqual([]);
});

test("a press on the chain between two cards is that of the card under the pointer", async ({ page }) => {
  const errors = watchErrors(page);
  const tie = await chained(page, "&sharp=0.4");
  await waitIdle(page);
  for (const share of [0.2, 0.8]) {
    await page.mouse.move(5, 5);
    await page.waitForTimeout(400);
    const t = (await tie.boundingBox())!;
    const [x, y] = [t.x + share * t.width, t.y + t.height / 2];
    await page.mouse.move(x, y);
    await page.waitForTimeout(400);
    const uid = await page.locator('[data-hand-uid][data-up="true"]').getAttribute("data-hand-uid");
    await page.mouse.click(x, y);
    // Where the chain hangs lie the symbols of the card that stood up, and a press on those clips it; a press on the rest
    // of it lifts it.
    const clipped = page.locator(`[data-ghost-uid="${uid}"]`);
    await expect(page.locator(`[data-hand-uid="${uid}"][data-selected="true"]`).or(clipped)).toHaveCount(1);
    if ((await clipped.count()) === 1) await clipped.click();
    else await page.keyboard.press("Escape");
    await expect(page.locator('[data-hand-uid][data-selected="true"], [data-ghost-uid]')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

// Regression (a picture of ten cards, 2026-12-23): it was placed as the card began to rise, and lay on its name and cost.
test("what a card's explanation says lies on no card of the hand, whichever card the pointer comes from", async ({ page }) => {
  const errors = watchErrors(page);
  await chained(page, "&sharp=0.4");
  await waitIdle(page);
  const cards = page.locator("[data-hand-uid]");
  const n = await cards.count();
  await page.mouse.move(5, 5);
  const places = await Promise.all(Array.from({ length: n }, (_, i) => cards.nth(i).boundingBox()));
  for (const i of [2, 1, 3, n - 1, 0]) {
    const p = places[i]!;
    await page.mouse.move(p.x + p.width / 2, p.y + p.height * 0.3, { steps: 4 });
    const lies = () =>
      page.evaluate(() => {
        const said = document.querySelector("[data-explain='1']")?.getBoundingClientRect();
        const up = document.querySelector('[data-hand-uid][data-up="true"]');
        if (said === undefined || up === null || said.width === 0) return "not open";
        const on = [...document.querySelectorAll("[data-hand-uid] .enc-card")].filter((c) => {
          const q = c.getBoundingClientRect();
          return Math.min(q.right, said.right) - Math.max(q.left, said.left) > 2 && Math.min(q.bottom, said.bottom) - Math.max(q.top, said.top) > 2;
        });
        return `card ${up.getAttribute("data-hand-uid")} explained, on ${on.length}`;
      });
    const uid = await cards.nth(i).getAttribute("data-hand-uid");
    await expect.poll(lies).toBe(`card ${uid} explained, on 0`);
  }
  expect(errors).toEqual([]);
});
