// node p.mjs size url steps...
import { open } from '~/tools/browse.mjs'
const [size,url,...steps]=process.argv.slice(2)
const { page, shot, problems, close } = await open({ size, delay: 60 })
await page.goto('http://127.0.0.1:8141'+url); await page.waitForTimeout(2500)
await page.locator('.t-close').first().click({timeout:2500}).catch(()=>{});
const xy=(s)=>s.split(',').map(Number)
for (const s of steps){ const i=s.indexOf(':'),k=s.slice(0,i),v=s.slice(i+1)
 try{
 if(k==='w')await page.waitForTimeout(+v)
 else if(k==='s')await shot(v)
 else if(k==='c')await page.locator(v).first().click({timeout:4000})
 else if(k==='x'){const [x,y]=xy(v); size==='phone'?await page.touchscreen.tap(x,y):await page.mouse.click(x,y)}
 else if(k==='h'){const [x,y]=xy(v); await page.mouse.move(x,y,{steps:4})}
 else if(k==='r'){const [x,y]=xy(v); await page.mouse.click(x,y,{button:'right'})}
 else if(k==='d'){const [a,b,c,d]=xy(v); await page.mouse.move(a,b,{steps:3});await page.mouse.down();await page.mouse.move((a+c)/2,(b+d)/2,{steps:8});await page.mouse.move(c,d,{steps:8});await page.waitForTimeout(400);await page.mouse.up()}
 else if(k==='hold'){const [x,y,ms]=xy(v); const cdp=await page.context().newCDPSession(page); await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]}); await page.waitForTimeout(ms||900); await shot('hold'); await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 else if(k==='p'){const c=page.locator(`.t-hand-card[aria-label^="${v}"]`).first(); if(size==='phone'){await c.tap({timeout:4000,position:{x:14,y:70}});await page.waitForTimeout(600);await page.touchscreen.tap(195,350);await page.waitForTimeout(1300)}else{const r=await c.boundingBox(); await page.mouse.move(r.x+40,r.y+90,{steps:3});await page.waitForTimeout(250);await page.mouse.down();await page.mouse.move(800,650,{steps:8});await page.mouse.move(860,430,{steps:8});await page.waitForTimeout(300);await page.mouse.up();await page.waitForTimeout(1200)}}
 else if(k==='on'){ // on:Card>Target,shotname  drag with preview
 const [ct,nm]=v.split(','),[cn,tn]=ct.split('>'); const c=page.locator(`.t-hand-card[aria-label^="${cn}"]`).first(); const t=page.locator(tn.startsWith('.')?tn:`.ty-fig[aria-label^="${tn}"]`).first(); const r=await c.boundingBox(),q=await t.boundingBox();
 await page.mouse.move(r.x+40,r.y+90,{steps:3});await page.waitForTimeout(250);await page.mouse.down();await page.mouse.move(800,650,{steps:8});await page.mouse.move(q.x+q.width/2,q.y+q.height/2,{steps:10});await page.waitForTimeout(900);if(nm)await shot(nm);await page.mouse.up();await page.waitForTimeout(1500)}
 else if(k==='f'){ // f:Fig>Target,shot
 const [ct,nm]=v.split(','),[cn,tn]=ct.split('>'); const c=page.locator(`.ty-fig[aria-label^="${cn}"]`).first(); const r=await c.boundingBox(); let q; if(tn==='mid')q={x:864,y:400,width:0,height:0}; else q=await page.locator(`.ty-fig[aria-label^="${tn}"]`).last().boundingBox();
 await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:3});await page.waitForTimeout(250);await page.mouse.down();await page.mouse.move(r.x+r.width/2,r.y-20,{steps:8});await page.mouse.move(q.x+q.width/2,q.y+q.height/2,{steps:10});await page.waitForTimeout(700);if(nm)await shot(nm);await page.mouse.up();await page.waitForTimeout(1500)}
 else if(k==='go'){ // go:name[,selector]  press the main button and watch until it is mine again
 const [nm,sel]=v.split(','); await page.locator(sel||'.t-end').first().click({timeout:4000}); const t0=Date.now(); let last='',n=0,still=0;
 while(Date.now()-t0<60000){ await page.waitForTimeout(350); const st=await page.evaluate(()=>({h:(document.querySelector('.t-head,header')||document.body).innerText.replace(/\n+/g,' | ').slice(0,140),e:document.querySelector('.t-end')?.textContent,d:document.querySelector('.t-end')?.disabled,all:document.body.innerText.length}));
  const sig=st.h+st.e+st.all; if(sig!==last){last=sig;still=0;console.log(((Date.now()-t0)/1000).toFixed(1),nm+n,st.h,'['+st.e+']');await shot(nm+n++)}else still++;
  if(still>7&&st.e!=='Next')break; if(still>25)break}}
 else if(k==='l'){await page.locator(`.t-hand-card[aria-label^="${v}"]`).first().tap({position:{x:14,y:70}});await page.waitForTimeout(800)}
 else if(k==='k')await page.keyboard.press(v)
 else if(k==='t')console.log('--- '+v+'\n'+await page.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ').slice(0,2500)))
 else if(k==='b')console.log(await page.evaluate(()=>[...document.querySelectorAll('button,[role=button],[data-id]')].map(b=>{const r=b.getBoundingClientRect();return b.className+'|'+(b.getAttribute('aria-label')||'').slice(0,160)+'|'+b.textContent.trim().slice(0,60)+'|'+Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)}).join('\n')))
 else if(k==='film'){const [n,ms]=v.split(',').slice(1).map(Number),name=v.split(',')[0];for(let j=0;j<n;j++){await shot(name+j);await page.waitForTimeout(ms)}}
 }catch(e){console.log('STEP FAILED',s,String(e).slice(0,200))}
}
console.log('URL',page.url()); console.log('PROBLEMS',await problems())
await close()
