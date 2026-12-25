// Drags the cards named, by hand, into the folder, one after another.
const names = "NAMES".split(",");
const out = [];
for (const n of names) {
  const box = await page.evaluate((name) => {
    const el = [...document.querySelectorAll("*")].filter((x) => x.children.length === 0 && x.textContent.trim().toLowerCase() === name.toLowerCase()).map((x) => x.getBoundingClientRect()).filter((r) => r.top > window.innerHeight * 0.6)[0];
    return el ? { x: el.x + el.width / 2, y: el.y + 90 } : null;
  }, n);
  if (!box) { out.push("no card " + n); continue; }
  await page.mouse.move(box.x, box.y); await page.waitForTimeout(200);
  await page.mouse.down(); await page.mouse.move(1000, 700, { steps: 6 }); await page.mouse.move(XX, 740, { steps: 8 }); await page.waitForTimeout(200);
  await page.mouse.up(); await page.waitForTimeout(700);
  out.push("dragged " + n);
}
await page.mouse.move(860, 420); await page.waitForTimeout(500);
return out.join("; ") + " " + (await shot("SHOT")) + " staged " + JSON.stringify(await page.evaluate(() => window.__yard.staged()));
