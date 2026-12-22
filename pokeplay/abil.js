const out=[]; await page.mouse.move(385,300);
await page.goto('http://127.0.0.1:8414/draft/pokemon'); await sleep(2500); await page.locator('button:has-text("Miraidon")').first().tap(); await sleep(400); await page.locator('button:text-is("Play")').tap(); await sleep(6000);
let t=await mem.text(); if(/Go first/.test(t)){await page.locator('button:has-text("Go second")').last().tap(); await sleep(5000);} 
let s=await mem.st(); const hand=(s.match(/HAND (.*)/)||[])[1]; out.push(hand);
const act=['Miraidon','Squawkabilly','Raikou','Iron Hands','Latias','Fezandipiti'].find(n=>hand.includes(n)); await mem.hand(act,100,370); await page.mouse.move(385,300);
for(const n of ['Miraidon','Squawkabilly']){ if((await mem.st()).match(new RegExp('HAND.*'+n))) await mem.hand(n,40,570); }
await page.locator('.t-end').tap(); await sleep(1500); for(let i=0;i<60;i++){ const x=await page.evaluate(()=>[...document.querySelectorAll('.t-end')].map(e=>e.innerText).join()); if(/End turn/.test(x)) break; if(/Next/.test(x)) await page.locator('.t-end').tap().catch(()=>0); await sleep(500);} await sleep(1500);
if((await mem.st()).match(/HAND.*Miraidon/)) await mem.hand('Miraidon',120,570); await sleep(1000);
s=await mem.st(); out.push(s); const who=/you.*\*.*Miraidon/.test(s)?'Miraidon':'Squawkabilly'; const p=await mem.box('.pk-mon[data-side=you]',who).catch(()=>null); if(!p) return [...out,'no ability mon'];
await mem.tap(p[0],who==='Miraidon'&&p[1]<450?300:p[1]); mem.log.splice(0); const r=[]; for(let i=0;i<4;i++){const c=page.locator('.t-choice-one').first(); if(!(await c.count())) break; const b=await c.boundingBox(); await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2); await sleep(1000); if(i===0) await shot('q_first_'+mem.tag); r.push([i+1,await page.evaluate(()=>document.querySelector('.t-choice-one')?.dataset.aimed??null),mem.log.splice(0).map(x=>x.slice(0,90))]);} out.push(who,r); return out;
