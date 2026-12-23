const dir="~/moth-tools/shots/"; const p=pages.press;
await p.mouse.click(860,300); await p.waitForTimeout(300); await p.keyboard.press("Escape"); await p.waitForTimeout(300);
const hand=await p.evaluate(()=>{const o=window.__yard.observation();return o.screen.hand.map(c=>[c.uid,c.name,c.cost]).concat([["E",o.screen.energy]])}); log(JSON.stringify(hand));
const dear=hand.find(h=>typeof h[2]==="number"&&h[2]>0); 
const el=p.locator(`[data-hand-card="${dear[0]}"]`); const b=await el.boundingBox(); const x=b.x+b.width/2,y=b.y+50;
await p.mouse.move(x,y,{steps:4}); await p.waitForTimeout(1200);
const tip=()=>p.evaluate(()=>[...document.querySelectorAll('#yard-tip,[role="tooltip"],[role="dialog"]')].map(e=>e.innerText.replace(/\n+/g," / ")).join(" || "));
log("hover:",await tip()); await p.screenshot({path:dir+"why-1.png"});
log("more buttons:",await p.locator('[data-tip-more]').count());
if(await p.locator('[data-tip-more]').count()===0){ await p.mouse.click(x,y,{button:"right"}); await p.waitForTimeout(800); log("held:",await tip()); }
const m=p.locator('[data-tip-more]'); if(await m.count()>0){ await p.screenshot({path:dir+"why-2.png"}); await m.first().click(); await p.waitForTimeout(1800); await p.screenshot({path:dir+"why-3.png"}); log("after:",await p.evaluate(()=>document.body.getAttribute("data-page-over")+" :: "+[...document.querySelectorAll('[role="dialog"],[data-region="wiki"]')].map(e=>e.innerText.slice(0,500).replace(/\n+/g," / ")).join(" || "))); }
log(p.errs);
