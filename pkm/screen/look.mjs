// node look.mjs <size> <moves> <deck> <foe> <seed> <shots...>: plays N moves by the API with the page open, shot after each listed
import { open } from '~/tools/browse.mjs'
const [,, size='desk', upto='12', deck='Charizard', foe='Dragapult', seed='7', every='4'] = process.argv
const base='http://127.0.0.1:8282'
const { page, shot, problems, close } = await open({ size, delay: 40, dir:'/tmp/pkm/screen/shots' })
await page.goto(base+'/draft')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); localStorage.setItem('hyperdraft:table:pace','"fast"'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level:'regular', seed:Number(seed), deck, foe_deck:foe })
console.log(id)
const get=()=>page.evaluate(async(i)=>{const p=await(await fetch(`/api/table/${i}?since=999999`)).json();return {last:p.last,turn:p.turn,over:p.over,moves:p.moves.filter(m=>!m.why_not)}},id)
const rank=(m)=>({attack:8,end:9,stop:7,retreat:10,energy:1,evolve:0,bench:0,ability:2,play:3,pick:0,part:0,stadium:2}[m.kind]??5)
let n=0
for(let k=0;k<Number(upto)*30&&n<Number(upto);k++){ const s=await get(); if(s.over)break; if(s.turn!=='you'){await new Promise(r=>setTimeout(r,300));continue}
  const m=[...s.moves].sort((a,b)=>rank(a)-rank(b))[0]; n++
  await page.evaluate(async([i,mv,at])=>{await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})})},[id,m.id,s.last]) }
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk',{timeout:30000}); await new Promise(r=>setTimeout(r,3500))
await shot(`look-${size}`); console.log(await problems()); await close()
