await page.goto('http://127.0.0.1:8262/play/c7cdfd15f5ba47c2');await page.waitForSelector('.t-play');await wait(6500);
const b=page.context().browser();await b.startTracing(page,{categories:['devtools.timeline','blink','cc','viz']});
await page.locator('.t-end').click();await wait(4500);
const t=JSON.parse((await b.stopTracing()).toString()).traceEvents;const sum={};
for(const e of t)if(e.ph==='X'&&e.dur){const k=e.name;sum[k]=sum[k]||[0,0];sum[k][0]+=e.dur/1000;sum[k][1]++}
return Object.entries(sum).sort((x,y)=>y[1][0]-x[1][0]).slice(0,34).map(([k,v])=>`${k} ${Math.round(v[0])}ms x${v[1]}`)
