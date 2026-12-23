const br=page.context().browser(), c=await br.newContext({viewport:{width:1728,height:934}}), p=await c.newPage(), out=[], bad=[];
p.on('pageerror',(e)=>bad.push(String(e).slice(0,300))); p.on('console',(m)=>m.type()==='error'&&bad.push(m.text().slice(0,200)));
const D='~/lab/hs-tenth', sh=(n)=>p.screenshot({path:D+'/'+n+'.png'});
const told=()=>p.evaluate(()=>[...document.querySelectorAll('.t-read, .t-note')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).join(' || '));
const open=async(seed)=>{ await p.goto(B+'/draft/hearthstone'); const id=await p.evaluate(async(seed)=>{localStorage.setItem('hyperdraft:table:intro','["hearthstone"]'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'hearthstone',level:'regular',seed})})).json()).id},seed); await p.goto(B+'/play/'+id); await p.waitForSelector('.t-play'); await wait(7000)};
const at=(sel,re)=>p.evaluate(([sel,s])=>{const e=[...document.querySelectorAll(sel)].find(e=>new RegExp(s).test((e.getAttribute('aria-label')??'')+' '+e.textContent)); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}},[sel,re]);
try {
await open(9047); const g=await p.evaluate(()=>{const e=[...document.querySelectorAll('.hs-grave')].sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)[0]; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}});
await p.mouse.click(g.x,g.y); await wait(1000); await sh('d2-grave'); await p.mouse.move(1480,640,{steps:4}); await wait(1000); out.push('grave: '+await told()); await sh('d2-grave2');
await open(9049); const m=await at('[data-thing]','Call Them Back'); await p.mouse.move(m.x,m.y,{steps:3}); await wait(300); await p.mouse.down(); await p.mouse.move(m.x,m.y-80,{steps:5}); await p.mouse.move(860,500,{steps:8}); await wait(500); await p.mouse.up(); await wait(1800); await sh('d2-ask');
await p.mouse.move(1027,775,{steps:4}); await wait(1000); out.push('ask: '+await told()); await sh('d2-ask2');
} finally { await c.close() }
return out.join('\n')+'\nERR '+bad.join('|')
