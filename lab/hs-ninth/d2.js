const br=page.context().browser(), c=await br.newContext({viewport:{width:1728,height:934}}), p=await c.newPage(), out=[], bad=[];
p.on('pageerror',(e)=>bad.push(String(e).slice(0,300))); p.on('console',(m)=>m.type()==='error'&&bad.push(m.text().slice(0,200)));
const D='~/lab/hs-ninth', sh=(n)=>p.screenshot({path:D+'/'+n+'.png'});
const told=()=>p.evaluate(()=>[...document.querySelectorAll('.t-read, .t-note')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).join(' || '));
try {
await p.goto(B+'/draft/hearthstone');
const id=await p.evaluate(async()=>{localStorage.setItem('hyperdraft:table:intro','["hearthstone"]'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'hearthstone',level:'regular',seed:9001})})).json()).id});
await p.goto(B+'/play/'+id); await p.waitForSelector('.t-play'); await wait(7000);
const at=async(x,y,n)=>{await p.mouse.move(x,y,{steps:4}); await wait(800); out.push(`${x},${y}: `+await told()+'  ['+await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y); return e?.tagName+'.'+String(e?.className?.baseVal??e?.className)},[x,y])+']'); if(n) await sh(n)};
await at(1622,790,'d2-0'); await at(1660,850); await at(1622,900); await at(382,686); await at(1339,82); await at(400,270); await at(400,560); await at(1300,560); await at(1682,665); await at(168,780,'d2-1'); await at(168,900); await at(1295,825,'d2-2'); await at(90,325,'d2-3'); await at(480,82,'d2-4');
} finally { await c.close() }
return out.join('\n')+'\nERR '+bad.join('|')
