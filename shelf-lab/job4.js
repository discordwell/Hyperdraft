const L='http://127.0.0.1:8131'; const out=[]; const browser=await launch();
for (const [n,size] of [['lap',{width:1280,height:720}],['mid',{width:1440,height:800}],['tab',{width:820,height:860}]]) for (const g of ['hearthstone','cats']) {
 const c=await browser.newContext({viewport:size}); const p=await c.newPage(); await p.goto(L+'/draft/'+g); await p.waitForSelector('.t-door'); await wait(1500); const b=await p.locator('.t-start').boundingBox(); out.push(`${n} ${g} Play ${Math.round(b.y)}..${Math.round(b.y+b.height)} of ${size.height}, wide ${await p.evaluate(()=>document.documentElement.scrollWidth)}/${size.width}`); await p.screenshot({path:`shots/d-${n}-${g}.png`}); await c.close(); }
await browser.close(); return out
