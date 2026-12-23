// Frames of a play by the frozen clock, side by side: set `cards` (keys without moth_) or `foes` ([state, uid of the foe's move is the one shown]) first.
//   (echo 'const cards=["beam","shellback"], times=[60,200,320,440,600], out="B-try";'; cat ~/moth-tools/blow-strip.js) | PORT=47893 ~/moth-tools/run.sh main
// One row a card, one column a time (ms after the play); `size` 1 for whole stage pictures of single frames (out-CARD-MS.png).
const { readFile, writeFile } = await import("node:fs/promises");
const base = JSON.parse(await readFile("~/moth-tools/states/"+(typeof state==="string"?state:"a1-1_pool-T1")+".json","utf8"));
const p = await open("strip", {w:1728, h:934, dpr:1}); await p.waitForTimeout(1500); const rows=[];
for (const key of cards) {
  await p.evaluate(()=>window.__yard.clock.release());
  const s = structuredClone(base), e = s.screen.enc, uid = 900;
  s.run.deck[uid] = { uid, card:"moth_"+key.replace("+",""), tier:key.endsWith("+")?1:0, lifetime:"run", origin:"900" };
  e.piles.hand = [{uid,paired:false}, ...e.piles.hand.slice(0,3)]; e.player.energy = typeof energy==="number"?energy:4; e.player.block = typeof block==="number"?block:18; e.player.statuses.grit = 4;
  e.piles.exhausted = e.piles.discard.splice(0,2); for (const x of e.enemies) { x.hp = x.maxHp = 400; x.statuses.bleeding = 4; } e.turnState.played = typeof played==="number"?played:3;
  await p.evaluate(async s=>{await window.__yard.loadSave(s); await window.__yard.settled();},s); await p.waitForTimeout(900);
  const k = (await p.evaluate(()=>window.__yard.legal().map(l=>l.key??l))).find(k=>String(k).startsWith("play:"+uid)); if (!k) { log("not playable", key); continue; }
  await p.evaluate(()=>window.__yard.clock.freeze()); await p.evaluate(k=>{ window.__yard.press(k); },k); let at=0; const shotsOf=[];
  for (const t of times) { await p.evaluate(ms=>window.__yard.clock.advance(ms),t-at); at=t; const b=await p.screenshot({clip:{x:0,y:40,width:1728,height:670},timeout:90000}); shotsOf.push(b.toString("base64")); if (typeof size!=="undefined") await writeFile(`${shots}/${out}-${key}-${t}.png`,b); }
  rows.push([key,shotsOf]);
}
await p.evaluate(()=>window.__yard.clock.release()); log(p.errs.slice(0,5)); await p.close(); delete pages.strip;
const q = await (await browser.newContext({viewport:{width:times.length*430+80,height:600}})).newPage();
await q.setContent(`<body style="margin:0;background:#222;color:#fff;font:15px sans-serif">${rows.map(([k,b])=>`<div style="display:flex;gap:4px;align-items:center;margin-bottom:4px"><b style="width:76px">${k}</b>${b.map(x=>`<img width=426 src="data:image/png;base64,${x}">`).join("")}</div>`).join("")}`);
await q.waitForTimeout(300); await q.screenshot({path:`${shots}/${out}.png`,fullPage:true}); await q.context().close(); log("wrote", out+".png");
