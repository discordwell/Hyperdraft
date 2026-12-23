const dir="~/moth-tools/shots/"; const p=await open("dark",{w:1728,h:934}); await p.waitForFunction(()=>"__yard" in window,null,{timeout:80000}); await p.evaluate(()=>window.__yard.ready());
for (const s of ["dk-quay","dk-fight"]) { await loadst(p,s); await p.waitForTimeout(1200); await p.screenshot({path:dir+s+".png",timeout:60000}); }
log(p.errs);
