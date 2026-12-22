const p = D.page; await p.goto(B + '/play/scene'); await wait(4000);
const r = await p.locator('.t-pile[aria-label^="Your deck"]').first().boundingBox();
await p.mouse.move(r.x + 5, r.y - 30); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 4 }); await wait(700); await D.shot('pile');
const g = await p.locator('.t-pile[aria-label^="Your graveyard"]').first().boundingBox();
await p.mouse.move(g.x + 5, g.y - 30); await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2, { steps: 4 }); await wait(700); await D.shot('pile2');
return [r, await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return [e.outerHTML.slice(0, 200), e.closest('.t-pile')?.outerHTML.slice(0, 200)] }, [r.x + r.width / 2, r.y + r.height / 2])]
