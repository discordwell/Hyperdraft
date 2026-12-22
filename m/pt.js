await page.goto('http://127.0.0.1:8262/play/09a69ab3bbfe4092'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(5000);
const st=await page.evaluate(async i=>{const p=await (await fetch('/api/table/'+i+'')).json(); const b=p.steps.at(-1).board; return {uses:Object.values(b.cards).filter(c=>c.uses).map(c=>[c.name,c.uses]), m:p.moves.filter(m=>/Agna|Mistrise|Boomerang/.test(m.label)).map(m=>[m.label,m.kind,m.source,m.targets,m.placement])}},'09a69ab3bbfe4092');
const id=st.m.find(m=>/^Agna/.test(m[0]))[2]; const r=await page.evaluate(i=>{const e=document.querySelector('[data-thing="'+i+'"]').getBoundingClientRect(); const x=e.x+e.width/2,y=e.y+e.height/2; return [x,y,e.width,document.elementsFromPoint(x,y).slice(0,4).map(q=>q.className+'|'+(q.dataset?.thing??''))]},id);
if(size==='phone') await page.touchscreen.tap(r[0],r[1]); else await page.mouse.click(r[0],r[1]); await wait(900); await shot('uses-'+size);
return {st,r};
