const br=page.context().browser(), D='~/lab/hs-ninth', out=[];
for (const [w,h,n,s] of [[1728,934,'w1-d',1],[390,844,'w1-p',2]]) { const c=await br.newContext({viewport:{width:w,height:h},deviceScaleFactor:s}), p=await c.newPage(); p.on('pageerror',(e)=>out.push(String(e).slice(0,300)));
 try { await p.goto(B+'/draft/hearthstone/wiki'); await p.waitForSelector('#signs, [id*=signs]',{timeout:20000}); await wait(1500); const e=p.locator('#signs, [id*=signs]').first(); await e.scrollIntoViewIfNeeded(); await e.screenshot({path:`${D}/${n}.png`}); } finally { await c.close() } }
return out.join('\n')+'done'
