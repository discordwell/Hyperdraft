// What cannot go is carried back and nothing shakes (client/carried.ts), and at the cleaners' the great fish shuts his mouth on
// what she can't pay (client/shop.tsx `NO`): the thing pressed and its price stay where they are, the catch stays hers, and a
// moment later nothing of it is on the page. In a real browser, for only one moves things by themselves.
// On a page served by `pnpm yard play --game pelagic --live --port 5301` or on a built one, from yard/:
//   node games/pelagic/client/test/refused.browser.ts [--url http://127.0.0.1:5301/]

import { join } from "node:path";
import { parseArgs } from "node:util";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { cloneState, legalActions, step } from "../../../../packages/core/src/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { STOP } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fresh } from "../../test/helpers/run.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Shape } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
type Seen = { readonly parts: readonly string[]; readonly far: number; readonly threads: number; readonly left: number };

/** At the cleaners' with next to nothing. */
function poor(): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const to = map.stops.filter((x) => x.kind === STOP.shop).sort((a, b) => a.row - b.row)[0]!;
  const from = map.stops.find((x) => x.to.includes(to.id))!;
  Object.assign(map, { at: from.id, taken: [from.id] });
  Object.assign(s, { screen: { screen: "board" } });
  Object.assign(s.run, { day: from.row + 2, gold: 3 });
  const r = step(game, s, legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id)!.action);
  if (!r.ok) throw new Error("the way to the cleaners was refused");
  return r.state;
}

const browser = await launch();
let faults = 0;
const holds = (ok: boolean, ...a: unknown[]): void => void (ok ? console.log("ok", ...a) : (faults++, console.log("FAULT", ...a)));
for (const motion of ["full", "off"]) {
  const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
  page.on("pageerror", (e) => holds(false, "page error", e.message));
  await page.goto(`${o.url}?hooks=1&motion=${motion}`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const load = async (s: GameState): Promise<void> => {
    await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), engine.pack!.enter!(s) as unknown);
    await still(page, 120_000);
  };
  /** Presses the first of these, and tells what a script moves meanwhile: names of parts, how far the thing goes, and what is left after a second. */
  const pressed = async (sel: string, watched: string): Promise<Seen> => {
    const at = (await page.locator(sel).first().boundingBox())!;
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
    await page.waitForTimeout(400);
    const looks = async (q: string): Promise<Seen> => {
      await new Promise((r) => document.addEventListener("pointerdown", r, { once: true, capture: true }));
      await new Promise((r) => setTimeout(r));
      const el = document.querySelector(q)!;
      const parts = new Set<string>();
      for (const a of document.getAnimations()) {
        const part = (a.effect as KeyframeEffect).target?.getAttribute("data-part");
        if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition) && part != null) parts.add(part);
      }
      const threads = document.querySelectorAll('[data-fx="carried"]').length;
      // How far it goes is asked of what moves it, moment by moment: a slow machine draws none of a quarter of a second.
      const moves = document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.contains(el) === true && a.effect!.getComputedTiming().endTime !== Infinity);
      const at = (ms: number): DOMRect => {
        for (const a of moves) a.currentTime = ms;
        return el.getBoundingClientRect();
      };
      const home = at(0);
      const far = Math.max(...Array.from({ length: 25 }, (_, i) => at(i * 10)).map((r) => Math.hypot(r.x - home.x, r.y - home.y)));
      at(0);
      await new Promise((r) => setTimeout(r, 900));
      return { parts: [...parts].sort(), far, threads, left: document.querySelectorAll('[data-fx="carried"]').length };
    };
    // It looks before it is pressed: a press may come to the page sooner than a question asked before it.
    await page.evaluate(`window.__seen = (${looks.toString()})(${JSON.stringify(watched)}), 0`);
    await page.mouse.down();
    await page.mouse.up();
    return page.evaluate(() => (window as unknown as { __seen: Promise<Seen> }).__seen);
  };

  await load(poor());
  const price = await pressed("[data-short] button", "[data-short] [data-price]");
  holds(price.far < 1, motion, "the price stays where it is");
  holds(price.threads === 0, motion, "his No is his own");
  holds(motion === "off" ? price.parts.length === 0 : price.parts.join() === "hers,mouth,reach-1,reach-2", motion, "what moves:", price.parts.join(" ") || "nothing");
  holds(await page.locator("[data-short]").count() > 0, motion, "nothing is bought");

  await load(new Water({ hunt: "a1-first-stragglers", floor: ["rockfish"], hand: ["krill", "nip"] }).state);
  const undo = await pressed('[data-control="undo"]', '[data-control="undo"]');
  holds(motion === "off" ? undo.far < 1 && undo.threads === 0 : undo.far > 0.5 && undo.far < 14 && undo.threads === 1, motion, "UNDO with nothing to take back goes", undo.far.toFixed(1), "px and home,", undo.threads, "current over it");
  holds(undo.left === 0, motion, "nothing of it is left");
  await page.context().close();
}
await browser.close();
console.log(faults === 0 ? "every No is one" : `${faults} faults`);
process.exit(faults === 0 ? 0 : 1);
