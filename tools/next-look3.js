const dir="~/moth-tools/shots/"; const p=await open("next3",{w:1728,h:934}); await p.waitForFunction(()=>"__yard" in window,null,{timeout:80000}); await p.evaluate(()=>window.__yard.ready());
const shot=(n,clip)=>p.screenshot({path:dir+n+".png",timeout:60000,...(clip?{clip}:{})});
const drag=async(name,x,y)=>{ const c=p.locator(`[data-card]:has-text("${name}"), [data-uid]:has-text("${name}")`).last(); const b=await c.boundingBox(); if(!b){log("no "+name);return;} await p.mouse.move(b.x+b.width/2,b.y+40); await p.mouse.down(); await p.mouse.move(x,y,{steps:8}); await p.mouse.up(); };
await loadst(p,"n-wall"); await p.waitForTimeout(1200); for (const c of ["Sea Wall","Cocoon","Cocoon","Cocoon"]) { await drag(c,860,300); await p.waitForTimeout(900); } await shot("n2-wall0");
await p.mouse.click(1595,866); log("ended"); for (let i=0;i<14;i++){ await p.waitForTimeout(330); await shot("n2-wall"+String(i+1).padStart(2,"0")); }
log(p.errs);
