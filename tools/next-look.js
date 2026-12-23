const dir="~/moth-tools/shots/"; const p=await open("next",{w:1728,h:934}); await p.waitForFunction(()=>"__yard" in window,null,{timeout:80000}); await p.evaluate(()=>window.__yard.ready());
const shot=(n)=>p.screenshot({path:dir+n+".png",timeout:60000});
const drag=async(name,x,y)=>{ const c=p.locator(`[data-card]:has-text("${name}"), [data-uid]:has-text("${name}")`).last(); const b=await c.boundingBox(); if(!b){log("no "+name);return;} await p.mouse.move(b.x+b.width/2,b.y+40); await p.mouse.down(); await p.mouse.move(x,y,{steps:8}); await p.mouse.up(); };
await loadst(p,"n-one"); await p.waitForTimeout(1500); await p.mouse.move(1250,430); await p.waitForTimeout(900); await shot("n-sign");
log(await p.evaluate(()=>[...document.querySelectorAll("*")].filter(e=>e.children.length===0&&/none if you have/.test(e.textContent||"")).map(e=>e.textContent).slice(0,3)));
await drag("First Light",1250,430); await p.waitForTimeout(2600); await shot("n-one");
await loadst(p,"n-two"); await p.waitForTimeout(1200); await drag("First Light",1250,430); await p.waitForTimeout(2600); await shot("n-two");
await loadst(p,"n-wall"); await p.waitForTimeout(1200); for (const c of ["Sea Wall","Cocoon","Cocoon","Cocoon"]) { await drag(c,860,300); await p.waitForTimeout(900); } await shot("n-wall0");
await p.keyboard.press("e"); for (let i=0;i<9;i++){ await p.waitForTimeout(420); await shot("n-wall"+(i+1)); }
log(p.errs);
