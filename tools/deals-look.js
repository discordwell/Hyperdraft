const dir="~/moth-tools/shots/";
for (const [k,o] of [["desk",{w:1728,h:934}],["phone",{w:844,h:390,touch:true}]]) {
  const p=await open("d"+k,o); await p.waitForFunction(()=>"__yard" in window); await p.evaluate(()=>window.__yard.ready());
  await p.evaluate(async()=>{await window.__yard.place(["page:newRun"]);await window.__yard.settled?.()}); await p.locator('[data-setting="difficulty-hard"]').click(); await p.waitForTimeout(400); await p.screenshot({path:dir+"deal-"+k+"-new0.png"});
  await p.evaluate(async()=>{await window.__yard.loadSave(null);await window.__yard.place(["deals","page:newRun"]);}); await p.locator('[data-setting="difficulty-hard"]').click(); await p.waitForTimeout(600); await p.screenshot({path:dir+"deal-"+k+"-new.png"});
  for (const [f,t] of [["ending-won-deals",["deals"]],["ending-lost-deal",[]],["fight-deal",[]]]) { await loadst(p,f); await p.evaluate(async(t)=>{await window.__yard.place(t);},t); await p.waitForTimeout(900); await p.screenshot({path:dir+"deal-"+k+"-"+f+".png"}); }
  log(k,p.errs);
}
