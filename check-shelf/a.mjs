import {start,ctx,errs,wait,ways,B} from './lib.mjs';
const b=await start();
for(const s of ['desk','laptop','phone']){const c=await ctx(b,s);const p=await c.newPage();const l=errs(p);await p.goto(B+'/');await p.waitForSelector('[data-testid=shelf-delve]');await wait(1500);
 console.log(s,JSON.stringify(await p.evaluate(()=>{const r=q=>{const x=document.querySelector(q).getBoundingClientRect();return [Math.round(x.top),Math.round(x.bottom)]};return {w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,rogue:r('section[aria-labelledby=roguelikes]'),cards:r('section[aria-labelledby=card-games]'),order:[...document.querySelectorAll('article')].map(a=>a.dataset.testid)}})),l);
 if(s==='desk')console.log(await ways(p),await p.$$eval('a',as=>as.map(a=>a.getAttribute('href'))),await p.$$eval('article p',x=>x.map(e=>e.textContent)));
 for(let y=0;y<5000;y+=600){await p.evaluate(y=>scrollTo(0,y),y);await wait(150);}
 console.log('broken imgs',await p.$$eval('img',i=>i.filter(x=>x.complete&&!x.naturalWidth).map(x=>x.src)));
 await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`shots/shelf-${s}.png`,fullPage:true});await c.close();}
const w=await (await fetch('https://hyperdraft.discordwell.com/roguelike/games.json')).json();
for(const g of w.games){const a=await fetch(`https://hyperdraft.discordwell.com/roguelike/${g.id}/wiki/index.html`);console.log(g.id,'wiki',g.wiki,a.status,'|',g.hook);}
await b.close();
