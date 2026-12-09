// Plays a game drawn by the shell on the local site as a visitor would: no test hooks, so the page records the run and
// sends it to the site's run log. From the shelf, Play, NEW RUN, a difficulty, START; then, until the run's ending page,
// the first enabled action on the page that does not move the game on, else the first that does (END TURN, LEAVE). A
// page whose actions came back to the same set three times takes its move-on action. Every move is a mouse click.
//
//   node docs/yard/site/site2-tools/play-shell.mjs <site> <game id> [regular|hard]
//
// Prints each page kind it passes, the ending, the runs the browser kept, and every run log POST's answer. Exits 1 when
// the run does not reach its ending or a chunk is refused.

import { chromium } from "../../../../yard/packages/shell/node_modules/@playwright/test/index.mjs";

const [site, id, difficulty = "regular"] = process.argv.slice(2);
if (site === undefined || id === undefined) {
  console.error("usage: node play-shell.mjs <site> <game id> [regular|hard]");
  process.exit(2);
}

const browser = await chromium.launch();
let failed = false;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const posts = [];
  page.on("response", (r) => {
    if (r.request().method() === "POST" && r.url().endsWith("/runlog")) posts.push(r.status());
  });
  page.on("pageerror", (e) => console.log(`page error: ${e.message}`));

  await page.goto(`${site}/roguelike`);
  await page.locator(`[data-testid="shelf-${id}-play"]`).click();
  await page.waitForURL(`**/roguelike/${id}/`);
  const kind = () => page.evaluate(() => document.body.getAttribute("data-page-kind"));
  const settled = () =>
    page.waitForFunction(() => document.body.getAttribute("data-busy") === "false" && document.body.getAttribute("data-inert") === "false", null, { timeout: 30_000 });

  await page.locator('[data-control="new-run"]').click();
  await page.locator(`[data-setting="difficulty-${difficulty}"]`).click();
  const notice = await page.locator('[data-region="new-run"]').innerText();
  console.log(`new-run page: ${notice.replace(/\s+/g, " ").trim()}`);
  await page.locator('[data-control="start"]').click();

  const seen = new Map();
  const kinds = [];
  let steps = 0;
  for (; steps < 600; steps++) {
    await settled();
    const k = await kind();
    if (kinds.at(-1) !== k) kinds.push(k);
    if (k === "ending") break;
    const actions = await page.locator("[data-action-key]:not([disabled])").evaluateAll((els) =>
      els.filter((e) => e.getBoundingClientRect().width > 0).map((e) => ({ key: e.getAttribute("data-action-key"), moveOn: e.hasAttribute("data-move-on") })),
    );
    if (actions.length === 0) {
      const on = page.locator("[data-move-on]:not([disabled])").first();
      if ((await on.count()) === 0) throw new Error(`no action on the ${k} page`);
      await on.click();
      continue;
    }
    const at = `${k} ${actions.map((a) => a.key).join(",")}`;
    seen.set(at, (seen.get(at) ?? 0) + 1);
    const pick = (seen.get(at) >= 3 ? actions.find((a) => a.moveOn) : undefined) ?? actions.find((a) => !a.moveOn) ?? actions[0];
    await page.locator(`[data-action-key="${pick.key}"]`).first().click();
  }
  const ending = await page.locator("body").innerText();
  console.log(`pages: ${kinds.join(" > ")}`);
  console.log(`steps: ${steps}; ending page: ${ending.replace(/\s+/g, " ").trim().slice(0, 200)}`);
  if ((await kind()) !== "ending") {
    console.log("FAIL the run did not reach its ending");
    failed = true;
  }
  // What is settled goes when the page is hidden (a beacon), as when a visitor closes the tab.
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.waitForTimeout(2000);
  const kept = await page.evaluate((ns) => {
    const runs = JSON.parse(localStorage.getItem(`yard.${ns}.runs`) ?? "[]");
    return runs.map((r) => `${r.runId} ${r.result} ${r.difficulty} ${r.actions} actions`);
  }, id);
  console.log(`runs kept in the browser: ${kept.join("; ") || "none"}`);
  console.log(`run log POSTs answered: ${posts.join(", ") || "none"}`);
  if (posts.length === 0 || posts.some((s) => s !== 200)) {
    console.log("FAIL a chunk was not stored");
    failed = true;
  }
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
