// One page gives way to the next in the browser itself (src/app/turn.ts; test/turn.test.ts holds its rules on stand-ins):
// the page that goes is seen going over the one that comes, and the one that comes takes a press meanwhile. A browser that
// draws a page as a picture lets no press through to it, and both engines did that to the page that comes as well at first
// (2026-12-23), so a quick player's press would have been lost. The turn is slowed by the page's own sheet, as a game's may. Why each of these
// is kept: test/KEEP.md.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { LATEST_MS } from "../../src/app/turn.ts";
import type { ShellHooks } from "../../src/page.ts";
import { FIRST_PRESS } from "../drive.ts";
import type { Point } from "./finger.ts";
import { finger, tap } from "./finger.ts";

type Win = { __yard: ShellHooks };

/** The game on its title, at rest. */
async function title(page: Page): Promise<void> {
  await page.goto("index.html?hooks=1");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  test.skip(await page.evaluate(() => typeof document.startViewTransition !== "function"), "this browser has no such thing, and cuts");
}

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no pages to turn");

test("the page that goes is seen over the one that comes, which takes a press at once", async ({ page, browserName }) => {
  await title(page);
  await page.addStyleTag({ content: ":root { --turn-ms: 4000ms !important; }" });
  const f = await finger(page, browserName);
  const now = () =>
    page.evaluate(() => {
      const root = document.documentElement;
      const { turnFrom, turnTo } = root.dataset;
      // How far the page that goes has got on its way, whichever way that is: a fade, or what the game's sheet makes of it,
      // for the whole page or for the parts of it that go by themselves (the one that goes longest).
      const long = (a: Animation) => Number(a.effect!.getComputedTiming().endTime);
      const goes = document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition-old(")).sort((a, b) => long(b) - long(a))[0];
      return { kind: document.body.getAttribute("data-page-kind"), turn: turnFrom === undefined ? null : `${turnFrom} > ${turnTo}`, gone: goes === undefined ? null : (goes.effect!.getComputedTiming().progress ?? 0), idle: (window as unknown as Win).__yard.idle() };
    });
  const press = async (what: string) => {
    let at = { x: 0, y: 0 };
    // A page may bring its controls in from past the screen's edge: one is pressed as soon as it is in sight.
    const inSight = async () => {
      const b = (await page.locator(what).first().boundingBox())!;
      at = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      return at.y > 0 && at.y < page.viewportSize()!.height;
    };
    await expect.poll(inSight, { intervals: [50] }).toBe(true);
    await tap(f, at);
  };
  /** What stands on the page that came, which a press on it changes. */
  const stands = () => page.evaluate(() => [document.body.getAttribute("data-page-kind"), document.body.getAttribute("data-page-over"), document.querySelectorAll("[data-region=intro]").length, document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen"), document.querySelectorAll("[data-setting]").length].join());
  await press(FIRST_PRESS);
  await expect.poll(async () => (await now()).turn).toMatch(/^title > ./);
  await expect.poll(async () => ((n) => n.kind !== "title" && (n.gone ?? 0) > 0.05)(await now())).toBe(true);
  const half = await now();
  expect(half.gone, "the page that goes is still seen").toBeLessThan(1);
  expect(half.idle, "a page that turns is not at rest").toBe(false);
  const came = await stands();
  // The way on from a new-run page, from the introduction a run opens with, or the settings on its first page.
  for (const way of ['[data-control="start"]', '[data-region="intro"] [data-move-on]', '[data-control="settings"]']) {
    if ((await page.locator(way).count()) === 0) continue;
    await press(way);
    break;
  }
  await expect.poll(stands, { message: "the page that came took the press", timeout: 20_000 }).not.toBe(came);
  await expect.poll(async () => ((n) => n.turn === null && n.idle)(await now()), { timeout: 30_000, message: "the turn is over" }).toBe(true);
});

// Regression (the end of a fight in one game, filmed 2026-12-23): WebKit counted the fade from before the page that came was
// drawn, so a page whose first frame took as long as its turn cut to it.
test("the page that goes fades whole over one that is slow to draw", async ({ page }) => {
  await title(page);
  const left = await page.evaluate(async (first) => {
    const root = document.documentElement;
    const frame = () => new Promise((then) => requestAnimationFrame(then));
    const long = (a: Animation) => Number(a.effect!.getComputedTiming().endTime);
    const fade = () => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition-old(")).sort((a, b) => long(b) - long(a))[0];
    root.style.setProperty("--turn-ms", "300ms", "important");
    document.querySelector<HTMLElement>(first)!.click();
    while (document.body.getAttribute("data-page-kind") === "title") await frame();
    const until = performance.now() + 500;
    while (performance.now() < until);
    // What is left of it on the first frames that are seen, at the most: on a slow machine it can be over by the third.
    let most = 0;
    for (let i = 0; i < 3; i++) {
      await frame();
      most = Math.max(most, 300 - Number(fade()?.currentTime ?? 300));
    }
    return most;
  }, FIRST_PRESS);
  expect(left, "ms of the fade still to come").toBeGreaterThan(150);
});

// Regression (a game's walk from its title into its first fight, seen 2026-12-23): what a turn moves is held until the page
// is on the glass, and what had been cancelled meanwhile was started anew, so a page slid once more after its turn.
test("what a turn moves on the page that comes leaves the page that goes alone, and stays over once its rule has gone", async ({ page }) => {
  await title(page);
  const saw = await page.evaluate(async (first) => {
    const root = document.documentElement;
    const frame = () => new Promise((then) => requestAnimationFrame(then));
    const sheet = document.head.appendChild(document.createElement("style"));
    sheet.textContent = '@keyframes comes { from { translate: 0 24px } } html[data-turn-from="title"] [data-region="app"] { animation: comes 300ms both }';
    const comes = () => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "comes");
    const kind = () => document.body.getAttribute("data-page-kind");
    document.querySelector<HTMLElement>(first)!.click();
    const goes = { from: root.dataset["goesFrom"], to: root.dataset["goesTo"], turn: root.dataset["turnFrom"] ?? null, kind: kind(), comes: comes().length };
    // Held until the page is on the glass, and its rule gone before it is let go.
    while (comes()[0]?.playState !== "paused") await frame();
    const held = { goes: root.dataset["goesFrom"] ?? null, turn: root.dataset["turnFrom"], kind: kind(), comes: comes().length };
    sheet.remove();
    const gone = comes().length;
    for (let i = 0; i < 4; i++) await frame();
    return { goes, held, gone, after: comes().length };
  }, FIRST_PRESS);
  expect(saw.goes, "the page that goes is not moved").toMatchObject({ from: "title", turn: null, kind: "title", comes: 0 });
  expect(saw.held, "the page that comes is").toMatchObject({ goes: null, turn: "title", comes: 1 });
  expect(saw.held.kind).not.toBe("title");
  expect(saw.gone, "its rule taken away").toBe(0);
  expect(saw.after, "and it does not begin again").toBe(0);
});

// Regression (the opening of a fight, filmed on a loaded machine, 2026-12-27): the browser took more than a second over its picture, the next
// page came without it, and both names of the page that goes still stood there. A game that draws nothing more on that one had drawn nothing
// on this one either: its fight stood in the dark until the first card.
test("a page that comes before the browser has its picture comes under no name of the one that goes", async ({ page, browserName }) => {
  await page.addInitScript(() => {
    if (typeof document.startViewTransition !== "function") return;
    const never = new Promise<undefined>(() => {});
    document.startViewTransition = (() => ({ updateCallbackDone: never, ready: never, finished: never, skipTransition: () => {} })) as unknown as typeof document.startViewTransition;
  });
  await title(page);
  const { x, y, width, height } = (await page.locator(FIRST_PRESS).first().boundingBox())!;
  await tap(await finger(page, browserName), { x: x + width / 2, y: y + height / 2 });
  await expect.poll(() => page.evaluate(() => document.body.getAttribute("data-page-kind")), { timeout: 20_000 }).not.toBe("title");
  expect(await page.evaluate(() => [...document.documentElement.attributes].map((a) => a.name).filter((n) => n.startsWith("data-goes")))).toEqual([]);
});

// A press made while the page that goes is still on the glass (src/ui/kept-press.ts). Asked by a game's lead, 2026-12-23:
// a quick player's press on START, made before the page with START on it was there, was lost. The browser is held from
// taking its picture, which is when that page stands there, until the presses are made; the page that comes is the game's own: its introduction, or the
// new-run page of one that still has it.
test("a press made while the page turns is a press of the page that comes, and the second of two quick ones is not", async ({ page, browserName }) => {
  await page.addInitScript(() => {
    // Every title here is a new browser's, with no run to ask about.
    if (location.protocol.startsWith("http")) localStorage.clear();
    if (typeof document.startViewTransition !== "function") return;
    const begin = document.startViewTransition.bind(document) as (change: () => void) => ViewTransition;
    document.startViewTransition = ((change: () => void) => {
      const t = ((window as unknown as { held?: Promise<void> }).held ?? Promise.resolve()).then(() => begin(change));
      const part = (name: "updateCallbackDone" | "ready" | "finished") => t.then((x) => x[name]);
      return { updateCallbackDone: part("updateCallbackDone"), ready: part("ready"), finished: part("finished"), skipTransition: () => void t.then((x) => x.skipTransition()) };
    }) as typeof document.startViewTransition;
  });
  const kind = () => page.evaluate(() => document.body.getAttribute("data-page-kind"));
  const middle = async (what: string) => ((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 }))((await page.locator(what).first().boundingBox())!);
  /** What a press on the page that comes changes. */
  const stands = () => page.evaluate(() => [document.body.getAttribute("data-page-kind"), document.querySelectorAll("[data-region=intro]").length, document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen")].join());
  await title(page);
  const f = await finger(page, browserName);
  const goes = await middle(FIRST_PRESS);
  await tap(f, goes);
  await expect.poll(kind).not.toBe("title");
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  const on = page.locator('[data-control="start"], [data-region="intro"] [data-move-on]');
  test.skip((await on.count()) === 0, "the page that comes has no way on that a quick player knows");
  const came = await stands(), start = await middle('[data-control="start"], [data-region="intro"] [data-move-on]');
  await title(page);
  test.skip(Math.hypot(start.x - goes.x, start.y - goes.y) <= 24, "START comes to stand where the press that turns the page is made");
  // What stands there on the title is put out of sight, or the press would be that control's.
  const bare = () =>
    page.evaluate((p) => {
      const sheet = document.head.appendChild(document.createElement("style"));
      for (let on: Element | null | undefined; (on = document.elementFromPoint(p.x, p.y)?.closest("button, a[href], [role=button], [data-action-key]")) != null; ) {
        const name = on.getAttribute("data-control");
        if (name === null || sheet.textContent.includes(name)) throw new Error(`a control with no name of its own at START's place: ${on.outerHTML.slice(0, 80)}`);
        sheet.textContent += `body[data-page-kind="title"] [data-control="${name}"] { visibility: hidden }`;
      }
    }, start);
  type Held = { held: Promise<void>; letGo: () => void };
  const hold = () => page.evaluate(() => void ((w) => (w.held = new Promise((go) => (w.letGo = go))))(window as unknown as Held));
  const letGo = () => page.evaluate(() => (window as unknown as Held).letGo());
  /** Both presses, on the page that goes: it waits a second for the next one, and then it cuts (app/turn.ts). */
  const both = async (second: Point) => {
    await hold();
    const from = Date.now();
    await tap(f, goes);
    await tap(f, second);
    test.skip(Date.now() - from > LATEST_MS, "two taps take longer on this machine than the page waits for the next one");
  };
  await both({ x: goes.x + 6, y: goes.y + 4 });
  expect(await kind()).toBe("title");
  await letGo();
  await expect.poll(kind).not.toBe("title");
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  expect(await stands(), "the second of two").toBe(came);
  await title(page);
  await bare();
  await both(start);
  expect(await kind(), "made on the page that goes").toBe("title");
  await letGo();
  await expect.poll(async () => ((now) => !now.startsWith("title") && now !== came)(await stands()), { message: "the way on has it", timeout: 20_000 }).toBe(true);
});
