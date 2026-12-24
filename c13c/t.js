let OUT="";
const z0=Date.now(); OUT+=await chain('Lay Petal',['Play Second Helping on Twiglet',{film:'d-t1-help'}]); OUT+=' ms '+(Date.now()-z0); await shot('d-t1-b'); const z1=Date.now(); OUT+=await chain(/Feed .* to Twiglet \(leaf\)/); OUT+=' feed ms '+(Date.now()-z1);await wait(800); await shot('d-t1-c');
; if(/NO MOVE|NOT MADE|ERR/.test(OUT)) return OUT+' STOPPED, turn not ended'; await roll('d-t1'); await click(await mid('.t-controls .t-end')); await wait(1000); const r9=await settle(); await wait(900); const c9=await cut(); await shot('d-t2'); return OUT+'\n'+r9+' '+c9
