const out=[]; await start(B,'hearthstone','regular',9020); await wait(6500);
const say=()=>page.evaluate(()=>[...document.querySelectorAll('.t-note')].map(e=>{const r=e.getBoundingClientRect(); return e.textContent+' @'+[r.left,r.top,r.width,r.height].map(Math.round)}).join('|')||'none');
const k=await placeAt('hearth'); await tap(k.x,k.y); await wait(500); out.push('tapped: '+await say()); await shot('fp-0');
await tap(200,330); await wait(300); out.push('elsewhere: '+await say());
await down(k.x,k.y); await wait(900); out.push('held: '+await say()); await shot('fp-1'); await up(); await wait(400); out.push('let go: '+await say());
return out.join('\n')+problems().join('|')
