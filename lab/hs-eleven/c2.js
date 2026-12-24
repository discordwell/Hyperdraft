const out=[]; await page2(); await open(20); const [p]=await find('.','.hs-arms[data-who=you] .hs-power');
G.P.on('request',r=>/preview/.test(r.url())&&out.push('ask '+r.postData())); G.P.on('response',async r=>{ if(/preview/.test(r.url())) out.push('got '+(await r.text()).slice(0,120)) });
await go(p.x,p.y); await wait(300); await G.P.mouse.click(p.x,p.y);
for(const t of [30,100,200,600]){ await wait(t); out.push(t+' '+await G.P.evaluate(()=>[...document.querySelectorAll('[data-move]')].map(e=>e.className+' '+e.dataset.move+' aimed='+e.dataset.aimed).join(' || ')+' wills '+document.querySelectorAll('.hs-will').length)); }
return out.join('\n')+errs();
