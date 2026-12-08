// The play copy played (BUILD.md V1's check: "the play copy is up on this machine with the retune's tunings listed, and
// one run on each has been played through its first fight and read back from its log"). For each variant the play page
// lists: open the page, follow the variant's link, start a run on NEW RUN, play it in the browser through its first
// fight and its first reward by pressing the real controls (the expert bot chooses each action from the save the page
// keeps; the presses are a player's: the hand, the aim, the spend, END TURN), photograph each screen, and close the
// page so its record goes. The page carries no test hooks, so it records as a player's page does.
//
//   node tools/play-server/first-fight.ts --url http://127.0.0.1:4884/ --shots <dir> [--hard] [--variant NAME]...
//
// Read the runs back with `pnpm sim:runlog <the server's --logs folder>`.

import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Action, Game, GameState } from "../../packages/core/src/index.ts";
import { gameForRun, legalAction, observe, parseSpendPayload, variantsOf } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
import { makeBot, publicModel } from "../../packages/sim/src/index.ts";

// The part of Playwright this uses, typed here: the play server's package has no browser of its own, so Playwright is
// the client's (packages/client's @playwright/test).
type Locator = { count(): Promise<number>; first(): Locator; click(o?: { readonly position?: { readonly x: number; readonly y: number } }): Promise<void> };
type Page = {
  goto(url: string): Promise<unknown>;
  locator(css: string): Locator;
  readonly mouse: { move(x: number, y: number): Promise<void> };
  readonly keyboard: { press(key: string): Promise<void> };
  waitForFunction(expr: string, arg?: unknown, o?: { readonly timeout?: number; readonly polling?: number }): Promise<unknown>;
  evaluate(expr: string): Promise<unknown>;
  screenshot(o: { readonly path: string }): Promise<unknown>;
  title(): Promise<string>;
  waitForSelector(css: string): Promise<unknown>;
  waitForTimeout(ms: number): Promise<void>;
  on(ev: "pageerror", fn: (e: Error) => void): void;
  on(ev: "console", fn: (m: { type(): string; text(): string }) => void): void;
  close(o?: { readonly runBeforeUnload?: boolean }): Promise<void>;
};
type Browser = { newContext(o: { readonly viewport: { readonly width: number; readonly height: number } }): Promise<{ newPage(): Promise<Page>; close(): Promise<void> }>; close(): Promise<void> };
const require = createRequire(fileURLToPath(new URL("../../packages/client/package.json", import.meta.url)));
const { chromium } = require("@playwright/test") as { readonly chromium: { launch(): Promise<Browser> } };

const SAVE_KEY = "yard.noir.save";
const sel = (key: string): string => `[data-action-key="${key.replace(/["\\]/g, "\\$&")}"]`;

type Args = { readonly url: string; readonly shots: string; readonly hard: boolean; readonly variants: readonly string[] };

function parseArgs(argv: readonly string[]): Args {
  let url = "http://127.0.0.1:4884/";
  let shots = "shots";
  let hard = false;
  const variants: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--hard") hard = true;
    else if (a === "--url") url = argv[++i] ?? url;
    else if (a === "--shots") shots = argv[++i] ?? shots;
    else if (a === "--variant") variants.push(argv[++i] ?? "");
    else throw new Error(`unknown argument ${a}; usage: first-fight.ts --url <play page> --shots <dir> [--hard] [--variant NAME]...`);
  }
  return { url, shots, hard, variants: variants.length > 0 ? variants : variantsOf(noir).map((v) => v.name) };
}

/** The page at rest: no replay, no inert window after one. */
async function idle(page: Page): Promise<void> {
  await page.waitForFunction(`document.body.dataset.busy === "false" && document.body.dataset.inert !== "true"`, undefined, { timeout: 30_000, polling: 25 });
}

async function saved(page: Page): Promise<GameState | null> {
  const raw = (await page.evaluate(`localStorage.getItem(${JSON.stringify(SAVE_KEY)})`)) as string | null;
  return raw === null ? null : (JSON.parse(raw) as { readonly state: GameState }).state;
}

const visible = async (page: Page, css: string): Promise<boolean> => (await page.locator(css).count()) > 0;

async function press(page: Page, css: string): Promise<boolean> {
  const c = page.locator(`${css}:not([disabled])`);
  if ((await c.count()) === 0) return false;
  await c.first().click();
  return true;
}

