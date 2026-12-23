const out=[]; await start(B,'hearthstone','regular',9047); await wait(7000);
const told=()=>page.evaluate(()=>[...document.querySelectorAll('.t-read, .t-note')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).join(' || '));
const at=(re)=>page.evaluate((s)=>{const e=[...document.querySelectorAll('[data-thing]')].find(e=>new RegExp(s).test(e.getAttribute('aria-label')??'')); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}},re);
let i=0; for (const re of ['Old Fox','face down','Arrow','Candle Priestess']){const z=await at(re); await down(z.x,z.y); await wait(900); out.push(re+': '+await told()); await shot('p2-'+i++); await up(); await wait(400); await tap(195,430); await wait(500)}
return out.join('\n')+'\nERR '+problems().join('|')
