const dir="~/moth-tools/shots/";
const p=await open("press",{w:1728,h:934}); await p.waitForFunction(()=>"__yard" in window); await p.evaluate(()=>window.__yard.ready());
await p.evaluate(async()=>{await window.__yard.loadSave(null);await window.__yard.place(["deals","page:newRun"]);await window.__yard.settled?.()});
await p.locator('[data-setting="difficulty-hard"]').click(); await p.waitForTimeout(500);
const c=p.locator('[data-control="deal-two-moons"]'); await c.hover(); await p.waitForTimeout(300); await p.screenshot({path:dir+"press-1-hover.png"});
await c.click(); await p.waitForTimeout(2500); await p.screenshot({path:dir+"press-2-after.png"});
log(await p.evaluate(()=>{const o=window.__yard.observation();return JSON.stringify({view:o.screen.view,act:o.run.act,hard:o.run.difficulty,keys:Object.keys(o.run),deal:o.run.deal??o.run.tuning??null})}));
log(p.errs);
