// node act.mjs <id> <tag> step...   steps: click:x,y  text:Label  drag:x1,y1,x2,y2  hold:x1,y1,x2,y2 (leaves held, shot)  drop  hover:x,y  wait:ms  shot:name  tour  key:K  film:n,ms
import { open } from '~/tools/browse.mjs';
const [id, tag, ...raw] = process.argv.slice(2);
const steps = raw.flatMap((r) => r.startsWith('pumpn:') ? [`from:${r.slice(6).split('#')[0]}>185,830`, `take:${r.split('#')[1]}`] : r.startsWith('pump:') ? [`holdfrom:${r.slice(5)}>185,830`, 'drop', 'wait:900'] : r==='end' ? ['click:1633,861'] : [r]);
const { page, shot, problems, close } = await open({ size: 'desk', delay: 60 });
await page.goto('http://127.0.0.1:8141/play/' + id); await page.waitForSelector(".t-hand-card",{timeout:8000}).catch(()=>{}); await page.waitForTimeout(2500);
const x = page.locator('button.t-close'); if (await x.count()) await x.first().click().catch(()=>{});
await page.waitForTimeout(700);
for (const s of steps) { const i = s.indexOf(':'); const k = i<0?s:s.slice(0,i), v = i<0?'':s.slice(i+1); const n = v.split(',').map(Number);
 try {
  if (k==='click') await page.mouse.click(n[0],n[1]);
  else if (k==='text') await page.getByText(v,{exact:true}).first().click({timeout:3000});
  else if (k==='btn') await page.locator('button',{hasText:v}).first().click({timeout:3000});
  else if (k==='drag'||k==='hold') { await page.mouse.move(n[0],n[1]); await page.mouse.down(); await page.mouse.move((n[0]+n[2])/2,(n[1]+n[3])/2,{steps:6}); await page.mouse.move(n[2],n[3],{steps:6}); await page.waitForTimeout(k==='hold'?900:350); if(k==='drag') await page.mouse.up(); }
  else if (k==='move') { await page.mouse.move(n[0],n[1],{steps:6}); await page.waitForTimeout(900); }
  else if (k==='from'||k==='holdfrom') { // from:Label>x,y  or from:Label>Label2
    const [a,b] = v.split('>'); const at = async (t) => { if (/^\d+,\d+$/.test(t)) return t.split(',').map(Number); let l = t.startsWith('*') ? page.locator(`.t-hand-card[aria-label="${t.slice(1)}"]`) : page.locator(`[aria-label^="${t},"]`); if (!(await l.count())) l = page.locator(`[aria-label="${t}"]`); if (!(await l.count())) l = page.locator('button',{hasText:t}); const r = await l.first().boundingBox({timeout:3000}); return [r.x+r.width/2, r.y+r.height*0.45]; };
    const A = await at(a), B = await at(b); await page.mouse.move(...A); await page.waitForTimeout(150); await page.mouse.down(); await page.mouse.move((A[0]+B[0])/2,(A[1]+B[1])/2,{steps:6}); await page.mouse.move(...B,{steps:6}); await page.waitForTimeout(k==='holdfrom'?900:400); if (k==='from') { await page.mouse.up(); await page.waitForTimeout(900); } }
  else if (k==='take') { // take:n after a quick drop on the pump
    const b = page.locator('button').filter({hasText:new RegExp('^'+v+'$')}); const c = await b.count(); let done=false; for (let i=0;i<c&&!done;i++){ const r=await b.nth(i).boundingBox(); if (r && r.y>680 && r.x<450) { await page.mouse.click(r.x+r.width/2,r.y+r.height/2); done=true; } } if(!done) console.log('no choice '+v); await page.waitForTimeout(900); }
  else if (k==='drop') await page.mouse.up();
  else if (k==='hover') { await page.mouse.move(n[0],n[1],{steps:3}); await page.waitForTimeout(900); }
  else if (k==='wait') await page.waitForTimeout(n[0]);
  else if (k==='key') await page.keyboard.press(v);
  else if (k==='shot') await shot(tag+'-'+v);
  else if (k==='film') { for (let j=0;j<n[0];j++){ await page.waitForTimeout(n[1]); await shot(tag+'-f'+String(j).padStart(2,'0')); } }
  else if (k==='says') console.log(await page.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ')));
  else if (k==='where') console.log(await page.evaluate(()=>[...document.querySelectorAll('.t-thing,.t-end')].map(b=>{const r=b.getBoundingClientRect();return b.className+' | '+(b.getAttribute('aria-label')||b.textContent.trim()).slice(0,70)+' @'+[r.x+r.width/2,r.y+r.height/2].map(Math.round)}).join('\n')));
  await page.waitForTimeout(500);
 } catch(e){ console.log('FAILED '+s+' '+String(e).slice(0,200)); } }
await page.waitForTimeout(700); await shot(tag);
const p = await problems(); if (p.length) console.log(p); await close();
