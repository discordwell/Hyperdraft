// The builder's own way through Dunphy's (his saves), with every address that was not there written down.
if (!globalThis.lost404) {
  globalThis.lost404 = [];
  page.on("response", (r) => { if (r.status() >= 400) globalThis.lost404.push(r.status() + " " + r.url() + " from " + (r.request().frame()?.url() ?? "")); });
  page.on("requestfailed", (r) => globalThis.lost404.push("failed " + r.url()));
}
const fs = await import("node:fs");
const SAVES = JSON.parse(fs.readFileSync(process.env.HOME + "/w/harrow-stay/yard/tools/level/_stayers/looks.json", "utf8"));
await page.goto(url + "?hooks=1&sharp=0.4");
await page.waitForFunction(() => window.__yard !== undefined && window.__yard.loadSave, undefined, { timeout: 60000 });
await page.evaluate(() => window.__yard.ready());
const out = [];
for (const n of ["dun", "dunmiss"]) {
  await page.evaluate((s) => window.__yard.loadSave(s), SAVES[n]);
  await page.evaluate(() => window.__yard.settled());
  await page.waitForTimeout(600);
  await page.evaluate(async () => { await window.__yard.act("endTurn:"); });
  await page.waitForTimeout(1500);
  out.push(n + ": " + globalThis.lost404.length);
}
return out.join(", ") + "\n" + JSON.stringify([...new Set(globalThis.lost404)], null, 1) + " errs " + JSON.stringify([...new Set(errs)]);
