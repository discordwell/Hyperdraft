const p=await open("main"); await p.waitForTimeout(3500);
for (const t of ["New run","Hard","Start"]) { log(await clickText(p,t)); await p.waitForTimeout(1200); }
await p.waitForTimeout(1500);
await p.screenshot({path:shots+"/f1.png"}); log((await txt(p)).slice(0,600));
