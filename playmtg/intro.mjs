import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire('~/tools/')('playwright');
const phone=process.argv[2]==='phone', act=process.argv[3]; const b=await chromium.launch({args:['--mute-audio','--disable-gpu']}); const c=await b.newContext({viewport:phone?{width:390,height:844}:{width:1728,height:934},isMobile:phone,hasTouch:phone}); const p=await c.newPage(); let dead=false; const t0=Date.now(); p.on('crash',()=>{dead=true;console.log(`the page died ${((Date.now()-t0)/1000).toFixed(0)} s after it was opened`)});
await p.goto('http://127.0.0.1:8411/draft/mtg'); await p.waitForTimeout(3500); 
const start=async()=>{for(const n of [/^Play$/]){const l=p.getByRole('button',{name:n}).last(); if(await l.count())await l.click()}}; await start(); await p.waitForTimeout(3000); console.log('at',p.url(),'intro?',await p.getByText('Your lands are your mana').count());
await p.screenshot({path:`~/wt/play-mtg-1/shots/intro-${phone?'phone':'desk'}.png`});
if(act==='read'){await p.getByRole('button',{name:'Next',exact:true}).last().click(); await p.waitForTimeout(1500); await p.getByRole('button',{name:'Play',exact:true}).last().click(); console.log('intro read and closed at',((Date.now()-t0)/1000).toFixed(0),'s');}
const cdp=await b.newBrowserCDPSession(); for(let i=0;i<24&&!dead;i++){await p.waitForTimeout(5000).catch(()=>{}); if(dead)break; const id=(await cdp.send('SystemInfo.getProcessInfo')).processInfo.filter(x=>x.type==='renderer').map(x=>x.id); if(i%3===0)console.log(((Date.now()-t0)/1000).toFixed(0)+' s', id.map(x=>Math.round(execSync(`ps -o rss= -p ${x}||echo 0`)/1024)).join('/')+' MB')}
console.log(dead?'DEAD':'alive'); await b.close();
