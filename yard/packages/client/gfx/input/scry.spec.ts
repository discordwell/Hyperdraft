// The scry's cards under a real mouse and a real finger (2026-12-06, BRIEF 5.12). The owner: "When I scry it should pop
// out and then I see all the cards at once. ... I can move them in between the first few." What the row then is, by click, key
// and finger, is test/encounter/scry.test.ts's.

import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { waitIdle } from "../../e2e/drive.ts";
import { dragPlay } from "../../e2e/drag-play.ts";
import { hooks, PAGE, watchErrors } from "../../e2e/helpers.ts";

type Card = { uid: number; name: string; card: string };
type Pending = { choice: string; window?: Card[]; revealed?: Card[]; shuffledAt?: number | null } | null;
type Obs = { screen: { view: string; pending: Pending; window: Card[]; discard: Card[]; hand: Card[] } };

const observation = (page: Page): Promise<Obs> => hooks(page, (y) => y.observation() as unknown as Obs);

async function open(page: Page, spec: unknown): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load(s), spec);
  await waitIdle(page);
  return errors;
}

/** The kept row's names, front first, as the panel draws them (by its numbers). */
async function row(page: Page): Promise<string[]> {
  const obs = await observation(page);
  const p = obs.screen.pending!;
  const byUid = new Map([...(p.window ?? []), ...(p.revealed ?? [])].map((c) => [c.uid, c.name]));
  const cards = await page.locator("[data-scry-card][data-scry-pos]").evaluateAll((els) => els.map((e) => ({ uid: Number((e as HTMLElement).dataset["scryCard"]), pos: Number((e as HTMLElement).dataset["scryPos"]) })));
  return cards.sort((a, b) => a.pos - b.pos).map((c) => byUid.get(c.uid)!);
}

const card = (page: Page, name: string): Locator => page.locator("[data-scry-card]", { has: page.locator(`[data-card]`, { hasText: name }) }).locator("[data-card]").first();
const centre = async (el: Locator): Promise<{ x: number; y: number }> => {
  const b = (await el.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

async function dragTo(page: Page, from: Locator, to: { x: number; y: number }): Promise<void> {
  const a = await centre(from);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 15, a.y, { steps: 3 });
  await expect(page.locator("[data-scry-held]")).toHaveCount(1);
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}

/** A point just left of a card's middle: dropped there, a card goes before it. */
async function before(el: Locator): Promise<{ x: number; y: number }> {
  const b = (await el.boundingBox())!;
  return { x: b.x + b.width * 0.2, y: b.y + b.height / 2 };
}

// The owner, 2026-12-24, of every game where something is carried: "we should show highlights of the acceptable
// positions". Regression (2026-12-24): the pointer decided the place, not the card, and let go off the row it went to its end.
test("a card taken at any corner marks where it can go, lies where its middle is before it is let go, and goes home from anywhere else", async ({ page }) => {
  const errors = await open(page, { example: "scry-stacks", at: 3 });
  const shown = ["Sweet Talk", "Snoop", "Case File", "Gumshoe"];
  const [gaps, tray, held] = [page.locator("[data-scry-gap]"), page.locator("[data-scry-tray]"), page.locator("[data-scry-held]")];
  const slot = async (i: number) => centre(page.locator(`[data-scry-pos="${i + 1}"] [data-card]`));
  const [first, last, bin] = [await slot(0), await slot(3), await centre(tray)];
  const foot = page.viewportSize()!;
  for (const [fx, fy] of [[0.06, 0.05], [0.94, 0.05], [0.06, 0.95], [0.94, 0.95]] as const) {
    const b = (await card(page, "Gumshoe").boundingBox())!;
    await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width * fx - 5, b.y + b.height * fy - 5, { steps: 2 });
    // Every place but its own, and the tray.
    await expect(gaps).toHaveCount(3);
    await expect(tray).toHaveAttribute("data-lit", "true");
    await page.mouse.move(first.x, first.y, { steps: 4 });
    await expect(held).toHaveAttribute("data-lies", "0");
    expect(await row(page)).toEqual(["Gumshoe", "Sweet Talk", "Snoop", "Case File"]);
    await page.mouse.move(bin.x, bin.y, { steps: 4 });
    await expect(held).toHaveAttribute("data-lies", "tray");
    await expect(tray).toHaveAttribute("data-scry-tray", "1");
    expect(await row(page)).toEqual(["Sweet Talk", "Snoop", "Case File"]);
    await page.mouse.move(foot.width / 2, foot.height - 20, { steps: 4 });
    await expect(held).not.toHaveAttribute("data-lies", /./);
    await page.mouse.up();
    await expect(held).toHaveCount(0);
    await expect(gaps).toHaveCount(0);
    expect(await row(page)).toEqual(shown);
    await expect(tray).toHaveAttribute("data-scry-tray", "0");
  }
  // Lifted by a click it goes with the mouse, and the next click puts it down where it lies.
  await card(page, "Sweet Talk").click();
  await expect(gaps).toHaveCount(3);
  await page.mouse.move(last.x, last.y, { steps: 4 });
  await expect(held).toHaveAttribute("data-lies", "3");
  await page.mouse.click(last.x, last.y);
  await expect(held).toHaveCount(0);
  expect(await row(page)).toEqual(["Snoop", "Case File", "Gumshoe", "Sweet Talk"]);
  expect(errors).toEqual([]);
});

