const dir="~/moth-tools/shots/"; const p=pages.press;
await loadst(p,"a1-why"); await p.waitForTimeout(800);
const c=p.locator('[data-hand-card]'); log("cards",await c.count());
const b=await c.nth(1).boundingBox(); await p.mouse.move(b.x+b.width/2,b.y+40); await p.waitForTimeout(900);
log("hover", await p.evaluate(()=>[...document.querySelectorAll('#yard-tip,[role="tooltip"],[data-tip-more]')].map(e=>e.innerText).join(" || ")));
await p.mouse.click(b.x+b.width/2,b.y+40,{button:"right"}); await p.waitForTimeout(700);
log("held", await p.evaluate(()=>[...document.querySelectorAll('#yard-tip,[role="tooltip"],[data-tip-more]')].map(e=>e.innerText).join(" || ")));
