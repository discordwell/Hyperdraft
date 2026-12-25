// Opens the page afresh, as the title and then in a case, and says every address that was not there.
globalThis.lost404 = [];
await page.goto(url);
await page.waitForTimeout(5000);
const title = [...globalThis.lost404];
await page.goto(url + "?hooks=1&sharp=0.5");
await page.waitForFunction(() => window.__yard !== undefined, null, { timeout: 60000 });
const fs = await import("node:fs");
const save = JSON.parse(fs.readFileSync("/tmp/break-stayers-saves/dun.json", "utf8"));
await page.evaluate(async (s) => { await window.__yard.ready(); await window.__yard.loadSave(s, { save: true, taught: [] }); }, save);
await page.waitForTimeout(6000);
return JSON.stringify({ title, all: globalThis.lost404, errs }, null, 1);
