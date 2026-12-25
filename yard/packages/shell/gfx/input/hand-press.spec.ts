// What a press and a key may never do to a card of the hand, the shared one (ui/hand/Hand.tsx) or one a game draws itself,
// by mouse and keys on the fight's screen at 1728 by 934. Regressions (three games played by hand, 2026-12-22): the picture
// of a card that was up let a press through to the table behind it, which played the card; Enter played a card pressed
// earlier in the place of the one a number had picked up; Space, which skips an animation, played a card that had been put
// back (on 2026-12-23 also in three games that draw their own hand); two quick presses picked two cards for a question; a
// foe stood lit for a card that nothing aimed at it; and a card pointed at after any key was not shown. On 2026-12-23 a
// press that came with the pointer, before the card under it was drawn whole, picked nothing up.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { pageFrames } from "../frames.ts";
import { cardsUp } from "./finger.ts";
import type { ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };
type At = { readonly x: number; readonly y: number };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no hand");
test.use({ viewport: { width: 1728, height: 934 } });
// A sea drawn in WebGL without a GPU takes a second a frame, and each test loads several fights.
test.slow();

/** Opens the first of these scripted frames the game has, or skips the test; `flat`: without the 3D stage, for a test of the hand alone. */
async function open(page: Page, ids: readonly string[], flat = false): Promise<() => Promise<void>> {
  await page.goto(`index.html?hooks=1&motion=off${flat ? "&nowebgl=1" : ""}`);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const frames = await pageFrames(page);
  const f = ids.flatMap((id) => frames.filter((x) => x.id === id))[0];
  test.skip(f === undefined, `the game scripts none of ${ids.join(", ")}`);
  const load = async () => {
    await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), f!.save);
    await settle(page);
  };
  await load();
  return load;
}

const settle = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.settled());
/**
 * The hand as it lies, each card once, with a point of it that is in sight. The shared hand wraps a card in a mark of its
 * own, which also says that it cannot be played; in a hand a game draws itself there is the card, in a button that is off.
 */
const cards = (page: Page) =>
  page.evaluate(() => {
    const held = new Map<number, At & { readonly uid: number; readonly can: boolean }>();
    for (const e of document.querySelectorAll<HTMLElement>('[data-hand-card], [data-card-zone="hand"][data-card-uid]')) {
      const uid = Number(e.dataset["handCard"] ?? e.dataset["cardUid"]);
      if (held.has(uid)) continue;
      const b = e.getBoundingClientRect();
      const can = e.dataset["cant"] === undefined && e.closest('button:disabled, button[aria-disabled="true"]') === null;
      held.set(uid, { uid, can, x: b.x + Math.min(b.width / 2, 40), y: b.y + b.height * 0.6 });
    }
    return [...held.values()];
  });
const uids = async (page: Page) => (await cards(page)).map((c) => c.uid);
const up = async (page: Page) => Number((await cardsUp(page))[0] ?? "0") || null;
/** The cards that can be picked up, by their place in the row. */
const liftable = async (page: Page) => (await cards(page)).flatMap((c, i) => (c.can ? [i] : []));
/** The middle of the part of the `i`th card that is in sight. */
const card = async (page: Page, i: number): Promise<At> => (await cards(page))[i]!;
/** Whether the hand is the shared one: only that one takes numbers, and draws the card in hand large over its row. */
const isShared = async (page: Page) => (await page.locator("[data-hand]").count()) > 0;
/** The picture of the card that is up: the large one, or in a hand a game draws itself the card where it lies. */
const picture = async (page: Page) => (await page.locator((await isShared(page)) ? "[data-peek]" : `[data-zone="hand"] [data-card-uid="${await up(page)}"]`).first().boundingBox())!;

/** Whether the card that is up is used by the next press on it, as it says (`HandCard.answer`): that press puts nothing back. */
const isUsed = async (page: Page) => (await page.locator(`[data-hand-card="${await up(page)}"] [data-control="answer"]`).count()) > 0;

const press = async (page: Page, at: At) => {
  await page.mouse.move(at.x, at.y, { steps: 3 });
  await page.mouse.click(at.x, at.y);
};

const FULL = ["fight-hand-15", "fight-hand-10"];

/** Opens the game's first scripted fight with a card in hand that can be picked up, or skips the test. */
async function openLiftable(page: Page): Promise<() => Promise<void>> {
  await page.goto("index.html?hooks=1&motion=off");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const fights = (await pageFrames(page)).filter((f) => f.tags.includes("page:fight") && !f.tags.some((t) => /^(?:moment|aim|scene|intro|drawer|staging)/.test(t)));
  for (const f of [...fights.filter((x) => x.id === "fight"), ...fights].slice(0, 16)) {
    const load = async () => {
      await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), f.save);
      await settle(page);
    };
    await load();
    if ((await liftable(page)).length > 0) return load;
  }
  test.skip(true, "no card of the game's scripted fights can be picked up");
  return async () => undefined;
}

test("a press anywhere on the picture of the card that is up puts it back, and plays and picks up nothing", async ({ page }) => {
  await open(page, FULL);
  // The shared hand's card stands large over the row where a key took it up: one a click took up goes with the mouse (carry.touch.spec.ts).
  const byKey = await isShared(page), can = (await liftable(page)).filter((i) => !byKey || i < 10);
  const i = can[Math.floor(can.length / 2)]!;
  for (const part of [0.06, 0.5, 0.94]) {
    const before = await uids(page);
    const at = await card(page, i);
    if (byKey) {
      // The mouse is on it already, and reads no other on its way to the picture.
      await page.mouse.move(at.x, at.y);
      await page.keyboard.press(`${(i + 1) % 10}`);
    } else await press(page, at);
    await expect.poll(() => up(page), `card ${i + 1}`).toBe(before[i]);
    // Such a card is used by the next press on it, as it says.
    if (await isUsed(page)) return;
    const b = await picture(page);
    await press(page, { x: b.x + b.width / 2, y: b.y + b.height * part });
    await expect.poll(() => up(page), `card ${i + 1}, pressed at ${part} of its picture`).toBeNull();
    await settle(page);
    expect(await uids(page)).toEqual(before);
  }
});

test("a number picks a card up and Enter plays that one, whichever was pressed before", async ({ page }) => {
  const load = await openLiftable(page);
  test.skip(!(await isShared(page)), "the game's own hand takes no numbers");
  const can = await liftable(page);
  for (const i of can.slice(0, 2)) {
    await load();
    const before = await uids(page);
    await press(page, await card(page, can.find((k) => k !== i)!));
    await page.keyboard.press(String(i + 1));
    await expect.poll(() => up(page)).toBe(before[i]);
    await page.keyboard.press("Enter");
    // A card with several places takes a second Enter, on the first of them.
    if (await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset["spot"] !== undefined)) await page.keyboard.press("Enter");
    await settle(page);
    // A card that wins the fight takes the whole hand off the page with it.
    if ((await uids(page)).length === 0) continue;
    await expect.poll(async () => { const now = await uids(page); return before.filter((u) => !now.includes(u)); }, `card ${i + 1}`).toEqual([before[i]]);
  }
});
