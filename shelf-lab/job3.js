const L='http://127.0.0.1:8131'; const out=[]; const T=40000; const browser=await launch();
for (const [n,size] of [['desk',{width:1728,height:934}],['lap',{width:1280,height:720}],['phone',{width:390,height:844}]]) {
 const c=await browser.newContext({viewport:size,isMobile:size.width<700,hasTouch:size.width<700}); await c.route(/runlog/,r=>r.abort()); let hold=true;
 await c.route(/\/roguelike\/games\.json/, async r=>r.fulfill({status:200,contentType:'application/json',body:await (await fetch(S+'/roguelike/games.json')).text()}));
 const p=await c.newPage(); let bytes=0,count=0; p.on('response',async r=>{ try{ if(r.url().startsWith(L)) {bytes+=(await r.body()).length; count++} }catch{} });
 let t=Date.now(); await p.goto(L+'/'); await p.waitForFunction(()=>{const i=document.querySelector('[data-testid=shelf-four-dollars] img');return i&&i.complete&&i.naturalWidth}); const ms=Date.now()-t; await wait(1500); out.push(`${n}: first picture ${ms} ms, ${count} requests ${Math.round(bytes/1024)} KB, tall ${await p.evaluate(()=>document.documentElement.scrollHeight)}, wide ${await p.evaluate(()=>document.documentElement.scrollWidth)}`);
 await p.getByRole('link',{name:'Hook it up'}).click(); await p.waitForSelector('.t-door',{timeout:T}); await wait(1200); const b=await p.locator('.t-start').boundingBox(); out.push(`${n}: door's Play at ${Math.round(b.y)}..${Math.round(b.y+b.height)} of ${size.height}`); await p.screenshot({path:`shots/z-door-${n}.png`});
 await p.locator('.t-start').click(); await p.waitForURL(/\/play\//,{timeout:T}); await wait(1500); out.push(`${n}: `+(await p.locator('[aria-label="Connect your AI"]').innerText().catch(()=>'no dialog')).replace(/\s+/g,' ').slice(0,90)); await p.screenshot({path:`shots/z-ai-${n}.png`});
 await c.close();
}
// nothing of the card games' server: every /api request hangs
const c=await browser.newContext({viewport:{width:1728,height:934}}); await c.route(/\/api\//,()=>{}); await c.route(/\/roguelike\/games\.json/, async r=>r.fulfill({status:200,contentType:'application/json',body:await (await fetch(S+'/roguelike/games.json')).text()})); const p=await c.newPage(); await p.goto(L+'/',{waitUntil:'domcontentloaded'}); await p.waitForSelector('[data-testid=shelf-finance]'); out.push('server silent: '+await p.locator('article').count()+' boxes');
await browser.close(); return out
