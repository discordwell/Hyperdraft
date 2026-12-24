// The run's four signs over each kind of page a run has, in a real browser and by hand: M lays the map over it, M again, Escape
// and a press on open water take it away, D her cards; the page is then as it was. Regression (the lead's look, 2026-12-24):
// with the map over a boss's keepsakes the browser found one name for a turn twice, and gave the turn up.
// On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/corner.browser.ts [--url http://127.0.0.1:5301/] [--size 1728x934] [--phone] [--out folder]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { Shape } from "../shape.tsx";
import { EACH_PAGE } from "./stood.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, size: { type: "string" }, phone: { type: "boolean", default: false }, out: { type: "string" } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
const [width, height] = (o.size ?? (o.phone ? "844x390" : "1728x934")).split("x").map(Number) as [number, number];
if (o.out !== undefined) mkdirSync(o.out, { recursive: true });

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width, height }, ...(o.phone ? { hasTouch: true, isMobile: true } : {}) })).newPage();
let [faults, on] = [0, "the title"];
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", `${on}:`, ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => { if (/view-transition-name/.test(m.text())) fault(m.text()); });
await page.goto(`${o.url}?hooks=1`);
await page.waitForFunction(() => (window as unknown as Partial<Win>).__yard !== undefined, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());

const open = (): Promise<string | null> => page.evaluate(() => document.querySelector<HTMLElement>('[role="dialog"]')?.dataset["region"] ?? null);
/** What the page says and holds, whatever moves on it. */
const says = (): Promise<string> => page.evaluate(() => JSON.stringify([document.querySelector<HTMLElement>('[data-region="app"]')!.innerText, (window as unknown as Win).__yard.observation()]));
const places = (): Promise<string> => page.evaluate(() => JSON.stringify([...document.querySelectorAll('[data-region="corner"] button')].map((b) => { const r = b.getBoundingClientRect(); return [b.getAttribute("data-control"), Math.round(r.x), Math.round(r.y), Math.round(r.width)]; })));
/** A place on the open map where nothing is but water. */
const water = (): Promise<{ readonly x: number; readonly y: number }> =>
  page.evaluate(() => {
    const map = document.querySelector('[data-region="map-over"]')!;
    for (let y = innerHeight * 0.3; y < innerHeight; y += 20) for (let x = innerWidth * 0.9; x > 100; x -= 20) if (document.elementFromPoint(x, y)?.closest('button, a, [role], [data-stop], [data-tip], [data-region="map-over"]') === map) return { x, y };
    throw new Error("no open water on the map");
  });
let stand: string | null = null;
for (const [what, state] of Object.entries(EACH_PAGE)) {
  on = what;
  await page.evaluate((x: unknown) => (window as unknown as Win).__yard.loadSave(x as never), engine.pack!.enter!(state()) as unknown);
  await still(page);
  // What comes with a page comes one thing after another, on a busy machine for long.
  let was = await says();
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(500);
    const now = await says();
    if (now === was) break;
    was = now;
  }
  const at = await places();
  if ((stand ??= at) !== at) fault("the signs stand elsewhere", stand, at);
  const goes = async (how: string, does: () => Promise<unknown>, to: string | null): Promise<void> => {
    await does();
    // Longer than the second of two quick presses may come, which shuts nothing.
    await page.waitForTimeout(900);
    const now = await open();
    if (now !== to) fault(`${how} left`, now, "open, not", to);
    if (now !== null && o.out !== undefined) await page.screenshot({ path: join(o.out, `${what.replaceAll(/\W+/g, "-")}-${now}.jpg`), type: "jpeg", quality: 80 });
    if (now === null && (await says()) !== was) fault(`${how} did not give the page back as it was`);
  };
  const key = (k: string) => () => page.keyboard.press(k);
  const sign = (name: string) => () => page.locator(`[data-region="corner"] [data-control="${name}"]`).click();
  await goes("M", key("m"), "drawer-map");
  await goes("M again", key("m"), null);
  await goes("the map's sign", sign("map"), "drawer-map");
  await goes("the sign again", sign("map"), null);
  await goes("M", key("m"), "drawer-map");
  await goes("a press on open water", async () => { const { x, y } = await water(); await page.mouse.click(x, y); }, null);
  await goes("D", key("d"), "drawer-gang");
  await goes("M over her cards", key("m"), "drawer-map");
  await goes("Escape", key("Escape"), null);
  console.log(what, "looked at");
}
console.log(`${faults} faults`);
await browser.close();
process.exit(faults === 0 ? 0 : 1);
