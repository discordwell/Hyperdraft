S.rgn=[]; const over=async()=>/You won|You lost|A draw|Again on/.test(await S.txt(page));
let k=0; const t0=Date.now();
while(Date.now()-t0<140000 && !(await over())){
  const t=await S.rd(page); if(!/Your turn/.test(t.slice(0,40))){await sleep(400);continue;}
  await page.mouse.move(1650,430); await sleep(1200); const t2=await S.rd(page); if(t2!==t) continue; k++;
  await shot('auto'+k);
  const hand=(await S.hand(page)).filter(h=>h.y>740), names=hand.map(h=>h.n);
  const lead=/Your lead/.test(t), ans=/(Bigger|Smaller) number wins|under a blanket/.test(t);
  if(!lead&&!ans){ S.rgn.push('PICK '+S.bits(t)); break; }
  const pts=await page.evaluate(()=>[...document.querySelectorAll('.cats-plate')].map(e=>e.getAttribute('aria-label')).filter(Boolean).join(','));
  const mouths=await page.evaluate(()=>[...document.querySelectorAll('.cats-mouths')].map(e=>parseInt(e.getAttribute('aria-label'))));
  let c, pl='sun'; if(lead){ c=names[names.length-1]; pl=mouths[1]<=2?'bowl':'sun'; }
  else { c=names.find(n=>/^[^\n]*\nwins/.test(t.split(n+'\n').pop())) || names[0]; const st=await page.evaluate(()=>0);
    for(const q of ['bowl','couch','sun']) { await S.drag(page,c,q); await sleep(300); await page.mouse.up(); break;} S.rgn.push(`${t.slice(0,8)} answer ${c} | ${pts}`); await sleep(2500); continue; }
  S.rgn.push(`${t.slice(0,8)} lead ${c} ${pl} | ${pts}`);
  await S.drag(page,c,pl); await sleep(500); if(k<20) await shot('autop'+k); await page.mouse.up(); await sleep(2500);
}
log(S.rgn.join('\n')); log(S.bits((await S.rd(page)).slice(0,60)+' ... '+(await S.rd(page)).slice(-250)));
