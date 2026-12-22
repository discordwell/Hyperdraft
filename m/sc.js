const bad=[];page.on('pageerror',e=>bad.push(String(e).slice(0,400)));
const go=async i=>{await page.goto('http://127.0.0.1:8262/play/'+i); await page.waitForSelector('.t-play',{timeout:60000}); await wait(4000)};
const find=async (i,re,kind)=>page.evaluate(async([i,re,kind])=>{const p=await (await fetch('/api/table/'+i)).json(); return p.moves.filter(m=>new RegExp(re).test(m.label)&&(!kind||m.kind===kind))},[i,re,kind]);
const spot=async id=>page.evaluate(id=>{const e=document.querySelector('.t-board [data-thing="'+id+'"]').getBoundingClientRect(); return [e.x+e.width/2,e.y+e.height/2]},id);
const press=async id=>{const [x,y]=await spot(id); if(size==='phone') await page.touchscreen.tap(x,y); else await page.mouse.click(x,y); await wait(700)};
const make=async(i,m)=>{await page.evaluate(async([i,m])=>{const p=await (await fetch('/api/table/'+i)).json(); await fetch('/api/table/'+i+'/move',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:m,at:p.last})})},[i,m]); await wait(3500)};
await go('719f130436b84049'); const m=(await find('719f130436b84049','^Agna','act'))[0]; await press(m.source); await shot('a1-'+size); await page.keyboard.press('Escape');
if(size==='desk'){ const t=(await find('719f130436b84049','Level 2'))[0]; await make('719f130436b84049',t.id); await shot('a2-desk');}
await go('e136521f877d4c94'); const u=await find('e136521f877d4c94','^Ugin'); await press(u[0].source); await shot('b1-'+size); await page.keyboard.press('Escape');
await go('8639bb2a40b34546'); const c=(await find('8639bb2a40b34546','Aang','cast'))[0]; await make('8639bb2a40b34546',c.id); await shot('c1-'+size);
await go('43a1c81dd8884428'); const e=(await find('43a1c81dd8884428','Three Steps','cast')); await press(e[0].source); await wait(400); await shot('e1-'+size);
return {bad,u:u.map(x=>[x.label,x.placement]),e:e.map(x=>[x.label,x.modes,x.targets,x.placement])};
