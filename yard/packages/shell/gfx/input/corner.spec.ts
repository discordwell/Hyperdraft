// The corner of every page of a run (ui/Corner.tsx) by mouse and keys: deck, map, wiki, menu at the top right, and a map
// that is called up over any page and put away again with that page as it was. (The owner, 2026-12-24: "You should always
// have a map button that you can pull up because sometimes when you're taking a card, you have to decide on the map.")
// A game whose pages are not under the shell's corner skips it.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { pageFrames } from "../frames.ts";
import { cardsUp } from "./finger.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");
test.use({ viewport: { width: 1728, height: 934 } });
test.slow();

const CORNER = '[data-region="corner"]';
const sign = (page: Page, name: string) => page.locator(`${CORNER} [data-control="${name}"]`);
const settled = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.settled());
const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());
/** The drawer over the page, by its name, or null. */
const over = (page: Page) => page.evaluate(() => document.body.dataset["pageOver"]?.replace(/^drawer:/, "") ?? null);

/** Every page of a run the game scripts, one of each kind, its last page left out; skips a game without the corner. */
async function pages(page: Page, only?: RegExp, more = "&motion=off") {
  await page.goto(`index.html?hooks=1${more}&nowebgl=1`);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const kinds = new Map<string, Awaited<ReturnType<typeof pageFrames>>[number]>();
  for (const f of await pageFrames(page)) {
    const kind = f.tags.find((t) => t.startsWith("page:"));
    if (f.save === null || kind === undefined || kinds.has(kind) || f.tags.some((t) => /^(moment|drawer|intro|scene|staging)/.test(t))) continue;
    if (only === undefined || only.test(kind)) kinds.set(kind, f);
  }
  return [...kinds];
}
async function load(page: Page, save: unknown) {
  await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s as never), save);
  await settled(page);
}
/** Opens the first page of a run of that kind that has the map's sign live, and says what it was opened from. */
async function withMap(page: Page, only: RegExp, more?: string): Promise<unknown> {
  for (const [, f] of await pages(page, only, more)) {
    await load(page, f.save);
    // A page under a scene of its own says the scene is over it, whatever is called up.
    if ((await over(page)) !== null) continue;
    if ((await sign(page, "map").count()) > 0 && (await sign(page, "map").getAttribute("aria-pressed")) === null) return f.save;
  }
  test.skip(true, "the game has no such page under the shell's corner with a map to call up");
  return null;
}

test("the four signs stand at the top right of every page of a run, in one order", async ({ page }) => {
  let seen = 0;
  const wrong: string[] = [];
  for (const [kind, f] of await pages(page)) {
    await load(page, f.save);
    const at = await page.evaluate((corner) => {
      const app = document.querySelector('[data-region="app"]')!.getBoundingClientRect(), el = document.querySelector(corner);
      if (el === null) return null;
      // UNDO stands with them where the game's page has none, at their free end, so that none of the four moves (ui/Corner.tsx).
      const signs = [...el.querySelectorAll<HTMLElement>('[data-control]:not([data-control="undo"])')].filter((e) => e.checkVisibility()).map((e) => ({ name: e.dataset["control"]!, r: e.getBoundingClientRect() })).sort((a, b) => a.r.left - b.r.left);
      const hit = (r: DOMRect) => document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest(corner) != null;
      return { names: signs.map((s) => s.name), from: Math.round(app.right - signs.at(-1)!.r.right), top: Math.round(signs.at(-1)!.r.top - app.top), under: signs.filter((s) => !hit(s.r)).map((s) => s.name) };
    }, CORNER);
    if (at === null) continue;
    seen++;
    if (at.names.join() !== ["deck", "map", "rules", "settings"].filter((n) => at.names.includes(n)).join() || at.names.at(-1) !== "settings" || at.names[0] !== "deck") wrong.push(`${kind}: ${at.names.join(", ")}`);
    if (at.from > 40 || at.top > 40) wrong.push(`${kind}: the menu stands ${at.from} px from the right edge and ${at.top} px from the top`);
    if (at.under.length > 0) wrong.push(`${kind}: something lies over ${at.under.join(", ")}`);
  }
  test.skip(seen === 0, "the game's pages are not under the shell's corner");
  expect(wrong).toEqual([]);
});

