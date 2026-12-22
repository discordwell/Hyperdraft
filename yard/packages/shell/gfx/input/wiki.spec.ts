// The game's wiki in the game, by the mouse and the keys (ui/Words.tsx, wiki/Panel.tsx; the YARD kit's design 2.2 to
// 2.4), on a fight of the game served, for a game that gives its terms (skipped for one that gives none). The owner,
// 2026-12-19: "if I hover over them it pulls up a popout and if I click on the keyword it opens up the wiki page for
// that mechanic": a term rested on opens its popout, its name and short; a click opens its page over the fight. The page
// closes by Escape and its close mark back to the same moment (the same observation, no step taken), with the
// keyboard's focus where it was. The Rules control opens it from the keys, each term a button there. The ask box
// answers with no model (the served page is not the site's). Opened during a drag, the card springs back and nothing is
// dropped; opened during the foe's turn, the replay plays on under it.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point, Win } from "./finger.ts";
import { SUBPATH } from "../serve.ts";
import { ACT_MS, fightWhere, moveOn, opened, openTip, revision } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

// A fight on the 3D stage takes 10 to 20 s to load without a graphics card, and a test may try three before one fits.
test.beforeEach(() => test.setTimeout(150_000));

type Term = Point & { readonly id: string; readonly name: string; readonly card: string | null };

/**
 * A term in sight on the fight, not in a control's label, at its centre; a hand card's first when there is one. A card may
 * stand whole in its own control (ui/hand/): its words count, and a click on one is the card's.
 */
const termInSight = (): Term | null => {
  const LABEL = "button, a[href], input, select, textarea, summary, label";
  const inLabel = (el: HTMLElement): boolean => {
    const control = el.closest(LABEL);
    const card = el.closest("[data-card]");
    return control !== null && (card === null || !control.contains(card));
  };
  const all = [...document.querySelectorAll<HTMLElement>("[data-term]")].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("[data-term]") === el && !inLabel(el) && el.closest("[data-region=wiki]") === null;
  });
  const el = all.find((e) => e.closest('[data-card-zone="hand"]') !== null) ?? all[0];
  if (el === undefined) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, id: el.getAttribute("data-term")!, name: el.getAttribute("data-tip") ?? "", card: el.closest("[data-card]")?.getAttribute("data-card") ?? null };
};

/** What the player sees now and how many steps the page has taken: equal before and after a look at the wiki. */
const moment = (page: Page) => page.evaluate(() => ({ here: (window as unknown as Win).__yard.here(), revision: (window as unknown as Win).__yard.revision() }));

const wikiPage = (page: Page) => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page]")?.getAttribute("data-wiki-page") ?? null);

async function termFight(page: Page, query?: string): Promise<Term> {
  await opened(page, query);
  const t = await fightWhere(page, termInSight).catch(() => null);
  test.skip(t === null, "the game gives no terms, or draws none on its fights");
  return t!;
}

/**
 * Opens a term's page by the mouse: a click on it, where it stands in nothing that acts; in a card (a hand card), whose
 * click and right click are the card's (the kit's GRAMMAR.md rule 6, LN503, LN528), a right click holds the card's
 * explanation and a click on the term there opens its page (rules 2 and 4).
 */
