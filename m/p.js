const PID='eec54925b2d748f0';
const P = async()=> (await fetch('http://127.0.0.1:8261/api/table/'+PID+'?since=999999')).json();
const open = async()=>{ if(!page.url().includes(PID)){ await page.goto('http://127.0.0.1:8262/play/'+PID); await page.waitForSelector('.t-play',{timeout:60000}); await wait(5000);} };
const at = async(name, where='')=> page.evaluate(([n,w])=>{ const all=[...document.querySelectorAll(w+' [data-id], '+w+' [data-card], '+w+' [data-thing]')]; const e=all.find(x=>(x.getAttribute('aria-label')||x.title||x.innerText||'').includes(n)); if(!e) return null; const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,r.width,r.height] },[name,where]);
const drag = async(from,to,hold)=>{ await page.mouse.move(...from.slice(0,2)); await page.mouse.down(); await page.mouse.move(from[0]+6,from[1]-14,{steps:3}); await page.mouse.move(...to.slice(0,2),{steps:12}); await wait(700); if(hold) await shot(hold); await page.mouse.up(); await wait(1500); };
const press = async(t)=>{ const b=page.locator('button:visible',{hasText:t}).last(); await b.click({timeout:4000}); await wait(1500); };
const st = async()=>{ const p=await P(); return [await page.evaluate(()=>[...document.querySelectorAll('.t-prompt,.t-main,.t-ask,.t-fate')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' | ')), p.turn, p.moves.map(m=>m.label+(m.source?'<'+m.source+(m.target?'>'+m.target:m.placement?'>'+m.placement:'')+'>':'')).slice(0,60)]; };
await open();
const hand = async(name)=> { const b=page.locator('.t-hand-card[aria-label^="'+name+'"]').first(); const r=await b.boundingBox(); return r&&[r.x+r.width/2,r.y+Math.min(80,r.height/2)] };
const thing = async(name,nth=0)=> { const b=page.locator('.t-thing[aria-label^="'+name+'"]:not(.t-hand-card)').nth(nth); const r=await b.boundingBox(); return r&&[r.x+r.width/2,r.y+r.height/2] };
const mid = size==='phone'?[195,470]:[860,470];
const cast = async(name,to,hold)=> drag(await hand(name), to??mid, hold);
const brief = async()=>{ const [t,w,ms]=await st(); return [t,w,ms.filter(x=>!/top at|Tap |Keep priority|<.*on you\b/.test(x))] };
const film = async(name,n=8,gap=450)=>{ for(let i=0;i<n;i++){ await shot(name+i); await wait(gap);} };
const pressNow = async(t)=>{ await page.locator('button:visible',{hasText:t}).last().click({timeout:4000}); };
await pressNow('End turn'); await film('a',10,600); return brief()
