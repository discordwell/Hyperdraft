const p=S.page; const out=[]; await p.locator('[aria-label="What happened"]').tap().catch(()=>{});
await p.goto(base+'/draft/finance'); await sleep(2000); const h = await p.locator('a:has-text("Wiki")').first().getAttribute('href'); await p.goto(base+h); await sleep(3000); await S.shot('p1'); out.push(p.url(), await p.innerText('body')); return out.join('\n');
