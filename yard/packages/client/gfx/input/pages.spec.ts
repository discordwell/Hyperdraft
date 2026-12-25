// Every page of a run asked the same two things, each as a player comes to it: gone on with from the page's own save, so
// UNDO stands on it. Nothing to press or to read lies under anything else, at any window; and the first press on a sign
// says what it is and leaves him where he is. The pages are the first of their kind in a few runs played in Node.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { newRun, seed as seedOf } from "@yard/core";
import { noir } from "@yard/content-noir";
import { SAVE_KEY } from "../../src/shared/session/keys.ts";
import { goBack, openFile, waitIdle } from "../../e2e/drive.ts";
import { comesBack } from "../../e2e/fidget.ts";
import { hooks } from "../../e2e/helpers.ts";
import { ByKeys, playOn } from "../../e2e/legs.ts";
import { liesOver } from "../../e2e/over.ts";
import { Saves } from "../../e2e/saves.ts";

// Eight long tests of many pages: a trace of them is larger than the site, and a machine with others at work on it is slow.
test.use({ trace: "off", actionTimeout: 30_000 });

const SIZES = [
  [1728, 934], [2560, 1440], [1920, 1080], [1600, 900], [1440, 900], [1440, 778], [1366, 768], [1280, 800], [1280, 720], [1200, 780], [1024, 768], [1024, 576], [932, 430], [844, 390], [750, 340], [667, 375],
] as const;

/** The sizes every page is asked at; at the others the first of each screen, for they differ in what stands on it and not in where. */
const ALWAYS = SIZES.filter(([w]) => w === 1728 || w === 1024 || w === 667);

/** Runs on Hard and how many of their actions: a whole act of the first, and the second for pays it never met. */
const RUNS = [{ seed: 5, actions: 157 }, { seed: 23, actions: 33 }];

/** What makes a page another one than those before it. */
function kindsOf(o: Observation): string[] {
  const s = o.screen;
  if (s.view === "board")
    return [
      ...s.leads.flatMap((l) => [`a job that pays ${l.pays.map((p) => [p.gold > 0 ? "money" : "", p.relic ? "a relic" : "", p.card ? "a card" : "", ...p.takes.map((t) => t.tier), p.owes === undefined ? "" : "a favor", p.mark === undefined ? "" : "by its end"].filter((x) => x !== "").join(" and ")).join(", or ")}`, ...(["job", "tip", "find", "harder", "ready", "joined"] as const).filter((k) => l[k] !== undefined).map((k) => `a job with its "${k}"`), ...(l.soured ? ["a soured job"] : [])]),
      ...(s.mustFollow === null ? [] : ["a day with one job to follow"]),
      ...(s.door === undefined ? [] : ["somebody at the glass"]),
      ...(s.caller === undefined ? [] : ["a caller"]),
    ];
  if (s.view === "reward") return [`a reward, ${s.choice.choice}${s.choice.choice !== "thing" && s.choice.draft !== undefined ? " draft" : ""}`];
  if (s.view === "encounter") return [`a fight, Act ${o.run.act}`, ...(s.pending === null ? [] : [`a fight, choosing ${s.pending.choice}`])];
  return s.view === "over" ? [] : [s.view];
}

type Stop = { readonly name: string; readonly save: string; readonly view: string; readonly first: boolean };

/** Where the pages are kept once played: the runner plays them as it lists the tests, and its workers read them. */
const KEPT = new URL("../out/pages.json", import.meta.url).pathname;