test("a tap right after a drag picks its card, by mouse and by touch, and so does the next scry's first tap", async ({ page, browser }) => {
  // Regression (scry look, defect 1, 2026-12-06): a drag's release set a flag only a card's tap cleared; a mouse drag's
  // click lands on the panel, not a card, and a touch drag makes none, so the next tap did nothing, into the next scry.
  const errors = await open(page, { example: "client-scry-owner", at: 1 });
  const picked = page.locator("[data-scry-card][data-picked=true]");
  expect(await row(page)).toEqual(["Snoop", "Sweet Talk", "Case File"]);
  await dragTo(page, card(page, "Sweet Talk"), await centre(page.locator("[data-scry-tray]")));
  await card(page, "Case File").click();
  await expect(picked).toHaveCount(1);
  await page.keyboard.press("Escape");
  await dragTo(page, card(page, "Case File"), await before(card(page, "Snoop")));
  expect(await row(page)).toEqual(["Case File", "Snoop"]);
  await card(page, "Snoop").click();
  await expect(picked).toHaveCount(1);
  await page.keyboard.press("Escape");
  // The last thing before DONE is a drag; the next scry's first tap picks.
  await dragTo(page, card(page, "Snoop"), await before(card(page, "Case File")));
  await page.locator("[data-region=scry-panel] button", { hasText: "DONE" }).click();
  await waitIdle(page);
  const eyes = (await observation(page)).screen.hand.find((h) => h.name === "Eyes Open")!.uid;
  await dragPlay(page, eyes, null);
  await waitIdle(page);
  expect(await row(page)).toEqual(["Snoop", "Case File", "Rough Up", "Shot of Rye", "Jab"]);
  await card(page, "Rough Up").click();
  await expect(picked).toHaveCount(1);
  expect(errors).toEqual([]);

  // By touch: a touch drag makes no click, and the tap after it picks.
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  const tp = await ctx.newPage();
  const touchErrors = await open(tp, { example: "client-scry-owner", at: 1 });
  const cdp = await ctx.newCDPSession(tp);
  const touch = (type: string, at: readonly { x: number; y: number }[]) => cdp.send("Input.dispatchTouchEvent", { type: type as "touchStart", touchPoints: at.map((q) => ({ x: q.x, y: q.y })) });
  const from = await centre(card(tp, "Sweet Talk"));
  const to = await centre(tp.locator("[data-scry-tray]"));
  await touch("touchStart", [from]);
  for (let i = 1; i <= 10; i++) await touch("touchMove", [{ x: from.x + ((to.x - from.x) * i) / 10, y: from.y + ((to.y - from.y) * i) / 10 }]);
  await touch("touchEnd", []);
  expect(await row(tp)).toEqual(["Snoop", "Case File"]);
  const c = await centre(card(tp, "Case File"));
  await tp.touchscreen.tap(c.x, c.y);
  await expect(tp.locator("[data-scry-card][data-picked=true]")).toHaveCount(1);
  expect(touchErrors).toEqual([]);
  await ctx.close();
});

