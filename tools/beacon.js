// The keeper's fall by the frozen clock: PORT=.. run.sh main < beacon.js, with `const act=1, out="X";` before it. Writes out.png, twelve moments.
const { readFile } = await import("node:fs/promises");
const s = JSON.parse(await readFile("~/moth-tools/states/"+["a1-1_beacon-T1","a2-2_beacon-T1","a3-3_beacon-T1"][act-1]+".json","utf8")), e=s.screen.enc;
if (pages.bc) await pages.bc.close().catch(()=>{});
const p = await open("bc", {w:1728, h:934, dpr:1}); await p.waitForTimeout(1500);
s.run.deck[900]={uid:900,card:"moth_beam",tier:0,lifetime:"run",origin:"900"}; e.piles.hand=[{uid:900,paired:false},...e.piles.hand.slice(0,3)]; e.player.energy=2; e.enemies=e.enemies.filter(x=>x.enemy.endsWith("_boss")); e.enemies[0].hp=1; e.enemies[0].block=0;
await p.evaluate(async s=>{await window.__yard.loadSave(s); await window.__yard.settled();},s); await p.waitForTimeout(1200);
await p.evaluate(()=>window.__yard.clock.freeze()); const k=(await p.evaluate(()=>window.__yard.legal().map(l=>l.key))).find(k=>k.startsWith("play:900")); await p.evaluate(k=>{window.__yard.press(k);},k);
const T=[300,700,1000,1250,1500,1800,2000,2200,2500,2800,3200,3600,4200]; let at=0; const B=[];
for (const t of T) { await p.evaluate(ms=>window.__yard.clock.advance(ms),t-at); at=t; const b=await p.screenshot({timeout:90000, ...(typeof full==="undefined"?{clip:{x:0,y:0,width:1728,height:712}}:{path:`${shots}/${out}-${t}.png`})}); B.push([t,b.toString("base64")]); }
log(p.errs.slice(0,4)); await p.close(); delete pages.bc;
const q=await (await browser.newContext({viewport:{width:2010,height:500}})).newPage(); await q.setContent(`<body style="margin:0;background:#222;color:#fff;font:14px sans-serif;display:grid;grid-template-columns:repeat(3,666px);gap:4px">${B.map(([t,x])=>`<div>${t} ms<br><img width=666 src="data:image/png;base64,${x}"></div>`).join("")}`); await q.waitForTimeout(300); await q.screenshot({path:`${shots}/${out}.png`,fullPage:true}); await q.context().close();
