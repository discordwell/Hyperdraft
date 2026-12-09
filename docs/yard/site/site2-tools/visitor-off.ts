// A visitor's session on the local production site that switches RECORD RUNS off mid-run and on again (the site2 check,
// docs/yard/site/CHECK2.md 1). No test hooks and no address switches: every move is a mouse click or a key a person
// presses on the real controls; the moves are the e2e player's (yard/packages/client/e2e/policy.ts, sim's greedy bot),
// read off the game's own save in the page's localStorage. From yard/notes/site-check-tools/visitor.ts.
//
//   Front door -> shelf -> Play -> NEW RUN (the notice) -> Regular: run A.
//   A: a fight played out (recorded); Menu -> RECORD RUNS OFF; a fight (off); Menu -> RECORD RUNS ON; a fight.
//   Title -> NEW RUN (the notice gone?) -> Hard: run B, which abandons A. B: a fight.
//   Title -> Settings -> RECORD RUNS OFF -> NEW RUN -> Regular: run D, started while off, which abandons B. D: a fight.
//   Title -> Settings -> RECORD RUNS ON -> NEW RUN -> Regular: run C, which abandons D. C: a fight; the tab is closed.
//
// Prints every run log POST (run id, chunk, first..last line, answer), each run's id and how many actions it took at
// each switch, and every localStorage key the page kept; writes them to $OUT/visit.json with screenshots.
//
//   SITE=http://127.0.0.1:8130 OUT=<dir> node docs/yard/site/site2-tools/visitor-off.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import type { Action, GameState } from "../../../../yard/packages/core/src/index.ts";
import { gameForRun, observe, parseSpendPayload } from "../../../../yard/packages/core/src/index.ts";
import { noir } from "../../../../yard/packages/content-noir/src/index.ts";
import { GREEDY, Player } from "../../../../yard/packages/client/e2e/policy.ts";

const require = createRequire(new URL("../../../../yard/packages/client/package.json", import.meta.url));
const { chromium } = require("@playwright/test") as typeof import("@playwright/test");
type Page = import("@playwright/test").Page;

const SITE = process.env["SITE"] ?? "http://127.0.0.1:8130";
const OUT = `${process.env["OUT"] ?? `${tmpdir()}/yard-site2-visitor`}/`;
mkdirSync(OUT, { recursive: true });

type Sent = { status: number | undefined; runId: string | undefined; chunk: number | undefined; lines: number; first: string | undefined; last: string | undefined; answer: string | undefined };
const sent: Sent[] = [];
const moves: string[] = [];
const errors: string[] = [];
const seen: Record<string, unknown> = {};
const runs: Record<string, { runId: string | null; marks: string[] }> = {};

const sel = (key: string): string => `[data-action-key="${key.replace(/["\\]/g, "\\$&")}"]`;

type Saved = { state: GameState; journal: unknown[]; rec?: unknown };
async function saved(page: Page): Promise<Saved | null> {
  const raw = await page.evaluate(() => localStorage.getItem("yard.noir.save"));
  return raw === null ? null : (JSON.parse(raw) as Saved);
}
const saveState = async (page: Page): Promise<GameState | null> => (await saved(page))?.state ?? null;

/** The run's id and record as the save holds them: the record's header names the run; "off" when it is not recorded. */
async function recordOf(page: Page): Promise<{ runId: string | null; rec: string; actions: number; sentLines: number | null }> {
  const s = await saved(page);
  if (s === null) return { runId: null, rec: "no save", actions: 0, sentLines: null };
  const r = s.rec as { lines?: { t: string; runId?: string }[]; sent?: number } | "off" | undefined;
  const actions = s.journal.length;
  if (r === "off") return { runId: null, rec: "off", actions, sentLines: null };
  if (r === undefined) return { runId: null, rec: "none", actions, sentLines: null };
  const head = r.lines?.find((l) => l.t === "head");
  return { runId: head?.runId ?? null, rec: "on", actions, sentLines: r.sent ?? null };
}

async function until(fn: () => Promise<boolean>, ms: number, what: string): Promise<void> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await fn()) return;
    await new Promise((d) => setTimeout(d, 100));
  }
  throw new Error(`timed out waiting for ${what}`);
}

const visible = async (page: Page, css: string): Promise<boolean> => (await page.locator(css).count()) > 0;

async function pressKey(page: Page, key: string): Promise<void> {
  const enabled = page.locator(`${sel(key)}:not([disabled])`);
  await until(async () => (await enabled.count()) === 1, 15_000, `one enabled control for ${key}`);
  await enabled.click({ timeout: 15_000 });
}

