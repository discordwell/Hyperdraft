import { open } from '~/tools/browse.mjs'
const [,, deck, foe, seed, upto='30', out='touch'] = process.argv, base='http://127.0.0.1:8282', W=(ms)=>new Promise(r=>setTimeout(r,ms))
const { page, shot, problems, close } = await open({ size:'desk', delay: 20, dir:'/tmp/pkm/screen/shots' })
await page.goto(base+'/draft')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level:'hard', seed:Number(seed), deck, foe_deck:foe })
const get=()=>page.evaluate(async(i)=>{const p=await(await fetch(`/api/table/${i}?since=999999`)).json();return {last:p.last,turn:p.turn,over:p.over,moves:p.moves.filter(m=>!m.why_not)}},id)
const mk=(mv,at)=>page.evaluate(async([i,mv,at])=>{await fetch(`/api/table/${i}/move`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:mv,at})})},[id,mv,at])
const rank=(m)=>({attack:8,end:9,stop:7,retreat:10,energy:1,evolve:0,bench:0,ability:2,play:3,pick:0,part:0,stadium:2}[m.kind]??5)
let n=0; for(let k=0;k<3000;k++){ const s=await get(); if(s.over)break; if(s.turn!=='you'){await W(250);continue} if(n>=Number(upto)&&s.moves.some(m=>m.kind==='end'))break; const m=[...s.moves].sort((a,b)=>rank(a)-rank(b))[0]; n++; await mk(m.id,s.last) }
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk'); await W(2500)
const things=await page.evaluate(()=>[...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].map(e=>{const r=e.getBoundingClientRect();const p=[[.5,.5],[.5,.15],[.2,.3],[.8,.3],[.5,.9]].map(([a,b])=>[r.left+r.width*a,r.top+r.height*b]).find(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-thing]')===e);return [e.dataset.thing,p??null,e.className.slice(0,40)]}))
let none=[],covered=[],words=[]
for(const [t,p,c] of things){ if(!p){covered.push(t+' '+c);continue} await page.mouse.move(p[0],p[1],{steps:3}); await W(750); const said=await page.evaluate(()=>document.querySelector('.t-inspect')?.innerText?.replace(/\s+/g,' ')??null); if(!said)none.push(t+' '+c); else words.push(said.slice(0,70)); await page.mouse.move(864,915); await W(120) }
console.log('over',things.length,'things; no panel:',none,'covered:',covered); console.log(words.join('\n')); await shot(out); console.log(await problems()); await close()
