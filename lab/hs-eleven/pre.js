// a desk page (or a phone's) that stays: P; open(scene) lays one out
const D='~/lab/hs-eleven'; const G=globalThis; G.bad??=[];
const page2=async(w=1728,h=934,touch=false)=>{ if(G.C) await G.C.close(); G.C=await page.context().browser().newContext({viewport:{width:w,height:h},...(touch?{hasTouch:true,isMobile:true,deviceScaleFactor:2}:{})}); G.P=await G.C.newPage(); G.P.on('pageerror',(e)=>G.bad.push(String(e).slice(0,300))); G.P.on('console',(m)=>m.type()==='error'&&G.bad.push(m.text().slice(0,200))); };
const open=async(m)=>{ const p=G.P; await p.goto(B+'/draft/hearthstone'); const id=await p.evaluate(async(m)=>{localStorage.setItem('hyperdraft:table:intro','["hearthstone"]'); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'hearthstone',level:'regular',...m})})).json()).id},typeof m==='number'?{seed:9000+m}:m); await p.goto(B+'/play/'+id); await p.waitForSelector('.t-play'); await wait(7000); return id };
const sh=(n,clip)=>G.P.screenshot({path:`${D}/${n}.png`,...(clip?{clip}:{})});
const find=(re,sel='[data-thing]')=>G.P.evaluate(([re,sel])=>[...document.querySelectorAll('.t-board '+sel)].filter(e=>new RegExp(re).test(e.getAttribute('aria-label')??e.textContent)).map(e=>{const r=e.getBoundingClientRect(); return {label:e.getAttribute('aria-label'),x:r.left+r.width/2,y:r.top+r.height/2,l:r.left,t:r.top,w:r.width,h:r.height}}),[re,sel]);
const told=()=>G.P.evaluate(()=>[...document.querySelectorAll('.t-read, .t-note')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).join(' || '));
const under=(x,y)=>G.P.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-thing]')?.getAttribute('aria-label')??'-',[x,y]);
const errs=()=>G.bad.splice(0).join(' | ');
const go=async(x,y,steps=12)=>G.P.mouse.move(x,y,{steps});
