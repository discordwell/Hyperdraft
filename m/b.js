await page.goto('http://127.0.0.1:8262/play/654b0a8ba0c64a27'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(5000);
const cdp=await page.context().newCDPSession(page); const fr=[]; const t0=Date.now();
cdp.on('Page.screencastFrame',async(f)=>{ fr.push([Date.now()-t0,f.data]); await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>0); });
await cdp.send('Page.startScreencast',{format:'jpeg',quality:70,maxWidth:1000,maxHeight:900});
const log=[]; const iv=setInterval(async()=>{ try{ log.push([Date.now()-t0, await page.evaluate(()=>[...document.querySelectorAll('.ty-num')].map(e=>e.innerText.replace(/\s+/g,'/')).join(' ')+' # '+[...document.querySelectorAll('.ty-pt')].map(e=>e.getAttribute('aria-label')).join(' ; '))]) }catch{} },150);
{const q=await page.locator('.t-thing[aria-label^="Hired Claw"] .ty-off').first().boundingBox(); for(let i=0;i<2;i++){ await page.mouse.click(q.x+q.width/2,q.y+q.height*.4); await wait(420);} } await wait(5200); clearInterval(iv); await cdp.send('Page.stopScreencast');
const fs=await import('node:fs'); fs.rmSync('/tmp/m/shots/cast',{recursive:true,force:true}); fs.mkdirSync('/tmp/m/shots/cast',{recursive:true}); fr.forEach(([t,d])=>fs.writeFileSync('/tmp/m/shots/cast/'+String(t).padStart(5,'0')+'.jpg',Buffer.from(d,'base64')));
const seen=[]; for(const [t,s] of log) if(!seen.length||seen.at(-1)[1]!==s) seen.push([t,s]); return [fr.length, seen]
