import { open } from '~/tools/browse.mjs'
const base='http://127.0.0.1:8282'
const { page, shot, close } = await open({ size:'desk', delay: 60, dir:'/tmp/pkm/screen/shots' })
await page.goto(base+'/draft')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); localStorage.setItem('hyperdraft:table:pace','"fast"'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level:'regular', seed:7 })
const get=()=>page.evaluate(async(i)=>{const p=await(await fetch(`/api/table/${i}?since=999999`)).json();return {last:p.last,turn:p.turn,over:p.over,moves:p.moves.filter(m=>!m.why_not)}},id)
const mk=(mv,at)=>page.evaluate(async([i,mv,at])=>{await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})})},[id,mv,at])
let n=0
for(;n<40;){ const s=await get(); if(s.over)break; if(s.turn!=='you'){await new Promise(r=>setTimeout(r,300));continue}
  const rank = (m) => (m.kind === 'attack' ? 0 : /^toss|put_back|mulligan/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((n * 7 + m.id.length * 3) % 5) / 5
  const m=[...s.moves].sort((a,b)=>rank(a)-rank(b))[0]
  if(/Boss/.test(m.label)&&m.kind==='play'){ console.log(n,JSON.stringify(m));
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk'); await new Promise(r=>setTimeout(r,2500))
    const c=(t)=>page.evaluate((t)=>{const e=[...document.querySelectorAll('.t-board [data-thing]')].find(x=>x.dataset.thing===t);const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,h:e.className}},t)
    const a=await c(m.source), b=await c(m.targets[0]); console.log(a,b)
    await page.mouse.move(a.x,a.y); await page.mouse.down(); for(let i=1;i<=8;i++){await page.mouse.move(a.x+(b.x-a.x)*i/8,a.y+(b.y-a.y)*i/8);await new Promise(r=>setTimeout(r,14))}
    await new Promise(r=>setTimeout(r,400)); await shot('boss-1')
    console.log(await page.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return [e.className?.baseVal??e.className,e.closest('[data-thing]')?.outerHTML.slice(0,300)]},[b.x,b.y]))
    await page.mouse.up(); await new Promise(r=>setTimeout(r,700)); await shot('boss-2'); console.log((await get()).last,s.last); break }
  n++; await mk(m.id,s.last) }
await close()