async function clickToPage(page: Page, t: Term): Promise<void> {
  if (t.card === null) {
    await page.mouse.click(t.x, t.y);
    return;
  }
  await page.mouse.click(t.x, t.y, { button: "right" });
  await expect.poll(() => page.evaluate(() => document.querySelector('#yard-tip[data-pinned="true"] [data-explain-card]') !== null), { message: "a right click on a term in a card holds the card's explanation" }).toBe(true);
  // The first in sight: a skin may leave out the card's own sentence, where the card stands drawn beside it.
  const word = await page.evaluate((id) => {
    const r = [...document.querySelectorAll(`#yard-tip[data-pinned="true"] [data-in-page="t:${id}"]`)].find((e) => e.getClientRects().length > 0)!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, t.id);
  await page.mouse.click(word.x, word.y);
}

test("a term rested on opens its popout, its name and short; a click opens its page over the fight, which closes to the same moment", async ({ page }) => {
  const t = await termFight(page);
  const before = await moment(page);
  await page.mouse.move(t.x - 3, t.y);
  await page.mouse.move(t.x, t.y);
  await expect.poll(() => openTip(page)).toBe(t.name);
  const line = await page.evaluate(() => document.getElementById("yard-tip")?.textContent ?? "");
  expect(line.length).toBeGreaterThan(t.name.length);
  if (t.card !== null) {
    // A click on a term in a card is the card's: no page opens over it (rule 6). Regression (LN503, the owner,
    // 2026-12-19): a click on a word in a hand card opened the word's page and took the card's click.
    await page.mouse.click(t.x, t.y);
    await page.waitForTimeout(300);
    expect(await wikiPage(page)).toBeNull();
    expect(await moment(page)).toEqual(before);
  }
  await clickToPage(page, t);
  await expect.poll(() => wikiPage(page)).toBe(`t:${t.id}`);
  // Over the page, inside the app's box; the card it was in took no click.
  const inside = await page.evaluate(() => {
    const a = document.querySelector("[data-region=app]")!.getBoundingClientRect();
    const w = document.querySelector("[data-region=wiki] [role=dialog]")!.getBoundingClientRect();
    return w.left >= a.left - 1 && w.right <= a.right + 1 && w.top >= a.top - 1 && w.bottom <= a.bottom + 1;
  });
  expect(inside).toBe(true);
  expect(await moment(page)).toEqual(before);
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
  expect(await moment(page)).toEqual(before);
  // Closed by its mark too, again to the same moment.
  await page.mouse.move(t.x - 3, t.y);
  await clickToPage(page, t);
  await expect.poll(() => wikiPage(page)).toBe(`t:${t.id}`);
  await page.click("[data-region=wiki] [data-wiki-close]");
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
  expect(await moment(page)).toEqual(before);
});

/** A foe or a relic in sight on the fight that a click does nothing else to, at its centre. */
const thingInSight = (): (Point & { readonly id: string }) | null => {
  const ACTS = "button, a[href], [role=button], [data-card]";
  for (const el of document.querySelectorAll<HTMLElement>('[data-thing^="e:"], [data-thing^="r:"]')) {
    const r = el.getBoundingClientRect();
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (at !== null && at.closest("[data-thing]") === el && at.closest(ACTS) === null) return { id: el.getAttribute("data-thing")!, x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return null;
};

// Regression (2026-12-21): the wiki file was read when an explanation was first held, so in a fresh session a click on a
// thing (a foe, a relic) opened nothing until then. The owner (LN496): "clicking should bring up the wiki".
test("the first click on a thing opens its page, with nothing held before it", async ({ page }) => {
  const reads = page.waitForResponse((r) => new URL(r.url()).pathname.endsWith("/wiki/ask.json"), { timeout: 15_000 }).catch(() => null);
  await opened(page);
  const thing = await fightWhere(page, thingInSight).catch(() => null);
  const read = await reads;
  if (read === null) test.skip(!(await page.evaluate(async () => (await fetch("wiki/ask.json")).ok)), "no wiki file stands beside the page");
  expect(read?.status(), "the wiki file is read with nothing held").toBe(200);
  const pages = ((await read!.json()) as { pages: { id: string }[] }).pages.map((p) => p.id);
  test.skip(thing === null || !pages.includes(thing.id), "no foe or relic with a page stands on its fights where a click does nothing else");
  await page.mouse.move(thing!.x - 2, thing!.y);
  await page.mouse.move(thing!.x, thing!.y);
  await page.mouse.click(thing!.x, thing!.y);
  await expect.poll(() => wikiPage(page)).toBe(thing!.id);
});

test("the Rules control opens the wiki from the keys: each term a button to its page, a way back, and the focus back on close", async ({ page }) => {
  await termFight(page);
  const before = await moment(page);
  await page.focus('[data-region=run-bar] [data-control="rules"]');
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page=index]") !== null)).toBe(true);
  // The page under the panel takes no key: Tab stays inside the panel.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.closest("[data-region=wiki]") !== null)).toBe(true);
  }
  const first = await page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page=index] [data-wiki-link]")!.getAttribute("data-wiki-link"));
  await page.focus(`[data-region=wiki] [data-wiki-page=index] [data-wiki-link="${first}"]`);
  await page.keyboard.press("Enter");
  await expect.poll(() => wikiPage(page)).toBe(first);
  await page.click("[data-region=wiki] [data-wiki-back]");
  await expect.poll(() => wikiPage(page)).toBe("index");
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-control") ?? document.activeElement?.outerHTML.slice(0, 120) ?? null)).toBe("rules");
  // Focus given back opens no tooltip over the page.
  expect(await openTip(page)).toBeNull();
  expect(await moment(page)).toEqual(before);
});

