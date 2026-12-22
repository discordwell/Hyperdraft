import { open } from '~/tools/browse.mjs'
import { mkdirSync, rmSync } from 'node:fs'
const [,, size='desk', deck='Miraidon', seed='92', re='Puts \\d+ damage']=process.argv, base='http://127.0.0.1:8282', dir='/tmp/pkm/screen/film/counters-'+size, W=(ms)=>new Promise(r=>setTimeout(r,ms))
const fresh=()=>{rmSync(dir,{recursive:true,force:true});mkdirSync(dir,{recursive:true})}; fresh()
const { page, close } = await open({ size, delay: 40, dir })
await page.goto(base+'/draft')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); localStorage.setItem('hyperdraft:table:pace','"normal"'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level:'hard', seed:Number(seed), deck, foe_deck:'Dragapult' })
const get=(n)=>page.evaluate(async([i,n])=>{const p=await(await fetch(`/api/table/${i}?since=${n}`)).json();return {last:p.last,turn:p.turn,over:p.over,steps:p.steps.map(s=>s.label),moves:p.moves.filter(m=>!m.why_not)}},[id,n])
const mk=(mv,at)=>page.evaluate(async([i,mv,at])=>{await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})})},[id,mv,at])
const rank=(m)=>({attack:8,end:9,stop:7,retreat:10,energy:1,evolve:0,bench:0,ability:2,play:3,pick:0,part:0,stadium:2}[m.kind]??5)
for(let k=0;k<400;k++){ const s=await get(999999); if(s.over)break; if(s.turn!=='you'){await W(300);continue}
  const m=[...s.moves].sort((a,b)=>rank(a)-rank(b))[0]
  if(m.kind!=='end'){ await mk(m.id,s.last); continue }
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk'); await W(1800); await page.locator('.t-end').click(); const t0=Date.now(); fresh(); let n=0
  for(;n<330;){ await page.screenshot({path:`${dir}/${String(n++).padStart(3,'0')}.jpg`,type:'jpeg',quality:70}); await W(120); if(n>6&&await page.evaluate(()=>!document.querySelector('.t-play').hasAttribute('data-watching'))) break }
  const now=await get(s.last-1); const hit=now.steps.find(l=>new RegExp(re).test(l)); console.log('turn shown in',((Date.now()-t0)/1000).toFixed(1),'s,',n,'shots,',now.steps.length,'steps', hit??''); if(hit) break }
await close()
