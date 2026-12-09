// A visitor's session on the local production site, by mouse, with no test hooks and no address switches. The moves
// are the e2e player's (yard/packages/client/e2e/policy.ts: sim's greedy bot), read off the game's own save in the
// page's localStorage after each move; every move is made by mouse (or the keys a person presses) on the real
// controls. Front door -> shelf -> Play -> New run -> Regular; two fights played out; back to the title and a new run
// on Hard, which abandons the first; the Hard run's first fight. Prints every run log request and writes sent.json and screenshots to $OUT (default: a folder in the system temp dir).
//
//   SITE=http://127.0.0.1:8130 node yard/notes/site-check-tools/visitor.ts   (after scripts/roguelike/local-site.sh up)
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { Action, GameState } from "../../packages/core/src/index.ts";
import { gameForRun, observe } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
import { GREEDY, Player } from "../../packages/client/e2e/policy.ts";

const require = createRequire(new URL("../../packages/client/package.json", import.meta.url));
const { chromium } = require("@playwright/test") as typeof import("@playwright/test");
type Page = import("@playwright/test").Page;

const SITE = process.env["SITE"] ?? "http://127.0.0.1:8130";
const OUT = `${process.env["OUT"] ?? `${(await import("node:os")).tmpdir()}/yard-site-visitor`}/`;
(await import("node:fs")).mkdirSync(OUT, { recursive: true });

const sent: unknown[] = [];
const moves: string[] = [];
const errors: string[] = [];

const sel = (key: string): string => `[data-action-key="${key.replace(/["\\]/g, "\\$&")}"]`;

async function saveState(page: Page): Promise<GameState | null> {
  const raw = await page.evaluate(() => localStorage.getItem("yard.noir.save"));
  if (raw === null) return null;
  return (JSON.parse(raw) as { state: GameState }).state;
}

async function until(fn: () => Promise<boolean>, ms: number, what: string): Promise<void> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await fn()) return;
    await new Promise((d) => setTimeout(d, 100));
  }
  throw new Error(`timed out waiting for ${what}`);
}

async function visible(page: Page, css: string): Promise<boolean> {
  return (await page.locator(css).count()) > 0;
}

async function pressKey(page: Page, key: string): Promise<void> {
  const enabled = page.locator(`${sel(key)}:not([disabled])`);
  await until(async () => (await enabled.count()) === 1, 15_000, `one enabled control for ${key}`);
  await enabled.click({ timeout: 15_000 });
}

/** The client's controls for one action, as a person presses them (the e2e driver's moves, e2e/drive.ts). */
async function perform(page: Page, key: string, action: Action): Promise<void> {
  // A scene over the screen (a case's opening words) goes with a click or Escape.
  for (let i = 0; i < 20 && (await page.locator("body").getAttribute("data-screen")) === "intro"; i++) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
  }
  switch (action.t) {
    case "play": {
      if (!(await visible(page, sel(key)))) {
        if ((await page.locator(`[data-card-uid="${action.card}"][data-selected="true"]`).count()) === 0) {
          await page.mouse.move(0, 0);
          await page.locator(`[data-select="${action.card}"]`).click({ position: { x: 12, y: 60 }, timeout: 15_000 });
        }
      }
      if (!(await visible(page, sel(key)))) await page.locator(`[data-aim="${action.card}"]`).click({ timeout: 15_000 });
      await pressKey(page, key);
      return;
    }
    case "endTurn": {
      for (const uid of action.spend) {
        if ((await page.locator(`[data-staged="true"][data-card-uid="${uid}"]`).count()) > 0) continue;
        await page.locator(`[data-spend="${uid}"]`).first().click({ timeout: 15_000 });
      }
      if (action.optionalFirst) await page.locator("[data-control=optional-first]").click();
      if (await visible(page, `${sel(key)}[data-arms]`)) await pressKey(page, key);
      await pressKey(page, key);
      return;
    }
    case "scryPlace":
      // DONE as laid out is Enter; the bot's order is the one shown when it keeps the window as drawn.
      if (!(await visible(page, `${sel(key)}:not([disabled])`))) {
        // Each card the bot lets go: tap it, then the tray.
        for (const uid of await page.$$eval("[data-scry-card]", (es) => es.map((e) => e.getAttribute("data-scry-card")))) {
          if (action.window.map(String).includes(uid ?? "")) continue;
          await page.locator(`[data-scry-card="${uid}"] > div`).last().click({ timeout: 10_000 });
          await page.locator("[data-scry-tray]").click({ timeout: 10_000 });
          await page.waitForTimeout(200);
        }
      }
      if (await visible(page, `${sel(key)}:not([disabled])`)) await pressKey(page, key);
      else {
        moves.push(`  scry: ${key} not reached by taps; DONE as shown`);
        await page.keyboard.press("Enter");
      }
      return;
    case "removeCard": {
      await page.locator("[data-open=remove]").click();
      await page.locator(`[data-region=remove-dialog] [data-card-uid="${action.card}"]`).click();
      await pressKey(page, key);
      return;
    }
    case "follow":
    case "offDuty":
    case "walkBeat": {
      const at = action.t === "offDuty" ? `[data-ask-off="${action.what}"]` : null;
      for (let i = 0; i < 4 && !(await visible(page, `${sel(key)}:not([disabled])`)) && !(at !== null && (await visible(page, `[data-region=office]:not(:has([data-region=case-file])) ${at}, [data-region=map] ${at}`))); i++) {
        if (await visible(page, "[data-region=office]:not(:has([data-region=case-file]))")) await page.keyboard.press(action.t === "follow" ? "f" : action.t === "offDuty" ? "m" : "Escape");
        else await page.keyboard.press("Escape");
        await page.waitForTimeout(500);
      }
      if (at !== null && !(await visible(page, `${sel(key)}:not([disabled])`))) {
        if (await visible(page, "[data-region=passage]")) await page.keyboard.press("Escape");
        await page.locator(at).first().click();
      }
      await pressKey(page, key);
      return;
    }
    default:
      await pressKey(page, key);
  }
}