// Regression (2026-12-21): two games draw the run bar on their endings, and the page's own Rules control (ui/RunBar.tsx
// `PageRules`, for a page with no bar) stood over the bar's Rules and Settings controls. A game whose ending draws no
// bar is given one here, at the page's top.
test("an ending has one Rules control: the run bar's where it draws the bar, else the page's own", async ({ page }) => {
  await opened(page);
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.id.startsWith("ending")).map((f) => f.save!));
  test.skip(saves.length === 0, "the game has no scripted ending");
  const rules = () => page.evaluate(() => [...document.querySelectorAll('[data-control="rules"]')].filter((e) => e.checkVisibility()).map((e) => (e.closest("[data-region=run-bar]") === null ? "page" : "bar")));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    expect(await page.evaluate(() => document.body.getAttribute("data-page-kind"))).toBe("ending");
    const drawn = await page.evaluate(() => document.querySelector("[data-region=run-bar]") !== null);
    test.skip(!drawn && (await rules()).length === 0, "the game gives no terms");
    if (!drawn) {
      expect(await rules()).toEqual(["page"]);
      await page.evaluate(() => document.querySelector("[data-region=page-rules]")!.insertAdjacentHTML("beforebegin", '<div data-region="run-bar"><button data-control="rules">?</button></div>'));
    }
    expect(await rules()).toEqual(["bar"]);
    if (!drawn) await page.evaluate(() => document.querySelector("[data-region=run-bar]")!.remove());
  }
});

test("the ask box answers from the wiki with no model, in plain words, with the pages it rests on", async ({ page }) => {
  const t = await termFight(page);
  await page.mouse.move(t.x - 3, t.y);
  await clickToPage(page, t);
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-question]") !== null), { timeout: 10_000 }).toBe(true);
  await page.fill("[data-region=wiki] [data-wiki-question]", `how do I get ${t.name.toLowerCase()}`);
  await page.keyboard.press("Enter");
  const answer = page.locator("[data-region=wiki] [data-wiki-answer]");
  await expect(answer).toHaveAttribute("data-from", "wiki");
  await expect(answer.locator(`[data-wiki-link="t:${t.id}"]`)).toHaveCount(1);
  expect((await answer.textContent())!.length).toBeGreaterThan(10);
});

/** The wiki opened from the title at the game's words, its ask box and the first word listed. */
async function openedAtWords(page: Page) {
  await opened(page);
  await page.locator('[data-control="rules"]').filter({ visible: true }).first().click();
  const box = page.locator("[data-region=wiki] [data-wiki-question]");
  test.skip(!(await box.waitFor({ timeout: 15_000 }).then(() => true, () => false)), "no wiki file stands beside the page");
  const first = page.locator('[data-region=wiki] [data-wiki-page=index] [data-wiki-link^="t:"]').first();
  return { box, id: (await first.getAttribute("data-wiki-link"))!, word: (await first.locator(".kw").textContent())! };
}

// Regression (2026-12-22): an answer stood over every page opened after it, so on a phone a press on a page under an answer
// showed the same answer again, the page out of sight beneath it.
test("a page opened from an answer stands alone at the panel's top, and the way back leads to the answer", async ({ page }) => {
  const { box, word } = await openedAtWords(page);
  await box.fill(`how do I get ${word}`);
  await box.press("Enter");
  const answer = page.locator("[data-region=wiki] [data-wiki-answer]");
  await expect(answer).toHaveCount(1);
  expect(await wikiPage(page), "the answer stands alone").toBeNull();
  const said = (await answer.textContent())!;
  const link = answer.locator("[data-wiki-link]").first();
  const to = await link.getAttribute("data-wiki-link");
  await link.click();
  await expect.poll(() => wikiPage(page)).toBe(to);
  await expect(answer).toHaveCount(0);
  const under = await page.evaluate(() => document.querySelector("[data-region=wiki] [data-wiki-page]")!.getBoundingClientRect().top - document.querySelector("[data-region=wiki] [data-wiki-body]")!.getBoundingClientRect().top);
  expect(Math.abs(under), "the page's top is the panel's").toBeLessThan(2);
  await expect(box).toHaveValue("");
  await page.click("[data-region=wiki] [data-wiki-back]");
  await expect(answer).toHaveText(said);
  await expect(box).toHaveValue(`how do I get ${word}`);
  await page.click("[data-region=wiki] [data-wiki-back]");
  await expect.poll(() => wikiPage(page)).toBe("index");
});

