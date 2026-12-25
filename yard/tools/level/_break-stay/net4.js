if (!globalThis.lost404) {
  globalThis.lost404 = [];
  page.on("response", (r) => { if (r.status() >= 400) globalThis.lost404.push(r.status() + " " + r.url()); });
  page.on("requestfailed", (r) => globalThis.lost404.push("failed " + r.url()));
}
const fs = await import("node:fs");
const SAVES = JSON.parse(fs.readFileSync("/tmp/break-stayers-saves/looks.json", "utf8"));
if (!page.url().includes("hooks")) await page.goto(url + "?hooks=1&sharp=0.4", { waitUntil: "commit" });
await page.waitForFunction(() => window.__yard !== undefined && window.__yard.loadSave, undefined, { timeout: 40000 });
const within = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r("late"), ms))]);
const out = [];
out.push("ready " + (await within(page.evaluate(() => window.__yard.ready().then(() => "yes")), 15000)));
out.push("load " + (await within(page.evaluate((s) => window.__yard.loadSave(s).then(() => "yes"), SAVES["WHICH"]), 15000)));
out.push("settled " + (await within(page.evaluate(() => window.__yard.settled().then(() => "yes")), 12000)));
await page.waitForTimeout(1500);
await within(page.evaluate(() => window.__yard.act("endTurn:")), 12000); await page.waitForTimeout(3000); return out.join(", ") + "\n" + JSON.stringify([...new Set(globalThis.lost404)], null, 1) + " errs " + JSON.stringify([...new Set(errs)]) + " " + (await shot("net-WHICH"));
