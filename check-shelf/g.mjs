import {start,ctx,errs,wait,ways,B} from './lib.mjs';
const b=await start({args:['--disable-gpu','--mute-audio']});
const vis=p=>p.$$eval('button',x=>x.filter(e=>e.getClientRects().length).map(e=>(e.dataset.control??'')+':'+e.textContent.trim().replace(/\s+/g,' ').slice(0,30)));
for(const id of ['four-dollars','beast','delve','mothlight','last-train','pelagic','only-skating'])try{const c=await ctx(b,'desk');const p=await c.newPage();p.setDefaultTimeout(15000);await p.goto(`${B}/roguelike/${id}/`);await wait(5000);
 const press=re=>p.evaluate(s=>{const r=new RegExp(s,'i');const e=[...document.querySelectorAll('button')].find(e=>r.test(e.dataset.control??'')||r.test(e.textContent.trim())||r.test(e.getAttribute('aria-label')??''));e?.click();return e?.textContent??null},re);
 const a=await press('^new.?run');await wait(1500);const st=await press('^(start|begin)');await wait(4000);
 const dump=()=>p.evaluate(()=>Object.keys(localStorage).filter(k=>/save$/.test(k)).map(k=>{const e=JSON.parse(localStorage[k]);const s=(o,d)=>o&&typeof o==='object'&&!Array.isArray(o)?(d?Object.fromEntries(Object.entries(o).slice(0,14).map(([a,b])=>[a,s(b,d-1)])):'{..}'):Array.isArray(o)?`[${o.length}]`:String(o).slice(0,30);return k+' '+JSON.stringify(s(e,2)).slice(0,420)}));
 console.log('==',id,'pressed',a,st,'\n  save',await dump());
 await p.goto(B+'/');await p.waitForSelector(`[data-testid=shelf-${id}]`);await wait(1500);const says=(await ways(p))[id];
 await p.goto(`${B}/roguelike/${id}/`);await wait(5000);console.log('  SHELF:',says,' GAME TITLE:',(await vis(p)).slice(0,4));await c.close();}catch(e){console.log(id,String(e).slice(0,200))}
await b.close();
