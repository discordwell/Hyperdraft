import { chromium } from '~/tools/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
const port=8717, base=`http://127.0.0.1:${port}`, ids=JSON.parse(readFileSync(`~/lab/under16/ids-${port}.json`));
const b=await chromium.launch({args:['--disable-gpu','--mute-audio']});
for (const game of Object.keys(ids)) {
  const p=await (await b.newContext({viewport:{width:1728,height:934}})).newPage();
  await p.goto(`${base}/draft/${game}`); await p.evaluate((g)=>{localStorage.setItem('hyperdraft:table:intro',JSON.stringify([g]));localStorage.setItem('hyperdraft:table:lesson',JSON.stringify({[g]:null}));},game);
  await p.goto(`${base}/play/${ids[game]}`); await p.waitForSelector('.t-play',{timeout:60000}); await p.waitForTimeout(3000);
  const cards=(await (await fetch(`${base}/api/table/${ids[game]}?since=999999`)).json()); const board=cards.board??cards.steps?.at(-1)?.board;
  const out=await p.evaluate(()=>{const seen=new Set();return [...document.querySelectorAll('.t-play [data-thing]:not([data-ghost])')].filter(e=>!e.closest('[data-hand],.t-hand-card')).flatMap(e=>{const t=[];const w=document.createTreeWalker(e,4);while(w.nextNode()){const v=w.currentNode.nodeValue.trim();if(v)t.push(v+'<'+(w.currentNode.parentElement.className?.toString?.()||w.currentNode.parentElement.tagName).slice(0,28)+'>');}return t.length?[[e.dataset.thing,e.getAttribute('aria-label')??'',t.join(' ').slice(0,200)]]:[];});});
  console.log('=='+game); const seen=new Set();
  for (const [id,label,t] of out){ const c=board?.cards?.[id]??{}; const k=t.replace(/\d+/g,'N'); if(seen.has(k))continue; seen.add(k); console.log(' ',c.name,'|',label.slice(0,80),'|',t,'|',JSON.stringify(Object.fromEntries(Object.entries(c).filter(([,v])=>typeof v==='number'||Array.isArray(v)&&typeof v[0]==='number'))).slice(0,160)); }
  await p.close();
}
await b.close();