/** The client's controls for one action, as a person presses them (the e2e driver's moves, e2e/drive.ts). */
async function perform(page: Page, key: string, action: Action): Promise<void> {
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
      const sp = parseSpendPayload(action.payload)!;
      for (const uid of sp.spend) {
        if ((await page.locator(`[data-staged="true"][data-card-uid="${uid}"]`).count()) > 0) continue;
        await page.locator(`[data-spend="${uid}"]`).first().click({ timeout: 15_000 });
      }
      if (sp.optionalFirst) await page.locator("[data-control=optional-first]").click();
      if (await visible(page, `${sel(key)}[data-arms]`)) await pressKey(page, key);
      await pressKey(page, key);
      return;
    }
    case "scryPlace":
      if (!(await visible(page, `${sel(key)}:not([disabled])`))) {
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
  // A fight ends when a reward (or the run's end) comes after another screen: one already showing does not count.
  let lastView = observe(gameForRun(noir, state.run), state).screen.view;
  for (let i = 0; i < 2000; i++) {
    const game = gameForRun(noir, state.run);
    const obs = observe(game, state);
    const view = obs.screen.view;
    if ((view === "reward" || view === "over") && view !== lastView) ended++;
    lastView = view;
    if (ended >= fights || view === "over") return { fights: ended, view };
    let { key, action } = player.next(state, obs);
    // A day off at Study or the Fence is taken by its first purchase in a look; this visitor rests instead.
    if (action.t === "offDuty" && action.what !== "rest") {
      const rest = obs.legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest");
      if (rest !== undefined) ({ key, action } = rest);
    }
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

/** RECORD RUNS set as a person sets it: the Menu (mid-run) or Settings (on the title), the switch, then Escape. */
async function record(page: Page, on: boolean, from: "run" | "title"): Promise<string> {
  await page.waitForTimeout(2000);
  const want = page.locator(`[data-setting="record-${on ? "on" : "off"}"]`);
  for (let i = 0; ; i++) {
    if (from === "run") await page.getByRole("button", { name: "Menu" }).click();
    else await page.locator('[data-control="settings"]').click();
    try {
      await want.waitFor({ state: "visible", timeout: 5000 });
      break;
    } catch (e) {
      const body = await page.locator("body").evaluate((b) => [...b.attributes].map((a) => `${a.name}=${a.value}`).join(" "));
      const drawers = await page.locator("[data-drawer], [role=dialog]").evaluateAll((es) => es.map((x) => x.outerHTML.slice(0, 120)));
      console.log(`  the Menu opened no RECORD RUNS (try ${i + 1}): body ${body}; drawers ${JSON.stringify(drawers)}`);
      await page.screenshot({ path: `${OUT}menu-try-${i + 1}.png` });
      if (i >= 2) throw e;
      await page.waitForTimeout(1500);
    }
  }
  await want.click();
  const note = await page.locator('[data-setting="record-on"]').evaluate((e) => (e.closest("fieldset") as HTMLElement | null)?.innerText ?? "");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  return note.replace(/\s+/g, " ").trim();
}

async function mark(page: Page, run: string, what: string): Promise<void> {
  const r = await recordOf(page);
  runs[run] ??= { runId: null, marks: [] };
  if (r.runId !== null) runs[run]!.runId = r.runId;
  const line = `${what}: ${r.actions} actions; record ${r.rec}${r.sentLines === null ? "" : `, ${r.sentLines} lines handed out`}`;
  runs[run]!.marks.push(line);
  console.log(`${run} ${line}`);
}

async function newRun(page: Page, difficulty: "regular" | "hard"): Promise<string> {
  await page.goto(`${SITE}/roguelike/four-dollars/`);
  await page.locator('[data-control="new-run"]').click();
  const notice = (await page.locator('[data-region="record-notice"]').allInnerTexts()).join(" ").trim();
  const screen = (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
  await page.locator(`[data-control="${difficulty}"]`).click();
  await until(async () => (await saveState(page))?.run.difficulty === difficulty && (await saved(page))!.journal.length === 0, 20_000, `the ${difficulty} run's save`);
  return notice === "" ? `(no notice) ${screen.slice(0, 300)}` : notice;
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
    const e: Sent = { status: res?.status(), runId: body.runId, chunk: body.chunk, lines: kinds.length, first: kinds[0], last: kinds[kinds.length - 1], answer: await res?.text().catch(() => "") };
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
  seen["door"] = (await page.getByRole("link", { name: /Roguelike/ }).first().innerText()).replace(/\s+/g, " ").trim();
  console.log(`front door plate: ${seen["door"]}`);
  await page.getByRole("link", { name: /Roguelike/ }).first().click();
  await page.waitForURL(/\/roguelike$/);
  await page.locator('[data-testid="shelf-four-dollars-play"]').waitFor();
  seen["shelf"] = (await page.locator("main").innerText()).replace(/\s+/g, " ").trim();
  console.log(`shelf: ${seen["shelf"]}`);
  await page.screenshot({ path: `${OUT}v0-shelf.png`, fullPage: true });
  await page.getByTestId("shelf-four-dollars-play").click();
  await page.waitForURL(/\/roguelike\/four-dollars\//);
  seen["title"] = (await page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 300);
  await page.locator('[data-control="new-run"]').click();
  seen["newRun"] = (await page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 600);
  seen["notice"] = (await page.locator('[data-region="record-notice"]').allInnerTexts()).join(" ").trim();
  console.log(`new-run screen: ${seen["newRun"]}`);
  console.log(`notice: ${seen["notice"]}`);
  await page.screenshot({ path: `${OUT}v1-new-run.png` });
  await page.locator('[data-control="regular"]').click();
  await until(async () => (await saveState(page)) !== null, 20_000, "the run's save");

  // Run A.
  await mark(page, "A", "started");
  await play(page, 1, "A");
  await mark(page, "A", "a fight played, RECORD RUNS on");
  if (process.env["PROBE_MENU"] === "1") {
    // The Menu on the reward screen, clicked as a person clicks it: is a drawer there after each click, and when?
    await page.waitForTimeout(3000);
    for (let i = 1; i <= 3; i++) {
      const before = await page.evaluate(() => `${document.activeElement?.tagName} ${document.activeElement?.getAttribute("aria-label") ?? ""} ${document.activeElement?.getAttribute("data-offer") ?? ""}`);
      await page.getByRole("button", { name: "Menu" }).click();
      const samples: number[] = [];
      for (const ms of [0, 50, 200, 1000]) {
        await page.waitForTimeout(ms);
        samples.push(await page.locator("[role=dialog]").count());
      }
      console.log(`PROBE click ${i}: focus before ${before}; dialogs after 0/50/250/1250 ms: ${samples.join(",")}`);
      await page.waitForTimeout(1000);
    }
    throw new Error("probe done");
  }
  seen["noteOff"] = await record(page, false, "run");
  console.log(`Settings, RECORD RUNS: ${seen["noteOff"]}`);
  await page.screenshot({ path: `${OUT}v2-after-off.png` });
  await mark(page, "A", "switched OFF");
  await play(page, 1, "A-off");
  await mark(page, "A", "a fight played while off");
  await record(page, true, "run");
  await mark(page, "A", "switched ON again");
  await play(page, 1, "A-on");
  await mark(page, "A", "a fight played after on");

  // Run B: Hard, which abandons A.
  seen["noticeAgain"] = await newRun(page, "hard");
  console.log(`new-run screen the second time: ${seen["noticeAgain"]}`);
  await mark(page, "B", "started (Hard)");
  await play(page, 1, "B");
  await mark(page, "B", "a fight played");

  // Run D: started while RECORD RUNS is off (set on the title), which abandons B.
  await page.goto(`${SITE}/roguelike/four-dollars/`);
  await record(page, false, "title");
  await newRun(page, "regular");
  await mark(page, "D", "started while off");
  await play(page, 1, "D");
  await mark(page, "D", "a fight played");

  // Run C: on again from the title, which abandons D. The tab is closed mid-run.
  await page.goto(`${SITE}/roguelike/four-dollars/`);
  await record(page, true, "title");
  await newRun(page, "regular");
  await mark(page, "C", "started");
  await play(page, 1, "C");
  await mark(page, "C", "a fight played");
  seen["keys"] = await page.evaluate(() => Object.keys(localStorage).sort());
  console.log(`localStorage keys: ${JSON.stringify(seen["keys"])}`);
  seen["outbox"] = await page.evaluate(() => localStorage.getItem("yard.noir.outbox"));
  await page.screenshot({ path: `${OUT}v3-run-c.png` });
  await page.waitForTimeout(2000);
  await page.close({ runBeforeUnload: true });
  await new Promise((d) => setTimeout(d, 3000));
} catch (e) {
  console.log(`FAILED: ${(e as Error).message.split("\n")[0]}`);
  await page.screenshot({ path: `${OUT}v-failed.png` }).catch(() => undefined);
} finally {
  writeFileSync(`${OUT}visit.json`, JSON.stringify({ seen, runs, sent, moves, errors }, null, 1));
  console.log(`runs: ${JSON.stringify(runs, null, 1)}`);
  console.log(`moves: ${moves.length}; console errors: ${errors.length} ${JSON.stringify(errors.slice(0, 5))}`);
  await browser.close();
}
