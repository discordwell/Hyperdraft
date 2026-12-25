const fs = await import("node:fs");
const save = JSON.parse(fs.readFileSync("/tmp/break-stayers-saves/NAME.json", "utf8"));
if (!page.url().includes("hooks")) await page.goto(url + "?hooks=1&sharp=0.5");
await page.waitForFunction(() => window.__yard !== undefined, null, { timeout: 60000 });
await page.evaluate(async (s) => { await window.__yard.ready(); await window.__yard.loadSave(s, { save: true, taught: [] }); }, save);
await page.waitForTimeout(2500);
return await shot("NAME-0") + " " + JSON.stringify(errs.slice(-6));
