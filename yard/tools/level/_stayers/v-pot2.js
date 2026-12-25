await load("pot2"); await hover("[data-rule-sign]", "pot-5-tip"); await hover(".enc-pays, [data-paying], [data-region=pays]", null);
out.push(JSON.stringify(await page.evaluate(() => Object.keys(window.__yard))));
await page.keyboard.press("Escape");
const card = async (name) => (await page.locator(`[data-card="${name}"], [data-card-id="${name}"]`).first().boundingBox().catch(() => null));
out.push("jab at " + JSON.stringify(await card("jab")));
