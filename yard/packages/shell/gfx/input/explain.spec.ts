// The explanation grammar by the mouse and the keys (the kit's GRAMMAR.md, its seven rules; ui/Tip.tsx, ui/Words.tsx,
// ui/card/Card.tsx), on the game served: every word, thing and card offered on a fight and a reward keeps the rules
// (the walker, gfx/explain.ts); a held explanation goes three deep and no further and a click in it opens the wiki
// (the words fixture's trophy); a right click on an offered card shows the pack's upgraded faces, and a click still takes it;
// a hand card is picked up by a click on a word in its text and played on a foe (the aim fixture, LN503); the hold key and
// Escape. By a finger: explain.touch.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { explainSpots, faultLines, hoverShows, keysHold, nestedToWiki, rightClickHolds, rightClickShowsUpgrades } from "../explain.ts";
import type { Point, Win } from "./finger.ts";
import { ACT_MS, fightWhere, opened, revision } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

/** Whether the game gives its cards' upgrades: the kit's fixtures that do (game.ts `GameClient.upgradesOf`). */
const UPGRADES = process.env["YARD_GAME"] !== "stub";

const anyFight = (page: Page) => fightWhere(page, () => (document.querySelector('[data-card-zone="hand"]') !== null ? true : null));

/** Loads the scripted frames' reward pages, one after another, until one offers cards. */
async function rewardPage(page: Page): Promise<boolean> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.includes("page:reward") && !f.tags.some((t) => /^(moment|drawer|intro|names|scene|staging)/.test(t))).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.locator("[data-pick]").count()) > 0) return true;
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

test("every word, thing and card on a fight keeps the rules: shown on a hover, held by a right click, gone in, to the wiki", async ({ page }) => {
  await opened(page);
  await anyFight(page);
  // The walk is no walk of nothing where the game says what its things are: a game with terms (whose build writes its
  // wiki's pages, wiki/ask.json) marks its words and its statuses. The stub gives no terms and no pages: nothing to walk.
  const spots = await explainSpots(page);
  const terms = await page.evaluate(() => fetch("wiki/ask.json").then((r) => r.ok, () => false));
  test.skip(!terms && spots.thing + spots.word === 0, "the game marks no word and no thing: it gives no terms and no pages");
  expect(spots.thing + spots.word).toBeGreaterThan(0);
  const faults = [...(await hoverShows(page)), ...(await rightClickHolds(page)), ...(await nestedToWiki(page))];
  expect(faultLines(faults)).toEqual([]);
});

test("every card a reward offers shows its upgrades on a right click, and nothing where the game gives none", async ({ page }) => {
  await opened(page);
  test.skip(!(await rewardPage(page)), "no scripted frame offers cards");
  expect((await explainSpots(page)).pick).toBeGreaterThan(0);
  expect(faultLines(await rightClickShowsUpgrades(page, { upgrades: UPGRADES }))).toEqual([]);
});

test("a right click on an offered card shows the pack's upgraded face, and a click still takes the card", async ({ page }) => {
  await opened(page);
  test.skip(!(await rewardPage(page)), "no scripted frame offers cards");
  // The pack's own word for what each offered card becomes (core's CardFaceView.upgrade), from the observation.
  const upgrades = await page.evaluate(() => {
    const out: Record<string, string | null> = {};
    const walk = (v: unknown): void => {
      if (v === null || typeof v !== "object") return;
      if (Array.isArray(v)) return v.forEach(walk);
      const o = v as Record<string, unknown>;
      if (typeof o["name"] === "string" && "upgrade" in o && "tierMark" in o) out[o["name"] as string] = (o["upgrade"] as { to: { text: string } } | null)?.to.text ?? null;
      Object.values(o).forEach(walk);
    };
    walk((window as unknown as Win).__yard.observation());
    return out;
  });
  const card = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>("[data-pick]")!;
    const part = el.querySelector<HTMLElement>(".card-window") ?? el;
    const r = part.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, name: el.getAttribute("data-card")! };
  });
  await page.mouse.click(card.x, card.y, { button: "right" });
  await expect.poll(() => chain(page)).toEqual([{ depth: 1, title: expect.stringContaining(card.name) as unknown as string, held: true }]);
  const shown = await page.evaluate(() => ({
    faces: [...document.querySelectorAll('[data-explain="1"] [data-upgrade] [data-words="rules"]')].map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()),
    none: document.querySelector('[data-explain="1"] [data-upgrades-none]') !== null,
    any: document.querySelector('[data-explain="1"] [data-upgrades]') !== null,
  }));
  const want = upgrades[card.name];
  if (!UPGRADES) expect(shown.any).toBe(false);
  else if (want === null || want === undefined) expect(shown.none).toBe(true);
  else expect(shown.faces).toEqual([want.replace(/\s+/g, " ").trim()]);
  // Closed, a plain click takes the card.
  await page.keyboard.press("Escape");
  await expect.poll(() => chain(page)).toEqual([]);
  const was = await revision(page);
  await page.mouse.click(card.x, card.y);
  await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(was);
});

