const br=page.context().browser(), c=await br.newContext({viewport:{width:1728,height:934}}), p=await c.newPage(), out=[], bad=[];
p.on('pageerror',(e)=>bad.push(String(e).slice(0,300))); p.on('console',(m)=>m.type()==='error'&&bad.push(m.text().slice(0,200)));
const D='~/lab/hs-ninth', sh=(n)=>p.screenshot({path:D+'/'+n+'.png'});
const told=()=>p.evaluate(()=>[...document.querySelectorAll('.t-read, .t-note')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).join(' || '));
try {
await p.goto(B+'/draft/hearthstone');
const id=await p.evaluate(async()=>{localStorage.setItem('hyperdraft:table:intro','["hearthstone"]'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'hearthstone',level:'regular',seed:9001})})).json()).id});
await p.goto(B+'/play/'+id); await p.waitForSelector('.t-play'); await wait(8000); await sh('d1-0');
const ask=async(sel,n=0)=>{const b=await p.evaluate(([s,n])=>{const e=[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width)[n]; if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}},[sel,n]); if(!b) return sel+': none'; await p.mouse.move(b.x,b.y,{steps:3}); await wait(650); const t=await told(); await p.mouse.move(5,500); await wait(250); return sel+' '+n+': '+t};
for (const [s,n] of [['.hs-threat',0],['.hs-threat',1],['.hs-mana',0],['.hs-mana',1],['.hs-kiln',0],['[data-say^="It may be"]',0],['.hs-grave',0],['.hs-grave',1],['.hs-deck',0],['.hs-backs',0],['.hs-weapon',0],['.hs-power',0],['.hs-power',1],['.hs-disc',0],['.hs-minion[data-who=you]',0],['.hs-minion[data-who=you]',1],['.hs-minion[data-who=you]',2],['.hs-minion[data-who=foe]',0],['.hs-stone',0],['.hs-stone',7],['.t-hand-card',0],['.t-hand-card',1],['.t-hand-card',2],['.t-hand-card',4],['.t-hand-card',5],['.hs-hero',0]]) out.push(await ask(s,n));
await p.mouse.move(864,400); await wait(700); out.push('bare theirs: '+await told()); await p.mouse.move(700,640); await wait(700); out.push('bare mine: '+await told());
await p.mouse.move(5,500); await wait(300); const c0=await p.evaluate(()=>{const r=document.querySelectorAll('.t-hand-card')[5].getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+40}}); await p.mouse.move(c0.x,c0.y,{steps:3}); await wait(700); await sh('d1-1');
} finally { await c.close() }
return out.join('\n')+'\nERR '+bad.join('|')
