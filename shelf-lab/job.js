const browser=await launch();
const L='http://127.0.0.1:8131'; const out=[];
const seen=async(name,path,size,opt={})=>{ const c=await browser.newContext({viewport:size,deviceScaleFactor:opt.dpr??1,hasTouch:size.width<700,isMobile:size.width<700}); await c.route(/runlog/,r=>r.abort());
 await c.route(/\/roguelike\/games\.json/, async r=>{ const a=await fetch(S+'/roguelike/games.json'); await r.fulfill({status:200,contentType:'application/json',body:await a.text()}) });
 const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200))); p.on('console',m=>m.type()==='error'&&errs.push(m.text().slice(0,200))); const reqs=[]; p.on('response',async r=>{ try{ const b=await r.body(); reqs.push([r.url().replace(L,''),r.status(),b.length]) }catch{} });
 await p.goto(L+path,{waitUntil:'load'}); await wait(1200); const first=[...reqs];
 const h=await p.evaluate(()=>({h:document.documentElement.scrollHeight,w:document.documentElement.scrollWidth,sect:[...document.querySelectorAll('section')].map(s=>{const r=s.getBoundingClientRect();return [s.getAttribute('aria-labelledby'),Math.round(r.top+scrollY),Math.round(r.height)]}),over:[...document.querySelectorAll('.shelf *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.closest('.shelf-picture')).map(e=>e.className||e.tagName).slice(0,8)}));
 if(opt.full){ for(let y=0;y<h.h;y+=600){ await p.evaluate(y=>scrollTo(0,y),y); await wait(150)} await p.evaluate(()=>scrollTo(0,0)); await wait(400); await p.screenshot({path:`shots/${name}.png`,fullPage:true}) } else await p.screenshot({path:`shots/${name}.png`});
 out.push({name,...h,errs,first: opt.net?first:first.length+' requests, '+Math.round(first.reduce((n,r)=>n+r[2],0)/1024)+' KB'}); await c.close(); };
await seen('x-desk','/',{width:1728,height:934},{full:true});
await seen('x-phone','/',{width:390,height:844},{full:true});
const c=await browser.newContext({viewport:{width:1280,height:800}}); const p=await c.newPage();
await p.goto(L+'/draft/pokemon'); await wait(2500); await p.screenshot({path:'shots/x-olddoor.png'});
const m=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}); const q=await m.newPage(); await q.goto(L+'/draft/pokemon'); await wait(2000); await q.screenshot({path:'shots/x-olddoor-p.png'});
await browser.close(); return out
