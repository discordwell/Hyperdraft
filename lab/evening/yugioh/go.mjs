import { open } from '~/tools/browse.mjs'
const [,, size, id, tag, ...cmds] = process.argv; const phone=size==='phone'
const { page, shot, problems, close } = await open({ size })
await page.goto('http://127.0.0.1:8141/play/'+id); await page.waitForSelector('.t-end',{timeout:20000}).catch(()=>{}); await page.waitForTimeout(2500)
let n=0; const wait=(ms)=>page.waitForTimeout(ms); const T0=Date.now()
const pic=async(x='')=>console.log('pic', await shot(tag+'-'+(n++)+x))
const cdp=phone?await page.context().newCDPSession(page):null
const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
const find=async(t)=>{ if(/^\d+,\d+$/.test(t)) return t.split(',').map(Number)
 const r=await page.evaluate(({t,phone})=>{ const vis=e=>{const r=e.getBoundingClientRect();return r.width>4?r:null}
  let l=[...document.querySelectorAll(`[data-place="${t}"]`)]; if(!l.length) l=[...document.querySelectorAll(`[data-thing="${t}"]`)]
  if(!l.length){ let k=0,name=t; const m=t.match(/^(.*)#(\d+)$/); if(m){name=m[1];k=+m[2]} l=[...document.querySelectorAll('[data-thing]')].filter(e=>(e.getAttribute('aria-label')||e.textContent).includes(name)).slice(k) }
  for(const e of l){const r=vis(e); if(r) return e.matches('.t-hand-card')?[r.x+(phone?22:r.width/2),r.y+(phone?40:60)]:[r.x+r.width/2,r.y+r.height/2]} return null },{t,phone}); if(!r) throw new Error('not there '+t); return r}
const text=()=>page.evaluate(()=>document.body.innerText.replace(/\s*\n+\s*/g,' / '))
const state=async()=>{console.log('TEXT',await text()); console.log(await page.evaluate(()=>[...document.querySelectorAll('[data-thing],[data-place],.t-table button,dialog button,.t-over button,.t-ask button')].map(b=>{const r=b.getBoundingClientRect();return [String(b.className).slice(0,40),b.dataset.thing||'',b.dataset.place||'',(b.getAttribute('aria-label')||b.textContent).trim().slice(0,110),Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)].join('|')}).filter((x,i,a)=>a.indexOf(x)===i&&!/^t-icon/.test(x)).join('\n')))}
const drag=async(a,b,hold,drop=true)=>{ const [x,y]=await find(a); let X,Y
 if(phone){await touch('touchStart',x,y);await wait(60);await touch('touchMove',x+3,y-25);await wait(150);[X,Y]=await find(b);for(let i=1;i<=8;i++){await touch('touchMove',x+(X-x)*i/8,y+(Y-y)*i/8);await wait(35)}}
 else{await page.mouse.move(x,y);await wait(150);await page.mouse.down();await page.mouse.move(x+10,y-14,{steps:3});await wait(200);[X,Y]=await find(b);await page.mouse.move(X,Y,{steps:8})}
 if(hold){await wait(1200);await pic('-aim')}
 if(!drop){ if(phone){await touch('touchMove',x,y);await wait(200)}else{await page.mouse.move(x,y,{steps:5});await wait(200)} }
 if(phone) await touch('touchEnd'); else await page.mouse.up(); await wait(drop?1500:600)}
const film=async(max=60,ms=700)=>{let last='';let calm=0;for(let i=0;i<max;i++){const t=await text();const b=await page.evaluate(()=>{const b=document.querySelector('.t-end');return b?(b.disabled?'off ':'')+b.innerText:'none'});if(t!==last){await pic();console.log('  ',((Date.now()-T0)/1000).toFixed(1),b,'|',t.slice(11,230));last=t;calm=0}else{calm++; if(calm>=3&&(!b.startsWith('off')||calm>14))break} await wait(ms)}}
for(let i=0;i<4;i++){const c=page.locator('.t-close');if(await c.count()&&!cmds.includes('nox')){await c.first().click().catch(()=>{});await wait(400)}}
for(const c of cmds){ try{ const [k,...r]=c.split(':'); const a=r.join(':')
 if(k==='s') await pic(); else if(k==='t') await state(); else if(k==='w') await wait(+a)
 else if(k==='c'){const l=page.locator('button',{hasText:a}).last(); if(phone) await l.tap({timeout:3000}); else await l.click({timeout:3000}); await wait(900); if(phone){const t=page.locator('button',{hasText:'Tap again'});if(await t.count()){await t.first().tap();await wait(900)}}}
 else if(k==='i'){await page.locator(`[aria-label="${a}"]`).first().click({timeout:3000});await wait(800)}
 else if(k==='h'){const [x,y]=await find(a);const A=new Set((await text()).split(' / ')); if(phone){await touch('touchStart',x,y);await wait(900)}else{await page.mouse.move(x,y,{steps:4});await wait(900)} console.log('HOVER',a,'=>',(await text()).split(' / ').filter(l=>!A.has(l)).join(' / ')); await pic('-h'); if(phone){await touch('touchEnd');await wait(300);const x=page.locator('[aria-label="Close"]').first();if(await x.count())await x.tap().catch(()=>{});await wait(400)}else{await page.mouse.move(400,30);await wait(300)}}
 else if(k==='k'){const [x,y]=await find(a); if(phone) await page.touchscreen.tap(x,y); else await page.mouse.click(x,y); await wait(1000)}
 else if(k==='d'||k==='D'||k==='q'){const [f,t]=a.split('>');await drag(f,t,k!=='d',k!=='q')}
 else if(k==='f') await film(); else if(k==='e'){const l=page.locator('.t-end').first(); if(phone) await l.tap(); else await l.click(); await wait(300); await film()}
 }catch(e){console.log('FAILED',c,String(e).slice(0,200));await pic('-err')} }
console.log(await problems()); await close()
