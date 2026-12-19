// A finger reads the page's words (ui/Tip.tsx, ui/Button.tsx; the YARD kit's touch rules, DESIGN 1.1 rules 1, 2 and
// 4). On a fight of the game served, at a tablet's size with a touch screen: a tap opens the words of an anchor that
// only explains, and they stay, a finger can touch them, close them by a mark a finger wide, and they stand whole on
// the screen; the tap that closes them presses nothing under it. A hold opens a control's words and its tap stays its
// own. The innermost anchor under the finger takes the press. A disabled control's words open by a tap. The store's
// rules are test/tip-touch.test.ts; the mouse's are tip.spec.ts and tip-press.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point } from "./finger.ts";
import { fightWhere, finger, hold, opened, openTip, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

type At = Point & { readonly title: string };
type Anchors = { readonly explains: At; readonly inner: At | null; readonly outer: string | null; readonly moveOn: At; readonly disabled: At | null; readonly empty: Point };

/** On a fight at rest: an anchor that only explains, an anchor inside another, the control that moves on, a disabled control, and a place with none. */
const anchors = (): Anchors | null => {
  const ACTING = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary";
  const at = (el: Element): At => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, title: el.getAttribute("data-tip") ?? "" };
  };
  const seen = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("[data-tip]") === el;
  };
  const all = [...document.querySelectorAll<HTMLElement>("[data-tip]")].filter(seen);
  const explains = all.find((el) => el.closest(ACTING) === null && el.parentElement?.closest("[data-tip]") == null);
  const inner = all.find((el) => el.parentElement?.closest("[data-tip]") != null);
  const moveOn = all.find((el) => el.matches("button[data-move-on][data-action-key]:not(:disabled)"));
  const disabled = all.find((el) => el.matches("button:disabled"));
  if (explains === undefined || moveOn === undefined) return null;
  const app = document.querySelector("[data-region=app]")!.getBoundingClientRect();
  let empty: Point | null = null;
  for (let y = app.top + 60; y < app.bottom && empty === null; y += 23)
    for (let x = app.left + 40; x < app.right && empty === null; x += 37) {
      const el = document.elementFromPoint(x, y);
      if (el !== null && el.closest(`[data-tip], ${ACTING}, [data-drop], [data-card-uid]`) === null) empty = { x, y };
    }
  if (empty === null) return null;
  return { explains: at(explains), inner: inner === undefined ? null : at(inner), outer: inner?.parentElement?.closest("[data-tip]")?.getAttribute("data-tip") ?? null, moveOn: at(moveOn), disabled: disabled === undefined ? null : at(disabled), empty };
};

/** The open words' box and their close mark's, on the window. */
const popout = (page: Page) =>
  page.evaluate(() => {
    const box = (el: Element | null) => {
      if (el === null) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height };
    };
    return { tip: box(document.getElementById("yard-tip")), close: box(document.querySelector("#yard-tip [data-tip-close]")), view: { w: innerWidth, h: innerHeight } };
  });

async function ready(page: Page): Promise<Anchors> {
  await opened(page);
  return fightWhere(page, anchors);
}

/** Lets a click the page might take land before the store is read. */
const settle = (page: Page) => page.waitForTimeout(400);

test("a tap opens an explaining anchor's words, to stay: touchable, closed by a mark a finger wide, whole on the screen", async ({ page, browserName }) => {
  const a = await ready(page);
  const f = await finger(page, browserName);
  await tap(f, a.explains);
  await expect.poll(() => openTip(page), { message: `${a.explains.title}'s words after a tap` }).toBe(a.explains.title);
  await page.waitForTimeout(1200);
  expect(await openTip(page), "still open with the finger gone").toBe(a.explains.title);
  const p = await popout(page);
  expect(p.close, "the close mark").not.toBeNull();
  expect(p.close!.w).toBeGreaterThanOrEqual(44);
  expect(p.close!.h).toBeGreaterThanOrEqual(44);
  expect(p.tip!.left).toBeGreaterThanOrEqual(0);
  expect(p.tip!.top).toBeGreaterThanOrEqual(0);
  expect(p.tip!.right).toBeLessThanOrEqual(p.view.w);
  expect(p.tip!.bottom).toBeLessThanOrEqual(p.view.h);
  const before = await revision(page);
  await tap(f, { x: p.close!.left + p.close!.w / 2, y: p.close!.top + p.close!.h / 2 });
  await expect.poll(() => openTip(page), { message: "closed by its mark" }).toBeNull();
  await settle(page);
  expect(await revision(page), "the close mark's tap pressed nothing").toBe(before);
});

// Regression (the YARD kit's touch rules, DESIGN 1.1 rule 1, 2026-12-19): the tap that closed a finger's open words
// went on to the control under it, so closing the words over END TURN ended the turn.
test("the tap that closes a finger's open words presses nothing under it", async ({ page, browserName }) => {
  const a = await ready(page);
  const f = await finger(page, browserName);
  await hold(page, f, a.explains);
  await expect.poll(() => openTip(page)).toBe(a.explains.title);
  const before = await revision(page);
  await tap(f, a.moveOn);
  await expect.poll(() => openTip(page), { message: "closed by the tap elsewhere" }).toBeNull();
  await settle(page);
  expect(await revision(page), `${a.moveOn.title} not pressed by the tap that closed the words`).toBe(before);
  await tap(f, a.moveOn);
  await expect.poll(() => revision(page), { message: `${a.moveOn.title} pressed by the next tap` }).toBeGreaterThan(before);
});

test("a hold opens a control's words and presses nothing; its tap presses it and opens none", async ({ page, browserName }) => {
  const a = await ready(page);
  const f = await finger(page, browserName);
  const before = await revision(page);
  await hold(page, f, a.moveOn);
  await expect.poll(() => openTip(page), { message: `${a.moveOn.title}'s words after a hold` }).toBe(a.moveOn.title);
  await settle(page);
  expect(await revision(page), "the hold pressed nothing").toBe(before);
  await tap(f, a.empty);
  await expect.poll(() => openTip(page)).toBeNull();
  await tap(f, a.moveOn);
  await expect.poll(() => revision(page), { message: `${a.moveOn.title} pressed by a tap` }).toBeGreaterThan(before);
  expect(await openTip(page)).toBeNull();
});

// Regression (the YARD kit's touch rules, DESIGN 1.1 rule 4, 2026-12-19): a hold on a word inside a card opened the
// card's words, the outer anchor's, after the word's: every anchor under the finger opened in turn and the last stayed.
test("the innermost anchor under the finger takes the press", async ({ page, browserName }) => {
  const a = await ready(page);
  test.skip(a.inner === null, "no anchor inside another on this game's fights");
  const f = await finger(page, browserName);
  const before = await revision(page);
  await hold(page, f, a.inner!);
  await expect.poll(() => openTip(page), { message: `${a.inner!.title}'s words, not ${a.outer}'s` }).toBe(a.inner!.title);
  await page.waitForTimeout(600);
  expect(await openTip(page)).toBe(a.inner!.title);
  await settle(page);
  expect(await revision(page), "the hold pressed nothing").toBe(before);
});

test("a disabled control's words open by a tap", async ({ page, browserName }) => {
  const a = await ready(page);
  test.skip(a.disabled === null, "no disabled control with words on this game's fights");
  const f = await finger(page, browserName);
  const before = await revision(page);
  await tap(f, a.disabled!);
  await expect.poll(() => openTip(page), { message: `${a.disabled!.title}'s words after a tap` }).toBe(a.disabled!.title);
  await settle(page);
  expect(await revision(page)).toBe(before);
});
