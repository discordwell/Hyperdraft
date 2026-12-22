// node slow.mjs <seed> <rate>: Boss's Orders dragged fast onto the bench, on a slowed page, again and again after an undo or in fresh matches
import { open } from '~/tools/browse.mjs'
const [,, seeds='7,8,9,10', rate='6', wait0='380', steps='8', size='desk'] = process.argv
const base='http://127.0.0.1:8282', W=(ms)=>new Promise(r=>setTimeout(r,ms))
const { page, shot, close } = await open({ size, delay: 60, dir:'/tmp/pkm/screen/shots' })
const cdp = await page.context().newCDPSession(page)
await page.goto(base+'/draft')
const rank=(m)=>({attack:8,end:9,stop:7,retreat:10,energy:1,evolve:0,bench:0,ability:2,play:3,pick:0,part:0,stadium:2}[m.kind]??5)
for (const seed of seeds.split(',')) {
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
  const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level:'regular', seed:Number(seed), deck:'Charizard', foe_deck:'Dragapult' })
  const get=()=>page.evaluate(async(i)=>{const p=await(await fetch(`/api/table/${i}?since=999999`)).json();return {last:p.last,turn:p.turn,over:p.over,moves:p.moves.filter(m=>!m.why_not)}},id)
  const mk=(mv,at)=>page.evaluate(async([i,mv,at])=>{await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})})},[id,mv,at])
  let s; for(let k=0;k<2000;k++){ s=await get(); if(s.over)break; if(s.turn!=='you'){await W(150);continue}
    if(s.moves.some(m=>/Boss/.test(m.label))) break; await mk([...s.moves].sort((a,b)=>rank(a)-rank(b))[0].id,s.last) }
  const m=s.moves.find(m=>/Boss/.test(m.label)); if(!m){console.log(seed,'none');continue}
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk'); await W(2500)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:Number(rate)})
  const c=(t)=>page.evaluate((t)=>{const e=[...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find(x=>x.dataset.thing===t);const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}},t)
  const a=await c(m.source), g=await c(m.targets[0]); const n=Number(steps)
  await page.mouse.move(a.x,a.y); await page.mouse.down(); for(let i=1;i<=n;i++){ await page.mouse.move(a.x+(g.x-a.x)*i/n,a.y+(g.y-a.y)*i/n); if(Number(wait0)) await W(14) } await W(Number(wait0)); await page.mouse.up()
  let ok=false; for(let i=0;i<30&&!ok;i++){ await W(150); ok=(await get()).last!==s.last }
  console.log(seed, m.label, ok?'made':'LOST'); if(!ok) await shot('lost-'+seed)
}
await close()
