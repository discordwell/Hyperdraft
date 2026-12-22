// The explanation grammar by the mouse and the keys (the kit's GRAMMAR.md, its seven rules; ui/Tip.tsx, ui/Words.tsx,
// ui/card/Card.tsx), on the game served: every word, thing and card offered on a fight and a reward keeps the rules
// (the walker, gfx/explain.ts); a held explanation goes three deep and no further and a click in it opens the wiki
// (the words fixture's trophy); a right click on an offered card shows the pack's upgraded faces, and a click still takes it;
// a hand card is picked up by a click on a word in its text and played on a foe (the aim fixture, LN503); the hold key,
// Tab into the held explanation and Escape; during the foe's turn a right click reads and skips nothing. By a finger:
// explain.touch.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { explainSpots, faultLines, hoverShows, keysHold, nestedToWiki, rightClickHolds, rightClickShowsUpgrades } from "../explain.ts";
import type { Point, Win } from "./finger.ts";
import { ACT_MS, fightWhere, moveOn, opened, pressable, revision } from "./finger.ts";
import type { Gesture } from "../../src/page.ts";
import { ATTR } from "../../src/page.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");
// A 3D game drawn by the processor alone takes a minute over a page a real card draws at once.
test.beforeEach(() => test.setTimeout(150_000));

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
  test.setTimeout(240_000);
  await opened(page);
  await anyFight(page);
  // A client that passes no terms and names no pages (the stub's, the client template's) marks nothing on its fight: no
  // walk. The fixtures that mark are walked by name below (a trophy three deep, a word in a hand card).
  const spots = await explainSpots(page);
  test.skip(spots.thing + spots.word === 0, "nothing on this game's fight is marked: its client passes no terms and names no pages");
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
  // The pack's own words for each offered card and for what it becomes (core's CardFaceView.upgrade), from the observation.
  const upgrades = await page.evaluate(() => {
    const out: Record<string, { readonly now: unknown; readonly to: string | null }> = {};
    const walk = (v: unknown): void => {
      if (v === null || typeof v !== "object") return;
      if (Array.isArray(v)) return v.forEach(walk);
      const o = v as Record<string, unknown>;
      if (typeof o["name"] === "string" && "upgrade" in o && "tierMark" in o) out[o["name"] as string] = { now: o["text"], to: (o["upgrade"] as { to: { text: string } } | null)?.to.text ?? null };
      Object.values(o).forEach(walk);
    };
    walk((window as unknown as Win).__yard.observation());
    return out;
  });
  const card = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>("[data-pick]")!;
    const part = el.querySelector<HTMLElement>(".card-window") ?? el;
    const r = part.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, name: el.getAttribute("data-card")!, says: (el.querySelector("[data-words=rules]")?.textContent ?? "").replace(/\s+/g, " ").trim() };
  });
  await page.mouse.click(card.x, card.y, { button: "right" });
  // A game may stand the better card beside the one pressed, in place of the held explanation (page.ts `ATTR.raisedOf`).
  const beside = page.locator(`[${ATTR.raisedOf}]`);
  await expect.poll(async () => (await beside.count()) + (await chain(page)).length).toBe(1);
  const own = (await beside.count()) > 0;
  if (!own) expect(await chain(page)).toEqual([{ depth: 1, title: expect.stringContaining(card.name) as unknown as string, held: true }]);
  const shown = await page.evaluate((faces) => ({
    faces: [...document.querySelectorAll(`${faces} [data-words="rules"]`)].map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()),
    none: document.querySelector('[data-explain="1"] [data-upgrades-none]') !== null,
    any: document.querySelector(faces) !== null,
  }), own ? `[${ATTR.raisedOf}]` : '[data-explain="1"] [data-upgrade]');
  const pack = upgrades[card.name];
  if (!UPGRADES) expect(shown.any).toBe(false);
  else if (pack === undefined || pack.to === null) expect(shown.none).toBe(true);
  // The next tier's words first; a game with more tiers shows those after it (one with three failed this until 2026-12-22).
  else if (String(pack.now).replace(/\s+/g, " ").trim() === card.says) expect(shown.faces[0]).toBe(pack.to.replace(/\s+/g, " ").trim());
  // A game that prints its cards in signs has the pack's words on none of them (2026-12-22): another card than the one held.
  else expect(shown.faces[0]).not.toBe(card.says);
  // Closed, a plain click takes the card.
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await beside.count()) + (await chain(page)).length).toBe(0);
  await pressable(page);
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

/** Whether the page is playing a replay (page.ts `data-busy`). */
const busy = (page: Page) => page.evaluate(() => document.body.getAttribute("data-busy"));

/** A point on the app's page away from the run bar and the hand: a left press there during a replay is a skip. */
const skipPoint = (page: Page): Promise<Point> =>
  page.evaluate(() => {
    const a = document.querySelector("[data-region=app]")!.getBoundingClientRect();
    return { x: a.left + a.width * 0.3, y: a.top + a.height * 0.45 };
  });

/** The turn moved on by END TURN, its replay playing on the held clock (`frozen=1`), where only skips or the clock end it. */
async function foeTurn(page: Page): Promise<void> {
  const end = await moveOn(page);
  if (end === null) throw new Error("no control moves the fight on here");
  await page.mouse.click(end.x, end.y);
  await expect.poll(() => busy(page), { timeout: ACT_MS }).toBe("true");
}

