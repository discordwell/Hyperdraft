// Harrow on a phone held sideways, 844 by 390, by real touches: a tap on a card's tab raises it and its PLAY plays it; a drag
// onto somebody, or a tap on him, plays it on him; a card held as the phone turns upright plays nothing; the sound begins with
// the first tap and stops while the page is hidden; and the lesson plays to its end by taps alone. What lies over what is asked of
// every page by loops/page-run.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, PAGE, watchErrors } from "../../e2e/helpers.ts";
import type { Finger, Point } from "./finger.ts";
import { centre, finger, tap } from "./finger.ts";

type Y = { load(x: unknown): Promise<void>; settle(): Promise<void>; observation(): { screen: { view: string; hand: readonly { uid: number; name: string }[]; enemies: readonly { uid: number; hp: number }[] } } };

async function open(page: Page, load: unknown): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await hooks(page, (h) => h.ready());
  await hooks(page, (h) => h.setSpeed("instant"));
  if (load !== null) await page.evaluate((l) => (window as unknown as { __yard: Y }).__yard.load(l), load);
  await hooks(page, (h) => h.settle());
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

/**
 * The errors that are the page's. WebKit's WebGL logs one when Pixi 8 allocates an empty texture array with its unpack
 * flags set (GlTextureSystem `_initEmptyTexture3D`); the allocation has no pixels to flip, and the stage draws as in
 * Chromium (checked by eye at 844 by 390), so that line is the library's, not a fault of the page. WebKit also logs the
 * wiki's file when a reload cuts its fetch short.
 */
const real = (errors: readonly string[]): string[] => errors.filter((e) => !e.includes("texImage3D: FLIP_Y or PREMULTIPLY_ALPHA isn't allowed for uploading 3D textures") && !e.includes("wiki/ask.json due to access control checks"));

const handSize = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand?.length ?? 0);
const settle = (page: Page): Promise<void> => hooks(page, (h) => h.settle());

test.describe("the fight on a phone", () => {
  // A test that loads several fights loads each afresh, some 10 s apiece on a busy machine.
  test.describe.configure({ timeout: 150_000 });

  test("a tap on a tab raises the card's whole face and plays nothing; a tap on its PLAY plays it", async ({ page, browserName }) => {
    await open(page, { reference: "v2-first-turn" });
    const f = await finger(page, browserName);
    const n = await handSize(page);
    const jab = await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand.find((h) => h.name === "Jab")!.uid);
    await tap(f, await centre(page, `.enc-phone-tab[data-hand-uid="${jab}"]`));
    await expect(page.locator(`[data-raised="${jab}"]`)).toBeVisible();
    // The whole face, its rules at 12 px or more.
    const rules = await page.locator(`[data-raised="${jab}"]`).evaluate((el) => Math.min(...[...el.querySelectorAll("p, [data-rules], div")].filter((e) => (e.textContent ?? "").includes("damage")).map((e) => parseFloat(getComputedStyle(e).fontSize))));
    expect(rules).toBeGreaterThanOrEqual(12);
    await settle(page);
    expect(await handSize(page), "raising never plays").toBe(n);
    const play = page.locator(`[data-card-controls="${jab}"] button[data-action-key]`).first();
    await expect(play).toBeVisible();
    await tap(f, await centre(page, `[data-card-controls="${jab}"] button[data-action-key]`));
    await settle(page);
    expect(await handSize(page), "the tap on PLAY played it").toBe(n - 1);
  });

  test("a finger's drag of a tab onto its enemy plays it", async ({ page, browserName }) => {
    await open(page, { reference: "v2-first-turn" });
    const f = await finger(page, browserName);
    const n = await handSize(page);
    const y = page.evaluate.bind(page);
    const jab = await y(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand.find((h) => h.name === "Jab")!.uid);
    const from = await centre(page, `.enc-phone-tab[data-hand-uid="${jab}"]`);
    const to = await centre(page, "[data-enemy-uid]");
    await f.down(from);
    for (let i = 1; i <= 12; i++) await f.move({ x: from.x + ((to.x - from.x) * i) / 12, y: from.y + ((to.y - from.y) * i) / 12 });
    await f.up();
    await settle(page);
    expect(await handSize(page)).toBe(n - 1);
  });

  // Regression (LN503; unit hermark-phone, verify r2): a card raised from the second tab or later stood its controls over
  // a lone foe's plate, so the tap on the plate pressed SPEND (Jab, Sweet Talk and Gumshoe; the guided cellar's "Play Jab
  // on Sewer Rat 3"); with five foes, the tap on the Mugger's plate opened the words of a status chip on it.
  test("a tap on any card that takes a foe, then on that foe's plate, plays it there, from every tab", async ({ page, browserName }) => {
    test.setTimeout(300_000);
    await open(page, null);
    const f = await finger(page, browserName);
    let tried = 0;
    for (const reference of ["v2-first-turn", "v2-sal", "v2-crowd5"]) {
      const load = () => page.evaluate(async (r) => {
        const h = (window as unknown as { __yard: Y }).__yard;
        await h.load({ reference: r });
        await h.settle();
      }, reference);
      await load();
      const cards = await page.evaluate(() => {
        const o = (window as unknown as { __yard: { observation(): { screen: { hand: readonly { uid: number; name: string }[] }; legal: readonly { action: { t: string; card?: number; target?: number | null } }[] } } }).__yard.observation();
        return o.screen.hand
          .map((h) => ({ uid: h.uid, name: h.name, targets: o.legal.filter((l) => l.action.t === "play" && l.action.card === h.uid).map((l) => l.action.target ?? null) }))
          .filter((c) => c.targets.length > 0 && c.targets.every((t) => t !== null));
      });
      for (const c of cards) {
        await load();
        const foe = c.targets[c.targets.length - 1]!;
        const n = await handSize(page);
        await tap(f, await centre(page, `.enc-phone-tab[data-hand-uid="${c.uid}"]`));
        await expect(page.locator(`[data-raised="${c.uid}"]`), `${reference}: ${c.name} raised`).toBeVisible();
        await tap(f, await centre(page, `[data-enemy-uid="${foe}"]`));
        await settle(page);
        expect(await handSize(page), `${reference}: ${c.name}(${c.uid}) played on foe ${foe} by a tap on its plate`).toBe(n - 1);
        await expect(page.locator("[data-tip-open]"), `${reference}: ${c.name} opened no words`).toHaveCount(0);
        tried++;
      }
    }
    expect(tried).toBeGreaterThanOrEqual(6);
  });
});

