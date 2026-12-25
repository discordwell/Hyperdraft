const sign = () => page.evaluate(() => [...document.querySelectorAll("[data-rule-sign]")].map((e) => e.textContent.trim()));
const out = [];
await page.evaluate(async () => { const y = window.__yard; await y.act("play:3"); await y.settle(); });
await page.waitForTimeout(800);
out.push("Duck played: " + JSON.stringify(await sign()));
return out.join("\n") + " " + (await shot("pot2-duck"));
