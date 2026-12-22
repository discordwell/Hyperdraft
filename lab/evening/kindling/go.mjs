// node go.mjs <id> <desk|phone> step...   steps: c:x,y  d:x1,y1,x2,y2  hold:x1,y1,x2,y2,name (drag, shot before drop)  h:x,y  lp:x,y,name  s:name  w:ms  t (text)  l (labels)  b:Text  turn (wait until own turn, said lines) film:name,n,ms
import { open } from '~/tools/browse.mjs';
const [id,size,...steps]=process.argv.slice(2);
const { page, shot, problems, close } = await open({ size });
await page.goto('http://127.0.0.1:8141/play/'+id); await page.waitForTimeout(2500);
const press=(l,t)=>size==='phone'?l.tap({timeout:t}):l.click({timeout:t}); await press(page.getByText('Next',{exact:true}),4000).then(()=>press(page.getByRole('button',{name:'Play',exact:true}).last(),5000)).catch(e=>console.log('intro',String(e).slice(0,300))); await page.waitForTimeout(700);
const said=()=>page.evaluate(()=>(document.querySelector('.t-strip-turn')?.textContent||'')+' | '+(document.querySelector('.t-strip-said')?.textContent||''));
const text=()=>page.evaluate(()=>document.body.innerText.replace(/\n+/g,' / '));
const cdp= size==='phone'? await page.context().newCDPSession(page):null;
const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
async function drag(x1,y1,x2,y2,name){
  if(cdp){ await touch('touchStart',x1,y1); await page.waitForTimeout(60); for(let i=1;i<=12;i++){await touch('touchMove',x1+(x2-x1)*i/12,y1+(y2-y1)*i/12);await page.waitForTimeout(25);} await page.waitForTimeout(700); if(name){await shot(name);console.log('at hold:',await text());} await touch('touchEnd'); }
  else { await page.mouse.move(x1,y1); await page.waitForTimeout(200); await page.mouse.down(); await page.mouse.move(x2,y2,{steps:14}); await page.waitForTimeout(700); if(name){await shot(name);console.log('at hold:',await text());} await page.mouse.up(); }
  await page.waitForTimeout(1500);
}
for(const st of steps){ const i=st.indexOf(':'); const k=i<0?st:st.slice(0,i); const a=i<0?[]:st.slice(i+1).split(',');
 const n=a.map(Number);
 try{
 if(k==='c'){ size==='phone'?await page.touchscreen.tap(n[0],n[1]):await page.mouse.click(n[0],n[1]); await page.waitForTimeout(1200);}
 else if(k==='d') await drag(...n.slice(0,4));
 else if(k==='hold') await drag(...n.slice(0,4),a[4]);
 else if(k==='rc'){ await page.mouse.click(n[0],n[1],{button:'right'}); await page.waitForTimeout(900);}
 else if(k==='key'){ await page.keyboard.press(a[0]); await page.waitForTimeout(500);}
 else if(k==='h'){ await page.mouse.move(n[0],n[1],{steps:4}); await page.waitForTimeout(900);}
 else if(k==='lp'){ await touch('touchStart',n[0],n[1]); await page.waitForTimeout(900); if(a[2])await shot(a[2]); console.log((await text()).split('Undo').pop()); await touch('touchEnd'); await page.waitForTimeout(400);}
 else if(k==='s') await shot(a[0]);
 else if(k==='w') await page.waitForTimeout(n[0]);
 else if(k==='t') console.log(await text());
 else if(k==='l') console.log(await page.evaluate(()=>[...document.querySelectorAll('.t-play [aria-label], .t-play button')].map(e=>{const r=e.getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)+' '+(e.getAttribute('aria-label')||e.textContent).slice(0,260)}).join('\n')));
 else if(k==='b'){ await page.getByText(a[0],{exact:true}).first().click({timeout:4000}); await page.waitForTimeout(1200);}
 else if(k==='turn'){ let last='',t0=Date.now(); while(Date.now()-t0<60000){ const s=await said(); if(s!==last){console.log(((Date.now()-t0)/1000).toFixed(1)+'s '+s); last=s;} if(/Your turn|won|lost|win/i.test(s)&&Date.now()-t0>2500)break; await page.waitForTimeout(150);} }
 else if(k==='film'){ for(let j=0;j<n[1];j++){ await shot(a[0]+j); console.log(a[0]+j,await said()); await page.waitForTimeout(n[2]);} }
 }catch(e){console.log('step',st,'failed',String(e).slice(0,200));}
 console.log('>',st,'|',await said());
}
console.log('problems',await problems()); await close();
