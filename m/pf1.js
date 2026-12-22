await page.goto('http://127.0.0.1:8262/play/ddc9b23fec2047d1');await page.waitForSelector('.t-play');await wait(6500);
const c=await page.context().newCDPSession(page);await c.send('Performance.enable');await c.send('Profiler.enable');
const met=async()=>Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
const a=await met();await c.send('Profiler.start');
if(true)await page.locator('.t-end').click();await wait(4500);
const {profile}=await c.send('Profiler.stop');const b=await met();
const self={};const dt=profile.timeDeltas,id=new Map(profile.nodes.map(n=>[n.id,n]));profile.samples.forEach((s,i)=>{const n=id.get(s);const k=n.callFrame.functionName+' '+n.callFrame.url.split('/').pop().split('?')[0]+':'+n.callFrame.lineNumber;self[k]=(self[k]||0)+dt[i]/1000});
return {d:Object.fromEntries(['LayoutDuration','RecalcStyleDuration','ScriptDuration','TaskDuration','LayoutCount','RecalcStyleCount'].map(k=>[k,+(b[k]-a[k]).toFixed(3)])),top:Object.entries(self).sort((x,y)=>y[1]-x[1]).slice(0,14).map(([k,v])=>k+' '+Math.round(v))}
