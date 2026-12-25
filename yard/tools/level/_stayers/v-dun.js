await load("dun"); await shot("dun-1-open"); await act("play:2:e1").catch(() => 0); await sign("a jab played"); await shot("dun-2-sign"); await hover("[data-rule-sign]", "dun-2-tip");
await page.evaluate(() => __yard.stage([14])); await sl(800); await sign("one haymaker on the clip"); await page.evaluate(() => __yard.stage([14, 15, 16])); await sl(800); await sign("more on the clip"); await shot("dun-3-less");
await page.evaluate(() => __yard.stage([])); await sl(500); await hover("[data-control=end-turn], [data-region=end-turn], button:has-text('END TURN')", "dun-4-end-tip");
await act("endTurn:"); await shot("dun-5-closed"); await txt(500);
await load("dunmiss"); await act("endTurn:"); await sign("turn 2 after a miss"); await txt(500);
