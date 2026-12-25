const heart = async (n) => out.push(n + " heart: " + (await page.evaluate(() => [...document.querySelectorAll("[data-heart-tag]")].map((e) => `loss=${e.dataset.heartTag} then=${e.querySelector("[data-heart-then]")?.dataset.heartThen ?? ""} label=${e.getAttribute("aria-label")}`).join(" ;; "))));
await load("funshort"); await sign("Funhouse T1"); await hover("[data-rule-sign]", "block-0-funsign");
await load("block"); await shot("block-1-open"); await sign("T1"); await heart("T1");
await load("blockshort"); await sign("T2"); await heart("T2"); await shot("block-2-short"); await page.evaluate(() => __yard.stage([12, 13])); await sl(900); await heart("closing"); await shot("block-3-closing"); await hover("[data-heart-tag]", "block-4-tip"); await hover("[data-control=end-turn], [data-region=end-turn], button:has-text('CLOSE THE CASE')", "block-5-button");
await act("endTurn:12,13"); await shot("block-6-closed"); await txt(300);