test("a trophy's held explanation goes three deep, each beside the one before, and no further; a click on a word opens its page", async ({ page }) => {
  await opened(page);
  await anyFight(page);
  test.skip((await page.locator('[data-held="relic/bench_bell"]').count()) === 0, "the words fixture's trophy is not on this game's fight");
  const bell = await centreOf(page, '[data-held="relic/bench_bell"]');
  // Shown on a hover, held by a right click.
  await page.mouse.move(bell.x - 2, bell.y);
  await page.mouse.move(bell.x, bell.y);
  await expect.poll(() => chain(page)).toEqual([{ depth: 1, title: "Bench Bell", held: false }]);
  await page.mouse.click(bell.x, bell.y, { button: "right" });
  await expect.poll(() => chain(page)).toEqual([{ depth: 1, title: "Bench Bell", held: true }]);
  // Marked held: a pin and a firmer edge; a thing with no page in the wiki file has no Wiki control.
  const marks = await page.evaluate(() => {
    const e = document.querySelector<HTMLElement>('[data-explain="1"]')!;
    return { pin: e.querySelector("[data-held-mark]") !== null, edge: getComputedStyle(e).outlineStyle, wiki: e.querySelector("[data-tip-wiki]") !== null };
  });
  expect(marks).toEqual({ pin: true, edge: "solid", wiki: false });
  // A click on the trophy's own words, no word: it has no page, so nothing happens and it stays.
  const title = await centreOf(page, '[data-explain="1"] .display');
  await page.mouse.click(title.x, title.y);
  await page.waitForTimeout(250);
  expect(await wikiPage(page)).toBeNull();
  expect((await chain(page)).length).toBe(1);
  // In: Steady, beside it; then Block, beside that.
  const steady = await centreOf(page, '[data-explain="1"] [data-in-word][data-term="steady"]');
  await page.mouse.move(steady.x, steady.y, { steps: 5 });
  await expect.poll(() => chain(page).then((c) => c.map((x) => x.title))).toEqual(["Bench Bell", "Steady"]);
  const block = await centreOf(page, '[data-explain="2"] [data-in-word][data-term="block"]');
  await page.mouse.move(block.x, block.y, { steps: 8 });
  await expect.poll(() => chain(page).then((c) => c.map((x) => x.title))).toEqual(["Bench Bell", "Steady", "Block"]);
  const boxes = await page.evaluate(() => [...document.querySelectorAll("[data-explain]")].map((e) => e.getBoundingClientRect().toJSON() as { left: number; right: number; top: number; bottom: number }));
  for (let i = 1; i < boxes.length; i++) {
    const [a, b] = [boxes[i - 1]!, boxes[i]!];
    expect(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1, `level ${i + 1} covers level ${i}`).toBe(true);
  }
  // The third level's word is marked and opens no fourth.
  const again = await centreOf(page, '[data-explain="3"] [data-in-word]');
  await page.mouse.move(again.x, again.y, { steps: 8 });
  await page.waitForTimeout(700);
  expect((await chain(page)).map((x) => x.title)).toEqual(["Bench Bell", "Steady", "Block"]);
  // A click on it opens its page; the chain closes; the page closes back to the same moment.
  const was = await revision(page);
  await page.mouse.click(again.x, again.y);
  await expect.poll(() => wikiPage(page)).toBe("t:steady");
  expect(await chain(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
  expect(await revision(page)).toBe(was);
});

test("a held explanation stays as the mouse leaves for the page, and a click outside closes it all and presses nothing", async ({ page }) => {
  await opened(page);
  await anyFight(page);
  const card = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-card-zone="hand"]')!;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height - 16, uid: el.getAttribute("data-card-uid") };
  });
  await page.mouse.click(card.x, card.y, { button: "right" });
  await expect.poll(() => chain(page).then((c) => c.map((x) => x.held))).toEqual([true]);
  // A click on the hand card itself, outside its explanation: it closes the chain, and the card is not picked up.
  const end = await page.evaluate(() => {
    const b = document.querySelector('button[data-move-on]:not(:disabled)');
    const r = b?.getBoundingClientRect();
    return r === undefined ? null : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await page.mouse.move(10, 300, { steps: 4 });
  await page.waitForTimeout(700);
  expect((await chain(page)).length).toBe(1);
  const was = await revision(page);
  if (end !== null) await page.mouse.click(end.x, end.y);
  else await page.mouse.click(card.x, card.y);
  await page.waitForTimeout(400);
  expect(await chain(page)).toEqual([]);
  expect(await revision(page)).toBe(was);
  expect(await page.locator('[data-card-zone="hand"][data-selected="true"]').count()).toBe(0);
});

test("by the keys: the hold key holds the focused thing's explanation; Escape closes it and gives the focus back", async ({ page }) => {
  await opened(page);
  await anyFight(page);
  expect(faultLines(await keysHold(page))).toEqual([]);
});

/** A hand card with a target whose words hold a term (the aim fixture's Strike: "Deal 6 damage."): its word's centre, and the foe's. */
async function aimFight(page: Page) {
  return fightWhere(page, () => {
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
  }).catch(() => null);
}

const foe = (page: Page) =>
  page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-control="aim-at"]') ?? document.querySelector<HTMLElement>("[data-drop^=enemy], [data-drop^=foe]");
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });

