// The explanation grammar by a finger (the kit's GRAMMAR.md, its seven rules; ui/Tip.tsx), on a phone held landscape at
// 750 by 340 (an iPhone in Safari), 800 by 360, 844 by 390 and 932 by 430: a finger's explanation is held; a tap on a word in it goes one level in, in
// the place of the one before on the phone's form with a way back, and three deep at most; each level's Wiki control
// opens its page; a tap outside closes the chain and presses nothing; a hold on an offered card shows its upgrades,
// two or three faces whole with rules text at 12 px, more scrolling inside; no callout and no selection; a hold on a
// hand card gives the way to its page and what it becomes, in its explanation or on the game's own sheet; and a hand
// card is picked up by a tap on a word in its text and played on a foe, by a second tap or a drag (the aim fixture). Nothing
// stands past the screen or under 44 px. The mouse's: explain.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Finger, Point, Win } from "./finger.ts";
import { ACT_MS, fightWhere, finger, handOfTabs, hold, opened, pressable, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

const SIZES = [
  { width: 750, height: 340 },
  { width: 800, height: 360 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
] as const;

const UPGRADES = process.env["YARD_GAME"] !== "stub";

const anyFight = (page: Page) => fightWhere(page, () => (document.querySelector('[data-card-zone="hand"]') !== null ? true : null));

async function rewardPage(page: Page): Promise<boolean> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.includes("page:reward") && !f.tags.some((t) => /^(moment|drawer|intro|names|scene|staging)/.test(t))).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.locator("[data-pick]").count()) === 0) continue;
    await pressable(page);
    return true;
  }
  return false;
}

const chain = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-explain]")].map((e) => ({ depth: Number(e.getAttribute("data-explain")), title: e.getAttribute("data-tip-open"), held: e.getAttribute("data-pinned") === "true" })));
const wikiPage = (page: Page) => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page]")?.getAttribute("data-wiki-page") ?? null);
const centreOf = async (page: Page, sel: string): Promise<Point> => {
  const p = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, sel);
  if (p === null) throw new Error(`nothing on the page is ${sel}`);
  return p;
};

/**
 * Whether the deepest explanation's way to the wiki (where it has a page) and its way out can be pressed: as it opens, then
 * with its words scrolled to their end. `under`: how many px of what comes first its head lies on as it opens (null: no head).
 */
const inReach = (page: Page) =>
  page.evaluate(() => {
    const e = [...document.querySelectorAll<HTMLElement>("[data-explain]")].at(-1)!;
    const press = (sel: string): boolean => {
      const c = e.querySelector(sel);
      if (c === null) return sel === "[data-tip-wiki]" && !e.hasAttribute("data-explain-page");
      const r = c.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return hit !== null && c.contains(hit);
    };
    const both = () => ({ wiki: press("[data-tip-wiki]"), out: press("[data-tip-close]") });
    const head = e.querySelector("[data-tip-head]");
    const under = head === null ? null : Math.max(0, Math.round(head.getBoundingClientRect().bottom - head.nextElementSibling!.getBoundingClientRect().top));
    const opened = both();
    e.scrollTop = e.scrollHeight;
    const scrolled = both();
    e.scrollTop = 0;
    return { opened, scrolled, under };
  });

/** What of the open chain stands past the screen, and which of its controls and words is under 44 px. */
const reach = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    for (const e of document.querySelectorAll<HTMLElement>("[data-explain]")) {
      const r = e.getBoundingClientRect();
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`level ${e.getAttribute("data-explain")} stands past the screen`);
      for (const c of e.querySelectorAll<HTMLElement>("button, [data-in-word]")) {
        if (c.closest("[data-upgrade]") !== null) continue;
        const q = c.getBoundingClientRect();
        if (q.width > 0 && q.height < 44) out.push(`${c.textContent?.trim() ?? ""} is ${Math.round(q.height)} px high`);
      }
    }
    return out;
  });

/**
 * The words in the open chain with a line drawn at the foot of their finger's padding, far under the word. Regression
 * (the kit's shell-things verify r1, 2026-12-20): the card's dotted `.kw` border stood 14 px under each word inside an
 * explanation, through "UPGRADED" and under an upgrade's sentences. `words`: how many such words were read.
 */
