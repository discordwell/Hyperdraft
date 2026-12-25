await load("dun"); await shot("dun-p1"); await load("dunmiss"); await act("endTurn:"); await page.evaluate(() => __yard.stage([])); await shot("dun-p2");