/** Plays by the bot until `fights` fights have ended (a reward or the run's end), or the run is over. */
async function play(page: Page, fights: number, label: string): Promise<{ fights: number; view: string }> {
  let state = await saveState(page);
  if (state === null) throw new Error("no save after the run started");
  const player = new Player(gameForRun(noir, state.run), GREEDY);
  let ended = 0;
  let lastView = "";
  for (let i = 0; i < 2000; i++) {
    const game = gameForRun(noir, state.run);
    const obs = observe(game, state);
    const view = obs.screen.view;
    if ((view === "reward" || view === "over") && view !== lastView) ended++;
    lastView = view;
    if (ended >= fights || view === "over") return { fights: ended, view };
    const { key, action } = player.next(state, obs);
    const before = JSON.stringify(state);
    moves.push(`${label} ${view}: ${key}`);
    let tries = 0;
    for (;;) {
      try {
        await perform(page, key, action);
        await until(async () => JSON.stringify(await saveState(page)) !== before, 15_000, `the save to move after ${key}`);
        break;
      } catch (e) {
        if (++tries >= 3) throw e;
        moves.push(`  retry ${key}: ${(e as Error).message.split("\n")[0]}`);
        await page.keyboard.press("Escape");
        await page.waitForTimeout(800);
      }
    }
    state = (await saveState(page))!;
  }
  throw new Error("2000 moves without the fights ending");
}

const browser = await chromium.launch({ channel: "chromium" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("requestfinished", (r) => {
  if (!r.url().endsWith("/runlog")) return;
  void r.response().then(async (res) => {
    let body: { runId?: string; chunk?: number; lines?: { t: string; n?: number }[] } = {};
    try {
      body = JSON.parse(r.postData() ?? "{}");
    } catch {}
    const kinds = (body.lines ?? []).map((l) => (l.t === "act" ? `${l.n}` : l.t));
    const e = { status: res?.status(), runId: body.runId, chunk: body.chunk, lines: kinds.length, first: kinds[0], last: kinds[kinds.length - 1], answer: await res?.text().catch(() => "") };
    sent.push(e);
    console.log(`  runlog ${e.status} ${e.runId} chunk ${e.chunk}: ${e.lines} lines ${e.first}..${e.last} -> ${e.answer}`);
  });
});
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(`page: ${e.message}`));

try {
  await page.goto(`${SITE}/`);
  await page.getByRole("link", { name: /Roguelike/ }).first().click();
  await page.waitForURL(/\/roguelike$/);
  await page.getByTestId("shelf-four-dollars-play").click();
  await page.waitForURL(/\/roguelike\/four-dollars\//);
  await page.locator('[data-control="new-run"]').click();
  console.log(`notice: ${JSON.stringify(await page.locator('[data-region="record-notice"]').allInnerTexts())}`);
  await page.locator('[data-control="regular"]').click();
  await until(async () => (await saveState(page)) !== null, 20_000, "the run's save");
  const reg = await play(page, 2, "regular");
  console.log(`Regular: ${reg.fights} fights ended; on ${reg.view}`);
  await page.screenshot({ path: `${OUT}w1-regular-after-two.png` });

  // A person leaves for the title (the game's address again) and starts on Hard: the Regular run is abandoned.
  await page.goto(`${SITE}/roguelike/four-dollars/`);
  await page.locator('[data-control="new-run"]').click();
  console.log(`notice the second time: ${(await page.locator('[data-region="record-notice"]').count()) === 0 ? "gone" : "shown"}`);
  await page.locator('[data-control="hard"]').click();
  await until(async () => (await saveState(page))?.run.difficulty === "hard", 20_000, "the Hard run's save");
  const hard = await play(page, 1, "hard");
  console.log(`Hard: ${hard.fights} fight ended; on ${hard.view}`);
  await page.screenshot({ path: `${OUT}w2-hard.png` });
  await page.waitForTimeout(3000);
  // The visitor closes the tab.
  await page.close({ runBeforeUnload: true });
  await new Promise((d) => setTimeout(d, 2000));
} catch (e) {
  console.log(`FAILED: ${(e as Error).message.split("\n")[0]}`);
  await page.screenshot({ path: `${OUT}w-failed.png` }).catch(() => undefined);
} finally {
  writeFileSync(`${OUT}sent.json`, JSON.stringify({ sent, moves, errors }, null, 1));
  console.log(`moves: ${moves.length}; last: ${moves.slice(-4).join(" / ")}`);
  console.log(`console errors: ${errors.length} ${JSON.stringify(errors.slice(0, 5))}`);
  await browser.close();
}
