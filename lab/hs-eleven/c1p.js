const SCENES=[1,20], SIZE=[390,844,true];
const out=[];
const st=()=>G.P.evaluate(()=>{ const c=document.querySelector('.hs-controls'); const box=document.querySelector('.t-choice'); const vis=(e)=>e&&e.getBoundingClientRect().width>0; return 'buttons: '+[...c.querySelectorAll('button')].filter(vis).map(b=>b.innerText.replace(/\n/g," ")).join(' | ')+'; box '+(vis(box)?box.innerText:'-')+'; again '+(document.querySelector('.hs-power[data-again]')?1:0)+'; ghosts '+document.querySelectorAll('.hs-minion[data-ghost]').length+'; will '+[...document.querySelectorAll('.hs-will')].filter(vis).length+'; mine '+document.querySelectorAll('.hs-row')[1].querySelectorAll('.hs-minion:not([data-ghost])').length+'; '+document.querySelector('.t-strip')?.innerText.replace(/\n/g,' ')});
for (const n of SCENES) {
  await page2(...SIZE); await open(n); const T=SIZE[2]; const tap=async(x,y)=>T?G.P.touchscreen.tap(x,y):(await go(x,y,4),G.P.mouse.click(x,y));
  const [p]=await find('.','.hs-arms[data-who=you] .hs-power'); out.push(n+' '+p.label+' '+await st());
  await tap(p.x,p.y); await wait(1200); out.push('  once: '+await st()); await sh('c1-'+n+(T?'p':'d'));
  if(!T){ await G.P.keyboard.press('Escape'); await wait(400); out.push('  escape: '+await st());
    await G.P.mouse.dblclick(p.x,p.y); await wait(700); out.push('  double: '+await st()); 
    await G.P.mouse.click(1000,300); await wait(500); out.push('  elsewhere: '+await st()); await G.P.mouse.click(p.x,p.y); await wait(600); await G.P.mouse.click(p.x,p.y); await wait(2500); out.push('  twice: '+await st());
  } else { const b=await G.P.evaluate(()=>{const r=document.querySelector('.hs-use')?.getBoundingClientRect(); return r&&[r.x+r.width/2,r.y+r.height/2,r.width,r.height]}); out.push('  button '+b); if(b){ await tap(b[0],b[1]); await wait(80); await tap(b[0],b[1]); await wait(2500); out.push('  pressed twice: '+await st()); } }
}
return out.join('\n')+'\n'+errs();