const inHand = (page: Page, uid: string) => page.locator(`[data-card-zone="hand"][data-card-uid="${uid}"]`).count();

test("a hand card is picked up by a click on a word in its text and played on a foe by a click (LN503)", async ({ page }) => {
  await opened(page);
  const w = await aimFight(page);
  test.skip(w === null, "no hand card with a target says a term here (the aim fixture's does)");
  await page.mouse.click(w!.x, w!.y);
  // Picked up, not to the wiki: a word inside a thing that acts takes no click (rule 6).
  await expect.poll(() => page.locator(`[data-card-uid="${w!.uid}"][data-selected="true"]`).count()).toBe(1);
  expect(await wikiPage(page)).toBeNull();
  const f = await foe(page);
  expect(f).not.toBeNull();
  const was = await revision(page);
  await page.mouse.click(f!.x, f!.y);
  await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(was);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  expect(await inHand(page, w!.uid)).toBe(0);
});

test("a hand card is dragged by a word in its text onto a foe and played", async ({ page }) => {
  await opened(page);
  const w = await aimFight(page);
  test.skip(w === null, "no hand card with a target says a term here (the aim fixture's does)");
  const f = (await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>("[data-drop]:not([data-drop=stage])") ?? document.querySelector<HTMLElement>("[data-drop]");
    const r = el!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }))!;
  const was = await revision(page);
  await page.mouse.move(w!.x, w!.y);
  await page.mouse.down();
  await page.mouse.move(w!.x, w!.y - 30, { steps: 4 });
  await page.mouse.move(f.x, f.y, { steps: 10 });
  await page.mouse.up();
  await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(was);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  expect(await inHand(page, w!.uid)).toBe(0);
  expect(await wikiPage(page)).toBeNull();
});
