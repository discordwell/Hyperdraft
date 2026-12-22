// node ./do.mjs <size> <id> <tag> <steps json file>
import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
const [size,id,tag,file]=process.argv.slice(2);
const steps=(await import(file)).default;
const { page, shot, problems, close } = await open({ size })
const t0=Date.now(); const log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(1),...a);
const text=async()=>(await page.evaluate(()=>document.body.innerText)).replace(/\n+/g,' / ');
const things=async()=>page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button],.t-thing')].map(b=>{const r=b.getBoundingClientRect();return [String(b.className),(b.getAttribute('aria-label')||b.textContent).trim().slice(0,110),Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),Math.round(r.width)+'x'+Math.round(r.height)].join('|')}).filter(s=>!/t-icon|t-strip/.test(s)).join('\n'));
const hov=async(list)=>{for(const [x,y] of list){const a=await page.evaluate(()=>document.body.innerText);let c;if(size==='phone'){c=await page.context().newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});}else await page.mouse.move(x,y);await wait(900);const b=await page.evaluate(()=>document.body.innerText);const A=new Set(a.split('\n'));log('HOV',x,y,b.split('\n').filter(l=>!A.has(l)).join(' / '));if(size==='phone'){if(list.length===1)await S('press');await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(400);await page.touchscreen.tap(195,20);await wait(300);}else{await page.mouse.move(864,20);await wait(350);}}};
const hand=()=>page.evaluate((size2)=>[...document.querySelectorAll('.t-hand-card')].map(b=>{const r=b.getBoundingClientRect();return [b.getAttribute('aria-label'),size2?Math.round(r.x+24):Math.round(r.x+r.width/2),Math.round(r.y+60)]}),size==='phone');
const card=async(name)=>(await hand()).find(h=>h[0].includes(name));
const FIRE=size==='phone'?[47,510]:[168,830];
const play=async(name,to,hold)=>{const c=await card(name);if(!c){log('no card',name);return;}await drag(c[1],c[2],to[0],to[1],hold);await wait(2600);await S(name.slice(0,6).replace(/ /g,''));};
const at=async(name,side,k=0)=>{const l=await page.evaluate(()=>[...document.querySelectorAll('.hs-minion,.hs-hero')].map(b=>{const r=b.getBoundingClientRect();return [b.getAttribute('aria-label')||b.textContent,Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]}));const f=l.filter(m=>m[0].includes(name)&&(!side||(side==='me'?m[2]>MID:m[2]<MID)||/hero/.test(side)));return f[k]};
const MID=size==='phone'?315:384;
const hit=async(a,b,hold,ka=0,kb=0)=>{const A=await at(a,'me',ka),B=await at(b,b[0]==='!'?'hero':'foe',kb)||await at(b,'hero');if(!A||!B){log('no',a,A,b,B);return;}await drag(A[1],A[2],B[1],B[2],hold);await wait(2600);await S('hit'+a.slice(0,4));};
const endturn=async()=>{await page.locator('.t-end').click();await wait(300);await watch(60000,700);};
let n=0; const S=async(x='')=>{const nm=tag+'-'+(n++)+(x?'-'+x:''); await shot(nm); log('shot',nm)};
const wait=(ms)=>page.waitForTimeout(ms);
const drag=async(x1,y1,x2,y2,hold)=>{ if(size==='phone'){ const c=await page.context().newCDPSession(page); const P=(x,y)=>[{x,y}]; await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:P(x1,y1)}); for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:P(x1+(x2-x1)*i/8,y1+(y2-y1)*i/8)});await wait(40);} if(hold){await wait(900);await S(hold);} await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); }
 else { await page.mouse.move(x1,y1); await wait(150); await page.mouse.down(); await page.mouse.move(x2,y2,{steps:10}); if(hold){await wait(900);await S(hold);} await page.mouse.up(); } };
const tap=(x,y)=>size==='phone'?page.touchscreen.tap(x,y):page.mouse.click(x,y);
// watch until end button is mine again; shoot on each change
const watch=async(max=40000,every=900)=>{const s=Date.now();let last='';let done=0;while(Date.now()-s<max){const e=await page.evaluate(()=>{const b=document.querySelector('.t-end');return b?b.textContent+(b.disabled?' (off)':''):'none'});const k=await text();const top=await page.evaluate(()=>{const x=document.body.innerText.split('\n').filter(Boolean);return x.slice(1,3).join(' ')});if(k!==last){await S('w');log(top,'|',e);last=k;}else if(/End turn/i.test(e)&&!/off/.test(e)){if(++done>1)break;}else done=0;await wait(every);}};
await page.goto('http://127.0.0.1:8141/play/'+id); await page.waitForSelector('.t-end',{timeout:20000}).catch(()=>{}); await wait(2500);
for(let i=0;i<3;i++){const c=page.locator('.t-close');if(await c.count()){await c.first().click().catch(()=>{});await wait(500);}}
try{ await steps({at,hit,endturn,hov,hand,card,play,FIRE,page,S,wait,drag,tap,watch,text,things,log}); }catch(e){log('ERR',String(e).slice(0,400)); await S('err')}
await S('end'); log(await text()); console.log(await things()); log(await problems()); await close();
