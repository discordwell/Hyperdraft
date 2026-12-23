// The light meter: PORT=47893 ~/moth-tools/run.sh main < ~/moth-tools/light-meter.js
// Mean brightness (0-255) of parts of the fight for each state of the lantern; pictures K-<name>.png beside it. 1728 by 934.
const { readFile } = await import("node:fs/promises");
const S = async (f) => JSON.parse(await readFile("~/moth-tools/states/"+f+".json","utf8"));
const boxes = { scene:[0,40,1728,570], pip:[180,300,330,280], foeNear:[1040,330,170,240], foeFar:[1225,330,170,240], waterPip:[180,585,420,24], waterMid:[600,500,420,100], sky:[900,60,700,180], lantern:[395,440,120,120] };
const p = await open("meter", {w:1728, h:934, dpr:1}); await p.waitForTimeout(1500);
const m = await (await browser.newContext()).newPage();
const rows = [];
for (const [name,f,en,lit] of [["f0",0,4,0],["f2",2,4,0],["f8",8,4,0],["f24",24,4,0],["f2-energy1",2,1,0],["f8-energy1",8,1,0],["f2-energy0",2,0,0],["f2-carried3",2,4,3]]) {
  const s = await S("a1-1_shore-T1"); s.screen.enc.player.statuses.grit=f; s.screen.enc.player.energy=en;
  if (lit) { s.screen.enc.mech.wick.lit=lit; s.run.mech={...(s.run.mech??{}),wick:{lit,last:"lit"}}; }
  await p.evaluate(async s=>{await window.__yard.loadSave(s); await window.__yard.settled();},s); await p.waitForTimeout(2200);
  const png = await p.screenshot({path:shots+"/K-"+name+".png",timeout:90000});
  rows.push([name, await m.evaluate(async ([b64,boxes])=>{ const i=new Image(); i.src="data:image/png;base64,"+b64; await i.decode(); const c=document.createElement("canvas"); c.width=i.width; c.height=i.height; const x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(i,0,0); const out={}; for (const [k,[l,t,w,h]] of Object.entries(boxes)) { const d=x.getImageData(l,t,w,h).data; let v=0,r=0,b=0; for (let n=0;n<d.length;n+=4){ v+=.2126*d[n]+.7152*d[n+1]+.0722*d[n+2]; r+=d[n]; b+=d[n+2]; } const q=d.length/4; out[k]=Math.round(v/q)+(r>b*1.25?" warm":b>r*1.25?" cool":""); } return out; },[png.toString("base64"),boxes])]);
}
log(["".padEnd(12),...Object.keys(boxes).map(k=>k.padEnd(10))].join(" ")); for (const [n,r] of rows) log([n.padEnd(12),...Object.values(r).map(v=>String(v).padEnd(10))].join(" "));
log(p.errs.slice(0,4)); await m.context().close(); await p.close(); delete pages.meter;
