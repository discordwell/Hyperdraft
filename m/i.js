const ctx = await page.context().browser().newContext(size==='phone'?{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:1728,height:934}}); const p = await ctx.newPage(); const errs=[]; p.on('crash',()=>errs.push('crash')); p.on('pageerror',(e)=>errs.push(String(e)));

await p.goto('http://127.0.0.1:8262/play/9578fa80c6ba4dc6'); await wait(6000); await p.screenshot({path:'/tmp/m/shots/i0-'+size+'.png'});
const cdp = await ctx.newCDPSession(p).catch(()=>null); const mem = async()=>{ try { return await Promise.race([p.evaluate(()=>Math.round((performance.memory?.usedJSHeapSize??0)/1e6)), wait(3000).then(()=>'STUCK')]) } catch(e){ return String(e).slice(0,60)} };
const out=[await p.evaluate(()=>document.querySelector('.t-intro')?.innerText)], ms=[await mem()];
for (let i=0;i<6;i++){ const b=p.locator('.t-intro .t-main'); if(!(await b.count())) break; await b.click({timeout:4000}).catch(e=>errs.push(String(e).slice(0,80))); await wait(5000); ms.push(await mem()); await p.screenshot({path:'/tmp/m/shots/i'+(i+1)+'-'+size+'.png'}); }
await wait(45000); ms.push(await mem()); const top = await p.evaluate(()=>document.querySelector('.ty')?.dataset.asked); await ctx.close(); return [out,ms,top,errs]
