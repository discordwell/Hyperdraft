const st0=async()=>page.evaluate(async()=>{const id=location.pathname.split('/').pop(); const p=await (await fetch('/api/table/'+id+'?since=-1')).json(); return {b:p.steps.at(-1).board,last:p.last}});
let {b}=await st0(); const out=[]; const note=()=>page.evaluate(()=>[...document.querySelectorAll('.t-note')].map(n=>n.textContent+' '+JSON.stringify(n.getBoundingClientRect().toJSON())).join('|')+' sheet:'+!!document.querySelector('.t-read'));
const fire=await placeAt('hearth'); const r=await thingAt(b.you.hand[2]); await down(r.x,r.y); await wait(60); await slide(r.x,r.y,fire.x,fire.y); await wait(300); await up(); await wait(2500);
({b}=await st0()); const T1=await thingAt(b.you.hand[0]); await tap(T1.x,T1.y); await wait(350); out.push(await note()); await shot(N+'-0');
await tap(200,H1); await wait(120); out.push('touched the table: '+await note());
await tap(T1.x,T1.y); await wait(300); await down(T1.x,T1.y); await wait(700); out.push('held: '+await note()); await shot(N+'-1'); await up(); await wait(200);
await tap(8,H1-40); await wait(300);
const M=await thingAt(b.you.power); await tap(M.x,M.y); await wait(300); out.push('power: '+await note()); await shot(N+'-2');
return out.join('\n')+problems().join('|')
