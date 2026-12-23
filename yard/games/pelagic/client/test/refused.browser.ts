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
  const pressed = async (sel: string, watched: string): Promise<{ readonly parts: readonly string[]; readonly far: number; readonly threads: number; readonly left: number }> => {
    const at = (await page.locator(sel).first().boundingBox())!;
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
    await page.waitForTimeout(400);
    const seen = page.evaluate(async (q) => {
      const el = document.querySelector(q)!;
      const home = el.getBoundingClientRect();
      const parts = new Set<string>();
      let [far, threads] = [0, 0];
      for (const t0 = performance.now(); performance.now() - t0 < 900; ) {
        await new Promise((r) => requestAnimationFrame(r));
        const r = el.getBoundingClientRect();
        far = Math.max(far, Math.hypot(r.x - home.x, r.y - home.y));
        threads = Math.max(threads, document.querySelectorAll('[data-fx="carried"]').length);
        for (const a of document.getAnimations()) {
          const part = (a.effect as KeyframeEffect).target?.getAttribute("data-part");
          if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition) && part != null) parts.add(part);
        }
      }
      return { parts: [...parts].sort(), far, threads, left: document.querySelectorAll('[data-fx="carried"]').length };
    }, watched);
    await page.mouse.down();
    await page.mouse.up();
    return seen;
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
