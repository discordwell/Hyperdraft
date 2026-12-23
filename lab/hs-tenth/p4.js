const out=[]; await start(B,'hearthstone','regular',9038); await wait(6500);
const words=()=>page.evaluate(()=>[...document.querySelectorAll('.t-announce-words, .hs-up-words')].filter(e=>e.getBoundingClientRect().width>20).map(e=>e.className+': '+e.innerText.replace(/\s*\n\s*/g,' / ')).join(' || '));
await page.evaluate(()=>[...document.querySelectorAll('button.t-end')][0].click());
const seen=new Set(); let n=0; const t=Date.now();
while(Date.now()-t<9000){ const w=await words(); if(w&&!seen.has(w)){ seen.add(w); out.push(((Date.now()-t)/1000).toFixed(1)+' '+w); await wait(250); await shot('p4-'+n++)} await wait(25)}
return out.join('\n')+'\nERR '+problems().join('|')
