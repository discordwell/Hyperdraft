await load("chairs"); await shot("chairs-1-open"); const uid = await page.evaluate(() => JSON.stringify([...document.querySelectorAll("[data-enemy-uid]")].map((e) => [e.dataset.enemyUid, e.innerText.replace(/\n+/g, " ").slice(0, 40)]))); out.push(uid);
await load("chairs3"); await sign("T3"); await shot("chairs-2-t3"); await txt(500);
await load("chairsup"); await shot("chairs-3-bishop"); await sign("bishop up"); await txt(500);
