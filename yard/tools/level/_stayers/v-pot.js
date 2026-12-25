await load("pot"); await shot("pot-1-open"); await sign("open"); await hover("[data-rule-sign]", "pot-1-tip");
await load("pot2"); await shot("pot-2-turn2"); await sign("turn 2");
await act("endTurn:"); await shot("pot-3-hurt"); await sign("after two blows"); await txt(500);
await load("potshort"); await sign("one short"); await shot("pot-4-short");
const last = await page.evaluate(() => 1);
