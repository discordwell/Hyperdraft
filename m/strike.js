await page.goto('http://127.0.0.1:8262/play/0612184d8fde4e20'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(5000);
const mv = async (re) => { const p = await (await fetch('http://127.0.0.1:8261/api/table/0612184d8fde4e20?since=999999')).json(); const m = p.moves.find((x)=>re.test(x.label)); if(!m) return p.moves.map(x=>x.label).slice(0,30); await fetch('http://127.0.0.1:8261/api/table/0612184d8fde4e20/move',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({move:m.id,at:p.last})}); return m.label };
const a = await mv(/^Attack them with Sun/), b = await mv(/^Declare the attack/);
await page.reload(); await page.waitForSelector('.t-play'); await wait(6000); await shot('s1-'+size);
return [a,b]
