import { createRequire } from 'node:module';
const { chromium } = createRequire('~/tools/x.js')('playwright');
export const B='http://127.0.0.1:8181', LIVE='https://hyperdraft.discordwell.com';
export const SIZES={desk:{width:1728,height:934},laptop:{width:1280,height:720},phone:{width:390,height:844}};
const cache=new Map();
export async function start(o={}){return chromium.launch({args:['--disable-gpu','--mute-audio'],...o});}
// read-only GETs of the live roguelike list and files; runlog and anything that is not GET is refused
export async function ctx(b,size='desk',more={}){const c=await b.newContext({viewport:SIZES[size]??size,hasTouch:size==='phone',isMobile:size==='phone',...more});
 await c.route(/\/roguelike\//,async r=>{const q=r.request();const u=new URL(q.url());if(/runlog/.test(u.href)||q.method()!=='GET')return r.abort();
  try{if(!cache.has(u.pathname)){const a=await fetch(LIVE+u.pathname);cache.set(u.pathname,{status:a.status,contentType:a.headers.get('content-type')??'',body:Buffer.from(await a.arrayBuffer())});}
  await r.fulfill(cache.get(u.pathname));}catch{await r.abort().catch(()=>{});}});
 await c.route(/runlog/,r=>r.abort());return c;}
export const errs=(p,l=[])=>{p.on('pageerror',e=>l.push('PAGEERR '+String(e).slice(0,200)));p.on('response',r=>r.status()>=400&&l.push(r.status()+' '+r.url()));return l;};
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
export const OLD=['mtg','yugioh','pokemon','minecraft','depths','scp','clankers','finance'];
export const ways=p=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.shelf article')].map(a=>{const w=a.querySelector('.shelf-play');return [a.dataset.testid.slice(6),w.textContent+(w.disabled?' (disabled)':'')]})));
