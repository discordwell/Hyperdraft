// The explanation grammar by a finger (the kit's GRAMMAR.md, its seven rules; ui/Tip.tsx), on a phone held landscape at 750 by
// 340: what a hold on an offered card and on one of the hand opens, whole, in reach and never under 44 px, and what a tap on a
// word of an offered one does. Levels, ways back and taps outside are test/explain.test.ts's and test/tip-touch.test.ts's; the
// mouse's is explain.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { seenPoint } from "../drive.ts";
import { wikiOpen } from "../explain.ts";
import type { Finger, Point, Win } from "./finger.ts";
import { ACT_MS, SHUTS_WIKI, fightWhere, finger, hold, nowhere, opened, pressable, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

test.use({ viewport: { width: 750, height: 340 } });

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

/** What of the open chain stands past the screen, and which of its controls and words is under a finger's width: 44 of the design's px, which a phone's box may draw a little smaller. */
const reach = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    for (const e of document.querySelectorAll<HTMLElement>("[data-explain]")) {
      const r = e.getBoundingClientRect();
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`level ${e.getAttribute("data-explain")} stands past the screen`);
      for (const c of e.querySelectorAll<HTMLElement>("button, [data-in-word]")) {
        if (c.closest("[data-upgrade]") !== null) continue;
        const q = c.getBoundingClientRect();
        if (q.width > 0 && q.height < 40) out.push(`${c.textContent?.trim() ?? ""} is ${Math.round(q.height)} px high`);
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

test("a hold on an offered card holds its explanation with what it becomes, whole on the screen and with its ways out in reach, and a tap still takes it", async ({ page, browserName }) => {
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
  // Regression (newcomers to two games, 2026-12-27): "which one do I get?" Over the better card stands that it is what this one becomes.
  expect(await page.locator("[data-explain] [data-upgrades]").innerText()).toMatch(/^(once|upgrades)\b/i);
  expect(await reach(page)).toEqual([]);
  // Regression (the kit, 2026-12-22): the way to the card's page lay under the fold, below its upgrades.
  expect(await inReach(page)).toEqual({ opened: { wiki: true, out: true }, scrolled: { wiki: true, out: true }, under: 0 });
  expect((await strayLines(page)).lines).toEqual([]);
  // (An element's "auto" selection is its parent's: read up to the first that says.)
  const selects = await page.evaluate(() => ["[data-pick]", "[data-explain]"].map((s) => {
    for (let at = document.querySelector(s); at !== null; at = at.parentElement) if (getComputedStyle(at).userSelect !== "auto") return getComputedStyle(at).userSelect;
    return "auto";
  }));
  expect(selects).toEqual(["none", "none"]);
  // Six faces: the explanation stays whole on the screen, its words 12 px or more, and they scroll inside it.
  const six = await page.evaluate(async () => {
    const row = document.querySelector<HTMLElement>("[data-explain] [data-upgrade-faces]")!, first = row.querySelector<HTMLElement>("[data-upgrade]")!;
    while (row.children.length < 6) row.appendChild(first.cloneNode(true));
    await new Promise((r) => setTimeout(r, 150));
    const e = document.querySelector<HTMLElement>("[data-explain]")!.getBoundingClientRect();
    const small = [...row.querySelectorAll<HTMLElement>("[data-words=rules]")].filter((t) => parseFloat(getComputedStyle(t).fontSize) < 12).length;
    return { inside: e.left >= -1 && e.top >= -1 && e.right <= innerWidth + 1 && e.bottom <= innerHeight + 1, small, scrolls: [...document.querySelectorAll<HTMLElement>("[data-explain], [data-explain] *")].some((x) => x.contains(row) && (x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1)) };
  });
  expect(six).toEqual({ inside: true, small: 0, scrolls: true });
  // A tap outside closes it, away from the page's own controls; a plain tap on the card takes it.
  const free = await nowhere(page);
  if (free !== null) await tap(f, free);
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

/** The thing `wordOnOffer` found; its mark counts the presses that reached it. */
const THING = "[data-spec-thing]";
/** An underlined word on the first page that offers something that can be pressed and has one on it. */
async function wordOnOffer(page: Page): Promise<{ readonly term: string; readonly word: Point } | null> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && !f.tags.some((t) => /^(page:fight|moment|drawer|intro|names|scene|staging)/.test(t))).slice(0, 60).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    const at = await page.evaluate(() => {
      const offered = ["reward", "offer", "shop"].flatMap((z) => [`[data-card-zone="${z}"] .kw`, `[data-zone="${z}"] [data-card] .kw`]).join(", ");
      for (const word of document.querySelectorAll<HTMLElement>(`${offered}, [data-offer] .kw`)) {
        const r = word.getClientRects()[0], s = getComputedStyle(word), on = word.closest<HTMLElement>("button:not(:disabled)");
        if (r === undefined || on === null || word.dataset["term"] === undefined || s.borderBottomStyle === "none" || /^transparent$|, 0\)$/.test(s.borderBottomColor)) continue;
        const p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        if (!word.contains(document.elementFromPoint(p.x, p.y))) continue;
        on.setAttribute("data-spec-thing", "0");
        on.addEventListener("click", () => on.setAttribute("data-spec-thing", `${Number(on.getAttribute("data-spec-thing")) + 1}`));
        return { term: word.dataset["term"], word: p };
      }
      return null;
    });
    if (at === null) continue;
    await pressable(page);
    return at;
  }
  return null;
}