/** The pages, each with the save a player's own page would have written there. */
function played(): readonly Stop[] {
  const now = `${newRun(noir, { seed: seedOf(1), difficulty: "hard" }).contentHash} ${JSON.stringify(RUNS)}`;
  try {
    const kept = JSON.parse(readFileSync(KEPT, "utf8")) as { readonly content: string; readonly stops: readonly Stop[] };
    if (kept.content === now) return kept.stops;
  } catch {
    // Not played yet.
  }
  const seen = new Set<string>();
  const out: Stop[] = [];
  for (const { seed, actions } of RUNS) {
    const state = newRun(noir, { seed: seedOf(seed), difficulty: "hard" });
    const keys = playOn(state, actions);
    const saves = new Saves({ difficulty: "hard", seed, teller: null, keys, acts: [{ act: 1, at: 0, state }], result: "lost", last: { case: "none", day: 0 }, saw: [] }, 0);
    const copy = new ByKeys(state, keys);
    for (let n = 0; n < keys.length; n++) {
      const fresh = n === 0 ? [] : kindsOf(copy.obs()).filter((k) => !seen.has(k));
      if (fresh.length > 0) {
        for (const k of fresh) seen.add(k);
        const view = copy.obs().screen.view;
        out.push({ first: !out.some((s) => s.view === view), view, name: `${fresh.join(", ")} (hard:${seed}, action ${n})`, save: saves.before(n, copy.state) });
      }
      copy.apply(copy.next().action);
    }
  }
  mkdirSync(dirname(KEPT), { recursive: true });
  writeFileSync(KEPT, JSON.stringify({ content: now, stops: out }));
  return out;
}

const PAGES = played();

async function openAt(page: Page, stop: Stop): Promise<void> {
  await page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, stop.save] as const);
  await comesBack(page);
}

/** Everything this page opens where it stands, one after the other: a board's cards at what brought them and on the map (`most` at each), the case file. */
async function* opened(page: Page, stop: Stop, most = Infinity): AsyncGenerator<string> {
  if (stop.view !== "board" || (await page.locator("[data-region=caller]").count()) > 0) {
    yield "as it stands";
    // A ware of the shop and a card of Study is taken up before it is bought or made better.
    const ware = page.locator("[data-pick]:not([aria-disabled=true]), .ware:not(.offer-face)");
    if (stop.view === "encounter" || stop.view === "reward" || (await ware.count()) === 0) return;
    await ware.first().click({ timeout: 3000 }).catch(() => undefined);
    if ((await page.locator("[data-region=picked-up]").count()) > 0) yield "with one taken up";
    return goBack(page);
  }
  for (let i = 0; i < 4 && (await page.locator("[data-region=office]").count()) === 0; i++) {
    await goBack(page);
    await waitIdle(page);
  }
  yield "the office";
  yield* cards(page, "the office", "[data-arrival]", most);
  if ((await page.locator("[data-control=door]").count()) > 0) {
    await page.locator("[data-control=door]").click();
    yield "whoever stands at the door";
    await goBack(page);
  }
  await openFile(page);
  await waitIdle(page);
  yield "the case file";
  await goBack(page);
  await waitIdle(page);
  await hooks(page, (y) => y.place(["screen:map"]));
  // The district under the pointer says its name, wherever a pin stands.
  await page.mouse.move(1, 200);
  yield "the map";
  yield* cards(page, "the map", "[data-pin]", most);
}

/** The card of each job there, taken up at what stands for it. */
async function* cards(page: Page, where: string, at: string, most: number): AsyncGenerator<string> {
  const card = page.locator("[data-region=lead-pop]");
  for (let i = 0; i < Math.min(most, await page.locator(at).count()); i++) {
    const b = await page.locator(at).nth(i).boundingBox();
    if (b === null) continue;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    // Two that come to one place are both pressed (2026-12-24: the second of two calls lay over the first).
    await expect.soft(card, `${where}, a press on job ${i + 1}`).toHaveCount(1, { timeout: 3000 });
    if ((await card.count()) === 0) continue;
    yield `${where}, the card of ${await card.getAttribute("data-lead-pop")}`;
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
  }
}

/** What only says what it is: a sign, a chip, a word, no part of anything that is pressed for itself (a step, a hand card and what hangs between two, a foe: his panel opens). */
const SAYS = "[data-tip]:not(button, a, button *, a *, [role=button], [role=button] *, [data-tip-acts=true], [data-tip-acts=true] *, [data-hand-uid], [data-hand-uid] *, [data-enemy-hit], [data-enemy-uid] *, [data-pair-tie], [data-cuff-link])";

