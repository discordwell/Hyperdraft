const out=[]; await start(B,'hearthstone','regular',9001); await wait(7000); await shot('p2-0');
const told=()=>page.evaluate(()=>[...document.querySelectorAll('.t-read, .t-note')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).join(' || '));
const b=await box('.hs-minion[data-who=you]'); await down(b.x,b.y); await wait(900); out.push('minion: '+await told()); await shot('p2-1'); await up(); await wait(300); await tap(195,8); await wait(400);
const z=await page.evaluate(()=>{const r=[...document.querySelectorAll('.t-hand-card')].at(-1).getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}}); await down(z.x,z.y); await wait(900); out.push('dear: '+await told()); await shot('p2-2'); await up();
return out.join('\n')+problems().join('|')
