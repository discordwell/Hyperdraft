// A finger reads the page's words (ui/Tip.tsx, ui/Button.tsx, app/App.tsx; the YARD kit's touch rules, DESIGN 1.1 rules
// 1, 2 and 4). On a fight of the game served, at a tablet's size with a touch screen: a tap opens the words of an anchor that
// only explains, and they stay, a finger can touch them, close them by a mark a finger wide, and they stand whole on
// the screen; the tap that closes them presses nothing under it. A hold opens a control's words and its tap stays its
// own. The innermost anchor under the finger takes the press; a word in a card or a control takes none, the card's or the
// control's words open on its hold. A disabled control's words open by a tap. During a replay the player did not start
// (the foe's turn), a hold reads the words under it and skips nothing, and a tap skips. The store's rules are
// test/tip-touch.test.ts; the mouse's are tip.spec.ts and tip-press.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point, Win } from "./finger.ts";
import { ACT_MS, fightWhere, finger, hold, opened, openTip, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

type At = Point & { readonly title: string };
type Anchors = { readonly explains: At; readonly inner: At | null; readonly outer: string | null; readonly word: (At & { readonly outer: string }) | null; readonly moveOn: At; readonly disabled: At | null };

/** A place on the table with nothing under it: no anchor, no control, no card, no target, and not the open words. */
const emptyPoint = (): Point | null => {
  const app = document.querySelector("[data-region=app]")!.getBoundingClientRect();
  for (let y = app.top + 60; y < app.bottom; y += 23)
    for (let x = app.left + 40; x < app.right; x += 37) {
      const el = document.elementFromPoint(x, y);
      if (el !== null && el.closest("[data-tip], button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary, [data-drop], [data-card-uid], #yard-tip") === null) return { x, y };
    }
  return null;
};

/**
 * On a fight at rest: an anchor that only explains, an anchor inside another (not a word in a card or a control, which
 * is no anchor of a finger's: the kit's GRAMMAR.md rule 6), a word in a card or a control with the anchor it stands in,
 * the control that moves on, and a disabled control.
 */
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
  const wordIn = (el: Element) => el.matches("[data-keyword], [data-term]") && el.parentElement?.closest(`[data-card], ${ACTING}`) != null;
  const inner = all.find((el) => el.parentElement?.closest("[data-tip]") != null && !wordIn(el));
  const word = all.find((el) => wordIn(el) && el.parentElement?.closest("[data-tip]") != null);
  const moveOn = all.find((el) => el.matches("button[data-move-on][data-action-key]:not(:disabled)"));
  const disabled = all.find((el) => el.matches("button:disabled"));
  if (explains === undefined || moveOn === undefined) return null;
  const outerOf = (el: Element | undefined) => el?.parentElement?.closest("[data-tip]")?.getAttribute("data-tip") ?? null;
  return { explains: at(explains), inner: inner === undefined ? null : at(inner), outer: outerOf(inner), word: word === undefined ? null : { ...at(word), outer: outerOf(word)! }, moveOn: at(moveOn), disabled: disabled === undefined ? null : at(disabled) };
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

async function ready(page: Page, query?: string): Promise<Anchors & { readonly empty: Point }> {
  await opened(page, query);
  const a = await fightWhere(page, anchors);
  const empty = await page.evaluate(emptyPoint);
  if (empty === null) throw new Error("no place on the fight with nothing under it");
  return { ...a, empty };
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
  await expect.poll(() => revision(page), { message: `${a.moveOn.title} pressed by the next tap`, timeout: ACT_MS }).toBeGreaterThan(before);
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
  await expect.poll(() => revision(page), { message: `${a.moveOn.title} pressed by a tap`, timeout: ACT_MS }).toBeGreaterThan(before);
  expect(await openTip(page)).toBeNull();
});

// Regression (the YARD kit's touch rules, DESIGN 1.1 rule 4, 2026-12-19): a hold on a word inside a card opened the
// card's words, the outer anchor's, after the word's: every anchor under the finger opened in turn and the last stayed.
// A word in a card or a control is no anchor of a finger's since the explanation grammar (the test below), so the inner
// anchor held here is another kind (a rarity corner in a card, a chip in its plate).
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

// Regression (the kit's shell-things census, 2026-12-20; its GRAMMAR.md rule 6): on the stub a tap on "Block" in a hand
// card opened Block's words and took the tap from the card. A word in a card or a control takes no press of its own: a
// hold opens the card's or the control's words, whose held explanation holds the word to go in to (rule 3; the owner,
// LN528: the hold on an offered card is for its upgrades), and a tap is theirs.
test("a word in a card or a control takes no press: a hold opens the card's or the control's words, a tap opens none", async ({ page, browserName }) => {
  const a = await ready(page);
  test.skip(a.word === null, "no word stands in a card or a control on this game's fights");
  const f = await finger(page, browserName);
  await hold(page, f, a.word!);
  await expect.poll(() => openTip(page), { message: `${a.word!.outer}'s words, not ${a.word!.title}'s` }).toBe(a.word!.outer);
  // Looked for now: the words may stand over what was empty before them.
  await tap(f, (await page.evaluate(emptyPoint))!);
  await expect.poll(() => openTip(page)).toBeNull();
  await settle(page);
  await tap(f, a.word!);
  await settle(page);
  expect(await openTip(page), `${a.word!.title}'s tap opened words`).toBeNull();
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

test("during the foe's turn a hold reads a chip and skips nothing; a tap skips", async ({ page, browserName }) => {
  // Time held (the page's clock moves only when told): the foe's turn plays until the page skips it.
  const a = await ready(page, "hooks=1&motion=light&frozen=1");
  const f = await finger(page, browserName);
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  const busy = () => page.evaluate(() => document.body.getAttribute("data-busy") === "true");
  await tap(f, a.moveOn);
  await expect.poll(busy, { message: `the turn's replay after ${a.moveOn.title}` }).toBe(true);
  await hold(page, f, a.explains);
  await expect.poll(() => openTip(page), { message: `${a.explains.title}'s words by a hold during the replay` }).toBe(a.explains.title);
  await settle(page);
  expect(await busy(), "the hold skipped nothing").toBe(true);
  // The first tap closes the words and skips nothing; the next two skip (store.ts `skip`: the first plays the rest at
  // four times speed, which a held clock does not move, and the second jumps to its end). Had the hold or the closing
  // tap skipped, the first of the two would have ended it.
  const empty = (await page.evaluate(emptyPoint))!;
  await tap(f, empty);
  await expect.poll(() => openTip(page)).toBeNull();
  await tap(f, empty);
  await settle(page);
  expect(await busy(), "one skip: the rest plays faster").toBe(true);
  await tap(f, empty);
  await expect.poll(busy, { message: "the second skip ends the replay" }).toBe(false);
});
