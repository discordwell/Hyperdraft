const st0=async()=>page.evaluate(async()=>{const id=location.pathname.split('/').pop(); const p=await (await fetch('/api/table/'+id+'?since=-1')).json(); return {b:p.steps.at(-1).board,last:p.last}});
let {b}=await st0(); const r=await thingAt(b.you.hand[0]); const t=await placeAt('table'); await down(r.x,r.y); await wait(60); await slide(r.x,r.y,t.x+40,t.y+t.h*.25); await wait(300); await up(); await wait(3500); await shot(N);
return problems().join('|')
