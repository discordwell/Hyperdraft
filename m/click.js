await page.goto('http://127.0.0.1:8262/play/8e3a4c22664949b4'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(6000);
const S=async()=>page.evaluate(async i=>{const p=await (await fetch('/api/table/'+i)).json();const b=p.steps.at(-1).board;return {hand:b.you.hand.map(x=>b.cards[x].name),land:Object.entries(b.cards).filter(([k,c])=>c.tapped).map(([k,c])=>c.name),ids:b.you.hand,last:p.last,all:b.you}},'8e3a4c22664949b4');
const a=await S(); const out=[[a.hand,a.land,a.last]];
const box=async id=>page.evaluate(id=>{const e=[...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find(x=>x.dataset.thing===id);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width*.3,r.top+r.height*.3]},id);
const hit=async p=>size==='phone'?page.touchscreen.tap(p[0],p[1]):page.mouse.click(p[0],p[1]);
for (const id of a.ids) { const p=await box(id); if(!p){out.push('no box '+id);continue} await hit(p); await wait(900); const q=await box(id)||p; await hit(q); await wait(900); const s=await S(); out.push(['after two presses on '+id,s.hand,s.land,s.last]); await page.keyboard.press('Escape'); await wait(400); }
return out;
