const p=pages.main;
log(await dragCard(p,"First Light","e1")); await p.waitForTimeout(900);
log(await dragCard(p,"Afterglow","e1")); await p.waitForTimeout(900);
await p.screenshot({path:shots+"/f3.png"});
log(await clickText(p,"End turn")); await p.waitForTimeout(3500);
log((await txt(p)).slice(0,500)); log((await hand(p)).map(c=>c.t));
await p.screenshot({path:shots+"/f4.png"});
log(await p.evaluate(()=>Object.keys(window.__yard||{})));
