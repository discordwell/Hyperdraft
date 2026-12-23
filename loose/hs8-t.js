await start(B,'hearthstone','regular',9044); await wait(6500);
const e=await box('.t-controls .t-end'); const n='d44'; await tap(e.x,e.y);
const out=[]; const t0=Date.now(); let i=0; const W0=1728>700
while(Date.now()-t0<5000){ const has=await page.evaluate(()=>{const l=[...document.querySelectorAll('.t-line:not([data-quiet])')].filter(x=>x.style.visibility!=='hidden'&&x.querySelector('g path')?.getAttribute('d')); const a=document.querySelector('.t-announce-card'); return (l.length?'L':'')+(a?'A:'+a.dataset.card:'')});
 if(has.includes('L')&&has.includes('A')){ await page.screenshot({path:'~/lab/hs-eighth'+'/b/'+n+'-'+String(i).padStart(2,'0')+'.jpg',type:'jpeg',quality:80}); out.push(Date.now()-t0+' '+has); i++; await wait(200) } else await wait(30) }
return out.join('\n')+problems().join('|')
