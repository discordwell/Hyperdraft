const dir="~/moth-tools/shots/"; const p=await open("ph",{w:844,h:390,touch:true}); await p.waitForFunction(()=>"__yard" in window,null,{timeout:80000}); await p.evaluate(()=>window.__yard.ready());
await p.evaluate(async()=>{await window.__yard.loadSave(null);await window.__yard.place(["deals","page:newRun"]);}); await p.locator('[data-setting="difficulty-hard"]').tap(); await p.waitForTimeout(900); await p.screenshot({path:dir+"ph2-new.png",timeout:60000});
await p.locator('[data-control="deal-two-moons"]').tap(); await p.waitForTimeout(2500); log(await p.evaluate(()=>JSON.stringify([window.__yard.observation().screen.view,window.__yard.observation().run.tuning?.name]))); await p.screenshot({path:dir+"ph2-after.png",timeout:60000});
await loadst(p,"fight-deal"); await p.waitForTimeout(900); await p.screenshot({path:dir+"ph2-fight.png",timeout:60000});
log(p.errs);
