import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire('~/tools/')('playwright');
const url=process.argv[2];
const tests={ base:'0', nocanvas:`document.querySelectorAll('canvas').forEach(c=>c.style.display='none')`, noanim:`(()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important}';document.head.append(s)})()`,
 nofilter:`(()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{filter:none!important;mix-blend-mode:normal!important;mask:none!important;-webkit-mask:none!important;backdrop-filter:none!important}';document.head.append(s)})()`,
 noboard:`document.querySelector('.t-board').style.display='none'`, gpu:'0', still:'0'};
const rows=await Promise.all(Object.entries(tests).slice(...(process.argv[3]||'0,7').split(',').map(Number)).map(async([n,js])=>{
 const b=await chromium.launch({args:['--mute-audio',...(n==='gpu'?['--use-angle=swiftshader','--enable-gpu-rasterization','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']:['--disable-gpu'])]});
 const c=await b.newContext({viewport:{width:1728,height:934},reducedMotion:n==='still'?'reduce':'no-preference'}); const p=await c.newPage(); let crash=''; p.on('crash',()=>crash='CRASH');
 await p.goto(url); await p.waitForTimeout(3000); await p.keyboard.press('Escape'); await p.waitForTimeout(2500); await p.evaluate(js);
 const cdp=await b.newBrowserCDPSession(); const mem=async()=>{const i=(await cdp.send('SystemInfo.getProcessInfo')).processInfo; const o={}; for(const x of i){const kb=execSync(`ps -o rss= -p ${x.id} || echo 0`).toString().trim(); o[x.type]=Math.max(o[x.type]||0,Math.round(kb/1024))} return o};
 const out=[]; for(let i=0;i<7&&!crash;i++){const m=await mem(); out.push(`${m.renderer}/${m.GPU??m['gpu-process']??'-'}`); await p.waitForTimeout(5000).catch(()=>{})}
 const l=await p.evaluate(()=>document.getAnimations().map(a=>[a.playState,a.animationName||a.transitionProperty||a.id||'waapi',a.effect?.target?.className?.toString().slice(0,30),a.effect?.getTiming().iterations]).slice(0,12)).catch(()=>[]);
 await b.close(); return `${n}: renderer/gpu MB each 5s: ${out.join('  ')} ${crash} ${n==='base'?JSON.stringify(l):''}`}));
console.log(rows.join('\n'));
