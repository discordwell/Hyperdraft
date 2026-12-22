// Every Unknown's page as it opens, in a real browser: its picture is drawn, its title, its line and each of its ways stand
// whole in the window with nothing over them, and a press on a way takes it. At 1728 by 934, or at --size 844x390 and the
// like (under 500 high or wide it is a phone's). --shots DIR pictures each page. On a page served by
// `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/unknowns.browser.ts [--url http://127.0.0.1:5301/] [--only a1-net] [--size 1728x934] [--shots DIR]
// A Sunken Boat is dealt to nobody until a fight can start where it stands (mechanics/fall/gang.ts `built`), so its page is
// opened with that rule put aside in the page alone, and only a live page can.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { cloneState, eventAt } from "../../../../packages/core/src/index.ts";
import type { GameState, Json } from "../../../../packages/core/src/index.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { STOP } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { UNKNOWN_WAYS } from "../../mechanics/fall/gang.ts";
import type { FallRun } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";
import { fresh, runOf } from "../../test/helpers/run.ts";
import type { Shape } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, only: { type: "string", multiple: true }, size: { type: "string", default: "1728x934" }, shots: { type: "string" }, step: { type: "boolean", default: false } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
const [width, height] = o.size.split("x").map(Number) as [number, number];
const phone = Math.min(width, height) < 500;

/** A run come to an Unknown of this act with `met` of the act's behind it. */
function stood(act: number, met: number): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const first = map.stops[0]!;
  Object.assign(s.run, { act, gold: 300, hp: Math.max(1, s.run.maxHp - 20) });
  const r: FallRun = { ...runOf(s), met: Array.from({ length: met }, (_, i) => ({ act, stop: `elsewhere${i}`, piece: "none" })) };
  s.run.mech = { ...s.run.mech, [FALL]: r as unknown as Json };
  s.run.map = { ...map, at: first.id, taken: [first.id], stops: map.stops.map((x) => (x.id === first.id ? { ...x, kind: STOP.unknown, case: null } : x)) };
  Object.assign(s, { screen: { screen: "board" } });
  if (eventAt(game, s.run) === null) throw new Error("the run stands at no Unknown");
  return s;
}

const browser = await launch();
const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
const page = await context.newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
await page.route("**/mechanics/fall/gang.ts*", async (r) => {
  const got = await r.fetch();
  await r.fulfill({ response: got, body: (await got.text()).replace('w.cost.pay !== "fight" && ', "") });
});
await page.goto(`${o.url}?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());

const pieces = Object.keys(UNKNOWN_WAYS).filter((k) => o.only === undefined || o.only.includes(k));
if (o.shots !== undefined) mkdirSync(o.shots, { recursive: true });
for (const piece of pieces) {
  const act = Number(piece[1]);
  let here = false;
  for (let met = 0; met < 5 && !here; met++) {
    await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), engine.pack!.enter(stood(act, met)) as unknown);
    here = await page.evaluate((k) => JSON.stringify((window as unknown as Win).__yard.observation()).includes(`way:${k}:`), piece);
  }
  if (!here) {
    fault(piece, "is dealt nowhere in its act");
    continue;
  }
  await still(page);
  await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>("img[data-art]")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 20_000 }).catch(() => fault(piece, "a picture never came"));
  await page.waitForTimeout(250);
  const seen = await page.evaluate(() => {
    const box = (e: Element) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    const lost = [...document.querySelectorAll('[data-region="title"] h2, [data-line="unknown"], [data-control="way"]')].flatMap((e) => {
      const r = e.getBoundingClientRect();
      const out = r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5;
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return out || at === null || !(e.contains(at) || at.contains(e)) ? [`${e.textContent?.slice(0, 30)} ${JSON.stringify(box(e))}`] : [];
    });
    const met = document.querySelector('[data-region="met"]');
    return { picture: met === null ? null : box(met), ways: document.querySelectorAll('[data-control="way"]').length, lost, scrolls: [...document.querySelectorAll("[data-scroll]")].some((e) => e.scrollHeight > e.clientHeight + 1) };
  });
  if (seen.picture === null) fault(piece, "has no picture");
  if (seen.ways < 2) fault(piece, `has ${seen.ways} way`);
  for (const l of seen.lost) fault(piece, "out of sight:", l);
  console.log(piece, JSON.stringify(seen));
  if (o.shots !== undefined) await page.screenshot({ path: join(o.shots, `${piece}${o.size === "1728x934" ? "" : `-${o.size}`}.png`) });
}
await browser.close();
console.log(faults === 0 ? "no faults" : `${faults} faults`);
process.exitCode = faults === 0 ? 0 : 1;
