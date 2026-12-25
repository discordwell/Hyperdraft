// A hand far larger than a row of whole cards holds (ask T3-hand-fan, the third game: fifteen cards), on the game's scripted
// frame of it at 1024 by 768 (`fight-hand-15`), and a hand that gets cards while the mouse rests on it. A game that scripts no
// such frame skips the first, and so does one whose rules deal no hand so large and which draws no card by its spine.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { covered } from "../page-reads.ts";
import type { FrameFacts } from "../facts.ts";
import { collectFacts } from "../facts.ts";
import { pageFrames } from "../frames.ts";
import { fullestFight, withHand } from "../card-manners.ts";
import { seenPoint } from "../drive.ts";
import type { ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no hand");
test.use({ hasTouch: true });

/** The game's frame of a large hand, loaded and settled; false when the game scripts none. */
async function bigHand(page: Page): Promise<boolean> {
  await page.goto("index.html?hooks=1&frozen=1&motion=off");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const f = (await pageFrames(page)).find((x) => x.id === "fight-hand-15");
  if (f === undefined) return false;
  await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), f.save);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  return true;
}

/** The hand's cards, left to right: each card's uid and the name its control says. */
const handCards = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-zone="hand"] [data-card-uid][data-card-zone="hand"]')]
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
      .map((el) => ({ uid: Number(el.getAttribute("data-card-uid")), name: el.getAttribute("data-card") ?? "", spine: el.matches("[data-card-spine]") || el.querySelector("[data-card-spine]") !== null })),
  );

/**
 * Whether the fan of spines is none of this game's: its rules let a hand hold fewer cards than these fifteen, as the
 * observation states it (core observe.ts `handCap`, wherever in the game's own observation the fight stands), and no card
 * of theirs is drawn by its spine. A game that does draw spines is read here whatever its rules allow.
 */
async function drawsNoFan(page: Page, cards: Awaited<ReturnType<typeof handCards>>): Promise<boolean> {
  if (cards.some((c) => c.spine)) return false;
  const most = await page.evaluate(() => {
    const at = (v: unknown): number | null => {
      if (typeof v !== "object" || v === null) return null;
      const cap = (v as { readonly handCap?: unknown }).handCap;
      return typeof cap === "number" ? cap : Object.values(v).reduce<number | null>((found, x) => found ?? at(x), null);
    };
    return at((window as unknown as Win).__yard.observation());
  });
  return most !== null && most < cards.length;
}

/** The card shown whole over the row now, by its name, or null. */
const peekName = (page: Page) => page.evaluate(() => document.querySelector('[data-peek] [data-card]')?.getAttribute("data-card") ?? null);

const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());

