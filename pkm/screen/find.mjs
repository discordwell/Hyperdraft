// node find.mjs <size> <deck> <foe> <seed> <regex on offered label or ask> <out> [nth]: plays by the API until a legal move label matches, then shoots
import { open } from '~/tools/browse.mjs'
const [,, size, deck, foe, seed, re, out, nth='1', level='regular', hover=''] = process.argv
const base='http://127.0.0.1:8282'
const { page, shot, problems, close } = await open({ size, delay: 20, dir:'/tmp/pkm/screen/shots' })
await page.goto(base+'/draft')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level, seed:Number(seed), deck, foe_deck:foe })
const get=()=>page.evaluate(async(i)=>{const p=await(await fetch(`/api/table/${i}?since=0`)).json();const st=p.steps[p.steps.length-1];return {last:p.last,turn:p.turn,over:p.over,ask:st?.board?.ask?.words??'',where:st?.board?.ask?.where??'',moves:p.moves.filter(m=>!m.why_not)}},id)
const mk=(mv,at)=>page.evaluate(async([i,mv,at])=>{const r=await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})});return r.status},[id,mv,at])
const rank=(m)=>({attack:8,end:9,stop:7,retreat:10,energy:1,evolve:0,bench:0,ability:2,play:3,pick:0,part:0,stadium:2}[m.kind]??5)
let s, seen=0, r=new RegExp(re)
for(let k=0;k<4000;k++){ s=await get(); if(s.over)break; if(s.turn!=='you'){await new Promise(r=>setTimeout(r,250));continue}
  if(r.test(s.ask+' @'+s.where) || s.moves.some(m=>r.test(m.kind+': '+m.label))) { if(++seen>=Number(nth)) break }
  const m=[...s.moves].sort((a,b)=>rank(a)-rank(b))[0]; await mk(m.id,s.last) }
console.log(id, s.over, '|', s.ask, '|', s.moves.map(m=>m.kind+': '+m.label).join(' ; ').slice(0,900))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk',{timeout:30000}); await new Promise(r=>setTimeout(r,2600)); if(hover){ await page.locator(hover).first().hover(); await new Promise(r=>setTimeout(r,900)) } await shot(out)
for (const q of (process.env.CLICK||'').split('=>').filter(Boolean)) { await page.locator(q).first().click({position: undefined}); await page.mouse.move(864,800); await new Promise(r=>setTimeout(r,900)); await shot(out+'-click') }
const drag=process.env.DRAG // "selA=>selB": pull the one onto the other, shoot, let go, shoot
if(drag){ const [a,b]=drag.split('=>'); const mid=async(q)=>{const r=await page.locator(q).first().boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2}}
  const A=await mid(a),B=await mid(b); await page.mouse.move(A.x,A.y); await page.mouse.down(); for(let i=1;i<=10;i++){await page.mouse.move(A.x+(B.x-A.x)*i/10,A.y+(B.y-A.y)*i/10); await new Promise(r=>setTimeout(r,25))}
  await new Promise(r=>setTimeout(r,700)); await shot(out+'-pull'); await page.mouse.up(); await new Promise(r=>setTimeout(r,1500)); await shot(out+'-done') }
console.log(await problems()); await close()
