// The wiki on a phone held upright, by finger: what no game of the shell's shows (they ask to turn the phone) and a client
// that is not on the shell does. tall-page.tsx puts the frame up as such a client does.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";
import type { CardEntry, Entries, FightRow, FoeEntry } from "../../../wiki/src/entries.ts";
import { noEntries } from "../../../wiki/src/entries.ts";

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: join(import.meta.dirname, "tall-page.tsx"), formats: ["iife"], name: "Tall" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});

const card = (id: string): CardEntry => ({ id, name: `Card ${id}`, group: "all", kind: "Blow", rarity: "common", words: [], tiers: [{ text: [{ text: "Deal 6 damage." }] }, { text: [{ text: "Deal 9 damage." }] }] });
const foe = (id: string, name: string): FoeEntry => ({ id, name, act: 1, role: "plain", health: { regular: "20" }, rule: "It hits you every turn, and harder each time it does.", fights: ["gang"] });
const row = (id: string): FightRow => ({ foe: id, regular: { turns: Array.from({ length: 6 }, (_, i) => ({ name: "Bite", signs: [{ sign: "hit", n: `${6 + i}`, say: `Hits you for ${6 + i}.` }], takes: 6 + i })) } });
const ENTRIES: Entries = {
  ...noEntries({ id: "tiny", title: "Tiny" }),
  sections: { cards: {}, foes: {}, words: {}, how: {}, events: {}, relics: {} },
  how: { turn: [{ head: "Play a card", text: "Pull it onto a foe.", shows: ["c:one", "c:two", "e:wolf", "glyph:hit"] }] },
  groups: [{ id: "all", name: "All of them" }],
  cards: ["one", "two", "three", "four", "five", "six", "seven"].map(card),
  foes: [foe("wolf", "Wolf"), foe("crow", "Crow"), foe("bear", "Bear")],
  fights: [{ id: "gang", name: "The Gang", act: 1, kind: "plain", rows: ["wolf", "crow", "bear"].map(row) }],
  relics: [{ id: "horn", name: "Horn", rarity: "common", text: "Draw 1 more card.", words: [] }],
  events: [{ id: "well", name: "The Well", act: 1, ways: [] }],
  words: [{ id: "burn", name: "Burn", short: "It takes 3 health each turn.", plain: "It takes 3 health each turn.", sign: "burn" }],
} as unknown as Entries;