test("a name typed lists the pages it may be of, each a press from its page, and the way back finds the list where it was left", async ({ page }) => {
  const { box, id, word } = await openedAtWords(page);
  const body = page.locator("[data-region=wiki] [data-wiki-body]");
  await box.fill(word.slice(0, 3));
  const typed = page.locator("[data-region=wiki] [data-wiki-typed]");
  await expect(typed.locator(`[data-wiki-link="${id}"]`)).toHaveCount(1);
  await typed.locator(`[data-wiki-link="${id}"]`).click();
  await expect.poll(() => wikiPage(page)).toBe(id);
  await expect(typed).toHaveCount(0);
  await expect(box).toHaveValue("");
  await page.click("[data-region=wiki] [data-wiki-back]");
  const last = page.locator('[data-region=wiki] [data-wiki-page=index] [data-wiki-link^="t:"]').last();
  await last.scrollIntoViewIfNeeded();
  const left = await body.evaluate((b) => b.scrollTop);
  await last.click();
  await expect.poll(() => wikiPage(page)).not.toBe("index");
  expect(await body.evaluate((b) => b.scrollTop), "a page opens at its top").toBe(0);
  await page.click("[data-region=wiki] [data-wiki-back]");
  await expect.poll(() => body.evaluate((b) => b.scrollTop)).toBe(left);
});

// The page at an address like the site's (`/roguelike/<id>/`), where the ask endpoint stands beside it (wiki/ask.ts).
// Regression (2026-12-21): the model's answer to "What is Loud?" took the place of the wiki's own, its meaning lost.
test.describe("on the site's page", () => {
  const HOSTED = "/roguelike/x/";
  test.use({ baseURL: async ({ baseURL }, use) => use(baseURL!.replace(SUBPATH, HOSTED)) });

  /** The game at that address with a model that answers `answer`: the questions it was asked, and the panel open on its ask box. */
  async function hosted(page: Page, answer: string, held: boolean) {
    const asked: string[] = [];
    await page.route(`**${HOSTED}**`, async (r) => {
      const url = r.request().url();
      if (new URL(url).pathname === `${HOSTED}ask`) {
        asked.push((r.request().postDataJSON() as { q: string }).q);
        await r.fulfill({ json: { ok: true, answer, pages: [], held, from: "model" } });
      } else await r.fulfill({ response: await r.fetch({ url: url.replace(HOSTED, SUBPATH) }) });
    });
    const t = await termFight(page);
    await page.focus('[data-region=run-bar] [data-control="rules"]');
    await page.keyboard.press("Enter");
    return { t, asked, box: page.locator("[data-region=wiki] [data-wiki-question]"), answer: page.locator("[data-region=wiki] [data-wiki-answer]") };
  }

  // Regression (2026-12-21): "Why did the monster hit harder after it got out?" opened with the page that says why, and the
  // model, which had been sent other pages, put "I can only answer questions about ..." in its place.
  test("a model that finds no answer in the wiki leaves the page the question names, and says so where it names none", async ({ page }) => {
    const none = "The wiki does not cover that.";
    const { t, asked, box, answer } = await hosted(page, none, false);
    await box.fill(`why did ${t.name} go away?`);
    await box.press("Enter");
    await expect(answer.locator(`[data-wiki-link="t:${t.id}"]`)).toHaveCount(1);
    await expect.poll(() => asked.length).toBe(1);
    await page.waitForTimeout(300);
    await expect(answer).toHaveAttribute("data-from", "wiki");
    await box.fill("zyx wvu?");
    await box.press("Enter");
    await expect(answer).toHaveAttribute("data-from", "model");
    await expect(answer).toContainText(none);
  });

  test("what a term is goes to no model, its name over its page's words; any other question does", async ({ page }) => {
    const { t, asked, box, answer } = await hosted(page, "Words of the model.", true);
    await box.fill(`how do I get ${t.name}?`);
    await box.press("Enter");
    await expect(answer).toHaveAttribute("data-from", "model");
    await expect(answer.locator("[data-wiki-meaning]")).toHaveCount(0);
    expect(asked).toEqual([`how do I get ${t.name}?`]);
    await box.fill(`What is ${t.name}?`);
    await box.press("Enter");
    await expect(answer.locator("[data-wiki-meaning]")).toHaveText(t.name);
    await expect(answer).toHaveAttribute("data-from", "wiki");
    await expect(answer.locator(`[data-wiki-link="t:${t.id}"]`)).toHaveCount(1);
    // A call would have gone out with the answer; its reply would have taken the answer's place by now.
    await page.waitForTimeout(300);
    await expect(answer).toHaveAttribute("data-from", "wiki");
    expect(asked).toHaveLength(1);
  });
});

