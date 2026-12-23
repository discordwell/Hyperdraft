const p=await open("press",{w:1728,h:934}); await p.waitForFunction(()=>"__yard" in window,null,{timeout:80000}); await p.evaluate(()=>window.__yard.ready()); log("ready",p.errs);
