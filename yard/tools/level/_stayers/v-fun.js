const heart = async (n) => out.push(n + " heart: " + (await page.evaluate(() => [...document.querySelectorAll("[data-heart-tag]")].map((e) => `loss=${e.dataset.heartTag} then=${e.querySelector("[data-heart-then]")?.dataset.heartThen ?? ""} label=${e.getAttribute("aria-label")}`).join(" ;; "))));
await load("fun"); await shot("fun-1-open"); await sign("T1"); await heart("T1"); await hover("[data-rule-sign]"); await hover("[data-heart-tag]", "fun-2-heart-tip");
await load("funshort"); await page.evaluate(() => __yard.stage([12, 13])); await sl(900); await heart("closing on T1"); await shot("fun-3-closing"); await hover("[data-heart-tag]", "fun-4-closing-tip"); await hover("[data-control=end-turn], [data-region=end-turn], button:has-text('CLOSE THE CASE')", "fun-5-button");
await act("endTurn:12,13"); await shot("fun-6-closed"); await txt(400);
await load("fun2"); await sign("T2"); await heart("T2"); await shot("fun-7-t2"); await hover("[data-rule-sign]");
await load("funlate"); await page.evaluate(() => __yard.stage([12, 13])); await sl(900); await heart("closing on T3"); await shot("fun-8-late");
