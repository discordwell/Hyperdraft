await page.goto(BASE+'/draft/yugioh'); await wait(2500); let r='';
for(let k=0;k<8;k++){ await button('^ ?Hard\$'); await page.waitForSelector('.t-play'); const t=Date.now(); match(page.url().split('/').pop()); if((await api()).turn!=='you'){ await page.goto(BASE+'/draft/yugioh'); await wait(1800); continue}
 await roll('act'); const m=(await moves()).find(m=>m.kind==='set'&&!m.why_not); let n=0; const last=(await api()).last; while((await api()).last===last&&n<6){ n++; const a=await at(m.source); if(a){ await page.mouse.move(a[0],a[1]-5,{steps:4}); await page.mouse.down(); await page.mouse.move(864,470,{steps:8}); await wait(80); await page.mouse.up(); await wait(250)} else await wait(100)} r='set after '+(Date.now()-t)+' ms, tries '+n; await wait(2500); break }
return r
