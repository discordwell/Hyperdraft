// node film.mjs <size> <plies> <deck> <foe> <seed> <out> <kind>: plays N moves by the API, then makes the first move of a kind (or ends the turn) and films
import { open } from '~/tools/browse.mjs'
import { mkdirSync, rmSync } from 'node:fs'
const [,, size='desk', upto='12', deck='Charizard', foe='Dragapult', seed='7', out='film', kind='end', every='350', count='30'] = process.argv
const base='http://127.0.0.1:8282', dir='/tmp/pkm/screen/film/'+out; rmSync(dir,{recursive:true,force:true}); mkdirSync(dir,{recursive:true})
const { page, shot, problems, close } = await open({ size, delay: 40, dir })
await page.goto(base+'/draft')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level:'regular', seed:Number(seed), deck, foe_deck:foe })
const get=()=>page.evaluate(async(i)=>{const p=await(await fetch(`/api/table/${i}?since=999999`)).json();return {last:p.last,turn:p.turn,over:p.over,moves:p.moves.filter(m=>!m.why_not)}},id)
const mk=(mv,at)=>page.evaluate(async([i,mv,at])=>{const r=await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})});return r.status},[id,mv,at])
const rank=(m)=>({attack:8,end:9,stop:7,retreat:10,energy:1,evolve:0,bench:0,ability:2,play:3,pick:0,part:0,stadium:2}[m.kind]??5)
let n=0,s
for(let k=0;k<3000;k++){ s=await get(); if(s.over)break; if(s.turn!=='you'){await new Promise(r=>setTimeout(r,300));continue}
  if(n>=Number(upto) && s.moves.some(m=>m.kind===kind)) break
  const m=[...s.moves].sort((a,b)=>rank(a)-rank(b))[0]; n++; await mk(m.id,s.last) }
console.log(n,s.over,s.moves.map(m=>m.label).join(' | ').slice(0,500))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk',{timeout:30000}); await new Promise(r=>setTimeout(r,2500))
const mv=s.moves.find(m=>m.kind===kind); if(mv){ console.log('makes',mv.label)
 if(kind==='end') await page.locator('.t-end').click(); else if(mv.source && kind!=='attack'){ const c=(t)=>page.evaluate((t)=>{const e=[...document.querySelectorAll('.t-board [data-thing]')].find(x=>x.dataset.thing===t);const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*.3}},t)
   const a=await c(mv.source), b=mv.targets[0]?await c(mv.targets[0]):{x:864,y:420}; await page.mouse.move(a.x,a.y); await page.mouse.down(); for(let i=1;i<=8;i++){await page.mouse.move(a.x+(b.x-a.x)*i/8,a.y+(b.y-a.y)*i/8);await new Promise(r=>setTimeout(r,14))} await new Promise(r=>setTimeout(r,500)); await shot('00-aim'); await page.mouse.up(); await page.mouse.move(864,700) }
 else { await page.locator(`[data-move="${mv.id}"], .pk-strike[role=button]:not([aria-disabled])`).first().click() } }
for(let i=0;i<Number(count);i++){ await shot(String(i).padStart(2,'0')); await new Promise(r=>setTimeout(r,Number(every))) }
console.log(await problems()); await close()
