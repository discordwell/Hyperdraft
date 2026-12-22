// node s.mjs url step step...   steps: shot=name wait=ms click=css|css>>nth at=x,y drag=x1,y1,x2,y2 hover=x,y text=label dump=css dom key=K eval=js size=
import { open } from '~/tools/browse.mjs';
const [url, ...steps] = process.argv.slice(2);
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const { context, page, shot, problems, close } = await open({ size: 'desk', delay: 60 });
if(existsSync('ls.json')) await context.addInitScript(o=>{try{if(!sessionStorage.getItem('seeded')){for(const k in o)localStorage.setItem(k,o[k]);sessionStorage.setItem('seeded','1');}}catch{}},JSON.parse(readFileSync('ls.json')));
await page.goto(url.startsWith('http')?url:'http://127.0.0.1:8141'+url); await page.waitForTimeout(3500);
for (const s of steps) { const i=s.indexOf('='); const k=i<0?s:s.slice(0,i), v=i<0?'':s.slice(i+1);
 try {
 if(k==='shot') await shot(v);
 else if(k==='wait') await page.waitForTimeout(+v);
 else if(k==='click') await page.locator(v).first().click({timeout:4000});
 else if(k==='text') await page.getByText(v,{exact:false}).first().click({timeout:4000});
 else if(k==='btn') await page.getByRole('button',{name:v}).first().click({timeout:4000});
 else if(k==='at'){const [x,y]=v.split(',').map(Number); await page.mouse.move(x,y); await page.waitForTimeout(150); await page.mouse.click(x,y);}
 else if(k==='hover'){const [x,y]=v.split(',').map(Number); await page.mouse.move(x,y,{steps:5}); await page.waitForTimeout(700);}
 else if(k==='drag'||k==='hold'){const [a,b,c,d]=v.split(',').map(Number); await page.mouse.move(a,b); await page.mouse.down(); await page.mouse.move((a+c)/2,(b+d)/2,{steps:8}); await page.mouse.move(c,d,{steps:8}); await page.waitForTimeout(500); if(k==='drag') await page.mouse.up();}
 else if(k==='up') await page.mouse.up();
 else if(k==='key') await page.keyboard.press(v);
 else if(k==='eval') console.log(JSON.stringify(await page.evaluate(v),null,0));
 else if(k==='hand'||k==='floor'){ const sel=k==='hand'?'.t-hand-card':'.t-thing:not(.t-hand-card)'; const l=page.locator(sel); const n=await l.count(); for(let j=0;j<n;j++){const b=await l.nth(j).boundingBox(); if(!b) continue; await page.mouse.move(860,560); await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:3}); await page.waitForTimeout(650); console.log(' #'+j,Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2),await l.nth(j).getAttribute('aria-label'),'::',await page.evaluate(()=>[...document.querySelectorAll('.t-inspect')].map(e=>e.innerText.replace(/\s+/g,' ')).join('|')));} await page.mouse.move(860,560);}
 else if(k==='things') console.log((await page.evaluate(()=>[...document.querySelectorAll('[aria-label]')].filter(e=>!/t-icon/.test(e.className)&&e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)+' '+e.getAttribute('aria-label')+' {'+String(e.className).replace(/t-thing|clk-/g,'').trim()+'}'}).join('\n'))), await page.evaluate(()=>document.querySelector('.clk').innerText.replace(/\s+/g,' ')));
 else if(k==='drop'||k==='carry'){const [a,b]=v.split('>'); const c=async q=>{if(/^\d+,\d+$/.test(q)){const [x,y]=q.split(',').map(Number);return {x,y}} const [nm,i]=q.split('#'); const o=await page.locator('.t-thing[aria-label^="'+nm+'"]').nth(+(i||0)).boundingBox({timeout:3000});return {x:o.x+o.width/2,y:o.y+o.height/2}}; const p=await c(a),q=await c(b); await page.mouse.move(p.x,p.y); await page.waitForTimeout(150); await page.mouse.down(); await page.mouse.move((p.x+q.x)/2,(p.y+q.y)/2,{steps:8}); await page.mouse.move(q.x,q.y,{steps:8}); await page.waitForTimeout(700); if(k==='drop'){await page.mouse.up(); await page.waitForTimeout(1200);}}
 else if(k==='end'){ await page.locator('.t-end').click(); const t0=Date.now(); let last=''; let same=0; for(let j=0;j<40;j++){ await page.waitForTimeout(700); const st=await page.evaluate(()=>[document.querySelector('.t-end')?.innerText,document.querySelector('.t-bar,.t-top')?.innerText,...[...document.querySelectorAll('.t-thing:not(.t-hand-card)')].map(e=>e.getAttribute('aria-label')),document.querySelector('.clk-plate')?.innerText].join('; ').replace(/\s+/g,' ')); if(st!==last){ console.log(((Date.now()-t0)/1000).toFixed(1)+'s',v+j,st); same=0; last=st; } else same++; if(j<26 && v.length>1) await shot(v+j); if(j>3&&same>3&&!/^(Next|Wait|Bulwark)/.test(st)&&!(await page.locator('.t-end').isDisabled())) break; } }
 else if(k==='log'){ await page.locator('.t-icon[aria-label="What happened"]').first().click(); await page.waitForTimeout(700); console.log(await page.evaluate(()=>(document.querySelector('.t-sheet,.t-log,.t-history,[class*=history],[class*=log]')||document.body).innerText)); await page.keyboard.press('Escape'); await page.waitForTimeout(300);}
 else if(k==='tip') console.log('TIP',v,await page.evaluate(()=>[...document.querySelectorAll('[class*=tip],[class*=zoom],[class*=peek],[class*=big],[class*=detail]')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s+/g,' ')).filter((x,i,a)=>x&&a.indexOf(x)===i).join(' | ')));
 else if(k==='body') console.log(await page.evaluate(()=>document.body.innerText));
 else if(k==='dump') console.log((await page.evaluate((c)=>[...document.querySelectorAll(c)].filter(e=>e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return `${e.tagName}.${String(e.className).slice(0,60)} [${Math.round(r.x+r.width/2)},${Math.round(r.y+r.height/2)} ${Math.round(r.width)}x${Math.round(r.height)}] ${(e.getAttribute('aria-label')||e.innerText||'').replace(/\s+/g,' ').slice(0,140)}`}),v||'button,[role=button]')).join('\n'));
 } catch(e){console.log('FAIL',s,String(e).slice(0,200)); if(/^(drop|btn)/.test(s)) {await shot('fail'); break;}}
}
writeFileSync('ls.json',JSON.stringify(await page.evaluate(()=>({...localStorage}))));
console.log('URL',page.url()); console.log('PROBLEMS',await problems()); await close();