// ADDENDUM-822 (the owner's side, 2026-12-28): "a tap on an underlined word of a card on offer EXPLAINS the word; a tap anywhere else on
// the card is a tap on the card [...] and nothing is taken by the tap that closes the explanation." New players of seven games had
// tapped a word to read it, and the thing was theirs.
test("a tap on an underlined word of something on offer explains it, the one that shuts it takes nothing, and the next one takes the thing", async ({ page, browserName }) => {
  await opened(page);
  test.skip((await page.evaluate(() => fetch("wiki/ask.json").then((r) => r.ok, () => false))) === false, "the build holds no wiki");
  const at = await wordOnOffer(page);
  test.skip(at === null, "no scripted frame offers a thing with an underlined word on it");
  const f = await finger(page, browserName), was = await revision(page), says = () => page.evaluate(() => document.querySelector("[data-explain]")?.getAttribute("data-explain-page") ?? null);
  const taken = () => page.locator(THING).first().getAttribute("data-spec-thing");
  for (const on of ["the thing", "the word"]) {
    await tap(f, at!.word);
    await expect.poll(says).toBe(`t:${at!.term}`);
    // Where the note leaves it in sight.
    await tap(f, on === "the word" ? at!.word : (await seenPoint(page, THING))!);
    await expect.poll(() => chain(page).then((c) => c.length)).toBe(0);
    await page.waitForTimeout(400);
  }
  expect([await taken(), await revision(page)]).toEqual(["0", was]);
  await tap(f, (await seenPoint(page, THING))!);
  // Its page may be gone with it.
  await expect.poll(async () => (await revision(page)) > was || (await taken()) === "1", { timeout: ACT_MS }).toBe(true);
});

// Regression (LN528, 2026-12-22): a hand card is a name tab on a phone, and held it gave no way to its page, where what it
// becomes stands.
test("a hold on a hand card gives the way to its page", async ({ page, browserName }) => {
  await opened(page);
  test.skip((await anyFight(page).catch(() => null)) === null, "no fight is drawn at this size: the game is drawn for the desk alone");
  const f = await finger(page, browserName);
  const was = await revision(page);
  const at = await centreOf(page, '[data-card-zone="hand"]');
  await hold(page, f, at);
  // A game that reads a held card only while the finger is down gives it on the sheet a hold on the card picked opens.
  if ((await page.waitForSelector("[data-explain], [data-region=sheet]", { timeout: 1000 }).catch(() => null)) === null) {
    await tap(f, at);
    await hold(page, f, at);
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
      return c !== null && hit !== null && c.contains(hit) && Math.min(r!.width, r!.height) >= 40;
    }, WAY);
  await expect.poll(read).not.toBeNull();
  test.skip((await page.evaluate(() => fetch("wiki/ask.json").then((r) => r.ok, () => false))) === false, "the build holds no wiki");
  await expect.poll(read).toBe(true);
  await tapOn(page, f, WAY);
  await expect.poll(() => wikiOpen(page), { timeout: 20_000 }).toMatch(/^c:/);
  await tapOn(page, f, SHUTS_WIKI);
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
  expect(await revision(page)).toBe(was);
});

// Regression (players by hand, 2026-12-27): held on a phone, a card said its words three times, grown, in the note that lay over
// half of it, and on the better card in the note.
test("a card held is read large, and its note stands beside it and says none of its words again", async ({ page, browserName }) => {
  await opened(page);
  test.skip((await anyFight(page).catch(() => null)) === null, "no fight is drawn at this size: the game is drawn for the desk alone");
  const f = await finger(page, browserName), n = await page.locator("[data-hand-card]").count();
  test.skip(n === 0, "the game draws its hand itself");
  for (const i of new Set([0, Math.floor(n / 2), n - 1])) {
    // Where it is in sight: a card of a full row lies half under the next one.
    const at = await page.locator("[data-hand-card]").nth(i).evaluate((el) => {
      const r = el.getBoundingClientRect();
      for (const x of [0.5, 0.3, 0.15, 0.7, 0.85]) for (const y of [0.5, 0.3, 0.8]) {
        const p = { x: r.left + x * r.width, y: Math.min(r.top + y * r.height, innerHeight - 4) };
        if (document.elementFromPoint(p.x, p.y)?.closest("[data-hand-card]") === el) return p;
      }
      return null;
    });
    if (at === null) continue;
    await hold(page, f, at);
    const reads = await page.waitForSelector("[data-explain]", { timeout: 1000 }).catch(() => null);
    test.skip(reads === null || (await page.locator("[data-peek]").count()) === 0, "the game reads a held card in a look of its own");
    await expect.poll(() => page.evaluate(() => {
      const [note, card] = ["[data-explain]", "[data-peek]"].map((s) => document.querySelector(s)!.getBoundingClientRect()) as [DOMRect, DOMRect];
      const over = Math.max(0, Math.min(note.right, card.right) - Math.max(note.left, card.left)) * Math.max(0, Math.min(note.bottom, card.bottom) - Math.max(note.top, card.top));
      return { over: Math.round(over), again: document.querySelectorAll("[data-explain] [data-explain-words]").length };
    }), `card ${i + 1} of ${n}`).toEqual({ over: 0, again: 0 });
    await page.keyboard.press("Escape");
    await expect.poll(() => chain(page).then((c) => c.length)).toBe(0);
  }
});
