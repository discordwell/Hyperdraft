const br=page.context().browser(), c=await br.newContext({viewport:{width:1728,height:934}}), p=await c.newPage(), out=[], bad=[];
p.on('pageerror',(e)=>bad.push(String(e).slice(0,300))); p.on('console',(m)=>m.type()==='error'&&bad.push(m.text().slice(0,200)));
const D='~/lab/hs-tenth', sh=(n)=>p.screenshot({path:D+'/'+n+'.png'});
const told=()=>p.evaluate(()=>[...document.querySelectorAll('.t-read, .t-note')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).join(' || '));
try {
await p.goto(B+'/draft/hearthstone');
const id=await p.evaluate(async()=>{localStorage.setItem('hyperdraft:table:intro','["hearthstone"]'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'hearthstone',level:'regular',seed:9047})})).json()).id});
await p.goto(B+'/play/'+id); await p.waitForSelector('.t-play'); await wait(8000);
const find=(sel)=>p.evaluate((sel)=>[...document.querySelectorAll(sel)].map(e=>{const r=e.getBoundingClientRect(); return {label:e.getAttribute('aria-label')??'',x:r.left+r.width/2,y:r.top+r.height/2,h:r.top<window.innerHeight/2}}),sel);
const all=await find('.t-thing, [data-thing]'); out.push(all.map(a=>a.label.slice(0,40)+'@'+Math.round(a.x)+','+Math.round(a.y)).join('\n'));
let i=0; const point=async(re,name)=>{const t=all.find(a=>re.test(a.label)); if(!t){out.push('NOT FOUND '+re);return} await p.mouse.move(t.x-3,t.y-3); await p.mouse.move(t.x,t.y,{steps:3}); await wait(1000); out.push(name+': '+await told()); await sh('d1-'+name)};
await point(/Old Fox/,'fox'); await point(/face down/,'trap'); await point(/Arrow/,'power'); await point(/Ember Blade/,'blade'); await point(/Falling Star/,'star'); await point(/Candle Priestess/,'candle'); await point(/Banner Bearer/,'mybanner'); await point(/Inuo/,'hero');
} finally { await c.close() }
return out.join('\n')+'\nERR '+bad.join('|')