test("the map comes over the page where a card is taken, whole, and goes by the same press, M, Escape and a press beside it", async ({ page }) => {
  await withMap(page, /reward/);
  const at = await revision(page), offered = () => page.locator('[data-card-zone="reward"], [data-region="reward"] [data-card]').evaluateAll((all) => all.map((e) => e.getAttribute("data-card")));
  const before = await offered();
  const map = page.locator('[data-region="drawer-map"]');
  const shut: Readonly<Record<string, () => Promise<void>>> = {
    "the same press": () => sign(page, "map").click(),
    M: () => page.keyboard.press("m"),
    Escape: () => page.keyboard.press("Escape"),
    "a press beside it": async () => {
      const r = (await map.boundingBox())!;
      await page.mouse.click(3, r.y + r.height / 2);
    },
  };
  for (const [how, does] of Object.entries(shut)) {
    // Not within a second press of the last one (ui/click.ts isAgain).
    await page.waitForTimeout(450);
    if (how === "M") await page.keyboard.press("M");
    else await sign(page, "map").click();
    await expect(map, `opened to be shut by ${how}`).toHaveCount(1);
    // Whole: nothing of it is out of the window, and the mouse off its sign leaves it there.
    const r = (await map.boundingBox())!;
    expect(r.x >= 0 && r.y >= 0 && r.x + r.width <= 1728 && r.y + r.height <= 934, JSON.stringify(r)).toBe(true);
    await page.mouse.move(2, 460);
    await page.waitForTimeout(450);
    await does();
    await expect(map, how).toHaveCount(0);
    expect(await over(page), how).toBeNull();
  }
  expect(await offered()).toEqual(before);
  expect(await revision(page)).toBe(at);
});

