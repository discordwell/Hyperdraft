// foe.mjs <seed> <deck> <foe> <level> <turns>: what the other side's turns cost: when each step came from the server, when the page showed it
import { open } from '~/tools/browse.mjs'
const [,, seed, deck, foe, level='hard', turns='3'] = process.argv, base='http://127.0.0.1:8282', W=(ms)=>new Promise(r=>setTimeout(r,ms))
const { page, close } = await open({ size:'desk', delay: 60 })
await page.goto(base+'/draft')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); localStorage.setItem('hyperdraft:table:pace','"normal"'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level, seed:Number(seed), deck, foe_deck:foe })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
const get=()=>page.evaluate(async(i)=>{const p=await(await fetch(`/api/table/${i}?since=0`)).json();return {last:p.last,turn:p.turn,over:p.over,steps:p.steps.map(s=>[s.by,s.label??s.words??'',(s.beats??[]).length]),moves:p.moves.filter(m=>!m.why_not)}},id)
const mk=(mv,at)=>page.evaluate(async([i,mv,at])=>{const r=await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})});return r.status},[id,mv,at])
const watching=()=>page.evaluate(()=>[document.querySelector('.t-play').hasAttribute('data-watching'), (document.querySelector('.t-head, header')?.textContent??'').slice(0,90)])
const rank=(m)=>({attack:8,end:9,stop:7,retreat:10,energy:1,evolve:0,bench:0,ability:2,play:3,pick:0,part:0,stadium:2}[m.kind]??5)
for (let t=0;t<Number(turns);) { let s=await get(); if(s.over)break; if(s.turn!=='you'){await W(200);continue}
  await W(300); while((await watching())[0]) await W(150)
  const m=[...s.moves].sort((a,b)=>rank(a)-rank(b))[0]; const ends=/^(attack|end)$/.test(m.kind); const from=s.last; if(ends) console.log('---', m.label)
  await page.reload(); await page.waitForSelector('.t-play'); await W(600)
  const t0=Date.now(); await mk(m.id,s.last); if(!ends) continue
  let last=from, back=0, line=''
  for(;;){ s=await get(); if(s.last>last){ for(const st of s.steps.slice(s.steps.length-(s.last-last))) console.log('  server', ((Date.now()-t0)/1000).toFixed(1), st.join(' | ')); last=s.last }
    const [w,h]=await watching(); if(h!==line){line=h; console.log('      page', ((Date.now()-t0)/1000).toFixed(1), h.replace(/\s+/g,' '))}
    if((s.turn==='you'||s.over)&&!back) back=(Date.now()-t0)/1000
    if(back&&!w&&Date.now()-t0>1500){console.log('server done', back.toFixed(1), 'page done', ((Date.now()-t0)/1000).toFixed(1)); break} await W(120) } t++ }
await close()
