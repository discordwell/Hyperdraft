let OUT="";
OUT+=await chain(['You strike out the torch in the cave',{film:'d-t5-torch'}],[/Atraxa.*strikes their Snow Golem/,{pic:'d-t5-aim',film:'d-t5-a'}],['Play Carnophage in the cave']);
; if(/NO MOVE|NOT MADE|ERR/.test(OUT)) return OUT+' STOPPED, turn not ended'; await roll('d-f5'); await click(await mid('.t-controls .t-end')); await wait(1000); const r9=await settle(); await wait(900); const c9=await cut(); await shot('d-t6'); return OUT+'\n'+r9+' '+c9
