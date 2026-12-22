await page.goto('http://127.0.0.1:8262/play/ID'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(5000);
const cards=page.locator('.t-hand-card'), n=await cards.count(), out=[n];
const free=()=>page.evaluate(()=>[...document.querySelectorAll('.t-controls button,.ty-buttons button')].map(b=>{const r=b.getBoundingClientRect(); const hit=[[.5,.5],[.12,.5],[.88,.5],[.5,.15],[.5,.85]].map(([x,y])=>{const e=document.elementFromPoint(r.x+r.width*x,r.y+r.height*y); return b.contains(e)?1:(e?.closest('[aria-label]')?.getAttribute('aria-label')||e?.className||'?')}); return (b.innerText.trim()||b.getAttribute('aria-label'))+':'+(hit.every(h=>h===1)?'free':JSON.stringify(hit))}));
const tap=async(i)=>{ const b=await cards.nth(i).boundingBox(); if(size==='phone') await page.touchscreen.tap(b.x+20,b.y+60); else await page.mouse.click(b.x+20,b.y+60); await wait(900); };
for(const i of [0,n-1]){ await tap(i); await shot('lift'+(i?1:0)+'-'+size); out.push(['lifted '+i,await free()]); await page.keyboard.press('Escape'); await wait(700); out.push(['back '+i, await free()]); }
return out
