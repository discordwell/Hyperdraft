// The wiki opened over the page shows a card as it is, practised and all, where the page draws it without its face: a
// follower in the water, a guest aboard, a slip of the deck's page. Regression (a stranger, 2026-12-24): pointed at Bosun+,
// it showed the plain Bosun and his words. On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/practised.browser.ts [--url http://127.0.0.1:5301/]

import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { Water } from "../../test/helpers/water.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" } } });
type Win = { __yard: ShellHooks };
const water = new Water({ hunt: "a1-shark", floor: ["grouper+", "wreckfish"], hand: ["pilotfish+"], deck: ["nip+", "scraps"], food: 4 }).board("wreckfish", "pilotfish+");

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 }, reducedMotion: "reduce" })).newPage();
let faults = 0;
page.on("pageerror", (e) => (faults++, console.log("FAULT page error", String(e).slice(0, 300))));
await page.goto(`${o.url}index.html?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x), { inner: water.state, draft: { orders: [], spend: [] }, spending: false } as unknown);

/** Opens the wiki, points at the thing `at` on the page under it, and reads the name on the card it shows. */
async function shows(at: string, want: string): Promise<void> {
  await page.locator(at).first().waitFor();
  await page.waitForTimeout(700);
  await page.locator('[aria-label="Wiki"]').first().click();
  await page.waitForTimeout(1200);
  const r = (await page.locator(at).first().boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 3 });
  const name = await page.locator("[data-wk-peek] [data-card-name]").first().evaluate((e) => `${e.textContent!.trim()}${e.closest("[data-upgraded]") === null ? "" : "+"}`, null, { timeout: 4000 }).catch(() => null);
  if (name !== want) console.log("FAULT", want, "is shown as", name, `(${++faults})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
}
await shows(`[data-control="follower:${water.follower("grouper+").id}"]`, "Bosun+");
await shows(`[data-control="follower:${water.follower("wreckfish").id}"]`, "Wreckfish");
await shows("[data-rider]", "Pilotfish+");
await page.locator('[aria-label="Deck"]').first().click();
await shows("[data-deck-card]:has-text('Nip+')", "Nip+");
await shows("[data-deck-card]:has-text('Scraps')", "Scraps");
await browser.close();
console.log(faults === 0 ? "each is shown as it is" : `${faults} faults`);
process.exit(faults === 0 ? 0 : 1);
