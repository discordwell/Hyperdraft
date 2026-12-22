import { open } from '~/tools/browse.mjs'
const base='http://127.0.0.1:8282', W=(ms)=>new Promise(r=>setTimeout(r,ms))
const { page, shot, close } = await open({ size:'desk', delay: 60, dir:'/tmp/pkm/screen/shots' })
await page.goto(base+'/draft')
const rank=(m)=>({attack:8,end:9,stop:7,retreat:10,energy:1,evolve:0,bench:0,ability:2,play:3,pick:0,part:0,stadium:2}[m.kind]??5)
let done=0
for (const seed of [61]) {
  const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level:'regular', seed, deck:'Dragapult', foe_deck:'Gardevoir' })
  const get=()=>page.evaluate(async(i)=>{const p=await(await fetch(`/api/table/${i}?since=0`)).json();const b=p.steps.at(-1).board;return {last:p.last,turn:p.turn,over:p.over,ask:b.ask,hand:b.you.hand.map(x=>b.cards[x]?.name),moves:p.moves.filter(m=>!m.why_not)}},id)
  const mk=(mv,at)=>page.evaluate(async([i,mv,at])=>{await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})})},[id,mv,at])
  let s; for(let k=0;k<1500;k++){ s=await get(); if(s.over)break; if(s.turn!=='you'){await W(120);continue}
    if(/discard 2 \(1/.test(s.ask?.words??'')) break
    const sup=s.moves.filter(m=>m.kind==='play'&&!/Ultra/.test(m.label)); await mk([...s.moves].sort((a,b)=>rank(a)-rank(b))[0].id,s.last) }
  if(s.over){console.log(seed,'over');continue}
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk'); await W(2500)
  const dump=()=>page.evaluate(()=>[...document.querySelectorAll('.t-hand-card')].map(e=>[e.textContent.slice(0,14),Math.round(e.getBoundingClientRect().left),getComputedStyle(e).opacity,e.className.replace('t-thing t-hand-card',''),e.dataset.picked??'-',e.style.getPropertyValue('--x')].join('|')))
  console.log(seed,s.ask.words,s.hand.join(','),await dump())
  const c=page.locator('.pk-hand .t-hand-card[data-can]').first(); await c.click(); await W(1500); console.log('after',await dump(), (await get()).ask?.words); await shot('pick2-'+seed)
  if(++done>=3) break
}
await close()
