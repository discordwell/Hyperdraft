// node s.mjs size id prefix cmd...
import { open, text } from './lib.mjs'
let ANS='330,265'; const [,, size, id, pre, ...cmds] = process.argv;
const { page, shot, problems, close } = await open({ size, delay:60 });
await page.addInitScript(()=>{try{}catch(e){}});
await page.goto('http://127.0.0.1:8141/play/'+id); await page.waitForTimeout(2500);
const close0=async()=>{const c=page.locator('.t-close'); if(await c.count()){await c.first().click(); await page.waitForTimeout(400);}}; await close0();
const phone=size==='phone';
const loc=(n)=>{ if(n.startsWith('hand ')) return page.locator('.cats-thing[aria-label^="'+n.slice(5)+'"]').filter({has:page.locator('.cats-label')}).last(); if(['couch','sunbeam','bowl'].includes(n.toLowerCase())) return page.locator('.t-place[aria-label^="'+n[0].toUpperCase()+n.slice(1).toLowerCase()+'"]').first(); if(n.startsWith('.')) return page.locator(n).first(); return page.locator('.cats-thing[aria-label^="'+n+'"], button[aria-label^="'+n+'"], button:has-text("'+n+'")').last(); };
const mid=async(n)=>{ if(/^\d+,\d+$/.test(n)) return n.split(',').map(Number); const b=await loc(n).boundingBox(); if(!b) throw new Error('no '+n); return [b.x+b.width/2,b.y+b.height/2]; };
const strip=async()=>console.log('  #', (await page.locator('.t-strip-turn').innerText().catch(()=>'')), '|', (await page.locator('.t-strip-said').innerText().catch(()=>'')));
let last='';
const cdp=await page.context().newCDPSession(page);
const T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tdown=async(x,y)=>T('touchStart',x,y); 

for (const c of cmds){ const [k,...r]=c.split(':'); const v=r.join(':'); 
 try{
 if(k==='shot') await shot(pre+v);
 else if(k==='wait') await page.waitForTimeout(+v);
 else if(k==='hover'){const [x,y]=await mid(v); await page.mouse.move(x,y,{steps:6}); await page.waitForTimeout(700);}
 else if(k==='click'){const [x,y]=await mid(v); if(phone) await page.touchscreen.tap(x,y); else {await page.mouse.move(x,y,{steps:6}); await page.mouse.down(); await page.waitForTimeout(40); await page.mouse.up();} await page.waitForTimeout(500);}
 else if(k==='hold'||k==='drag'){const [a,b]=v.split('>'); const [x,y]=await mid(a); const [X,Y]=await mid(b); await page.mouse.move(x,y,{steps:4}); await page.mouse.down(); await page.mouse.move(X,Y,{steps:14}); await page.waitForTimeout(900); if(k==='drag'){await page.mouse.up(); await page.waitForTimeout(300);} }
 else if(k==='up'){await page.mouse.up();}
 else if(k==='names') console.log(await page.evaluate(()=>[...document.querySelectorAll('.cats-thing')].map(e=>{const r=e.getBoundingClientRect();return e.getAttribute('aria-label')+' @'+Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)}).join(' | ')));
 else if(k==='press'){const [x,y]=await mid(v); await T('touchStart',x,y); await page.waitForTimeout(900); console.log('PRESS',v,'=>',await page.evaluate(()=>[...document.querySelectorAll('.t-inspect-words')].map(e=>e.innerText.replace(/\\n+/g,' / ')).join(' || ')));}
 else if(k==='play'){ const [a,b]=v.split('>'); const [x,y]=await mid(a); await page.touchscreen.tap(x,y); await page.waitForTimeout(600); const xy=(b==='A'?'300,270':b).split(',').map(Number); await page.touchscreen.tap(...xy); await page.waitForTimeout(700); await shot(pre+'sel'); await page.touchscreen.tap(...xy); await page.waitForTimeout(150);}
 else if(k==='lift'){await T('touchEnd'); await page.waitForTimeout(500);}
 else if(k==='tdrag'){const [a,b]=v.split('>'); const [x,y]=await mid(a); const [X,Y]=await mid(b); await T('touchStart',x,y); for(let i=1;i<=12;i++){await T('touchMove',x+(X-x)*i/12,y+(Y-y)*i/12); await page.waitForTimeout(16);} await page.waitForTimeout(900);}
 else if(k==='tip'){const [x,y]=await mid(v); await page.mouse.move(5,60); await page.mouse.move(x,y,{steps:4}); await page.waitForTimeout(800); console.log('TIP',v,'=>',await page.evaluate(()=>[...document.querySelectorAll('[class*=preview],[class*=peek],[class*=inspect],[class*=tip],[class*=zoom]')].map(e=>e.className+': '+e.innerText.replace(/\n+/g,' / ')).join(' || ')));}
 else if(k==='text') console.log((await text(page)).replace(/\n+/g,' / '));
 else if(k==='watch'){ // sample every 400ms for v ms, print changes
   const t0=Date.now(); while(Date.now()-t0<+v){ const s=await page.evaluate(()=>[document.querySelector('.t-strip-turn')?.innerText,document.querySelector('.t-strip-said')?.innerText,document.querySelector('.t-announce-card')?.innerText,document.querySelector('.cats-lead, .cats-prompt, .t-ask')?.innerText,[...document.querySelectorAll('.cats-boss ~ .cats-plate[aria-label*=points]')].map(e=>e.getAttribute('aria-label')).join(' ')].filter(Boolean).join(' | ').replace(/\n+/g,' / ')); if(s!==last){console.log('  '+((Date.now()-t0)/1000).toFixed(1)+'s '+s); last=s;} await page.waitForTimeout(200);} }
 }catch(e){console.log('ERR',c,String(e).slice(0,200));}
}
await strip(); const p=await problems(); if(p.length) console.log('PROBLEMS',p); await close();
