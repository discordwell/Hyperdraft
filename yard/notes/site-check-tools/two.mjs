// The shelf with two games, by mouse: the front door's plate, the shelf's rows, Play on the second, a run on it.
import { createRequire } from "node:module";
const require = createRequire(new URL("../../packages/client/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const SITE = process.env.SITE ?? "http://127.0.0.1:8130";
const OUT = `${process.env.OUT ?? `${(await import("node:os")).tmpdir()}/yard-site-two`}/`;
(await import("node:fs")).mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chromium" });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const sent = [];
page.on("requestfinished", async (r) => {
  if (r.url().endsWith("/runlog")) sent.push(`${new URL(r.url()).pathname} ${(await r.response())?.status()}`);
});
try {
  await page.goto(`${SITE}/`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}t1-front-door.png` });
  console.log("front door plate:", (await page.getByRole("link", { name: /Roguelike/ }).first().innerText()).replace(/\s+/g, " ").slice(0, 300));
  await page.getByRole("link", { name: /Roguelike/ }).first().click();
  await page.waitForURL(/\/roguelike$/);
  await page.getByTestId("shelf-scratch-two").waitFor();
  await page.screenshot({ path: `${OUT}t2-shelf-two.png`, fullPage: true });
  for (const id of ["four-dollars", "scratch-two"]) console.log(`row ${id}:`, (await page.getByTestId(`shelf-${id}`).innerText()).replace(/\s+/g, " ").slice(0, 200));
  await page.getByTestId("shelf-scratch-two-play").click();
  await page.waitForURL(/\/roguelike\/scratch-two\//);
  await page.locator('[data-control="new-run"]').click();
  console.log("notice on scratch-two:", await page.locator('[data-region="record-notice"]').count());
  await page.locator('[data-control="regular"]').click();
  await page.waitForTimeout(3000);
  console.log("storage keys:", await page.evaluate(() => Object.keys(localStorage).sort()));
  // Back to the shelf: the second game's run shows as in progress.
  await page.goto(`${SITE}/roguelike`);
  await page.waitForTimeout(1500);
  for (const id of ["four-dollars", "scratch-two"]) console.log(`after a run, play on ${id}:`, await page.getByTestId(`shelf-${id}-play`).innerText());
  // The old wiki link of a game moved: none here; the wiki of the second game is served.
  const wiki = await page.request.get(`${SITE}/roguelike/scratch-two/wiki/index.html`);
  console.log("scratch-two wiki:", wiki.status());
} finally {
  console.log("runlog requests:", sent);
  await browser.close();
}
