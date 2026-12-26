// A game on a phone, played from its title by a finger alone (LN472: "I want to play them on my phone"), for a game whose client
// has the phone form (loops/client.ts `phoneRun`), at the first size of the phone grid. The runs are the play plan's
// (loops/play-plan.ts), each action made by the game's own gesture for it: a tap for a click, a finger drawn from a card to
// its target, and no key, ever. Every page kind is reached, and every page between fights the map offers (`aside`), each
// drawn for a phone. The same run by the mouse is `yard playable`'s.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import type { ShellHooks } from "../../src/page.ts";
import { begin, perform, still, tapOn } from "../drive.ts";
import type { PhoneRead } from "../phone.ts";
import { collectPhone } from "../phone.ts";
import type { Finger } from "./finger.ts";
import { ACT_MS, finger } from "./finger.ts";
import { proveBehind } from "./behind-proof.ts";
import type { Plan } from "./plan.ts";
import { derivePlan } from "./plan.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page plays no run");

/** The first phone size held on its side, at a phone's pixel ratio. */
const [W, H] = PHONE_GRID[0];
test.use({ viewport: { width: W, height: H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });

const LIVE_PAGE = "index.html?hooks=1&motion=off";
/** The page kinds every run that passes a fight and ends goes through. */
const KINDS = ["title", "fight", "reward", "run", "ending"] as const;

const kind = (page: Page) => page.evaluate(() => document.body.getAttribute("data-page-kind"));
const legal = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.legal().map((l) => l.key));
const errors = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.errors());

/**
 * The presses and keys the page has had, counted in the page from its first script on, across every load: a pointer
 * pressed by its type (a touch's, a mouse's, a pen's) and every key pressed. A finger alone gives touches and no key.
 */
type Inputs = { touch: number; mouse: number; pen: number; keys: number };

async function counted(page: Page): Promise<Inputs> {
  const inputs: Inputs = { touch: 0, mouse: 0, pen: 0, keys: 0 };
  await page.exposeFunction("__yardInput", (k: keyof Inputs) => void (inputs[k] += 1));
  await page.addInitScript(() => {
    const send = (window as unknown as { __yardInput(k: string): void }).__yardInput;
    addEventListener("pointerdown", (e) => send(e.pointerType === "touch" ? "touch" : e.pointerType === "pen" ? "pen" : "mouse"), true);
    addEventListener("keydown", () => send("keys"), true);
  });
  return inputs;
}

async function open(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/** Where the page is: its kind, what is over it, the introduction's screen, the game's revision. */
const place = (page: Page): Promise<string> =>
  page.evaluate(() => [document.body.getAttribute("data-page-kind"), document.body.getAttribute("data-page-over"), document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen"), (window as unknown as Win).__yard.revision()].join("#"));

/**
 * A tap that moves the page on, and the wait for it: a touch's click comes when the browser has read the gesture,
 * after the finger lifts, so the page is read again only once it has moved (its kind, its panel, its screen or the
 * game's revision). Throws when it does not move.
 */
async function tapOnward(page: Page, f: Finger, sel: string, nth = 0): Promise<void> {
  const was = await place(page);
  await tapOn(page, f, sel, nth);
  await page
    .waitForFunction((was) => [document.body.getAttribute("data-page-kind"), document.body.getAttribute("data-page-over"), document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen"), (window as unknown as Win).__yard.revision()].join("#") !== was, was, { timeout: ACT_MS })
    .catch(() => {
      throw new Error(`a tap on ${sel} did not move the page on in ${ACT_MS / 1000} s`);
    });
  await still(page);
}

/** A panel drawn over the page and pressed to go on (the introduction, a card between acts): tapped past, its last control. */
async function pastPanels(page: Page, f: Finger): Promise<void> {
  for (let i = 0; i < 8; i++) {
    const over = await page.evaluate(() => document.body.getAttribute("data-page-over"));
    if (over === null || over.startsWith("drawer:")) return;
    const on = "[data-move-on]:not([disabled]):not([data-action-key])";
    if ((await page.locator(on).count()) === 0) {
      // A last picture may ask for an act of the run in place of a way on: that is the run's own first step, left for its player.
      if ((await page.locator("[data-move-on][data-action-key]:not([disabled])").count()) > 0) return;
      throw new Error(`a panel (${over}) is over the page with no control a finger presses to go on`);
    }
    // The panel is drawn after the page it stands over: its own control is the last that moves on.
    await tapOnward(page, f, on, -1);
  }
}

/** The phone read of the page now: its form, its asks, its scroll. */
const phoneRead = (page: Page): Promise<PhoneRead> => page.evaluate(collectPhone);

/** The page drawn for a phone: the phone form, no ask over it, nothing to scroll sideways. */
async function fitsPhone(page: Page, where: string): Promise<void> {
  const r = await phoneRead(page);
  expect({ form: r.form, asks: r.asks.filter((a) => a.shown).map((a) => a.ask), sideways: r.scroll.w > r.window.w + 1 }, `${where}: drawn for a phone held on its side`).toEqual({ form: "phone", asks: [], sideways: false });
}

/** The pages between fights a step of the map can lead to (a shop or another service, a rest), by their kind. */
const BETWEEN = ["service", "rest"] as const;

/** Each legal action now and the kind of page it leads to (the hooks' `ahead`). */
const aheadOf = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.ahead().map((a) => ({ key: a.key, page: a.page })));

/**
 * A step aside on the map (the brief's whole run by touch: "a map step, a shop, a reward, an event"): where the map
 * offers a page between fights that no listed run has reached by touch yet and the planned step does not take, the
 * page's storage is kept, that step is taken by its gesture, the page there is held to the phone and one of its own
 * actions made by touch (one that stays on it where it has one), then the storage is put back, the page opened again
 * and CONTINUE tapped, so the planned run goes on where it was. Every kind of page the map offered is kept in
 * `offered`, for the run to be held to reaching it.
 */
async function aside(page: Page, f: Finger, url: string, run: Plan["runs"][number], planned: string, seen: Set<string>, offered: Set<string>, saw: () => Promise<string>): Promise<void> {
  const ahead = await aheadOf(page);
  const plannedTo = ahead.find((a) => a.key === planned)?.page;
  for (const want of BETWEEN) {
    const to = ahead.find((a) => a.page === want);
    if (to === undefined) continue;
    offered.add(want);
    if (seen.has(want) || plannedTo === want) continue;
    const before = await legal(page);
    const kept = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)]))));
    await perform(page, to.key, { kind: "touch", finger: f });
    await still(page);
    await pastPanels(page, f);
    expect(await saw(), `seed ${run.seed}: the map's step ${to.key}, aside, leads to a ${want} page`).toBe(want);
    const here = await aheadOf(page);
    const act = here.find((a) => a.page === want) ?? here[0];
    if (act !== undefined) {
      await perform(page, act.key, { kind: "touch", finger: f });
      await still(page);
    }
    // Back where the run was: its storage put back, the page opened again, CONTINUE.
    await page.evaluate((kept) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(JSON.parse(kept) as Record<string, string>)) localStorage.setItem(k, v);
    }, kept);
    await open(page, url);
    await tapOnward(page, f, '[data-control="continue"]');
    await pastPanels(page, f);
    expect([await kind(page), await legal(page)], `seed ${run.seed}: back on the map after the step aside to a ${want} page`).toEqual(["run", before]);
  }
}

