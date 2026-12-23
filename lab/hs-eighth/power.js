const st0=async()=>page.evaluate(async()=>{const id=location.pathname.split('/').pop(); const p=await (await fetch('/api/table/'+id+'?since=-1')).json(); return {b:p.steps.at(-1).board,last:p.last}});
const {b,last}=await st0(); const out=['last '+last];
const w=await thingAt(b.you.power); await tap(w.x,w.y); await wait(180); await shot('pw-0'); await wait(500); await shot('pw-1');
await tap(w.x,w.y-150); await wait(600); out.push('elsewhere: '+(await st0()).last+' held '+await page.evaluate(()=>document.querySelector('[data-held]')?.getAttribute('aria-label'))); await shot('pw-2');
await tap(w.x,w.y); await wait(120); await tap(w.x,w.y); await wait(500); out.push('two quick: '+(await st0()).last);
await tap(w.x,w.y); await wait(700); out.push('again: '+(await st0()).last); await shot('pw-3'); await wait(1500); await shot('pw-4');
return out.join('\n')+problems().join('|')
