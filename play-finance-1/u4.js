const p = S.page;
await p.locator('.t-close').click(); await sleep(400);
await p.locator('[aria-label="Menu"]').click(); await sleep(700); await S.shot('r2'); const a = (await p.innerText('body')).slice(-500);
await p.keyboard.press('Escape'); await sleep(400);
await p.locator('[aria-label="What happened"]').click(); await sleep(700); await S.shot('r3'); const b = (await p.innerText('body')).slice(-1800);
await p.keyboard.press('Escape'); await sleep(400);
await p.locator('[aria-label^="Their discard"]').click(); await sleep(700); await S.shot('r4');
await p.keyboard.press('Escape'); await sleep(400); await S.shot('r5');
return a + '\n----\n' + b;