/** Presses the controls a player presses for `action` (the e2e driver's way, packages/client/e2e/drive.ts). */
async function perform(page: Page, key: string, action: Action): Promise<void> {
  switch (action.t) {
    case "play": {
      if (!(await visible(page, sel(key)))) {
        await page.mouse.move(0, 0);
        await page.locator(`[data-select="${action.card}"]`).click({ position: { x: 12, y: 60 } });
      }
      if (!(await visible(page, sel(key))) && (await visible(page, `[data-aim="${action.card}"]`))) await page.locator(`[data-aim="${action.card}"]`).click();
      if (!(await press(page, sel(key)))) throw new Error(`no control plays ${key}`);
      return;
    }
    case "endTurn": {
      const sp = parseSpendPayload(action.payload)!;
      for (const uid of sp.spend) {
        if ((await page.locator(`[data-staged="true"][data-card-uid="${uid}"]`).count()) > 0) continue;
        await page.locator(`[data-spend="${uid}"]`).first().click();
      }
      if (sp.optionalFirst) await page.locator("[data-control=optional-first]").click();
      if (await visible(page, `${sel(key)}[data-arms]`)) await press(page, sel(key));
      if (!(await press(page, sel(key)))) throw new Error(`no END TURN carries ${key}`);
      return;
    }
    case "scryPlace":
      // The panel's arrangement as drawn (any answer is legal): DONE.
      await page.keyboard.press("Enter");
      return;
    default:
      if (!(await press(page, sel(key)))) throw new Error(`no control carries ${key}`);
  }
}

async function shot(page: Page, dir: string, name: string): Promise<void> {
  await page.screenshot({ path: join(dir, `${name}.png`) });
}

/** One run under `variant`: through its first fight and its first reward. What it saw, for the notes. */
async function playOne(url: string, dir: string, variant: string, hard: boolean): Promise<string[]> {
  const log: string[] = [];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => void (m.type() === "error" && errors.push(m.text())));
  try {
    await page.goto(url);
    await shot(page, dir, `${variant}-0-play-page`);
    await page.locator(`a[data-variant="${variant}"]`).click();
    await page.waitForSelector("[data-control=new-run]");
    log.push(`title: ${await page.title()}`);
    await page.locator("[data-control=new-run]").click();
    await page.waitForSelector(`[data-variant="${variant}"][aria-checked="true"]`);
    await shot(page, dir, `${variant}-1-new-run`);
    await page.locator(`[data-control=${hard ? "hard" : "regular"}]`).click();
    const bot = makeBot(noir, { bot: "t2" });
    bot.reset();
    let shotFight = false;
    let rewards = 0;
    for (let n = 0; n < 400; n++) {
      // The run's opening panels and the case card: a key moves past them.
      if (await visible(page, "[data-region=prologue]")) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
        continue;
      }
      await idle(page);
      const state = await saved(page);
      if (state === null) throw new Error("no save");
      const game: Game = gameForRun(noir, state.run);
      const screen = (await page.evaluate(`document.body.dataset.screen ?? ""`)) as string;
      if (screen === "encounter" && !shotFight) {
        await shot(page, dir, `${variant}-2-first-fight`);
        log.push(`fight: ${state.screen.screen === "encounter" ? state.screen.enc.caseId : "?"}; the page's title: ${await page.title()}`);
        shotFight = true;
      }
      if (state.screen.screen === "reward") {
        if (rewards === 0) await shot(page, dir, `${variant}-3-first-reward`);
        rewards++;
      } else if (rewards > 0) {
        await shot(page, dir, `${variant}-4-after`);
        log.push(`after the first reward: ${state.screen.screen}, act ${state.run.act} day ${state.run.day}, HP ${state.run.hp}/${state.run.maxHp}`);
        break;
      }
      if (state.screen.screen === "over") {
        log.push(`the run ended in its first fight: ${JSON.stringify(state.screen)}`);
        break;
      }
      const key = bot.decide(observe(game, state), publicModel(game, state)).key;
      const legal = legalAction(game, state, key);
      if (legal === null) throw new Error(`the bot's ${key} is not legal`);
      await perform(page, key, legal.action);
      await page.waitForTimeout(60);
    }
    await page.close({ runBeforeUnload: true });
  } finally {
    log.push(`errors: ${errors.length === 0 ? "none" : errors.join(" | ")}`);
    await ctx.close();
    await browser.close();
  }
  return log;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = parseArgs(process.argv.slice(2));
  mkdirSync(a.shots, { recursive: true });
  for (const v of a.variants) {
    const log = await playOne(a.url, a.shots, v, a.hard);
    console.log(`${v}:\n  ${log.join("\n  ")}`);
  }
}
