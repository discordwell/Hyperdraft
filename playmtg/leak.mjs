import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire('~/tools/')('playwright');
const [,, url, mode='', secs='60', size='desk'] = process.argv;
const b = await chromium.launch({ args: ['--mute-audio', ...(mode.includes('gpu')?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--disable-gpu'])] });
const c = await b.newContext({ viewport: size==='phone'?{width:390,height:844}:{ width:1728,height:934 } , reducedMotion: mode.includes('still')?'reduce':'no-preference'});
const p = await c.newPage(); if(mode.includes('count'))await p.addInitScript(()=>{window.__f=0;const o=window.requestAnimationFrame.bind(window);const by={};window.__by=by;window.requestAnimationFrame=(f)=>{const k=(new Error().stack.split('\n')[2]||'').trim().slice(-70);by[k]=(by[k]||0)+1;return o(f)};const D=CanvasRenderingContext2D.prototype;for(const m of ['drawImage','putImageData','getImageData','fillRect','clearRect'])  {const q=D[m];D[m]=function(...a){by[m]=(by[m]||0)+1;return q.apply(this,a)}}}); let reqs=0; p.on('request',()=>reqs++); p.on('crash',()=>{console.log('CRASH at',((Date.now()-t0)/1000).toFixed(0),'s');process.exit()});
const t0=Date.now(); if(mode.includes('delay'))await p.route('**/api/**',async r=>{await new Promise(o=>setTimeout(o,60));await r.continue().catch(()=>{})});
if(!mode.includes('noraf'))await p.addInitScript(()=>{window.__f=0;const k=()=>{window.__f++;requestAnimationFrame(k)};requestAnimationFrame(k)});
await p.goto(url); const cdp=await c.newCDPSession(p); await cdp.send('Performance.enable');
const root=b.process?.()?.pid;
for(let t=0;t<Number(secs);t+=5){ await p.waitForTimeout(5000); if(t===0&&mode.includes('close')) await p.keyboard.press('Escape');
 const m=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value])); const f=await p.evaluate(()=>[window.__f,document.querySelectorAll('canvas').length,document.getAnimations().filter(a=>a.playState==='running').length,document.querySelectorAll('*').length]);
 const rss=execSync(`ps -eo ppid,pid,rss,args | grep type=renderer | grep -v grep | awk '{print $2":"int($3/1024)}'`).toString().trim().split('\n').join(' ');
 console.log(((Date.now()-t0)/1000).toFixed(0)+'s','heap',(m.JSHeapUsedSize/1e6).toFixed(0),'nodes',m.Nodes,'frames',f[0],'canvas',f[1],'running anims',f[2],'els',f[3],'reqs',reqs,'| rss',rss); }
if(mode.includes('count'))console.log(JSON.stringify(await p.evaluate(()=>window.__by)));
await b.close();
