const r = await (await fetch('http://127.0.0.1:8261/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:'mtg',level:'regular',seed:SEED})})).json();
await page.goto('http://127.0.0.1:8262/play/'+(r.id ?? r.match ?? r.match_id)); await page.waitForSelector('.t-play',{timeout:60000}); await wait(6000); await shot('m1-'+size);
const b = page.locator('.mx-asked button:has-text("New hand")'); await b.hover(); await wait(1200); await shot('m2-'+size); await b.click(); await wait(2500); await shot('m3-'+size);
return [Object.keys(r), r.board?.active, (r.steps??[]).map(s=>s.board.active)]
