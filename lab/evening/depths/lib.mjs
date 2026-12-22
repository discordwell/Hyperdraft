// go.mjs size id 'js steps'
import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
const [,,size,id,file]=process.argv
const o = await open({ size }); const {page,shot,problems,close}=o
await page.goto('http://127.0.0.1:8141/play/'+id); await page.waitForTimeout(2500)
for(let k=0;k<5&&await page.locator('.t-overlay button.t-button').count();k++){await page.locator('.t-overlay button.t-button').last().click();await page.waitForTimeout(500)}
await page.waitForTimeout(size==='x'?0:4000)
const w=(ms)=>page.waitForTimeout(ms)
const things=async()=>page.evaluate(()=>[...document.querySelectorAll('.t-thing,[data-place],.dp-sun,.t-hand button,.dp-hand *[data-thing]')].map(e=>{const r=e.getBoundingClientRect();return `${e.dataset.thing||e.dataset.place||''} | ${e.className} | ${JSON.stringify({...e.dataset})} | ${e.getAttribute('aria-label')||''} | ${Math.round(r.x+r.width/2)},${Math.round(r.y+r.height/2)} ${Math.round(r.width)}x${Math.round(r.height)} | ${e.classList.contains('t-place')?'':e.innerText.replace(/\s+/g,' ')}`}).join('\n'))
const buttons=async()=>page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.closest('.t-strip')).map(b=>{const r=b.getBoundingClientRect();return (b.ariaLabel||'')+'|'+b.innerText.replace(/\s+/g,' ').slice(0,50)+'|'+b.className+(b.disabled?'|off':'')+'|'+Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)}).join('\n'))
const text=()=>page.evaluate(()=>document.body.innerText.replace(/\n+/g,' / '))
const c=async(id)=>{const b=await page.locator(`[data-thing="${id}"]`).first().boundingBox();return b?{x:b.x+b.width/2,y:b.y+b.height/2}:null}
const drag=async(a,b)=>{const p=typeof a==='string'?await c(a):a,q=typeof b==='string'?await c(b):b;await page.mouse.move(p.x,p.y);await page.mouse.down();for(let i=1;i<=8;i++){await page.mouse.move(p.x+(q.x-p.x)*i/8,p.y+(q.y-p.y)*i/8);await w(30)}await w(400);return async()=>{await page.mouse.up();await w(1500)}}
let cdp=null; const T=async(t,p)=>{cdp??=await o.context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:p?[{x:p.x,y:p.y}]:[]})}
if(size==='phone'){page.mouse.down=async()=>{};let at={x:0,y:0},on=false;page.mouse.move=async(x,y)=>{at={x,y};if(on)await T('touchMove',at)};page.mouse.down=async()=>{on=true;await T('touchStart',at)};page.mouse.up=async()=>{on=false;await T('touchEnd')}}
const log=async()=>{await page.locator('[aria-label="What happened"]').click();await w(800);const t=await text();return t}
const st=async()=>console.log(await page.evaluate(()=>[document.querySelector('.t-strip-turn').innerText,document.querySelector('.t-end')?.innerText,document.querySelector('.dp-dial')?.ariaLabel,document.querySelector('.dp-rack')?.ariaLabel,document.querySelector('.dp-hint')?.innerText].join(' ; ')+'\n'+[...document.querySelectorAll('.t-thing')].map(e=>{const r=e.getBoundingClientRect();const y=Math.round(r.y+r.height/2);return [e.dataset.thing,e.dataset.side||'hand',e.ariaLabel,e.dataset.can||'',e.dataset.seen||'','dark' in e.dataset?'dark':'',e.innerText.replace(/\s+/g,' '),e.dataset.side?'y'+y:''].join(' ')}).join('\n')))
const play=async(a,b)=>{const up=await drag(a,b);await up();await w(1500)}
const end=async(pre='foe',brace=true)=>{await page.locator('.t-end').click();const t0=Date.now();let last='',n=0;for(let i=0;i<160;i++){await w(500);const s=await page.evaluate(()=>[document.querySelector('.t-strip-said')?.innerText,document.querySelector('.t-end')?.innerText].join(' | '));if(s!==last){last=s;console.log(((Date.now()-t0)/1000).toFixed(1),s);await w(350);await shot(pre+'-'+String(n++).padStart(2,'0'))}if(/BRACE|END TURN/i.test(s)&&i>2)break;if(!s.trim())break}await w(600);await shot(pre+'-z');await st()}
const AF=Object.getPrototypeOf(async()=>{}).constructor
try{ await new AF('page','shot','w','things','buttons','text','c','drag','log','problems','st','play','end',readFileSync('./insp.js','utf8')+readFileSync(file,'utf8'))(page,shot,w,things,buttons,text,c,drag,log,problems,st,play,end) }catch(e){console.log('ERR',String(e).slice(0,600)); await shot('err')}
console.log((await problems()).join('\n')); await close()
