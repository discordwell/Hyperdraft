// A press still down as the page changes under it, by a finger and by a mouse, in both browsers (ui/drag.ts `putDown`,
// theme/touch.ts). Pressed on a card, on the open table and on a foe's words, it goes over the page while the last foe
// falls, and then: no word is selected, no card is in the air, letting go takes nothing of the page that came, and that
// page takes the very next press. WebKit is sent a finger's pointer events alone: what it would make of the touch itself
// is not read here.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { still } from "../drive.ts";
import type { Finger, Point, Win } from "./finger.ts";
import { finger, opened, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

/** A fight whose foes stand at 1 health, the play that ends it, a card of the hand that is not that play's, and which of the scripted fights it is, looked for from `first` on; null where none ends by one play. */
async function lastBlow(page: Page, first: number): Promise<{ readonly key: string; readonly other: string; readonly n: number } | null> {
  const fights = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names|rest|scene|staging)/.test(t))).length);
  for (let n = first; n < Math.min(fights, 12); n++) {
    const found = await page.evaluate(async (n) => {
      const y = (window as unknown as Win).__yard;
      const save = structuredClone(y.frames().filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names|rest|scene|staging)/.test(t)))[n]!.save);
      const weaken = (o: unknown): void => {
        if (typeof o !== "object" || o === null) return;
        const foes = (o as { readonly enemies?: unknown }).enemies;
        if (Array.isArray(foes)) for (const e of foes as { hp?: unknown }[]) if (typeof e.hp === "number") e.hp = 1;
        for (const v of Object.values(o)) weaken(v);
      };
      weaken(save);
      await y.loadSave(save);
      await y.settled();
      if (document.body.getAttribute("data-page-over") !== null) return null;
      const key = y.ahead().find((a) => a.page !== "fight" && a.key.startsWith("play"))?.key;
      const others = [...document.querySelectorAll<HTMLElement>('[data-zone="hand"] [data-card-uid], [data-card-zone="hand"][data-card-uid]')].filter((c) => key?.split(":").includes(c.dataset["cardUid"]!) === false);
      return key === undefined || others.length === 0 ? null : { key, other: others[Math.floor(others.length / 2)]!.dataset["cardUid"]! };
    }, n);
    if (found !== null) return { ...found, n };
  }
  return null;
}

const middle = (page: Page, at: string): Promise<Point | null> =>
  page.evaluate((s) => {
    const r = [...document.querySelectorAll(s)].map((el) => el.getBoundingClientRect()).find((r) => r.width > 0);
    return r === undefined ? null : { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, at);

async function slide(f: Finger, a: Point, b: Point): Promise<void> {
  for (let i = 1; i <= 8; i++) await f.move({ x: a.x + ((b.x - a.x) * i) / 8, y: a.y + ((b.y - a.y) * i) / 8 });
}

const mouse = (page: Page): Finger => ({
  down: async (p) => (await page.mouse.move(p.x, p.y), page.mouse.down()),
  move: (p) => page.mouse.move(p.x, p.y),
  up: () => page.mouse.up(),
  cancel: () => page.mouse.up(),
  pinch: () => Promise.reject(new Error("a mouse has one point")),
});

/** A card that is held: drawn at the pointer, or in the hand still with the arrow it aims by. */
const inAir = (page: Page) => page.locator("[data-drag-ghost], [data-arrow]").count();

/** Holds a press on each place in turn while the fight ends, and says what a player would find then. */
async function held(page: Page, f: Finger, next: (p: Point) => Promise<void>): Promise<void> {
  test.setTimeout(180_000);
  let n = 0;
  for (const from of ["card", "table", "words"] as const) n = await test.step(`from ${from}`, () => heldFrom(page, f, from, next, n));
}

/** The same from one place, in the first fight from `first` on that ends by one play: which that was. */
async function heldFrom(page: Page, f: Finger, from: "card" | "table" | "words", next: (p: Point) => Promise<void>, first: number): Promise<number> {
  const blow = await lastBlow(page, first);
  test.skip(blow === null, "no scripted fight of the game's ends by one play");
  const { width, height } = page.viewportSize()!;
  const start = await middle(page, from === "card" ? `[data-zone="hand"] [data-card-uid="${blow!.other}"], [data-card-zone="hand"][data-card-uid="${blow!.other}"]` : from === "table" ? '[data-region="stage"]' : "[data-plate-of]");
  // A game's fight may draw none of this kind.
  if (start === null) return blow!.n;
  const a = start, up = { x: a.x - width / 8, y: height * 0.3 };
  await f.down(a);
  await slide(f, a, up);
  if (from === "card") expect(await inAir(page), "it is in the air").toBe(1);
  await page.evaluate((k) => (window as unknown as Win).__yard.act(k), blow!.key);
  await page.waitForFunction(() => document.body.dataset["pageKind"] !== "fight");
  const before = [await page.evaluate(() => document.body.dataset["pageKind"]), await revision(page)];
  expect(await inAir(page), "in the air over the page that came").toBe(0);
  await slide(f, up, { x: width - 40, y: height - 30 });
  expect(await inAir(page), "in the air as it goes on").toBe(0);
  expect(await page.evaluate(() => getSelection()?.toString().trim()), "selected").toBe("");
  await f.up();
  expect([await page.evaluate(() => document.body.dataset["pageKind"]), await revision(page)], "letting go takes nothing").toEqual(before);
  await still(page);
  const to = await middle(page, await page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    return y.legal().map((l) => y.gesture(l.key)).find((g) => g?.kind === "click")!.at;
  }));
  await next(to!);
  await expect.poll(() => revision(page), { message: "the very next press takes", timeout: 20_000 }).toBeGreaterThan(before[1] as number);
  return blow!.n;
}

test("a finger still down as the fight ends does nothing to the page that comes", async ({ page, browserName }) => {
  await opened(page, "hooks=1");
  const f = await finger(page, browserName);
  await held(page, f, (p) => tap(f, p));
});

test.describe("by mouse", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
  test("a mouse still down as the fight ends does nothing to the page that comes", async ({ page }) => {
    await opened(page, "hooks=1");
    await held(page, mouse(page), (p) => page.mouse.click(p.x, p.y));
  });
});
