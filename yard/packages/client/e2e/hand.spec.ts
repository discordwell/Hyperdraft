// The hand under a mouse in a real browser, by the boxes it draws. Going along it, and along the strips over and under
// it, one card at a time stands up, whole and larger, and covers no more of the others than lay covered before; a press
// anywhere on a card lifts it and no more, on the chain between two cards too; and what a card says lies on none of them.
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
  // With its canvas always: over and under the cards the pointer rests on that.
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
  await chained(page, "&frozen=1&sharp=0.4");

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
    await expect(page.locator(`[data-hand-uid="${uid}"][data-selected="true"]`)).toHaveCount(1);
    await expect(page.locator("[data-ghost-uid]")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-hand-uid][data-selected="true"]')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

// Regression (played, 2026-12-24): a press on the symbols at a card's foot put it into a spend slot at once.
test("a press on a card's name, its picture, its words or its symbols lifts it and spends nothing; the lit slot spends it", async ({ page }) => {
  const errors = watchErrors(page);
  await chained(page, "&sharp=0.4");
  await waitIdle(page);
  const cards = page.locator("[data-hand-uid]");
  const [lifted, spent, lit] = [page.locator('[data-hand-uid][data-selected="true"]'), page.locator("[data-ghost-uid]"), page.locator('.enc-clip-slot[data-lit="true"]')];
  const card = cards.nth(1);
  const uid = await card.getAttribute("data-hand-uid");
  for (const down of [0.06, 0.35, 0.7, 0.93]) {
    await page.mouse.move(5, 5);
    await page.waitForTimeout(400);
    const b = (await card.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height * down);
    await expect(lifted).toHaveAttribute("data-hand-uid", uid!);
    await expect(spent).toHaveCount(0);
    // Lifted by any part of it, the slot it would go into is lit.
    await expect(lit).toHaveCount(1);
    if (down < 0.9) await page.keyboard.press("Escape");
  }
  await lit.click();
  await expect(page.locator(`[data-ghost-uid="${uid}"]`)).toHaveCount(1);
  await expect(lifted).toHaveCount(0);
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

// Regression (played, 2026-12-24): a card that UNDO gave back lay over half of its neighbour while the row slid open for it.
test("a card that UNDO gives back lies beside the others from its first frame on", async ({ page }) => {
  const errors = watchErrors(page);
  await chained(page, "&sharp=0.4");
  await waitIdle(page);
  const cards = page.locator("[data-hand-uid]");
  const n = await cards.count();
  await page.evaluate(() => {
    const y = (window as unknown as { __yard: { legal(): readonly { readonly key: string; readonly name: string }[]; act(key: string): Promise<unknown> } }).__yard;
    return y.act(y.legal().find((l) => l.key.startsWith("play:") && /Duck|Rough Up/.test(l.name))!.key);
  });
  await expect(cards).toHaveCount(n - 1);
  await page.waitForTimeout(400);
  const covered = await page.evaluate(async (n) => {
    // Slow enough that every frame of a slide would be seen.
    document.documentElement.style.setProperty("--pace", "20");
    document.querySelector<HTMLElement>('[data-control="undo"]')!.click();
    const seen: string[] = [];
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      const row = [...document.querySelectorAll("[data-hand-uid]")].map((el) => el.getBoundingClientRect());
      if (row.length < n) continue;
      row.forEach((r, k) => k > 0 && row[k - 1]!.right > r.left + 1 && seen.push(`card ${k + 1} lies ${Math.round(row[k - 1]!.right - r.left)} px on the one before it`));
    }
    return [...new Set(seen)];
  }, n);
  await expect(cards).toHaveCount(n);
  expect(covered).toEqual([]);
  expect(errors).toEqual([]);
});
