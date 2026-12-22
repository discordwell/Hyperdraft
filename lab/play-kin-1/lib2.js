const od=S.drag0||S.drag; S.drag0=od; S.drag=async(f,t,o)=>{ if(typeof f=='string'){await S.stable(f); const c=await S.c(f); const u=await S.under(...c); const want=(f.match(/data-thing=(\w+)/)||[])[1]; if(want&&u!==want) S.miss=(S.miss||[]).concat(`${want} got ${u}`);} return od(f,t,o);};
return 'ok'
