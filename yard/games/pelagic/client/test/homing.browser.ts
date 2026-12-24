// What is bought, taken and practised goes home over the page (../homing.tsx), and the page never waits for it, in a real
// browser by a real mouse at 1728 by 934: a card bought and the shop left at once; two things bought one after the other;
// a card practised with the next stop pressed over it; a night slept, a keepsake taken, a card pressed as it comes up after a hunt, and a way of an Unknown; and with motion off
// nothing in the air; and on a phone LEAVE stays free under the word of who stays home; and the wiki opened over it lies over the whole page still. After each the page has nothing left of it: no layer, nothing hidden, the bar's numbers its own.
// On a page served by packages/shell/bin/live.ts, from yard/:
//   node games/pelagic/client/test/homing.browser.ts [--url http://127.0.0.1:5301/]

import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { cloneState, legalActions, step } from "../../../../packages/core/src/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { FIGHTS, STOP } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fresh } from "../../test/helpers/run.ts";
import type { Shape } from "../shape.tsx";
import { wonAt } from "./won.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
const HARD = FIGHTS.find((f) => f.tier === "elite" && f.act === 1)!.key;
type Win = { __yard: ShellHooks };

/** A run come to its map's first stop of this kind, hurt and with this much catch. */
function at(kind: string, gold: number): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const to = map.stops.filter((x) => x.kind === kind).sort((a, b) => a.row - b.row)[0]!;
  const from = map.stops.find((x) => x.to.includes(to.id))!;
  Object.assign(map, { at: from.id, taken: [from.id] });
  Object.assign(s, { screen: { screen: "board" } });
  Object.assign(s.run, { day: from.row + 2, gold, hp: s.run.maxHp - 20 });
  const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id)!;
  const r = step(game, s, go.action);
  if (!r.ok) throw new Error(`the way to ${kind} was refused`);
  return r.state;
}

const browser = await launch();
let faults = 0;
let doing = "";
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", doing, ...a));