type Win = { Tall: typeof import("./tall-page.tsx") };
async function open(page: Page, at: string | null = null, form = "tall"): Promise<void> {
  await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>Upright</title>`);
  await page.addScriptTag({ content: `${code}\nwindow.Tall = Tall;` });
  await page.evaluate(({ e, at }) => {
    const { Tall } = window as unknown as Win;
    Tall.putUp(e);
    Tall.go(at);
  }, { e: ENTRIES, at });
  await expect(page.locator(`.wk-root[data-form="${form}"]`)).toBeVisible();
}
const box = async (page: Page, of: string) => (await page.locator(of).first().boundingBox())!;
const place = (page: Page) => page.evaluate(() => (window as unknown as Win).Tall.at());

for (const [w, h] of [[390, 844], [430, 932], [360, 740]] as const)
  test.describe(`${w} by ${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test("the sections stand along the foot, a thumb high, and the chosen one is in sight", async ({ page }) => {
      await open(page, "/words");
      const tabs = await page.locator(".wk-tab").evaluateAll((all) => all.map((t) => t.getBoundingClientRect()).map((r) => [r.width, r.height, r.bottom]));
      expect(tabs.length).toBeGreaterThan(4);
      for (const [wide, high, end] of tabs) expect([wide! >= 44, high! >= 44, Math.round(end!)]).toEqual([true, true, h]);
      const on = await box(page, ".wk-tab.wk-on"), line = await box(page, ".wk-ask");
      expect([on.x >= 0, Math.round(on.x + on.width) <= w, line.y < 20, line.width > 0.7 * w]).toEqual([true, true, true, true]);
      await page.locator(".wk-tab").first().tap();
      expect(await place(page)).toBe("/how");
    });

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

    // Regression (2026-12-24, two games' How to play at 1440 by 900): the last thing of three stood half behind the panel's edge.
    test("all that stands beside a step stands whole in its panel", async ({ page }) => {
      await open(page, "/how");
      const panel = await box(page, ".wk-ph"), things = await page.locator(".wk-ph-row > *").evaluateAll((all) => all.map((t) => t.getBoundingClientRect()).map((r) => [r.left, r.right, r.top, r.bottom]));
      expect(things.length).toBe(4);
      for (const [left, right, top, end] of things) expect([left! >= panel.x, right! <= panel.x + panel.width, top! >= panel.y, end! <= panel.y + panel.height]).toEqual([true, true, true, true]);
    });

    test("a foe's turns stand one under another, each foe a column beside the next, and all of it fits", async ({ page }) => {
      await open(page, "e:wolf");
      const turns = await page.locator(".wk-tn b").evaluateAll((all) => all.map((b) => b.getBoundingClientRect().y));
      expect(turns).toEqual([...turns].sort((a, b) => a - b));
      expect(new Set(turns).size).toBe(6);
      const second = await page.locator(".wk-trow").evaluateAll((all) => all.map((row) => row.children[2]!.getBoundingClientRect()).map((r) => [Math.round(r.y), Math.round(r.x)]));
      expect(new Set(second.map(([y]) => y)).size).toBe(1);
      expect(new Set(second.map(([, x]) => x)).size).toBe(3);
      expect(await page.locator(".wk-tr").evaluate((t) => t.scrollWidth <= t.clientWidth)).toBe(true);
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

    test("the same place in the foot leads to the page as a list and back to it as it stands", async ({ page }) => {
      await open(page);
      const list = await box(page, "[data-wk-aslist]");
      expect([list.x < 20, list.height >= 44]).toEqual([true, true]);
      await page.locator("[data-wk-aslist]").tap();
      expect(await place(page)).toBe("/now");
      await expect(page.locator(".wk-nf-name")).toHaveText(["Wolf", "Crow"]);
      await expect(page.locator(".wk-nowpage .wk-cardbox")).toHaveCount(5);
      await page.locator("[data-wk-home]").tap();
      expect(await place(page)).toBe(null);
      await expect(page.locator("[data-wk-lit]")).toHaveCount(7);
    });

    test("what is asked takes the page, and what was pointed at gives way to it", async ({ page }) => {
      await open(page);
      await page.locator('[data-wk-lit-to="e:wolf"]').tap();
      await page.locator(".wk-q").tap();
      await page.keyboard.type("wolf");
      await expect(page.locator(".wk-peek")).toHaveCount(0);
      const pic = await box(page, ".wk-shows"), head = await box(page, ".wk-shown h4");
      expect(pic.y + pic.height).toBeLessThanOrEqual(head.y);
    });
  });

test.describe("a phone on its side", () => {
  test.use({ viewport: { width: 750, height: 340 } });

  // Regression (the lead of the card games, 2026-12-24): a word's sign hung out of the answer it stands in, and what was found
  // stood in 215 of 316 px beside it.
  test("the picture of an answer ends in its answer, and what was found has the whole width", async ({ page }) => {
    await open(page, null, "phone");
    await page.locator(".wk-q").tap();
    await page.keyboard.type("burn");
    const pic = await box(page, ".wk-shows"), shown = await box(page, ".wk-shown"), hits = await box(page, ".wk-hits"), found = await box(page, ".wk-found");
    expect([pic.y + pic.height <= shown.y + shown.height, hits.y >= shown.y + shown.height - 1, hits.width > 0.9 * found.width]).toEqual([true, true, true]);
  });
});

test.describe("a mouse", () => {
  test.use({ viewport: { width: 1200, height: 1100 } });

  // Regression (the lead of the card games, 2026-12-24): SEE IT lit the thing, and a moment later whatever had come to lie
  // under the mouse that had not moved took its place.
  test("SEE IT keeps the thing it shows until the mouse moves", async ({ page }) => {
    await open(page, null, "desk");
    await page.mouse.move(600, 20);
    await page.locator(".wk-q").click();
    await page.keyboard.type("card two");
    const see = (await page.locator("[data-wk-see]").first().boundingBox())!, at = { x: see.x + see.width / 2, y: see.y + see.height / 2 };
    // The mouse comes to rest where the wolf stands on the page under the lists.
    await page.mouse.move(at.x, at.y, { steps: 3 });
    await page.mouse.down();
    await page.mouse.up();
    await expect(page.locator(".wk-peek")).toContainText("Card two");
    const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("[data-wk-lit]")?.getAttribute("data-wk-lit-to") ?? null, at);
    expect(under).toBe("e:wolf");
    await page.waitForTimeout(700);
    await expect(page.locator(".wk-peek")).toContainText("Card two");
    // Upwards, for the wolf ends close under the button.
    await page.mouse.move(at.x + 6, at.y - 6, { steps: 2 });
    await expect(page.locator(".wk-peek")).toContainText("Wolf");
  });
});
