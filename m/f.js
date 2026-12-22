const bad=[];page.on('console',m=>{if(m.type()==='error')bad.push(m.text().slice(0,300))});page.on('pageerror',e=>bad.push(String(e).slice(0,400)));
const go=async u=>{await page.goto('http://127.0.0.1:8262'+u);await wait(4500)};
await page.evaluate(()=>{}).catch(()=>{});
await go('/draft/mtg');await shot('door-'+size);
const id=await page.evaluate(async()=>{localStorage.removeItem('hyperdraft:table:intro');return (await(await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'mtg',level:'regular',seed:11})})).json()).id});
await go('/play/'+id);await shot('intro1-'+size);
const next=page.locator('button',{hasText:/next/i});if(await next.count()){await next.first().click();await wait(2500);await shot('intro2-'+size)}
await page.evaluate(()=>localStorage.setItem('hyperdraft:table:intro',JSON.stringify(['mtg'])));
await go('/play/'+id);await shot('mull-'+size);
await go('/play/144edb61dcde456b');await shot('block-'+size);
await go('/play/5dbbe6d393874cd9');await shot('calm-'+size);
return bad.slice(0,6)
