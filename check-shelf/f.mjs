import {start,ctx,errs,wait,ways,B} from './lib.mjs';
const b=await start();
for(const id of ['delve','beast','last-train'])try{const c=await ctx(b,'desk');const p=await c.newPage();p.setDefaultTimeout(10000);await p.goto(`${B}/roguelike/${id}/`);await p.waitForSelector('button');await wait(2500);
 await p.getByRole('button',{name:/new run/i}).first().click();await wait(1500);
 const btns=()=>p.$$eval('button,[role=radio],[data-variant]',x=>x.map(e=>e.tagName+':'+e.textContent.trim().replace(/\s+/g,' ').slice(0,50)+'|'+(e.dataset.variant??'')+'|'+(e.getAttribute('aria-checked')??e.getAttribute('aria-pressed')??'')));
 console.log(id,await btns());await p.screenshot({path:`shots/new-${id}.png`});
 const other=await p.$$eval('[data-variant]',x=>x.map(e=>e.dataset.variant).filter(v=>v!=='as-decided'));if(other[0])await p.click(`[data-variant="${other[0]}"]`);await wait(500);
 await p.getByRole('button',{name:/^(start|begin|go|play|set out|new run)/i}).last().click().catch(e=>console.log('no start',String(e).slice(0,80)));await wait(4000);
 console.log(' saved',await p.evaluate(()=>Object.keys(localStorage).filter(k=>/save$/.test(k)).map(k=>{const e=JSON.parse(localStorage[k]);return [k,e.v,e.schema,e.contentHash,e.state?.screen?.screen,!!e.state?.run]})));await p.screenshot({path:`shots/run-${id}.png`});
 await p.goto(B+'/');await p.waitForSelector(`[data-testid=shelf-${id}]`);await wait(1500);console.log(' SHELF says',(await ways(p))[id]);
 await p.click(`[data-testid=shelf-${id}] .shelf-play`);await wait(3500);console.log(' GAME says',(await btns()).slice(0,6));await p.screenshot({path:`shots/again-${id}.png`});await c.close();}catch(e){console.log(id,String(e).slice(0,300))}
await b.close();
