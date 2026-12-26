// The wiki on a phone held upright, by finger: what no game of the shell's shows (they ask to turn the phone) and a client
// that is not on the shell does. tall-page.tsx puts the frame up as such a client does.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { CardEntry, Entries, FightRow, FoeEntry } from "../../../wiki/src/entries.ts";
import { noEntries } from "../../../wiki/src/entries.ts";
import { bundled } from "./part.ts";

let code = "";
test.beforeAll(async () => void (code = await bundled("tall-page.tsx", "Tall")));

const card = (id: string): CardEntry => ({ id, name: `Card ${id}`, group: "all", kind: "Blow", rarity: "common", words: [], tiers: [{ text: [{ text: "Deal 6 damage." }] }, { text: [{ text: "Deal 9 damage." }] }] });
const foe = (id: string, name: string): FoeEntry => ({ id, name, act: 1, role: "plain", health: { regular: "20" }, rule: "It hits you every turn, and harder each time it does.", fights: ["gang"] });
const row = (id: string): FightRow => ({ foe: id, regular: { turns: Array.from({ length: 6 }, (_, i) => ({ name: "Bite", signs: [{ sign: "hit", n: `${6 + i}`, say: `Hits you for ${6 + i}.` }], takes: 6 + i })) } });
/** More ways through an event than an answer has room for. */
const WAYS = Array.from({ length: 14 }, (_, i) => ({ name: `Stall ${i + 1}`, asks: `Lose ${i + 1} health.`, gives: "You choose 1 of 3 cards for it, and the next fight you come to starts with 2 more of them in your hand." }));
const ENTRIES: Entries = {
  ...noEntries({ id: "tiny", title: "Tiny" }),
  sections: { cards: {}, foes: {}, words: {}, how: {}, events: {}, relics: {} },
  how: { turn: [{ head: "Play a card", text: "Pull it onto a foe.", shows: ["c:one", "c:two", "e:wolf", "glyph:hit"] }] },
  groups: [{ id: "all", name: "All of them" }],
  cards: ["one", "two", "three", "four", "five", "six", "seven"].map(card),
  foes: [foe("wolf", "Wolf"), foe("crow", "Crow"), foe("bear", "Bear")],
  fights: [{ id: "gang", name: "The Gang", act: 1, kind: "plain", rows: ["wolf", "crow", "bear"].map(row) }],
  relics: [{ id: "horn", name: "Horn", rarity: "common", text: "Draw 1 more card.", words: [] }],
  events: [
    { id: "well", name: "The Well", act: 1, text: "It leads to [[v:fair|the fair]].", ways: [] },
    { id: "fair", name: "The Fair", act: 1, pic: "panel/fair", ways: WAYS },
  ],
  words: [{ id: "burn", name: "Burn", short: "It takes 3 health each turn.", plain: "It takes 3 health each turn.", sign: "burn" }],
} as unknown as Entries;

type Win = { Tall: typeof import("./tall-page.tsx") };
async function open(page: Page, at: string | null = null, form = "tall"): Promise<void> {
  await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>Upright</title>`);
  await page.addScriptTag({ content: code });
  await page.evaluate(({ e, at }) => {
    const { Tall } = window as unknown as Win;
    Tall.putUp(e);
    Tall.go(at);
  }, { e: ENTRIES, at });
  await expect(page.locator(`.wk-root[data-form="${form}"]`)).toBeVisible();
}
const box = async (page: Page, of: string) => (await page.locator(of).first().boundingBox())!;
const place = (page: Page) => page.evaluate(() => (window as unknown as Win).Tall.at());

/** The narrowest. */
const w = 360, h = 740;
test.use({ viewport: { width: w, height: h } });

test("no page is wider than the phone, nothing on it is written small, and two cards stand in a row", async ({ page }) => {
  await open(page);
  for (const at of ["/now", "/how", "/cards", "c:one", "/foes", "e:wolf", "/relics", "/events", "/words", "t:burn"]) {
    await page.evaluate((at) => (window as unknown as Win).Tall.go(at), at);
    await page.waitForTimeout(60);
    const got = await page.locator(".wk-leaf").evaluate((leaf) => {
      const small: string[] = [], walk = document.createTreeWalker(leaf, NodeFilter.SHOW_TEXT);
      for (let t = walk.nextNode(); t !== null; t = walk.nextNode()) {
        const el = t.parentElement!;
        // A picture's own patch, and a card's face, are the client's.
        if (t.textContent!.trim() !== "" && el.closest(".patch, .wk-plain, svg") === null && el.getClientRects().length > 0 && parseFloat(getComputedStyle(el).fontSize) < 15) small.push(t.textContent!);
      }
      return { wide: leaf.scrollWidth - leaf.clientWidth, small };
    });
    expect({ at, ...got }).toEqual({ at, wide: 0, small: [] });
  }
  await page.evaluate(() => (window as unknown as Win).Tall.go("/cards"));
  const [one, two] = await page.locator(".wk-cg .wk-cardbox").evaluateAll((all) => all.slice(0, 2).map((c) => c.getBoundingClientRect().toJSON() as DOMRect));
  expect([one!.y, one!.right < two!.x, two!.right <= w]).toEqual([two!.y, true, true]);
});

test("a press on a lit thing brings its answer as a sheet that leaves the thing in sight, one beside it takes it back, and a second one opens its page", async ({ page }) => {
  await open(page);
  for (const [thing, edge] of [["e:wolf", "foot"], ["c:three", "line"]] as const) {
    const lit = page.locator(`[data-wk-lit-to="${thing}"]`), of = (await lit.boundingBox())!;
    await lit.tap();
    const sheet = await box(page, ".wk-peek"), line = await box(page, ".wk-line"), foot = await box(page, ".wk-rail");
    expect(Math.round(sheet.width)).toBe(w);
    expect(Math.round(edge === "foot" ? sheet.y + sheet.height : sheet.y)).toBe(Math.round(edge === "foot" ? foot.y : line.y + line.height));
    expect(sheet.y >= of.y + of.height || sheet.y + sheet.height <= of.y).toBe(true);
    await page.touchscreen.tap(3, h / 2);
    await expect(page.locator(".wk-peek")).toHaveCount(0);
    expect(await place(page)).toBe(null);
  }
  await page.locator('[data-wk-lit-to="e:wolf"]').tap();
  await page.locator('[data-wk-lit-to="e:wolf"]').tap();
  expect(await place(page)).toBe("e:wolf");
  // The page it came from stands small in the foot, and a press on it goes back to the game.
  const small = await box(page, ".host"), foot = await box(page, ".wk-rail");
  expect([small.y >= foot.y, small.y + small.height <= h]).toEqual([true, true]);
  await page.locator("[data-wk-home]").tap();
  expect(await place(page)).toBe(undefined);
});
