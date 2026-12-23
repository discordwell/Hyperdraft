// The first fight's guide stands over no control a player can press (wiki/Tutorial.tsx `guidePlace`), for a game that
// gives a guide (skipped for one that gives none): at its first two steps, a press at the centre of every live control
// (UNDO, the hand, END TURN, the run bar) reaches that control and not the guide's SKIP, and the guide's flag holds; and
// UNDO, pressed once a card is played, undoes it and leaves the guide at its step. By finger on a phone held landscape
// and by mouse on the desk, in both browsers (the touch projects; the mouse describes turn touch off).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Finger, Point, Win } from "./finger.ts";
import { centre, finger, opened, pressable, towardFight } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

type Way = { readonly kind: "finger"; readonly f: Finger } | { readonly kind: "mouse" };

const flagOf = (page: Page) => page.evaluate(() => Object.entries(localStorage).find(([k]) => /^yard\..+\.guide$/.test(k))?.[1] ?? null);
const stepOf = (page: Page) => page.evaluate(() => document.querySelector("[data-region=guide]")?.getAttribute("data-guide-step") ?? null);

async function press(page: Page, way: Way, p: Point): Promise<void> {
  if (way.kind === "finger") {
    await way.f.down(p);
    await way.f.up();
  } else await page.mouse.click(p.x, p.y);
}

async function drag(page: Page, way: Way, from: Point, to: Point): Promise<void> {
  const at = (i: number) => ({ x: from.x + ((to.x - from.x) * i) / 10, y: from.y + ((to.y - from.y) * i) / 10 });
  if (way.kind === "finger") {
    await way.f.down(from);
    for (let i = 1; i <= 10; i++) await way.f.move(at(i));
    await way.f.up();
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(at(i).x, at(i).y);
    await page.mouse.up();
  }
}

const centreOf = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 24) };
  }, selector);

/** A new run on Regular, past its introduction, to its first fight, by the way given; false where none is reached. */
async function firstFight(page: Page, way: Way): Promise<boolean> {
  for (const s of ['[data-control="new-run"]', '[data-setting="difficulty-regular"]', '[data-control="start"]']) {
    await page.waitForSelector(s);
    await pressable(page);
    await press(page, way, (await centreOf(page, s))!);
  }
  for (let i = 0; i < 30; i++) {
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.locator("[data-region=intro]").count()) > 0) {
      await press(page, way, (await centreOf(page, '[data-region=intro] [data-control="intro-continue"]'))!);
      await page.waitForTimeout(150);
      continue;
    }
    if ((await page.evaluate(() => document.body.getAttribute("data-page-kind"))) === "fight") return true;
    if (!(await towardFight(page))) return false;
  }
  return false;
}

/**
 * Presses the centre of every live control on the page with nothing acting (each press's events are read, then kept
 * from the page, at the window), and names each press that met the guide instead of its control.
 */
