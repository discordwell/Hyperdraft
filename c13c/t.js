let OUT="";
OUT+=await chain(['Your Deep Lurker fires at their Night Hunter: 3 damage (3 → 0, sinks) unless it is guarded',{pic:'d-t4-fire',film:'d-t4-fire'}],['Your Flagship dives to Crush (1 Sonar)',{film:'d-t4-dive'}]);
; if(/NO MOVE|NOT MADE|ERR/.test(OUT)) return OUT+' STOPPED, turn not ended'; await roll('d-their4'); await click(await mid('.t-controls .t-end')); await wait(1000); const r9=await settle(); await wait(900); const c9=await cut(); await shot('d-5'); return OUT+'\n'+r9+' '+c9
