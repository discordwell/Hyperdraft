const out=[];
for (const [n,m] of [['1',1],['20',20]]) for (const [k,...s] of [['d',1728,934,false],['p',390,844,true]]) { await page2(...s); await open(m); await sh('d1-'+n+k); }
await page2(); await open(1); const [p]=await find('.','.hs-threat'); const t=await G.P.evaluate(()=>[...document.querySelectorAll('.hs-threat')].map(e=>{const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,r.width,r.height,e.getAttribute('aria-label')]})); out.push(JSON.stringify(t));
await go(t[0][0],t[0][1]); await wait(900); out.push(await told()); await sh('d1-told');
return out.join('\n')+'\n'+errs();
