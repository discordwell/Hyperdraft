// node act.mjs <id> <tag> step...   steps: click:x,y  text:Label  drag:x1,y1,x2,y2  hold:x1,y1,x2,y2 (leaves held, shot)  drop  hover:x,y  wait:ms  shot:name  tour  key:K  film:n,ms
import { open } from '~/tools/browse.mjs';
const [id, tag, ...steps] = process.argv.slice(2);
const { page, shot, problems, close } = await open({ size: 'desk', delay: 60 });
await page.goto('http://127.0.0.1:8141/play/' + id); await page.waitForTimeout(3500);
let last = null;
for (const s of steps) { const i = s.indexOf(':'); const k = i<0?s:s.slice(0,i), v = i<0?'':s.slice(i+1); const n = v.split(',').map(Number);
 try {
  if (k==='click') await page.mouse.click(n[0],n[1]);
  else if (k==='text') await page.getByText(v,{exact:true}).first().click({timeout:3000});
  else if (k==='btn') await page.locator('button',{hasText:v}).first().click({timeout:3000});
  else if (k==='drag'||k==='hold') { await page.mouse.move(n[0],n[1]); await page.mouse.down(); await page.mouse.move((n[0]+n[2])/2,(n[1]+n[3])/2,{steps:6}); await page.mouse.move(n[2],n[3],{steps:6}); await page.waitForTimeout(k==='hold'?900:350); if(k==='drag') await page.mouse.up(); }
  else if (k==='move') { await page.mouse.move(n[0],n[1],{steps:6}); await page.waitForTimeout(900); }
  else if (k==='drop') await page.mouse.up();
  else if (k==='hover') { await page.mouse.move(n[0],n[1],{steps:3}); await page.waitForTimeout(900); }
  else if (k==='wait') await page.waitForTimeout(n[0]);
  else if (k==='key') await page.keyboard.press(v);
  else if (k==='shot') await shot(tag+'-'+v);
  else if (k==='film') { for (let j=0;j<n[0];j++){ await page.waitForTimeout(n[1]); await shot(tag+'-f'+String(j).padStart(2,'0')); } }
  else if (k==='says') console.log(await page.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ')));
  else if (k==='where') console.log(await page.evaluate(()=>[...document.querySelectorAll('button,[role=button]')].map(b=>{const r=b.getBoundingClientRect();return b.className+' | '+(b.getAttribute('aria-label')||b.textContent.trim()).slice(0,70)+' @'+[r.x+r.width/2,r.y+r.height/2].map(Math.round)}).join('\n')));
  await page.waitForTimeout(500);
 } catch(e){ console.log('FAILED '+s+' '+String(e).slice(0,200)); } }
await page.waitForTimeout(700); await shot(tag);
const p = await problems(); if (p.length) console.log(p); await close();