/**
 * One listed run, from the title to its ending, by a finger alone; the page kinds it reached, in order. */
async function playRun(page: Page, f: Finger, run: Plan["runs"][number], seen: Set<string>, offered: Set<string>): Promise<string[]> {
  const reached: string[] = [];
  const saw = async (): Promise<string> => {
    const k = (await kind(page)) ?? "title";
    if (!reached.includes(k)) {
      reached.push(k);
      if (!seen.has(k)) await fitsPhone(page, `seed ${run.seed}, the first ${k} page`);
    }
    seen.add(k);
    return k;
  };
  const url = `${LIVE_PAGE}&seed=${run.seed}`;
  await open(page, url);
  expect(await saw()).toBe("title");
  await begin(page, { press: (at) => tapOn(page, f, at), saw });
  await pastPanels(page, f);

  let n = 0;
  for (let step = 0; step < run.keys.length + 50; step++) {
    await still(page);
    await pastPanels(page, f);
    const k = await saw();
    expect(await errors(page), `seed ${run.seed}: ${k}, action ${n}`).toEqual([]);
    if (k === "ending") return reached;
    const keys = await legal(page);
    if (keys.length === 0) {
      // A page of the game's own with nothing to decide (a rest): its control that moves on.
      await tapOnward(page, f, "[data-move-on]:not([disabled])");
      continue;
    }
    const key = run.keys[n];
    if (key === undefined) throw new Error(`seed ${run.seed}: the run's ${run.keys.length} actions are taken and the page is on a ${k} page, not an ending`);
    expect(keys, `seed ${run.seed}, action ${n + 1}: the page offers ${key}, which the engine alone took there`).toContain(key);
    if (k === "run") await aside(page, f, url, run, key, seen, offered, saw);
    await perform(page, key, { kind: "touch", finger: f });
    n++;
  }
  throw new Error(`seed ${run.seed}: no ending within ${run.keys.length + 50} steps`);
}

test("runs played on a phone from the title by a finger alone: every page kind, no mouse, no key", async ({ page, browserName }) => {
  test.setTimeout(1_200_000);
  const inputs = await counted(page), plan = derivePlan(process.env["YARD_GAME"]!), f = await finger(page, browserName);
  expect(plan.runs.length, `no seed of ${plan.tried.length} wins its first fight and ends: ${plan.rule}`).toBeGreaterThan(0);
  const seen = new Set<string>(), offered = new Set<string>(), played: string[] = [];
  for (const [i, run] of plan.runs.entries()) {
    if (KINDS.every((k) => seen.has(k))) break;
    if (i > 0) await page.evaluate(() => localStorage.clear());
    played.push(`seed ${run.seed}: ${(await playRun(page, f, run, seen, offered)).join(" ")}`);
  }
  for (const k of [...KINDS, ...offered]) expect([...seen], `no run reached a ${k} page by touch, in ${played.join("; ")}`).toContain(k);
  expect(inputs, "a finger alone").toEqual({ touch: expect.any(Number) as unknown as number, mouse: 0, pen: 0, keys: 0 });
});

// LN539, the owner on a shop's removal: "should only show your deck when you click and should allow you to back out".
test("an action behind a click is opened, backed out of with nothing changed, opened again and taken, on each page kind that has one", async ({ page, browserName }) => {
  test.setTimeout(900_000);
  await open(page, LIVE_PAGE);
  const proved = await proveBehind(page, { kind: "touch", finger: await finger(page, browserName) });
  test.skip(proved.length === 0, `no frame of ${process.env["YARD_GAME"]} has an action whose control stands behind a click`);
});