// Regression (unit hermark-phone, verify r1, WebKit): a card held by a finger while the window turned upright with no
// orientationchange (a resize alone) was played on its release under the turn ask.
test("a card held while the phone turns upright springs back on its release, and plays nothing", async ({ page, browserName }) => {
  await open(page, { reference: "v2-first-turn" });
  const f = await finger(page, browserName);
  const n = await handSize(page);
  const jab = await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand.find((h) => h.name === "Jab")!.uid);
  const from = await centre(page, `.enc-phone-tab[data-hand-uid="${jab}"]`);
  const to = await centre(page, "[data-enemy-uid]");
  await f.down(from);
  for (let i = 1; i <= 8; i++) await f.move({ x: from.x + ((to.x - from.x) * i) / 8, y: from.y + ((to.y - from.y) * i) / 8 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  await f.up();
  await page.setViewportSize({ width: 844, height: 390 });
  await settle(page);
  expect(await handSize(page)).toBe(n);
});

test("the sound starts after the first tap, and stops while the page is hidden", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "WebKit's headless page has no sound to start");
  await open(page, null);
  const f = await finger(page, browserName);
  const state = () => page.evaluate(() => (window as unknown as { __yardAudio?: { state(): { context: string } } }).__yardAudio?.state().context ?? "none");
  await tap(f, await centre(page, "[data-control=settings]"));
  await expect.poll(state).toBe("running");
  const shown = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await shown(true);
  await expect.poll(state).toBe("suspended");
  await shown(false);
  await expect.poll(state).toBe("running");
});

/**
 * One move of the lesson by taps alone, as its marks show it; false when nothing is marked. A card that takes a foe is
 * played by a tap on it, then a tap on the marked foe, as the guide's words tell the player.
 */
async function guidedMove(page: Page, f: Finger): Promise<boolean> {
  const at = (sel: string): Promise<Point | null> => page.locator(sel).first().isVisible().then((v) => (v ? centre(page, sel) : null));
  const play = await at(".enc-phone-tab[data-guide=play]");
  if (play !== null) {
    await tap(f, play);
    await expect(page.locator("[data-raised]")).toHaveCount(1);
    const marked = await at("[data-guide=target]");
    if (marked !== null) {
      // Regression (LN503; unit hermark-phone, verify r2): "Play Jab on Sewer Rat 3", Jab raised from the third tab stood
      // its SPEND over the rat's plate, and the tap on the rat spent the card.
      const n = await handSize(page);
      await tap(f, marked);
      await settle(page);
      expect(await handSize(page), "the tap on the marked foe played the card").toBeLessThan(n);
    } else {
      const p = await at("[data-card-controls] button[data-action-key]");
      if (p !== null) await tap(f, p);
    }
    return true;
  }
  const spend = await at(".enc-phone-tab[data-guide=spend]");
  if (spend !== null) {
    await tap(f, spend);
    const s = await at("[data-card-controls] [data-spend-selected]");
    if (s !== null) await tap(f, s);
    return true;
  }
  const end = await at("[data-guide=end]");
  if (end !== null) {
    await tap(f, end);
    return true;
  }
  return false;
}

test("the lesson plays to its end by taps alone", async ({ page, browserName }) => {
  test.setTimeout(480_000);
  const errors = await open(page, null);
  const f = await finger(page, browserName);
  await tap(f, await centre(page, "[data-control=tutorial]"));
  await settle(page);
  // Where nothing is marked a turn is ended as it stands, and AGAIN marks the way.
  const [note, solved] = [page.locator("[data-region=guide] [data-lesson]"), page.locator('[data-lesson="6"][data-right=true]')];
  for (let i = 0; i < 120; i++) {
    await settle(page);
    if ((await solved.count()) > 0) break;
    const right = await note.getAttribute("data-right");
    if (right !== null) await tap(f, await centre(page, `[data-control=lesson-${right === "true" ? "next" : "again"}]`));
    else if (!(await guidedMove(page, f))) await tap(f, await centre(page, "[data-region=end-turn] button"));
  }
  await expect(solved).toBeVisible();
  expect(real(errors)).toEqual([]);
});
