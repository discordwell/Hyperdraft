// A card that takes a target, played every way (ledger LN503, the owner: a targeted card is played by click then click,
// by a drag, by tap then tap, and by a finger's drag), in both browsers: on a fight of the game served whose hand card
// picks up on a press (the template's AimButton; skipped where none does), the card is played on a foe each way, and
// while it is held (picked up, or mid-drag) the screen shows where it can go: a foe's plate ringed.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Finger, Point } from "./finger.ts";
import { fightWhere, finger, opened, revision } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

type Aimed = { readonly at: Point; readonly uid: string };

/** A hand card a press picks up (an aim control holds it), whole under its centre; null where the fight has none. */
const pickable = (): Aimed | null => {
  for (const b of document.querySelectorAll<HTMLElement>('[data-control="aim"]:not(:disabled)')) {
    const card = b.querySelector<HTMLElement>("[data-card-zone=hand]");
    if (card === null) continue;
    const r = card.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height * 0.6;
    if (document.elementFromPoint(x, y)?.closest("[data-card-zone=hand]") === card) return { at: { x, y }, uid: card.getAttribute("data-card-uid")! };
  }
  return null;
};

/** A fight with a hand card a press picks up, or a skip where the game's fights have none. */
async function aimedFight(page: Page): Promise<Aimed> {
  await opened(page);
  const card = await fightWhere(page, pickable).catch(() => null);
  test.skip(card === null, "no hand card of the game's fights picks up on a press");
  return card!;
}

/** The foes' plates ringed as a place the card held can go, by their centres. */
const ringed = (page: Page): Promise<Point[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-plate-of]")]
      .filter((p) => p.getAttribute("data-plate-owner") !== "hero" && getComputedStyle(p).outlineStyle === "solid" && Number.parseFloat(getComputedStyle(p).outlineWidth) >= 2)
      .map((p) => {
        const r = p.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }),
  );

const inHand = (page: Page, uid: string) => page.evaluate((u) => document.querySelectorAll(`[data-card-zone=hand][data-card-uid="${u}"]`).length, uid);

type Way = { readonly kind: "finger"; readonly f: Finger } | { readonly kind: "mouse" };

async function press(page: Page, way: Way, p: Point): Promise<void> {
  if (way.kind === "finger") {
    await way.f.down(p);
    await way.f.up();
  } else await page.mouse.click(p.x, p.y);
}

/** Presses the card, then the ringed foe: the card is held and shows where it can go, then it is played. */
async function tapTap(page: Page, way: Way): Promise<void> {
  const card = await aimedFight(page);
  const before = await revision(page);
  await press(page, way, card.at);
  await expect.poll(() => ringed(page).then((r) => r.length), "a foe ringed while the card is held").toBeGreaterThan(0);
  const [target] = await ringed(page);
  await press(page, way, target!);
  await expect.poll(() => revision(page), "the card is played").not.toBe(before);
  await expect.poll(() => inHand(page, card.uid)).toBe(0);
}

/** Drags the card onto a foe: mid-drag the screen shows where it can go, and let go there it is played. */
async function dragged(page: Page, way: Way): Promise<void> {
  const card = await aimedFight(page);
  const before = await revision(page);
  // Where the foes stand: their plates, read before the card is held.
  const plates = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-plate-of]")]
      .filter((p) => p.getAttribute("data-plate-owner") !== "hero")
      .map((p) => {
        const r = p.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }),
  );
  const to = plates[0]!;
  const at = (i: number) => ({ x: card.at.x + ((to.x - card.at.x) * i) / 12, y: card.at.y + ((to.y - card.at.y) * i) / 12 });
  if (way.kind === "finger") {
    await way.f.down(card.at);
    for (let i = 1; i <= 12; i++) await way.f.move(at(i));
  } else {
    await page.mouse.move(card.at.x, card.at.y);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(at(i).x, at(i).y);
  }
  expect((await ringed(page)).length, "a foe ringed mid-drag").toBeGreaterThan(0);
  if (way.kind === "finger") await way.f.up();
  else await page.mouse.up();
  await expect.poll(() => revision(page), "the card is played").not.toBe(before);
  await expect.poll(() => inHand(page, card.uid)).toBe(0);
}

test("a finger plays a targeted card by tap then tap", async ({ page, browserName }) => {
  await tapTap(page, { kind: "finger", f: await finger(page, browserName) });
});

test("a finger plays a targeted card by a drag onto its target", async ({ page, browserName }) => {
  await dragged(page, { kind: "finger", f: await finger(page, browserName) });
});

test.describe("by mouse", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
  test("a mouse plays a targeted card by click then click", async ({ page }) => {
    await tapTap(page, { kind: "mouse" });
  });
  test("a mouse plays a targeted card by a drag onto its target", async ({ page }) => {
    await dragged(page, { kind: "mouse" });
  });
});
