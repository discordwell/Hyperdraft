// node roads.ts LOGDIR [hard|regular]: what the test players did on the road: stops taken, answers, what the shop sold, gold left.
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || "~/w/road/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const dir = process.argv[2]!, diff = process.argv[3] ?? "hard";
const stops: any = {1:{},2:{},3:{}}, acts: any = {1:0,2:0,3:0}; const ans: any = {}; const met: any = {}; const shop: any = {card:0,relic:0,removal:0,visits:0,empty:0}; let goldEnd=0, runs=0, fights=0, full=0, fullF=0, cove:any={rest:0,study:0}; const goldBy:any={};
const lostAt:any={}; const relicsN:number[]=[]; const deckN:number[]=[];
for (const f of readdirSync(dir)) {
  const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: diff }); runs++; let nf=0; let bought=0, inShop=false;
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) { console.log("bad", f, l.key); break; }
    if (l.key.startsWith("mech:") && st.screen.screen==="board") { const s=core.stopAt(st.run.map); const { choiceHere }=await import(Y+"games/mothlight/mechanics/road.ts"); const h=choiceHere(st.run, st.run.mech.wick); const id=h?.choice.id; met[id]=(met[id]??0)+1; const an=l.key.split(":")[2]; (ans[id]??={})[an]=((ans[id]??{})[an]??0)+1; }
    if (l.key.startsWith("offDuty:")) { const w=l.key.split(":")[1]; cove[w]=(cove[w]??0)+1; }
    if (l.key.startsWith("travel:")) { const s=st.run.map.stops.find((x:any)=>x.id===l.key.slice(7)); const act=st.run.act; if(s.row===0) acts[act]++; stops[act][s.kind]=(stops[act][s.kind]??0)+1; if(["fight","hard","ambush","last"].includes(s.kind)) nf++; if(s.kind==="shop"){shop.visits++; bought=0; (goldBy[act]??=[]).push(st.run.gold);} }
    if (l.key.startsWith("buyCard")) {shop.card++;bought++;} if (l.key.startsWith("buyRelic")) {shop.relic++;bought++;} if (l.key.startsWith("removeCard")) {shop.removal++;bought++;} if (l.key==="leaveFence" && bought===0) shop.empty++;
    const r = core.step(game, st, a.action); st = r.state; }
  goldEnd+=st.run.gold; fights+=nf; relicsN.push(st.run.relics.length); deckN.push(Object.keys(st.run.deck).length); if (st.run.act===3 && st.run.hp>0) { full++; fullF+=nf; }
  if (st.run.hp<=0) { const c=st.run.lastEncounter?.case; const k=c?game.content.cases[c].act+" "+game.content.cases[c].name+" ("+game.content.cases[c].tier+")":"?"; lostAt[k]=(lostAt[k]??0)+1; }
}
const av=(a:number[])=>(a.reduce((x,y)=>x+y,0)/Math.max(1,a.length)).toFixed(1);
console.log("runs",runs,"fights a won run",(fullF/Math.max(1,full)).toFixed(1),"gold left",(goldEnd/runs).toFixed(0),"relics at end",av(relicsN),"deck at end",av(deckN));
for (const a of [1,2,3]) console.log(" act",a,Object.entries(stops[a]).map(([k,v]:any)=>k+" "+(v/Math.max(1,acts[a])).toFixed(2)).join("  "));
console.log(" shop",JSON.stringify(shop),"gold on arrival",Object.entries(goldBy).map(([a,g]:any)=>a+": "+av(g)).join(" "));
console.log(" cove",JSON.stringify(cove));
console.log(" lost at",JSON.stringify(lostAt));
for (const k of Object.keys(ans)) console.log("  ",k.padEnd(11),met[k],JSON.stringify(ans[k]));
