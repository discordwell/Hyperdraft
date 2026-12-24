let OUT="";
OUT+=await chain('Play Toxic Loan on their Stag','Play Bloodhound on their Stag','Borrow 2 on Bloodhound','Play Hedgehog','Line up Black Swan'); await click(await mid('.t-controls .t-end')); await wait(1500); await settle(); await wait(800);
; if(/NO MOVE|NOT MADE|ERR/.test(OUT)) return OUT+' STOPPED, turn not ended'; await roll('d-f5'); await click(await mid('.t-controls .t-end')); await wait(1000); const r9=await settle(); await wait(900); const c9=await cut(); await shot('d-t6'); return OUT+'\n'+r9+' '+c9