const strayLines = (page: Page) =>
  page.evaluate(() => {
    const words = [...document.querySelectorAll<HTMLElement>("[data-explain] [data-in-word]:not(.kw-chip)")];
    // A colour's alpha: "rgba(r, g, b, a)" says it; "rgb(r, g, b)" is whole; "transparent" is none.
    const alpha = (c: string): number => (c === "transparent" ? 0 : /^rgba\(/.test(c) ? parseFloat(c.slice(c.lastIndexOf(",") + 1)) : 1);
    const lines = words.flatMap((w) => {
      const cs = getComputedStyle(w);
      const pad = parseFloat(cs.paddingBottom);
      const seen = cs.borderBottomStyle !== "none" && parseFloat(cs.borderBottomWidth) > 0 && alpha(cs.borderBottomColor) > 0;
      return seen && pad > 2 ? [`"${w.textContent?.trim() ?? ""}" has a line ${Math.round(pad)} px under it`] : [];
    });
    return { words: words.length, lines };
  });

async function tapOn(page: Page, f: Finger, sel: string): Promise<void> {
  await pressable(page);
  await tap(f, await centreOf(page, sel));
  await page.waitForTimeout(250);
}

for (const size of SIZES) {
  test.describe(`a phone held landscape at ${size.width} by ${size.height}`, () => {
    test.use({ viewport: size });

    test("a tap on a word goes one level in, three at most, each with its Wiki control; a tap outside closes it all and presses nothing", async ({ page, browserName }) => {
      await opened(page);
      test.skip((await anyFight(page).catch(() => null)) === null, "no fight is drawn at this size: the game is drawn for the desk alone");
      test.skip((await page.locator('[data-held="relic/bench_bell"]').count()) === 0, "the words fixture's trophy is not on this game's fight");
      const f = await finger(page, browserName);
      await tapOn(page, f, '[data-held="relic/bench_bell"]');
      expect((await chain(page)).at(-1)).toEqual({ depth: 1, title: "Bench Bell", held: true });
      // A thing with no page has no Wiki control.
      expect(await page.locator("[data-explain] [data-tip-wiki]").count()).toBe(0);
      // Its words are underlined where they stand, with no stray line under their reach.
      const stray = await strayLines(page);
      expect(stray.words).toBeGreaterThan(0);
      expect(stray.lines).toEqual([]);
      await tapOn(page, f, '[data-explain] [data-in-word][data-term="steady"]');
      expect((await chain(page)).at(-1)?.title).toBe("Steady");
      expect(await reach(page)).toEqual([]);
      await tapOn(page, f, '[data-explain="2"] [data-in-word][data-term="block"]');
      expect((await chain(page)).at(-1)).toEqual({ depth: 3, title: "Block", held: true });
      expect(await reach(page)).toEqual([]);
      // On the phone's form one level stands at a time, with a way back.
      const phone = await page.evaluate(() => document.querySelector("[data-form]")?.getAttribute("data-form") === "phone");
      if (phone) {
        expect(await page.locator("[data-explain]").count()).toBe(1);
        await tapOn(page, f, "[data-explain] [data-tip-back]");
        expect((await chain(page)).at(-1)?.title).toBe("Steady");
        await tapOn(page, f, '[data-explain="2"] [data-in-word][data-term="block"]');
      }
      // Its Wiki control opens its page; the chain closes; the page closes back to the same moment.
      const was = await revision(page);
      await tapOn(page, f, '[data-explain="3"] [data-tip-wiki]');
      await expect.poll(() => wikiPage(page)).toBe("t:block");
      expect(await chain(page)).toEqual([]);
      await tapOn(page, f, "[data-region=wiki] [data-wiki-close]");
      await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
      expect(await revision(page)).toBe(was);
      // A tap on the third level's word opens no fourth: it goes to its page.
      await tapOn(page, f, '[data-held="relic/bench_bell"]');
      await tapOn(page, f, '[data-explain] [data-in-word][data-term="steady"]');
      await tapOn(page, f, '[data-explain="2"] [data-in-word][data-term="block"]');
      await tapOn(page, f, '[data-explain="3"] [data-in-word]');
      await expect.poll(() => wikiPage(page)).toBe("t:steady");
      await tapOn(page, f, "[data-region=wiki] [data-wiki-close]");
      // A tap outside closes the whole chain and presses nothing (FIRE stays unpressed).
      await tapOn(page, f, '[data-held="relic/bench_bell"]');
      await tapOn(page, f, '[data-explain] [data-in-word][data-term="steady"]');
      const before = await revision(page);
      await tapOn(page, f, 'button[data-move-on]:not(:disabled)');
      expect(await chain(page)).toEqual([]);
      expect(await revision(page)).toBe(before);
    });

    test("a hold on an offered card holds its explanation with its upgrades: two or three faces whole at 12 px, more scrolling inside; no callout, no selection", async ({ page, browserName }) => {
      await opened(page);
      test.skip(!(await rewardPage(page)), "no scripted frame offers cards");
      const f = await finger(page, browserName);
      const card = await page.evaluate(() => {
        const el = document.querySelector<HTMLElement>("[data-pick]")!;
        const part = el.querySelector<HTMLElement>(".card-window") ?? el;
        const r = part.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      const was = await revision(page);
      await hold(page, f, card);
      await expect.poll(() => chain(page).then((c) => c.length)).toBe(1);
      expect(await revision(page)).toBe(was);
      expect((await chain(page))[0]!.held).toBe(true);
      if (!UPGRADES) {
        expect(await page.locator("[data-explain] [data-upgrades]").count()).toBe(0);
        return;
      }
      expect(await page.locator("[data-explain] [data-upgrades]").count()).toBe(1);
      expect(await reach(page)).toEqual([]);
      // Regression (the kit, 2026-12-22): the way to the card's page lay under the fold, below its upgrades.
      expect(await inReach(page)).toEqual({ opened: { wiki: true, out: true }, scrolled: { wiki: true, out: true }, under: 0 });
      expect((await strayLines(page)).lines).toEqual([]);
      // No callout, no selection, on the card and on its explanation.
      // (An element's "auto" selection is its parent's, which WebKit reports as "auto": read up to the first that says.)
      // Only iOS's WebKit has a callout to read. Where the engine has none (Chromium, WebKit on Linux) it drops the
      // property from every rule it parses, so the page's own sheet is read for it instead: the app's rule asks for none.
      // Regression (shell-things verify r1): an engine with no callout read as "none", and the check could not fail.
      const touchLook = await page.evaluate(() => ["[data-pick]", "[data-explain]"].map((s) => {
        type Look = CSSStyleDeclaration & { webkitTouchCallout?: string; webkitUserSelect?: string };
        const said = (el: Element | null, read: (cs: Look) => string | undefined): string => {
          for (let at = el; at !== null; at = at.parentElement) {
            const v = read(getComputedStyle(at) as Look);
            if (v !== undefined && v !== "" && v !== "auto" && v !== "default") return v;
          }
          return "auto";
        };
        const el = document.querySelector(s);
        const engineReads = typeof (document.documentElement.style as Look).webkitTouchCallout === "string";
        const sheetSays = el?.closest('[data-region="app"]') != null && [...document.querySelectorAll("style")].some((st) => /\[data-region="app"\]\s*\{[^}]*-webkit-touch-callout:\s*none/.test(st.textContent ?? ""));
        return { callout: engineReads ? said(el, (cs) => cs.webkitTouchCallout) : sheetSays ? "none" : "auto", select: said(el, (cs) => cs.userSelect || cs.webkitUserSelect) };
      }));
      for (const l of touchLook) expect(l).toEqual({ callout: "none", select: "none" });
      // Three faces, then six: the explanation stays whole on the screen, each face at its size, its words 12 px or more;
      // past three the faces scroll inside it. It is as wide as the faces the page drew need: where a card has one or two,
      // the ones added here scroll too.
      const drawn = await page.locator("[data-explain] [data-upgrade-faces] > [data-upgrade]").count();
      for (const n of [3, 6]) {
        const got = await page.evaluate(async (n) => {
          const row = document.querySelector<HTMLElement>("[data-explain] [data-upgrade-faces]")!;
          const first = row.querySelector<HTMLElement>("[data-upgrade]")!;
          while (row.children.length < n) row.appendChild(first.cloneNode(true));
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          await new Promise((r) => setTimeout(r, 100));
          const e = document.querySelector<HTMLElement>("[data-explain]")!.getBoundingClientRect();
          const faces = [...row.children].map((c) => c.getBoundingClientRect());
          const small = [...row.querySelectorAll<HTMLElement>("[data-words=rules]")].filter((t) => parseFloat(getComputedStyle(t).fontSize) < 12).length;
          return { inside: e.left >= -1 && e.top >= -1 && e.right <= innerWidth + 1 && e.bottom <= innerHeight + 1, sizes: [...new Set(faces.map((r) => `${Math.round(r.width)}x${Math.round(r.height)}`))], small, scrolls: row.scrollWidth > row.clientWidth + 1 };
        }, n);
        expect(got.inside, `${n} faces stand whole on the screen`).toBe(true);
        expect(got.sizes).toHaveLength(1);
        expect(got.small).toBe(0);
        if (n > 3) expect(got.scrolls).toBe(true);
        if (n === 3 && drawn === 3) expect(got.scrolls, "three faces stand side by side").toBe(false);
      }
      // A tap outside closes it; a plain tap on the card takes it.
      await tap(f, { x: size.width - 8, y: 8 });
      await page.waitForTimeout(250);
      if ((await chain(page)).length > 0) await page.keyboard.press("Escape");
      const now = await revision(page);
      await tap(f, card);
      // A page that reads the card first stands the act on its sheet, a second tap away.
      const act = () => page.locator("[data-sheet-act] button").count().then((n) => n > 0);
      await expect.poll(async () => (await revision(page)) > now || (await act()), { timeout: ACT_MS }).toBe(true);
      if (await act()) await tapOn(page, f, "[data-sheet-act] button");
      await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(now);
    });

    // Regression (LN528, 2026-12-22): a hand card is a name tab on a phone, and held it gave no way to its page; in one
    // game it said nothing of its better card either.
    test("a hold on a hand card gives the way to its page and what it becomes", async ({ page, browserName }) => {
      await opened(page);
      test.skip((await anyFight(page).catch(() => null)) === null, "no fight is drawn at this size: the game is drawn for the desk alone");
      const f = await finger(page, browserName);
      const was = await revision(page);
      const at = await centreOf(page, '[data-card-zone="hand"]');
      await hold(page, f, at);
      // A game that reads a held card only while the finger is down gives both on the sheet of the card a tap picks.
      if ((await page.waitForSelector("[data-explain], [data-region=sheet]", { timeout: 1000 }).catch(() => null)) === null) {
        await tap(f, at);
        await tapOn(page, f, "[data-control=band-face]");
      }
      const WAY = "[data-explain] [data-tip-wiki], [data-region=sheet] [data-control=card-page]";
      // The game's explanation of the card, or the sheet it reads a held card on.
      const read = () =>
        page.evaluate((way) => {
          const host = document.querySelector("[data-explain], [data-region=sheet]");
          if (host === null) return null;
          const c = document.querySelector(way);
          const r = c?.getBoundingClientRect();
          const hit = r === undefined ? null : document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return { page: c !== null && hit !== null && c.contains(hit) && Math.min(r!.width, r!.height) >= 44, becomes: document.querySelector("[data-explain] [data-upgrades], [data-region=sheet] [data-region=peek]") !== null };
        }, WAY);
      await expect.poll(read).not.toBeNull();
      test.skip((await page.evaluate(() => fetch("wiki/ask.json").then((r) => r.ok, () => false))) === false, "the build holds no wiki");
      await expect.poll(read).toEqual({ page: true, becomes: UPGRADES });
      await tapOn(page, f, WAY);
      await expect.poll(() => wikiPage(page)).toMatch(/^c:/);
      await tapOn(page, f, "[data-region=wiki] [data-wiki-close]");
      await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
      expect(await revision(page)).toBe(was);
    });

    test("a hand card is picked up by a tap on a word in its text and played on a foe by a second tap, and by a finger's drag", async ({ page, browserName }) => {
      await opened(page);
      const aim = () =>
        fightWhere(page, () => {
          for (const w of document.querySelectorAll<HTMLElement>('[data-card-zone="hand"] [data-term]')) {
            const card = w.closest<HTMLElement>("[data-card]")!;
            if (card.closest('[data-control="aim"]') === null) continue;
            const r = w.getBoundingClientRect();
            const x = r.left + r.width / 2;
            const y = r.top + r.height / 2;
            if (document.elementFromPoint(x, y)?.closest("[data-term]") !== w) continue;
            return { x, y, uid: card.getAttribute("data-card-uid")! };
          }
          return null;
        }, handOfTabs).catch(() => null);
      const w = await aim();
      test.skip(w === null, "no hand card with a target says a term here (the aim fixture's does)");
      const f = await finger(page, browserName);
      // Tap and tap: the word's tap picks the card up (no words open, no wiki), the foe's plays it.
      await tap(f, w!);
      await expect.poll(() => page.locator(`[data-card-uid="${w!.uid}"][data-selected="true"]`).count()).toBe(1);
      expect(await chain(page)).toEqual([]);
      expect(await wikiPage(page)).toBeNull();
      const foe = await centreOf(page, '[data-control="aim-at"]');
      const was = await revision(page);
      await tap(f, foe);
      await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(was);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      expect(await page.locator(`[data-card-zone="hand"][data-card-uid="${w!.uid}"]`).count()).toBe(0);
      // A finger's drag from the word onto the foe.
      const v = await aim();
      expect(v).not.toBeNull();
      const drop = await centreOf(page, "[data-drop]:not([data-drop=stage])");
      const before = await revision(page);
      await f.down(v!);
      for (let i = 1; i <= 10; i++) await f.move({ x: v!.x + ((drop.x - v!.x) * i) / 10, y: v!.y + ((drop.y - v!.y) * i) / 10 });
      await f.up();
      await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(before);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      expect(await page.locator(`[data-card-zone="hand"][data-card-uid="${v!.uid}"]`).count()).toBe(0);
    });
  });
}

test.describe("a phone held landscape at 750 by 340, every card a page offers", () => {
  test.use({ viewport: { width: 750, height: 340 } });

  // Regression (LN528, 2026-12-22): every upgrade stood at 96 by 134 on a phone, and the last lines of one game's longer
  // cards, a third of them, were cut off inside the face with no way to read them.
  test("a held card's better card is read whole: its words stand inside its face", async ({ page, browserName }) => {
    test.skip(!UPGRADES, "the stub gives no upgrades");
    test.setTimeout(180_000);
    await opened(page);
    const f = await finger(page, browserName);
    const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((x) => x.save !== null && x.tags.some((t) => t.startsWith("page:")) && !x.tags.some((t) => /^(moment|drawer|intro|names|scene|staging)/.test(t))).map((x) => x.save));
    const held = new Set<string>();
    const cut: string[] = [];
    for (const save of saves) {
      await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x), save);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      if ((await page.locator("[data-pick]").count()) > 0) await pressable(page);
      for (let i = 0; i < (await page.locator("[data-pick]").count()); i++) {
        const card = await page.evaluate((n) => {
          const el = document.querySelectorAll<HTMLElement>("[data-pick]")[n]!;
          el.scrollIntoView({ block: "center", inline: "center" });
          const r = (el.querySelector(".card-window") ?? el).getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, name: `${el.getAttribute("data-card")}${el.getAttribute("data-upgraded") === "true" ? "+" : ""}` };
        }, i);
        if (held.has(card.name)) continue;
        held.add(card.name);
        await hold(page, f, card);
        await expect.poll(() => chain(page).then((c) => c.length), { message: card.name }).toBe(1);
        cut.push(...(await page.evaluate((name) => [...document.querySelectorAll<HTMLElement>('[data-explain] [data-upgrade] [data-words="rules"]')].flatMap((t, n) => (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1 ? [`${name}, upgrade ${n + 1}: ${t.scrollWidth}x${t.scrollHeight} px of words in ${t.clientWidth}x${t.clientHeight}`] : [])), card.name)));
        await page.keyboard.press("Escape");
        await expect.poll(() => chain(page).then((c) => c.length)).toBe(0);
      }
    }
    test.skip(held.size === 0, "no scripted frame offers cards");
    expect(cut).toEqual([]);
  });
});
