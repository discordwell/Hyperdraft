const br=page.context().browser(), c=await br.newContext({viewport:{width:1728,height:934}}), p=await c.newPage(), out=[], bad=[];
p.on('pageerror',(e)=>bad.push(String(e).slice(0,200)));
const D='~/lab/hs-eighth', sh=(n)=>p.screenshot({path:D+'/'+n+'.png'});
try {
await p.goto(B+'/draft/hearthstone');
const id=await p.evaluate(async()=>{localStorage.setItem('hyperdraft:table:intro','["hearthstone"]'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'hearthstone',level:'regular',seed:9020})})).json()).id});
await p.goto(B+'/play/'+id); await p.waitForSelector('.t-play'); await wait(7000);
const st1=async()=>p.evaluate(async()=>{const id=location.pathname.split('/').pop(); const q=await (await fetch('/api/table/'+id+'?since=-1')).json(); return {b:q.steps.at(-1).board,last:q.last}});
const {b,last}=await st1(); out.push('last '+last);
const at=(id)=>p.evaluate((id)=>{const e=[...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find(x=>x.dataset.thing===id),r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}},id);
const ch=()=>p.evaluate(()=>'box '+[...document.querySelectorAll('.t-choice-one')].map(e=>e.textContent.trim().slice(0,60)).join('|')+' again '+!!document.querySelector('[data-again]')+' putback '+[...document.querySelectorAll('button')].filter(e=>/Put back/.test(e.textContent)).length);
await sh('dk-0');
const k=await p.evaluate(()=>{const r=document.querySelector('.hs-kiln').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}});
await p.mouse.move(k.x,k.y); await wait(700); await sh('dk-1'); out.push('fire: '+await p.evaluate(()=>[...document.querySelectorAll('.t-note')].map(e=>e.textContent).join('|')));
const w=await at(b.you.power); await p.mouse.move(w.x,w.y,{steps:4}); await wait(400); await p.mouse.click(w.x,w.y); await wait(700); out.push('power clicked: '+await ch()+' last '+(await st1()).last); await sh('dk-2');
await p.keyboard.press('Escape'); await wait(300); out.push('escape: '+await ch());
await p.mouse.move(w.x,w.y); await p.mouse.down(); await p.mouse.move(w.x,w.y-60,{steps:4}); await p.mouse.move(860,430,{steps:8}); await wait(500); await p.mouse.up(); await wait(900); out.push('dragged: last '+(await st1()).last);
} finally { await c.close() }
return out.join('\n')+' '+bad.join('|')
