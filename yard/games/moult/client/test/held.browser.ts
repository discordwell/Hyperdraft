// A press still down as the page changes under it, by a real mouse and a real finger. Regression (a player, 2026-12-23): a
// card dragged as the fight ended left half of the page after it in the browser's blue. On a card, on the table and on a
// foe's words it is pressed, moved and held while the last foe falls, and then: nothing is selected, no card is in the air,
// letting go takes nothing, and the page that came takes the very next press. A finger's long press brings no browser menu,
// and a field one writes in is still selected as anywhere. On the built page, from yard/:
//   node games/moult/client/test/held.browser.ts [--only mouse|touch] [--dist DIR] [--times N]

import { parseArgs } from "node:util";
import type { Page } from "@playwright/test";
import { createLog, legalActions, newRun, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import type { Finger, Point, Win } from "../../../../packages/shell/gfx/input/finger.ts";
import { finger, tap } from "../../../../packages/shell/gfx/input/finger.ts";
import { serve } from "../../../../packages/shell/gfx/serve.ts";
import { game } from "../../content/index.ts";

const { values: o } = parseArgs({ options: { only: { type: "string" }, times: { type: "string", default: "1" }, dist: { type: "string", default: new URL("../../../../packages/shell/dist/moult", import.meta.url).pathname } } });

/** A fight of one foe with a card in the hand that is the last blow, and another beside it. */
function lastBlow(): { readonly state: unknown; readonly key: string; readonly other: number } {
  for (const id of Object.keys(game.content.cases as object)) {
    const state = newRun(game, { seed: seed(1), difficulty: "regular" });
    startEncounter({ game, state, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
    if (state.screen.screen !== "encounter" || state.screen.enc.enemies.length !== 1) continue;
    state.screen.enc.enemies[0]!.hp = 1;
    for (const { key, action } of legalActions(game, state)) {
      const r = action.t === "play" ? step(game, state, action) : null;
      const other = action.t === "play" ? state.screen.enc.piles.hand.find((c) => c.uid !== action.card) : undefined;
      if (r?.ok === true && r.state.screen.screen === "reward" && other !== undefined) return { state, key, other: other.uid as unknown as number };
    }
  }
  throw new Error("no fight of one foe ends by one card");
}

let faults = 0;
const wants = (name: string, got: unknown, want: unknown): void => {
  if (JSON.stringify(got) === JSON.stringify(want)) return console.log("ok", name);
  faults++;
  console.log("FAULT", name, "got", JSON.stringify(got), "want", JSON.stringify(want));
};

const middle = (page: Page, at: string): Promise<Point> => page.evaluate((s) => {
  const r = document.querySelector(s)!.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}, at);
const kind = (page: Page): Promise<string | undefined> => page.evaluate(() => document.body.dataset["pageKind"]);
const revision = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Win).__yard.revision());
async function slide(f: Finger, a: Point, b: Point): Promise<void> {
  for (let i = 1; i <= 8; i++) await f.move({ x: a.x + ((b.x - a.x) * i) / 8, y: a.y + ((b.y - a.y) * i) / 8 });
}
const mouse = (page: Page): Finger => ({
  down: async (p) => { await page.mouse.move(p.x, p.y); await page.mouse.down(); },
  move: (p) => page.mouse.move(p.x, p.y),
  up: () => page.mouse.up(),
  cancel: () => page.mouse.up(),
  pinch: () => Promise.reject(new Error("a mouse has one point")),
});

const blow = lastBlow();
const site = await serve(0, o.dist);
// With no graphics card one frame of the stage takes seconds; without 3D the shell draws the figures flat (stage/fallback.tsx).
const browser = await launch(["--disable-3d-apis"]);
for (const by of ["mouse", "touch"] as const) {
  if (o.only !== undefined && o.only !== by) continue;
  const [width, height] = by === "mouse" ? [1728, 934] : [844, 390];
  const page = await (await browser.newContext({ viewport: { width, height }, ...(by === "touch" ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) })).newPage();
  page.setDefaultTimeout(180_000);
  page.on("pageerror", (e) => wants(`${by}: a page error`, e.message, null));
  await page.goto(`${site.url}index.html?hooks=1`);
  await page.waitForFunction(() => (window as unknown as Partial<Win>).__yard !== undefined);
  const f = by === "mouse" ? mouse(page) : await finger(page, "chromium");
  const far = { x: width - 40, y: height - 30 };
  for (let time = Number(o.times); time > 0; time--) for (const [from, at] of [["a card", `[data-hand-card="${blow.other}"]`], ["the table", '[data-region="stage"]'], ["a foe's words", '[data-plate-of^="e"]']] as const) {
    const said = `${by}, from ${from}`;
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), blow.state);
    const a = await middle(page, at), up = { x: a.x - width / 8, y: height * 0.3 };
    await f.down(a);
    await slide(f, a, up);
    if (from === "a card") wants(`${said}: it is in the air`, await page.locator("[data-drag-ghost]").count(), 1);
    await page.evaluate((k) => (window as unknown as Win).__yard.act(k), blow.key);
    await page.waitForFunction(() => document.body.dataset["pageKind"] === "reward");
    const before = await revision(page);
    await slide(f, up, far);
    wants(`${said}: selected`, await page.evaluate(() => getSelection()?.toString().trim()), "");
    wants(`${said}: in the air`, await page.locator("[data-drag-ghost]").count(), 0);
    await f.up();
    wants(`${said}: letting go takes nothing`, [await kind(page), await revision(page)], ["reward", before]);
    const next = await middle(page, await page.evaluate(() => {
      const y = (window as unknown as Win).__yard, g = y.gesture(y.legal()[0]!.key);
      return g?.kind === "click" ? g.at : "";
    }));
    await (by === "mouse" ? page.mouse.click(next.x, next.y) : tap(f, next));
    await page.waitForFunction((n) => (window as unknown as Win).__yard.revision() > n, before, { timeout: 20_000 }).catch(() => {});
    wants(`${said}: the next press takes`, (await revision(page)) > before, true);
  }
  if (by === "touch") {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), blow.state);
    // What a phone's browser sends as a finger is held, and brings its menu by where nothing keeps it: this one sends none.
    const menus = await page.evaluate((all) => all.filter((s) => document.querySelector(s)!.dispatchEvent(new PointerEvent("contextmenu", { pointerType: "touch", bubbles: true, cancelable: true }))),
      ['[data-region="stage"]', '[data-plate-of^="e"]', `[data-hand-card="${blow.other}"]`, '[data-control="end-turn"]', "body"]);
    wants("touch: the browser's menus a long press brings", menus, []);
    await tap(f, await middle(page, '[data-control="rules"]'));
    await page.locator('input:not([type="range"])').first().waitFor();
    await f.down({ x: width - 100, y: height * 0.8 });
    await slide(f, { x: width - 100, y: height * 0.8 }, { x: width - 100, y: height * 0.3 });
    await f.up();
    wants("touch: a list goes under the finger", await page.evaluate(() => [...document.querySelectorAll("*")].some((el) => el.scrollTop > 20)), true);
  } else {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), blow.state);
    const rules = await middle(page, '[data-control="rules"]');
    await page.mouse.click(rules.x, rules.y);
    const field = page.locator('input:not([type="range"])').first();
    // Once the leaf it is on has come to rest.
    await field.click();
    await page.keyboard.type("Shell");
    const r = await field.evaluate((el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y + b.height / 2, w: b.width }; });
    await f.down({ x: r.x + r.w - 4, y: r.y });
    await slide(f, { x: r.x + r.w - 4, y: r.y }, { x: r.x + 2, y: r.y });
    await f.up();
    wants("mouse: what is written in a field is selected", await field.evaluate((el: HTMLInputElement) => el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0)), "Shell");
  }
  await page.context().close();
}
await browser.close();
site.close();
console.log(faults === 0 ? "held: all as it should be" : `held: ${faults} faults`);
process.exit(faults === 0 ? 0 : 1);