async function guideTakes(page: Page, way: Way): Promise<string[]> {
  const n = await page.evaluate(() => {
    const acting = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary, [data-card-zone=hand]";
    const live = [...document.querySelectorAll<HTMLElement>(`[data-region=app] :is(${acting})`)].filter((el) => {
      if (el.closest("[data-region=guide], [inert]") !== null) return false;
      if ((el as HTMLButtonElement).disabled === true || el.getAttribute("aria-disabled") === "true") return false;
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden" && x >= 0 && y >= 0 && x < innerWidth && y < innerHeight;
    });
    const w = window as unknown as { __live: HTMLElement[]; __met: (string | null)[]; __stop: (e: Event) => void };
    w.__live = live;
    w.__met = [];
    w.__stop = (e: Event) => {
      if (e.type === "click") {
        const t = e.target instanceof Element ? e.target : null;
        w.__met.push(t?.closest("[data-region=guide]") !== null && t !== null ? "the guide's SKIP" : t === null ? null : "a control");
      }
      e.stopImmediatePropagation();
    };
    for (const t of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click"]) window.addEventListener(t, w.__stop, { capture: true });
    return live.length;
  });
  const met: string[] = [];
  for (let i = 0; i < n; i++) {
    const c = await page.evaluate((i) => {
      const el = (window as unknown as { __live: HTMLElement[] }).__live[i]!;
      const r = el.getBoundingClientRect();
      const name = el.getAttribute("data-control") ?? el.getAttribute("data-action-key") ?? el.getAttribute("data-card") ?? el.tagName;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, name };
    }, i);
    await press(page, way, c);
    const got = await page.evaluate(() => (window as unknown as { __met: (string | null)[] }).__met.at(-1) ?? null);
    if (got === "the guide's SKIP") met.push(`a press at the centre of ${c.name} (${Math.round(c.x)},${Math.round(c.y)}) met the guide's SKIP`);
  }
  await page.evaluate(() => {
    const w = window as unknown as { __stop: (e: Event) => void };
    for (const t of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click"]) window.removeEventListener(t, w.__stop, { capture: true });
  });
  return met;
}

const hand = (page: Page) => page.evaluate(() => document.querySelectorAll("[data-card-zone=hand][data-card-uid]").length);

/**
 * Plays the first card of the hand that the page takes, by the gesture the page names for it: a drag of the card to where
 * it goes, or a press on the card and one in the middle of where it goes. False where no card can be played so.
 */
async function playFromHand(page: Page, way: Way): Promise<boolean> {
  const g = await page.evaluate(() => {
    const yard = (window as unknown as Win).__yard;
    for (const { key } of yard.legal()) {
      const g = yard.gesture(key);
      const [card, to] = g?.kind === "drag" ? [g.from, g.to] : g?.kind === "click" && g.via?.length === 1 ? [g.via[0]!, g.at] : [null, ""];
      if (card !== null && document.querySelector(card)?.matches("[data-card-zone=hand]")) return { drag: g!.kind === "drag", card, to };
    }
    return null;
  });
  if (g === null) return false;
  const before = await hand(page);
  await pressable(page);
  if (g.drag) await drag(page, way, (await centreOf(page, g.card))!, await centre(page, g.to));
  else {
    // A card already up (UNDO gives one back as it was before its play) needs the second press alone.
    if ((await page.locator(g.to).count()) === 0) await press(page, way, (await centreOf(page, g.card))!);
    await page.waitForSelector(g.to);
    await pressable(page);
    await press(page, way, await centre(page, g.to));
  }
  await expect.poll(() => hand(page), { message: `the card is played (${g.card} to ${g.to})`, timeout: 20_000 }).not.toBe(before);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  return true;
}

async function walk(page: Page, way: Way): Promise<void> {
  test.skip((await page.locator('[data-control="new-run"]').count()) === 0, "the game draws its own title");
  expect(await firstFight(page, way)).toBe(true);
  const first = await page.waitForSelector("[data-region=guide]", { timeout: 5_000 }).catch(() => null);
  test.skip(first === null, "the game gives no guide");
  await page.waitForTimeout(400);
  const step1 = await stepOf(page);
  const flag1 = await flagOf(page);
  expect(await guideTakes(page, way), `step ${step1}: no press meant for a control meets the guide`).toEqual([]);
  expect(await flagOf(page), "the guide's flag holds").toBe(flag1);
  expect(await stepOf(page)).toBe(step1);
  // The first step is done as a player does it: a card of the hand played, a second where the step asks for more than one.
  let before = await hand(page);
  for (let i = 0; i < 2 && (await stepOf(page)) === step1; i++) {
    before = await hand(page);
    const played = await playFromHand(page, way);
    test.skip(!played && i === 0, "no card of the hand can be played");
    if (!played) break;
  }
  await expect.poll(() => stepOf(page), { message: "the guide moves on to its next step" }).not.toBe(step1);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  await page.waitForTimeout(400);
  const step2 = await stepOf(page);
  const flag2 = await flagOf(page);
  expect(await guideTakes(page, way), `step ${step2}: no press meant for a control meets the guide`).toEqual([]);
  expect(await flagOf(page), "the guide's flag holds").toBe(flag2);
  // UNDO, pressed at its centre, undoes the lay and leaves the guide where it was.
  const undo = await page.evaluate(() => {
    const u = document.querySelector<HTMLButtonElement>('[data-control="undo"]');
    if (u === null || u.disabled) return null;
    const r = u.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  test.skip(undo === null, "no live UNDO after the lay");
  await press(page, way, undo!);
  await expect.poll(() => hand(page), { message: "UNDO pressed at its centre gives the card back" }).toBe(before);
  expect(await flagOf(page), "a press on UNDO leaves the guide's flag as it was").toBe(flag2);
  // The guide goes on where it was: a step whose words wait for a played card (a game's `when`) says them again with the next.
  await page.waitForTimeout(400);
  if ((await stepOf(page)) === null) await playFromHand(page, way);
  await expect.poll(() => stepOf(page), { message: "the guide is still at its next step" }).toBe(step2);
}

for (const size of [
  { width: 844, height: 390 },
  { width: 750, height: 340 },
]) {
  test.describe(`a finger on a phone held landscape at ${size.width} by ${size.height}`, () => {
    test.use({ viewport: size });
    // Regression (shell-wiki verify, round 3): step 2 of bench-wiki's guide ("Then press FIRE.") stood over UNDO with its
    // SKIP over UNDO's centre: a tap meant for UNDO ended the guide (its flag "done") and undid nothing.
    test("the guide's SKIP lies over no live control at any step, and UNDO undoes", async ({ page, browserName }) => {
      await opened(page);
      await walk(page, { kind: "finger", f: await finger(page, browserName) });
    });
  });
}

for (const size of [
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  test.describe(`a mouse at ${size.width} by ${size.height}`, () => {
    test.use({ viewport: size, hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
    test("the guide's SKIP lies over no live control at any step, and UNDO undoes", async ({ page }) => {
      await opened(page);
      await walk(page, { kind: "mouse" });
    });
  });
}
