// The number keys and undo's keys in a real page of the game (the owner, 2026-12-22, for every game the shell draws;
// ui/hand-keys.ts, app/keys.ts). A number picks the card it stands for, left to right, and the same number again puts it
// back; neither moves the game. Each card shows its number only while a key was the last thing pressed, and never on a
// phone. Ctrl+Z and Command+Z take a play back; with Shift neither does. UNDO says its word whole in its box. A game with
// no hand of cards (the contract page) skips it.

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { HAND_CARDS, HAND_KEYS } from "../../src/theme/hand-keys.ts";
import { pageFrames } from "../frames.ts";
import type { HandRead } from "../hand-walk.ts";
import { readHand } from "../hand-walk.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no hand");

const OUT = new URL("../out/hand-keys/", import.meta.url);

/** The first scripted fight whose hand holds two cards that can be played, loaded and settled, and its hand; null when the game scripts none. */
async function aFight(page: Page): Promise<HandRead | null> {
  await page.goto("index.html?hooks=1&frozen=1&motion=off");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  for (const f of (await pageFrames(page)).filter((x) => x.save !== null && x.tags.includes("page:fight")).slice(0, 12)) {
    await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), f.save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    const h = await readHand(page);
    if (h.kind === "fight" && h.over === null && h.pending === null && h.cards.filter((c) => c.plays.length > 0).length >= 2) return h;
  }
  return null;
}

const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());
/** The uids of the cards drawn picked. */
const picked = (page: Page) =>
  page.evaluate((sel) => {
    const on = (el: Element | null) => el !== null && (el.getAttribute("data-selected") === "true" || el.getAttribute("aria-pressed") === "true");
    return [...document.querySelectorAll(sel)].filter((el) => on(el) || on(el.closest("button, [role=button]"))).map((el) => Number(el.getAttribute("data-card-uid")));
  }, HAND_CARDS);
/** The hand's cards as the numbers count them: each one's uid, its left edge and whether a number is drawn on it. */
const counted = (page: Page) =>
  page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => ({ uid: Number(el.getAttribute("data-card-uid")), left: el.getBoundingClientRect().left, number: getComputedStyle(el, "::after").content.includes("counter") })), HAND_CARDS);

test("a number picks the card it stands for and puts it back, and never spends one", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const hand = await aFight(page);
  test.skip(hand === null, "the game scripts no fight with two cards to play");
  const before = await revision(page);
  for (const [i, c] of hand!.cards.slice(0, HAND_KEYS.length).entries()) {
    await page.keyboard.press(HAND_KEYS[i]!);
    await expect.poll(() => picked(page), `${HAND_KEYS[i]} picks ${c.name}`).toEqual(c.plays.length > 0 ? [c.uid] : []);
    await page.keyboard.press(HAND_KEYS[i]!);
    await expect.poll(() => picked(page), `${HAND_KEYS[i]} again puts ${c.name} back`).toEqual([]);
  }
  // From one card to another, with nothing put back between them.
  const can = hand!.cards.flatMap((c, i) => (c.plays.length > 0 && i < HAND_KEYS.length ? [{ key: HAND_KEYS[i]!, uid: c.uid }] : []));
  for (const c of can.slice(0, 2)) await page.keyboard.press(c.key);
  await expect.poll(() => picked(page)).toEqual([can[1]!.uid]);
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: new URL("picked@1440x900.png", OUT).pathname });
  expect(await revision(page)).toBe(before);
});

test("each card shows its number, left to right, only while a key was the last thing pressed", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const hand = await aFight(page);
  test.skip(hand === null, "the game scripts no fight with two cards to play");
  expect((await counted(page)).some((c) => c.number), "at rest").toBe(false);
  await page.keyboard.press("1");
  const cards = await counted(page);
  expect(cards.every((c) => c.number)).toBe(true);
  // One number a card, a card shown whole over the row counted once; the numbers run with the row.
  expect(new Set(cards.map((c) => c.uid)).size).toBe(cards.length);
  expect(cards.map((c) => c.left)).toEqual(cards.map((c) => c.left).sort((a, b) => a - b));
  await page.keyboard.press("1");
  await page.mouse.click(4, 450);
  expect((await counted(page)).some((c) => c.number), "after a click").toBe(false);
});

test("a phone shows no number", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const hand = await aFight(page).catch(() => null);
  test.skip(hand === null || (await page.locator("[data-region=app]").getAttribute("data-form")) !== "phone", "the game draws no phone form");
  await page.keyboard.press("1");
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-input"))).toBe("keys");
  expect((await counted(page)).some((c) => c.number)).toBe(false);
});

test("Ctrl+Z and Command+Z take a play back, with Shift neither does, and UNDO says its word whole", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const hand = await aFight(page);
  test.skip(hand === null, "the game scripts no fight with two cards to play");
  const undo = page.locator('[data-control="undo"]');
  for (const keys of ["Control+z", "Meta+z"]) {
    // A play that can be taken back: the first card's that leaves UNDO live.
    let live = false;
    for (const key of hand!.cards.flatMap((c) => c.plays.map((p) => p.key))) {
      await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      if ((live = await undo.isEnabled())) break;
      await aFight(page);
    }
    test.skip(!live, "no play of the hand can be taken back");
    const played = await revision(page);
    await page.keyboard.press(keys.replace("+z", "+Shift+Z"));
    expect(await revision(page), `${keys} with Shift`).toBe(played);
    await page.keyboard.press(keys);
    await expect.poll(() => revision(page), keys).toBe(played + 1);
    await expect(undo).toBeDisabled();
  }
  await expect(undo).toHaveText("UNDO");
  const box = await undo.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const w = el.querySelector("span")!.getBoundingClientRect();
    return { in: w.left >= r.left && w.right <= r.right && w.top >= r.top && w.bottom <= r.bottom, h: r.height };
  });
  expect(box.in, "the word stands inside the control").toBe(true);
});
