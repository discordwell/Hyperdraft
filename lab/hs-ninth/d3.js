const br=page.context().browser(), c=await br.newContext({viewport:{width:1728,height:934}}), p=await c.newPage(), out=[], bad=[];
p.on('pageerror',(e)=>bad.push(String(e).slice(0,300))); p.on('console',(m)=>m.type()==='error'&&bad.push(m.text().slice(0,200)));
const D='~/lab/hs-ninth', sh=(n)=>p.screenshot({path:D+'/'+n+'.png'});
try {
await p.goto(B+'/draft/hearthstone');
const id=await p.evaluate(async()=>{localStorage.setItem('hyperdraft:table:intro','["hearthstone"]'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'hearthstone',level:'regular',seed:9001})})).json()).id});
await p.goto(B+'/play/'+id); await p.waitForSelector('.t-play'); await wait(7000);
const drag=async(n,x,y,name)=>{const b=await p.evaluate((n)=>{const r=document.querySelectorAll('.t-hand-card')[n].getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}},n); await p.mouse.move(b.x,b.y,{steps:3}); await wait(300); await p.mouse.down(); await p.mouse.move(b.x,b.y-60,{steps:4}); await p.mouse.move(x,y,{steps:8}); await wait(1100); await sh(name); await p.keyboard.press('Escape'); await p.mouse.up(); await wait(700)};
await drag(4,1300,520,'d3-0'); await drag(0,1300,520,'d3-1'); await drag(2,1300,520,'d3-2');
const w=await p.evaluate(()=>{const r=document.querySelectorAll('.hs-power')[1].getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}}); await p.mouse.click(w.x,w.y); await wait(800); await sh('d3-3');
out.push('put back seen: '+await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>/Put back/.test(e.textContent)&&e.getBoundingClientRect().width).length));
} finally { await c.close() }
return out.join('\n')+'\nERR '+bad.join('|')
