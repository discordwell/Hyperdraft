import { open } from '~/tools/browse.mjs'
import {readdirSync,existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
const [,, id0] = process.argv; let tag='z'; let out=[]; const console={log:(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '))}
const { page, shot, problems, close } = await open({ size: 'desk' })
await page.goto('http://127.0.0.1:8141/play/'+id0); await page.waitForTimeout(3500)
let n=0; const pic=async()=>console.log('pic', await shot(tag+'-'+(n++)))
const thing=(t)=>page.locator(`[data-thing="${t}"]`).first()
const place=(p)=>page.locator(p.includes('=')?`[${p.replace('=','="')}"]`:`[data-place="${p}"]`).first()
const mid=async(l,dx=0,dy=0)=>{const b=await l.boundingBox(); if(!b) throw new Error('not there'); return [b.x+b.width/2+dx,b.y+b.height/2+dy]}
const state=async()=>console.log(await page.evaluate(()=>{
 const T=(e)=>e.innerText.replace(/\s+/g,' ').trim()
 const L=(s)=>[...document.querySelectorAll(s)]
 const lab=(e)=>L2(e).join(', '); const L2=(e)=>[...e.querySelectorAll('[aria-label]')].map(x=>x.getAttribute('aria-label')).filter(Boolean)
 return [T(document.querySelector('.t-table .t-play')||document.body).slice(0,0),
 'TOP '+T(document.body).slice(0,60)+' time='+document.querySelector('.mc')?.dataset.time,
 'LIFE '+L('.mc-life').map(T).join(' / ')+' ME '+L('.mc-purse[data-who=you] .mc-stuff').map(e=>e.getAttribute('aria-label')).join(', ')+' FOE '+L('.mc-purse[data-who=foe] .mc-stuff').map(e=>e.getAttribute('aria-label')).join(', '),
 ...L('.mc-body').map(e=>{const p=e.closest('[data-place]');const r=e.getBoundingClientRect();return `  ${e.dataset.side} ${e.dataset.thing} ${e.getAttribute('aria-label')} @${Math.round(r.x+r.width/2)},${Math.round(r.y+r.height/2)} [${lab(e)}]`}),
 'HAND '+L('.t-hand-card').map(e=>e.dataset.thing+' '+e.getAttribute('aria-label')).join('; '),
 'BUTTONS '+L('.t-table button, dialog button, .t-over button').map(b=>T(b)||b.getAttribute('aria-label')).join(' | ')].join('\n')}))
const run=async(cmds)=>{ for (const c of cmds) { try {
  const [k,...r]=c.split(':'); const a=r.join(':')
  if(k==='s') await pic()
  else if(k==='t') await state()
  else if(k==='w') await page.waitForTimeout(+a)
  else if(k==='x') { await page.locator('.t-close').first().click(); await page.waitForTimeout(400) }
  else if(k==='c') { await page.locator('button',{hasText:a}).last().click({timeout:3000}); await page.waitForTimeout(700) }
  else if(k==='i') { await page.locator(`[aria-label="${a}"]`).first().click({timeout:3000}); await page.waitForTimeout(700) }
  else if(k==='h') { const [x,y]=await mid(thing(a)); await page.mouse.move(x,y,{steps:4}); await page.waitForTimeout(900); await pic() }
  else if(k==='k') { const [x,y]=await mid(thing(a)); await page.mouse.click(x,y); await page.waitForTimeout(900) }
  else if(k==='p') { const [x,y]=a.split(',').map(Number); await page.mouse.click(x,y); await page.waitForTimeout(900) }
  else if(k==='d'||k==='D') { // drag, D: picture before letting go; L: let it back
    const [f,t]=a.split('>'); const [x,y]=await mid(thing(f)); await page.mouse.move(x,y); await page.waitForTimeout(150); await page.mouse.down(); await page.mouse.move(x+12,y-12,{steps:3}); await page.waitForTimeout(250)
    let X,Y; if(/^\d+,\d+$/.test(t)) [X,Y]=t.split(',').map(Number); else [X,Y]=await mid(/^(sq|foe\d|base|ground|lane|act|spot)/.test(t)?place(t):thing(t))
    await page.mouse.move(X,Y,{steps:8}); await page.waitForTimeout(k==='D'?1200:500); if(k==='D') await pic(); await page.mouse.up(); await page.waitForTimeout(1300) }
  else if(k==='q') { // look only: drag there, picture, drop back
    const [f,t]=a.split('>'); const [x,y]=await mid(thing(f)); await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x+12,y-12,{steps:3}); await page.waitForTimeout(250)
    if(t){let X,Y; if(/^\d+,\d+$/.test(t)) [X,Y]=t.split(',').map(Number); else [X,Y]=await mid(/^(sq|foe\d|base|ground|lane)/.test(t)?place(t):thing(t)); await page.mouse.move(X,Y,{steps:8})} await page.waitForTimeout(1200); await pic(); await page.mouse.move(x,y,{steps:4}); await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.mouse.up(); await page.waitForTimeout(500) }
  else if(k==='f') { // film: a:count,ms
    const [m,ms]=a.split(',').map(Number); for(let i=0;i<m;i++){await pic(); await page.waitForTimeout(ms)} }
  else if(k==='e') { // end turn, film till my turn; e:ms
    const t0=Date.now(); await page.locator('.t-end').click(); const ms=+(a||700); await page.waitForTimeout(ms)
    for(let i=0;i<40;i++){ const s=await page.evaluate(()=>{const b=document.querySelector('.t-end');return {q:b?.disabled,txt:b?.innerText,w:document.querySelector('.t-play')?.dataset.watching, top:document.querySelector('.t-strip')?.innerText?.replace(/\s+/g,' ')}}); await pic(); console.log('   ',((Date.now()-t0)/1000).toFixed(1)+'s',JSON.stringify(s)); if(!s.q && s.w===undefined && i>1) break; await page.waitForTimeout(ms) } }
 } catch(e){ console.log('FAILED',c,String(e).slice(0,200)); await pic() } }
console.log(await problems()) }
const base=process.argv[3]; const t0=Date.now(); let last=Date.now()
while(Date.now()-last<20*60000){ const f=readdirSync('./'+base).filter(x=>/^in-\d+$/.test(x)&&!existsSync(`./${base}/`+x.replace('in','out'))).sort((a,b)=>a.slice(3)-b.slice(3))[0]; if(!f){await new Promise(r=>setTimeout(r,150));continue}
 last=Date.now(); const L=readFileSync(`./${base}/`+f,'utf8').trim().split('\n'); n=0; tag=L[0]; if(L[1]==='quit') break; out=[]; await run(L.slice(1)); writeFileSync(`./${base}/tmp`,out.join('\n')); renameSync(`./${base}/tmp`,`./${base}/`+f.replace('in','out')) }
await close()