for (const motion of ["light", "off"] as const) {
  const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
  page.on("pageerror", (e) => fault("page error", e.message));
  page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
  await page.goto(`${o.url}?hooks=1&motion=${motion}`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const load = async (s: GameState): Promise<void> => {
    await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), engine.pack!.enter!(s) as unknown);
    await still(page);
    await page.waitForTimeout(400);
  };
  /** Presses the first control in sight whose key is like this. */
  const press = async (like: string): Promise<void> => {
    const p = await page.evaluate((re) => {
      const el = [...document.querySelectorAll<HTMLElement>("[data-action-key]")].find((e) => new RegExp(re).test(e.dataset["actionKey"]!) && e.getBoundingClientRect().height > 0);
      const r = el?.getBoundingClientRect();
      return r === undefined ? null : { x: r.x + r.width / 2, y: Math.min(innerHeight - 30, r.y + r.height / 3) };
    }, like);
    if (p === null) return fault("no control like", like);
    await page.mouse.click(p.x, p.y);
  };
  const seen = (): Promise<{ readonly revision: number; readonly air: number; readonly left: readonly string[]; readonly gold: readonly [number, number] }> =>
    page.evaluate(() => {
      const y = (window as unknown as Win).__yard;
      const run = (y.observation() as { readonly run: { readonly gold: number } }).run;
      const left = ["data-homing", "data-aloft", "data-flown", "data-counts", "data-lands", "data-pays"].filter((a) => document.querySelector(`[${a}]`) !== null);
      return { revision: y.revision(), air: document.querySelectorAll("[data-homing]").length, left, gold: [run.gold, Number(document.querySelector('[data-region="run-bar"] [data-value-of="gold"]')?.textContent)] };
    });
  /** The steps the presses took, something in the air or nothing, and after it nothing left and the bar's number the engine's. */
  const tells = async (name: string, steps: number, does: () => Promise<void>, air = motion !== "off"): Promise<void> => {
    doing = `${name}, motion ${motion}:`;
    const before = await seen();
    await does();
    await page.waitForTimeout(40);
    const now = await seen();
    if (now.revision - before.revision !== steps) fault(`${now.revision - before.revision} steps taken of ${steps}`);
    if (now.air > 0 !== air) fault(now.air > 0 ? "something is in the air" : "nothing is in the air");
    // It goes by the page's own frames, which are few on a full machine.
    const since = performance.now();
    while (performance.now() - since < 12_000 && (await seen()).left.length > 0) await page.waitForTimeout(100);
    const after = await seen();
    if (after.left.length > 0) fault("the page has left", after.left.join(" "));
    console.log(doing, JSON.stringify(now.gold), now.air, `gone after ${Math.round(performance.now() - since)} ms`);
    // The shell counts the number under it to what is so (RunBar.tsx), and is done by now.
    await page.waitForTimeout(800);
    const rest = await seen();
    if (rest.gold[0] !== rest.gold[1]) fault(`the bar says ${rest.gold[1]} of ${rest.gold[0]} catch`);
  };

  await load(at(STOP.shop, 900));
  await tells("a card bought", 1, () => press("^buyCard"));
  await tells("a keepsake and a card bought at once", 2, async () => (await press("^buyRelic"), await press("^buyCard")));
  await tells("a card bought and the shop left", 2, async () => (await press("^buyCard"), await page.waitForTimeout(60), await press("^leaveFence")));
  if (motion !== "off") {
    // The wiki's own mark of the page it lies over was the name of what is out of sight here: that page stood empty under it (2026-12-24).
    doing = "the wiki opened while a card goes home:";
    await load(at(STOP.shop, 900));
    await press("^buyCard");
    await page.waitForTimeout(60);
    await page.locator('[data-region="corner"] [data-control="rules"]').click();
    await page.waitForTimeout(900);
    const under = await page.evaluate(() => {
      const y = window as unknown as Win, shop = document.querySelector('[data-action-key^="buyRelic"]');
      return { open: document.querySelector('[data-region="wiki"]') !== null, air: document.querySelector("[data-homing]") !== null, seen: shop === null ? "none" : getComputedStyle(shop).visibility, revision: y.__yard.revision() };
    });
    if (!under.open || !under.air || under.seen !== "visible") fault("the page under it", JSON.stringify(under));
    console.log(doing, "the page stands under it");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(1500);
  }
  await load(at(STOP.rest, 100));
  await press("^offDuty:study");
  await page.waitForTimeout(900);
  await tells("a card practised", 1, () => press("^upgrade"));
  await load(at(STOP.rest, 100));
  await press("^offDuty:study");
  await page.waitForTimeout(900);
  await tells("a card practised and the slope gone on down", 2, async () => (await press("^upgrade"), await page.waitForTimeout(500), await press("^travel")));
  await load(at(STOP.rest, 100));
  await tells("a night slept", 1, () => press("^offDuty:rest"));
  await load(at(STOP.treasure, 100));
  await tells("a keepsake out of the hoard and the slope gone on down", 2, async () => (await press("^takeRelic"), await page.waitForTimeout(900), await press("^travel")));
  if (motion !== "off") {
    // What is on its way to its place was put there by the press on it, and the press was lost (2026-12-23).
    doing = "a card pressed on its way:";
    await load(wonAt(HARD));
    await press("^takeRelic");
    const flies = await page.waitForFunction(() => {
      for (const e of document.querySelectorAll<HTMLElement>('[data-region="reward"] [data-action-key^="takeCard"]')) {
        const r = e.getBoundingClientRect(), [x, y] = [r.x + r.width / 2, r.y + 0.8 * r.height];
        if (e.querySelector(".card")?.getAnimations().some((a) => a.playState === "running") === true && e.contains(document.elementFromPoint(x, y))) return { x, y };
      }
      return null;
    }, null, { timeout: 10_000 });
    const { x, y } = (await flies.jsonValue())!;
    const before = (await seen()).revision;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(70);
    await page.mouse.up();
    await page.waitForTimeout(100);
    if ((await seen()).revision !== before + 1) fault("the card was not taken");
    console.log(doing, "taken");
    await page.waitForTimeout(1500);
  }
  await load(at(STOP.unknown, 100));
  await tells("a way of an Unknown", 1, () => press("^mech:fall:way:"));
  await page.close();
}
{
  // On a phone the word of who stays home lay over LEAVE at a stop (2026-12-23): she could not go on but by PUT BACK.
  doing = "a card bought on a phone:";
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
  page.on("pageerror", (e) => fault("page error", e.message));
  await page.goto(`${o.url}?hooks=1&motion=off`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), engine.pack!.enter!(at(STOP.shop, 900)) as unknown);
  await still(page);
  await page.locator('[data-action-key^="buyCard"]').first().tap();
  const free = async (what: string): Promise<void> => {
    const under = await page.locator('[data-action-key^="leaveFence"]').evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [0.1, 0.5, 0.9].filter((k) => !el.contains(document.elementFromPoint(r.x + k * r.width, r.y + r.height / 2)));
    });
    if (under.length > 0) fault(what, "LEAVE is covered at", under.join(", "), "of its width");
  };
  await page.locator('[data-region="stays"]').waitFor({ timeout: 10_000 }).catch(() => fault("she is not asked who stays home"));
  await free("asked who stays home,");
  await page.locator("[data-one] button").first().tap();
  await page.locator('[data-region="went"]').waitFor({ timeout: 10_000 }).catch(() => fault("nobody stays home"));
  await free("one sent home,");
  console.log(doing, "LEAVE is free");
}
await browser.close();
console.log(faults === 0 ? "no faults" : `${faults} faults`);
process.exitCode = faults === 0 ? 0 : 1;