test("opened during a drag, the card springs back and nothing is dropped", async ({ page }) => {
  const t = await termFight(page);
  test.skip(t.card === null, "no term stands on a hand card");
  const card = await page.evaluate((name) => {
    const el = document.querySelector<HTMLElement>(`[data-card-zone="hand"][data-card="${CSS.escape(name)}"]`)!;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + 12 };
  }, t.card!);
  const before = await moment(page);
  await page.mouse.move(card.x, card.y);
  await page.mouse.down();
  await page.mouse.move(card.x, card.y - 40, { steps: 4 });
  await page.mouse.move(card.x, card.y - 120, { steps: 6 });
  await page.focus('[data-region=run-bar] [data-control="rules"]');
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") !== null)).toBe(true);
  // The drop lands on nothing: the panel is over the page, and the drag was taken away.
  const slot = await page.evaluate(() => {
    const el = document.querySelector("[data-drop]");
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  if (slot !== null) await page.mouse.move(slot.x, slot.y, { steps: 6 });
  await page.mouse.up();
  await page.keyboard.press("Escape");
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  expect(await moment(page)).toEqual(before);
});

test("opened during the foe's turn, the replay plays on under it and nothing is skipped or pressed", async ({ page }) => {
  await termFight(page, "hooks=1");
  const end = await moveOn(page);
  test.skip(end === null, "no control moves the fight on here");
  const was = await revision(page);
  await page.mouse.click(end!.x, end!.y);
  await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(was);
  const busy = await page.evaluate(() => document.body.getAttribute("data-busy"));
  await page.focus('[data-region=run-bar] [data-control="rules"]');
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") !== null)).toBe(true);
  const during = await moment(page);
  // A click inside the panel is the panel's, never a skip of the replay.
  await page.click("[data-region=wiki] [role=dialog] h2");
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  expect(await page.evaluate(() => document.querySelector("[data-region=wiki]") !== null)).toBe(true);
  expect((await moment(page)).revision).toBe(during.revision);
  await page.keyboard.press("Escape");
  expect(busy === "true" || busy === "false").toBe(true);
  expect((await moment(page)).revision).toBe(during.revision);
});

/** Whether the page is playing a replay (page.ts `data-busy`). */
const busy = (page: Page) => page.evaluate(() => document.body.getAttribute("data-busy"));

/** A point on the app's page away from the Rules control and the run bar: a press there during a replay is a skip. */
const skipPoint = (): Point => {
  const a = document.querySelector("[data-region=app]")!.getBoundingClientRect();
  return { x: a.left + a.width * 0.3, y: a.top + a.height * 0.45 };
};

// Regression (shell-wiki verify, round 1): the Rules control clicked during the foe's replay skipped the replay and
// opened nothing, as any press on the page does then; only the keys reached the wiki mid-replay.
// Regression (shell-wiki verify, round 2): this spec read the page's busy flag 100 ms after the click, and under load the
// replay (about 600 ms) had ended by itself by then. Time is held now (`frozen=1`: the page's clock moves only when
// told), so the replay ends only by skips (store.ts `skip`: the first plays the rest faster, which a held clock does
// not move; the second ends it), and a skip by the Rules control is seen however slow the machine is.
test("the Rules control clicked during the foe's turn opens the wiki, and the replay is not skipped by it", async ({ page }) => {
  await termFight(page, "hooks=1&motion=light&frozen=1");
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  const end = await moveOn(page);
  test.skip(end === null, "no control moves the fight on here");
  const rules = await page.evaluate(() => {
    const r = document.querySelector('[data-region=run-bar] [data-control="rules"]')!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  const away = await page.evaluate(skipPoint);
  await page.mouse.click(end!.x, end!.y);
  await expect.poll(() => busy(page), { timeout: ACT_MS }).toBe("true");
  await page.mouse.click(rules.x, rules.y);
  await expect.poll(() => wikiPage(page)).toBe("index");
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-region=wiki]") === null)).toBe(true);
  // One skip: had the Rules control's click been a skip too, this one would end the replay.
  await page.mouse.click(away.x, away.y);
  await page.waitForTimeout(400);
  expect(await busy(page), "one skip, the Rules control's click none").toBe("true");
  await page.mouse.click(away.x, away.y);
  await expect.poll(() => busy(page), { message: "the second skip ends the replay" }).toBe("false");
});