// The owner, 2026-12-24: at a choice of cards the offered cards stay in sight while the map is open, in every game.
for (const size of [{ width: 1728, height: 934 }, { width: 1440, height: 900 }])
  test(`the cards a page offers stay in sight beside the open map, to be read and not taken, at ${size.width} by ${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    let seen = 0;
    // A game whose signs are not under the shell's corner has its own for the map.
    const map = page.locator('[data-control="map"]').first();
    for (const [kind, f] of await pages(page, /reward|service|fence|shop/)) {
      await load(page, f.save);
      if ((await over(page)) !== null || (await map.count()) === 0) continue;
      const offers = '[data-card-zone="reward"][data-card], [data-card-zone="shop"][data-card], [data-card-zone="offer"][data-card]';
      const offered = await page.locator(offers).evaluateAll((all) => [...new Set(all.map((e) => e.getAttribute("data-card")!))]);
      if (offered.length === 0) continue;
      seen++;
      const at = await revision(page);
      await map.click();
      await page.waitForTimeout(450);
      // Each by its name on a face that nothing lies over: a small one of the map's, or the page's own beside it.
      const hidden = await page.evaluate((names) => names.filter((name) => ![...document.querySelectorAll(`[data-card="${CSS.escape(name)}"]`)].some((e) => {
        const r = e.getBoundingClientRect(), on = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        // The page under a map is inert, and a pointer goes through it: what lies over such a card is the map's own drawing.
        return r.width > 0 && (on === e || e.contains(on) || (e.closest("[inert]") !== null && on?.closest('[data-region="drawer-map"], [data-region="offered"]') == null));
      })), offered);
      expect(hidden, kind).toEqual([]);
      const small = page.locator('[role="listitem"] [data-card]');
      if ((await small.count()) > 0) {
        const over = (await page.locator('[data-region="drawer-map"]').boundingBox())!, last = (await small.last().boundingBox())!;
        if ((await page.locator('[data-region="offered"]').count()) > 0) expect(last.x + last.width, kind).toBeLessThanOrEqual(over.x);
        await small.first().hover();
        await expect(page.locator('[role="tooltip"]').first(), kind).toContainText(offered[0]!.replace(/\+$/, ""), { ignoreCase: true });
        await small.first().click();
      }
      // A press on one opens its page in the wiki where the build has one: that goes first, then the map.
      for (let i = 0; i < 3 && (await over(page)) !== null; i++) {
        await page.waitForTimeout(450);
        await page.keyboard.press("Escape");
      }
      expect([await over(page), await revision(page)], kind).toEqual([null, at]);
    }
    test.skip(seen === 0, "the game offers no cards on a page with a map to call up");
  });

test("D and M go from the one drawer to the other, and a press on its sign does too", async ({ page }) => {
  await withMap(page, /./);
  const seen: (string | null)[] = [];
  for (const does of [() => page.keyboard.press("d"), () => page.keyboard.press("m"), () => sign(page, "deck").click(), () => sign(page, "map").click(), () => page.keyboard.press("m")]) {
    await does();
    await page.waitForTimeout(450);
    seen.push(await over(page));
  }
  expect(seen.map((s) => s !== null)).toEqual([true, true, true, true, false]);
  expect([seen[1], seen[3]]).toEqual(["map", "map"]);
  expect(seen[0]).toBe(seen[2]);
  expect(seen[0]).not.toBe("map");
});

test("a card of the hand that is up stays up under the map, and the press on its sign plays nothing", async ({ page }) => {
  await withMap(page, /fight/);
  const cards = page.locator('[data-hand-card]:not([data-cant]), [data-card-zone="hand"][data-card-uid]');
  for (let i = 0; i < (await cards.count()) && (await cardsUp(page)).length === 0; i++) {
    const r = (await cards.nth(i).boundingBox())!;
    await page.mouse.move(r.x + 20, r.y + r.height * 0.6, { steps: 3 });
    await page.mouse.click(r.x + 20, r.y + r.height * 0.6);
    await page.waitForTimeout(300);
  }
  const up = await cardsUp(page), at = await revision(page);
  test.skip(up.length === 0, "no card of this hand can be taken up by a click");
  await sign(page, "map").click();
  expect(await over(page)).toBe("map");
  await page.waitForTimeout(450);
  await sign(page, "map").click();
  await settled(page);
  expect([await over(page), await cardsUp(page), await revision(page)]).toEqual([null, up, at]);
});

// Regression (somebody who opened the map over every page, 2026-12-24): the press on its sign ran the foes' turn to its end, and
// the blows and the health they took were never seen (test/stands-still.test.tsx holds the rest of it).
test("the foes' turn stands still under the map and the deck, and goes on from there", async ({ page }) => {
  const save = await withMap(page, /fight/, ""), busy = () => page.evaluate(() => document.body.dataset["busy"] === "true");
  for (const name of ["map", "deck"]) {
    await load(page, save);
    const ends = await page.evaluate(() => {
      const y = (window as unknown as Win).__yard, end = y.legal().find((l) => l.key.startsWith("endTurn"));
      if (end !== undefined) void y.act(end.key);
      return end !== undefined;
    });
    test.skip(!ends, "no turn of this fight can be ended");
    await expect.poll(busy).toBe(true);
    await sign(page, name).click();
    await page.mouse.move(2, 460);
    expect(await over(page), name).toBe(name);
    // Longer than any foes' turn plays.
    await page.waitForTimeout(6000);
    expect(await busy(), `under the ${name}`).toBe(true);
    await sign(page, name).click();
    await expect.poll(busy, { timeout: 20_000 }).toBe(false);
  }
});

// Regression (a won fight turning into its three cards, 2026-12-24): a sign that is a picture of its own while the page
// turns took no press, though it stood there all the while, and what lay beneath had it (test/kept-press.test.ts).
test("a press on a sign while a drawer goes from over the page is the sign's", async ({ page }) => {
  await withMap(page, /reward/, "");
  test.skip(await page.evaluate(() => typeof document.startViewTransition !== "function"), "this browser has no such thing, and cuts");
  await sign(page, "deck").click();
  await expect.poll(() => over(page)).not.toBeNull();
  await settled(page);
  await page.waitForTimeout(450);
  const map = (await sign(page, "map").boundingBox())!;
  await page.addStyleTag({ content: ":root { --turn-ms: 4000ms !important; }" });
  await page.keyboard.press("Escape");
  await expect.poll(() => over(page)).toBeNull();
  test.skip(await page.evaluate(() => document.documentElement.dataset["turnFrom"] === undefined), "this game's drawer goes at once");
  await page.waitForTimeout(300);
  await page.mouse.click(map.x + map.width / 2, map.y + map.height / 2);
  await expect.poll(() => over(page), { timeout: 3000 }).toBe("map");
});