// Regression (the kit's shell-things verify r1, 2026-12-20): during the foe's turn every mouse press skipped the replay
// and armed the swallow of its click, the right press too, which sends no click. The right click that held the trophy's
// explanation skipped the turn (a press meant to read acted), and the swallow it left took the next click, so the first
// click on a word in that explanation opened no page.
test("during the foe's turn a right click holds an explanation and skips nothing, and the first click on a word in it opens the page", async ({ page }) => {
  await opened(page, "hooks=1&motion=light&frozen=1");
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  const bell = await fightWhere(
    page,
    () => (document.querySelector('[data-held="relic/bench_bell"]') !== null && document.querySelector("button[data-move-on][data-action-key]:not(:disabled)") !== null ? true : null),
    // A fixture's trophy stands on every fight of its game: one fight without it says it for the rest.
    () => document.querySelector('[data-held="relic/bench_bell"]') === null,
  ).catch(() => null);
  test.skip(bell === null, "the words fixture's trophy is not on this game's fight");
  const away = await skipPoint(page);
  await foeTurn(page);
  const at = await centreOf(page, '[data-held="relic/bench_bell"]');
  await page.mouse.move(at.x, at.y);
  await page.mouse.click(at.x, at.y, { button: "right" });
  await expect.poll(() => chain(page)).toEqual([{ depth: 1, title: "Bench Bell", held: true }]);
  const steady = await centreOf(page, '[data-explain="1"] [data-in-word][data-term="steady"]');
  await page.mouse.click(steady.x, steady.y);
  await expect.poll(() => wikiPage(page), { message: "the first click on the word opens its page" }).toBe("t:steady");
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
  // One skip: had the right click been a skip too, this one would end the replay (store.ts `skip`: the first plays the
  // rest faster, which the held clock does not move; the second ends it).
  await page.mouse.click(away.x, away.y);
  await page.waitForTimeout(400);
  expect(await busy(page), "one skip, the right click's none").toBe("true");
  await page.mouse.click(away.x, away.y);
  await expect.poll(() => busy(page), { message: "the second skip ends the replay" }).toBe("false");
});

// Regression (shell-things verify r1; App.tsx since the shell's first build): a right press during the foe's turn armed
// the swallow of a click that never came, and the swallow took the player's next click, on END TURN once the turn was over.
test("a right click during the foe's turn leaves the next click its own: END TURN acts once the turn is over", async ({ page }) => {
  await opened(page, "hooks=1&motion=light&frozen=1");
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  await anyFight(page);
  test.skip((await moveOn(page)) === null, "no control moves the fight on here");
  const away = await skipPoint(page);
  await foeTurn(page);
  await page.mouse.click(away.x, away.y, { button: "right" });
  await page.waitForTimeout(150);
  await page.keyboard.press("Escape");
  // The turn plays out on the clock, with no press.
  await page.evaluate(async () => {
    const y = (window as unknown as Win).__yard;
    for (let n = 0; n < 300 && !y.idle(); n++) await y.clock.advance(100);
  });
  await expect.poll(() => busy(page)).toBe("false");
  const end = await moveOn(page);
  test.skip(end === null, "the fight is over after one turn here");
  const was = await revision(page);
  await page.mouse.move(end!.x, end!.y);
  await page.mouse.click(end!.x, end!.y);
  await page.evaluate(() => (window as unknown as Win).__yard.clock.advance(100));
  await expect.poll(() => revision(page), { timeout: ACT_MS, message: "the click on END TURN acts" }).toBeGreaterThan(was);
});

/** A hand card with a target whose words hold a term (the aim fixture's Strike: "Deal 6 damage."): its word's centre, and the foe's. */
async function aimFight(page: Page) {
  return fightWhere(page, () => {
    const yard = (window as unknown as Win).__yard;
    // The cards a legal play drags to a place of its own, not the open table.
    const aimed = yard.legal().flatMap((l) => {
      const g = yard.gesture(l.key);
      return g?.kind === "drag" && !g.to.includes("stage") ? [...document.querySelectorAll(g.from)] : [];
    });
    for (const w of document.querySelectorAll<HTMLElement>('[data-card-zone="hand"] [data-term]')) {
      const card = w.closest<HTMLElement>("[data-card]")!;
      if (card.closest('[data-control="aim"]') === null || !aimed.some((c) => c.contains(card) || card.contains(c))) continue;
      const r = w.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      if (document.elementFromPoint(x, y)?.closest("[data-term]") !== w) continue;
      return { x, y, uid: card.getAttribute("data-card-uid")! };
    }
    return null;
  }).catch(() => null);
}

/** The centre of a place the hand card `uid` can be played on, by the game's own gesture for it. */
const foe = (page: Page, uid: string) =>
  page.evaluate((uid) => {
    const y = (window as unknown as Win).__yard;
    const parts = (g: Gesture | null): readonly Gesture[] => (g === null ? [] : g.kind === "steps" ? g.steps.flatMap(parts) : [g]);
    const to = y.legal().flatMap((l) => parts(y.gesture(l.key))).flatMap((g) => (g.kind === "drag" && document.querySelector(g.from)?.getAttribute("data-card-uid") === uid ? [g.to] : []))[0];
    const el = to === undefined ? null : document.querySelector(to);
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, uid);

const inHand = (page: Page, uid: string) => page.locator(`[data-card-zone="hand"][data-card-uid="${uid}"]`).count();

test("a hand card is picked up by a click on a word in its text and played on a foe by a click (LN503)", async ({ page }) => {
  await opened(page);
  const w = await aimFight(page);
  test.skip(w === null, "no hand card with a target says a term here (the aim fixture's does)");
  await page.mouse.click(w!.x, w!.y);
  // Picked up, not to the wiki: a word inside a thing that acts takes no click (rule 6).
  await expect.poll(() => page.locator(`[data-card-uid="${w!.uid}"][data-selected="true"]`).count()).toBe(1);
  expect(await wikiPage(page)).toBeNull();
  const f = await foe(page, w!.uid);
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
  const f = (await foe(page, w!.uid))!;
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