test("each of fifteen cards in hand is in sight, uncut and in reach at rest, and is read by pointer, keys and touch, which plays none", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  test.skip(!(await bigHand(page)), "the game scripts no hand of fifteen");
  const cards = await handCards(page), before = await revision(page), sel = (uid: number) => `[data-zone="hand"] [data-card-uid="${uid}"]`;
  expect(cards).toHaveLength(15);
  test.skip(await drawsNoFan(page, cards), "the game's hand holds fewer than fifteen, and is no fan of spines");
  expect(cards.slice(0, -1).every((c) => c.spine)).toBe(true);
  const read = await page.evaluate(collectFacts, { png: null });
  const f = { ...read, version: 2, frame: { id: "fight-hand-15", tags: [], hash: "" }, size: { w: 1024, h: 768 }, build: "" } as FrameFacts;
  expect(f.text.filter((t) => t.kind === "cards" && (t.clip !== "none" || t.inkCut === true || t.over !== null)).map((t) => t.text)).toEqual([]);
  // Every card's edge is its own: in reach, nothing but its row over it.
  expect(f.cards.filter((x) => x.zone === "hand" && !x.edge.own).map((c) => c.uid)).toEqual([]);
  expect(covered(f)).toEqual([]);
  // Pointed at: its whole face over the row, by its name.
  for (const c of cards.slice(0, -1)) {
    const p = await seenPoint(page, sel(c.uid));
    expect(p, `card ${c.uid} has a point in sight`).not.toBeNull();
    await page.mouse.move(p!.x, p!.y);
    await expect.poll(() => peekName(page), `pointing at card ${c.uid}`).toBe(c.name);
  }
  await page.mouse.move(2, 2);
  await expect.poll(() => peekName(page)).toBeNull();
  // A hand played by dragging alone (the bench's: cards laid on slots) has no control a key or a touch presses.
  if (!(await page.evaluate(() => document.querySelector('[data-zone="hand"] button [data-card-uid]') !== null))) return;
  await page.locator(sel(cards[0]!.uid)).locator("xpath=ancestor::button[1]").focus();
  for (const c of cards.slice(0, 4)) {
    await expect.poll(() => peekName(page), `focus on card ${c.uid}`).toBe(c.name);
    await page.keyboard.press("Tab");
  }
  // The first touch shows the card; neither touch plays it.
  const t = (await seenPoint(page, sel(cards[6]!.uid)))!;
  await page.touchscreen.tap(t.x, t.y);
  await expect.poll(() => peekName(page)).toBe(cards[6]!.name);
  await page.touchscreen.tap(t.x, t.y);
  expect(await revision(page)).toBe(before);
});

// Regression (2026-12-23): as a card was drawn, the places of the hand were on their way for a moment, the browser said that
// the mouse at rest had left them, and the card it read went down; and in a hand that is laid anew the pointer was at the very
// end of its card's place, so that a px more gave it to the next one.
test("cards drawn under a mouse at rest leave the card up that it reads, as it rests and as it stirs", async ({ page }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1&motion=full");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const fight = fullestFight(await pageFrames(page));
  test.skip(fight === null, "the game scripts no fight");
  const lay = (n: number) => page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), withHand(fight!.save, n));
  const places = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-goes-aside] > [data-hand-card]")].map((el) => {
        const r = el.querySelector("button")!.getBoundingClientRect();
        return { uid: el.dataset["handCard"]!, x: r.left, w: r.width, y: r.top + r.height * 0.55 };
      }),
    );
  /** Every card that is up from here on, and null where none is, as each picture shows it. */
  const watch = () =>
    page.evaluate(() => {
      const w = window as unknown as { __up: (string | null)[]; __upNow?: number };
      cancelAnimationFrame(w.__upNow ?? 0);
      w.__up = [];
      const look = (): void => {
        const up = document.querySelector<HTMLElement>("[data-raised]")?.dataset["raised"] ?? null;
        if (w.__up.at(-1) !== up) w.__up.push(up);
        w.__upNow = requestAnimationFrame(look);
      };
      look();
    });
  const n = 8;
  for (const into of [0.2, 0.8]) {
    // The row that was kept for the pointer is laid anew once that has been gone for a while.
    await page.mouse.move(720, 4);
    await page.waitForTimeout(700);
    await lay(n);
    await page.waitForTimeout(400);
    const hand = await places();
    test.skip(hand.length < n, "the game's hand is not the shared one");
    const on = hand[Math.floor(n / 2)]!, x = on.x + on.w * into;
    await page.mouse.move(x - 2, on.y);
    await page.mouse.move(x, on.y);
    await expect.poll(() => page.evaluate(() => document.querySelector<HTMLElement>("[data-raised]")?.dataset["raised"] ?? null)).toBe(on.uid);
    await watch();
    for (const more of [1, 2, 3]) {
      await lay(n + more);
      await page.waitForTimeout(350);
      await page.mouse.move(x + 2 * (more % 2), on.y);
      await page.waitForTimeout(150);
    }
    expect(await page.evaluate(() => (window as unknown as { __up: (string | null)[] }).__up), `three to ${n}, the mouse at ${into} of card ${Math.floor(n / 2) + 1}`).toEqual([on.uid]);
  }
});
