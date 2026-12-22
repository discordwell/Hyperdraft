const ID='25f3f429bc8442ee'; const S=async()=>{const d=await (await fetch('http://127.0.0.1:8261/api/table/'+ID+'?since=0')).json(); return [d.turn,d.last,d.steps.map(s=>s.kind+':'+s.label+'@'+s.board.step).slice(-6)]};
await page.goto('http://127.0.0.1:8262/play/'+ID); await page.waitForSelector('.t-play'); await wait(4000);
const r=[await S()]; for(let i=0;i<1;i++){ await page.locator('.t-controls .t-end').tap(); await wait(2500); r.push([await page.evaluate(()=>document.querySelector('.t-end')?.innerText), ...await S()]); }
await shot('bl2'); return r;