/** One of each such sign that lies open to a press, by its title and where to press it. */
const signsOf = (says: string): { readonly says: string; readonly x: number; readonly y: number }[] => {
  const seen = new Map<string, { says: string; x: number; y: number }>();
  for (const el of document.querySelectorAll(says)) {
    const r = el.getBoundingClientRect();
    const at = { says: el.getAttribute("data-tip")!, x: r.x + r.width / 2, y: r.y + r.height / 2 };
    if (!seen.has(at.says) && document.elementFromPoint(at.x, at.y)?.closest("[data-tip]") === el) seen.set(at.says, at);
  }
  return [...seen.values()];
};

/**
 * A click on each sign of the page as it stands, but for those in `asked`: whatever says nothing, for it opens its page of
 * the wiki (the owner, 2026-12-19: "clicking should bring up the wiki") or holds its words. The wild under the slots holds
 * them. Regression (a stranger, 2026-12-24): a click on that "+1" threw him out of the fight into the wiki.
 */
async function pressed(page: Page, asked: Set<string>): Promise<string[]> {
  const out: string[] = [];
  for (const sign of await page.evaluate(signsOf, SAYS)) {
    const kind = sign.says.replace(/\d+/g, "#");
    if (asked.has(kind)) continue;
    asked.add(kind);
    await page.mouse.move(sign.x, sign.y);
    await page.mouse.click(sign.x, sign.y);
    const [away, says] = await page.evaluate(() => [document.querySelector("[data-region=wiki]") !== null, document.querySelector("[data-explain][data-pinned], [data-region=inspect]") !== null] as const);
    if (away && /^\+\d+ wild$|for a wild$|from a wild$/.test(sign.says)) out.push(`a press on "${sign.says}" leaves for the wiki`);
    else if (!away && !says) out.push(`a press on "${sign.says}" says nothing`);
    for (let i = 0; i < 3 && (await page.locator("[data-region=wiki], [data-region=inspect], [data-explain][data-pinned]").count()) > 0; i++) await page.keyboard.press("Escape");
  }
  return out;
}

/** Hands that share the pages. */
const HANDS = [0, 1, 2, 3, 4, 5, 6, 7];

for (const hand of HANDS)
  test(`nothing lies under anything else at any window, and a press on a sign says what it is: pages ${hand + 1} of ${HANDS.length}`, async ({ page }) => {
    test.setTimeout(480_000);
    const asked = new Set<string>();
    await page.goto("index.html?hooks=1&sharp=0.4");
    await hooks(page, (y) => y.setSpeed("instant"));
    for (const stop of PAGES.filter((_, i) => i % HANDS.length === hand)) {
      await openAt(page, stop);
      const found: string[] = [];
      for (const [width, height] of stop.first ? SIZES : ALWAYS) {
        await page.setViewportSize({ width, height });
        await waitIdle(page);
        const always = ALWAYS.some(([w, h]) => w === width && h === height);
        for await (const what of opened(page, stop, always ? Infinity : 1)) {
          const wrong = await liesOver(page);
          if (width === 1728 && !what.includes("the card of") && what !== "with one taken up") wrong.push(...(await pressed(page, asked)));
          for (const w of wrong) found.push(`${what}, ${width}x${height}: ${w}`);
        }
      }
      expect.soft(found, stop.name).toEqual([]);
    }
  });

test("a press on what the wild under the slots says opens its page of the wiki", async ({ page }) => {
  await page.setViewportSize({ width: 1728, height: 934 });
  await page.goto("index.html?hooks=1&sharp=0.4");
  await hooks(page, (y) => y.setSpeed("instant"));
  await openAt(page, PAGES.find((s) => s.view === "encounter")!);
  await waitIdle(page);
  const sign = (await page.evaluate(signsOf, SAYS)).find((s) => s.says.endsWith("wild"))!;
  await page.mouse.move(sign.x, sign.y);
  await page.mouse.click(sign.x, sign.y);
  await page.locator("[data-explain][data-pinned] [data-tip-wiki]").click();
  await expect(page.locator("[data-region=wiki]")).toHaveCount(1);
});
