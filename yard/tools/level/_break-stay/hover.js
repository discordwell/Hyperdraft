// Points at a place and says what the page explains there.
await page.mouse.move(5, 500); await page.waitForTimeout(300);
await page.mouse.move(PX, PY, { steps: 4 }); await page.waitForTimeout(900);
const said = await page.evaluate(() => [...document.querySelectorAll('[role="tooltip"], [data-tip-layer] *, .tip')].map((x) => x.textContent.trim()).filter((x) => x !== "").slice(0, 4));
return JSON.stringify(said) + " " + (await shot("SHOT"));
