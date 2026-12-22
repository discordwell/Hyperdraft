const p = S.page; const out = [];
await p.getByRole('button', { name: /Again/ }).click(); await sleep(3500); await S.shot('c1'); out.push(p.url(), (await S.info()).slice(-500));
// click fast: keep all, then the bell many times
await p.locator('.t-end').click(); for (let i = 0; i < 12; i++) { await p.mouse.click(1633, 890); await sleep(90); }
await sleep(2500); await S.shot('c2'); out.push((await S.info()).slice(0, 700));
await S.wait(30000); await sleep(1500); await S.shot('c3'); out.push((await S.info()).slice(0, 700));
await p.locator('[aria-label="What happened"]').click(); await sleep(600); out.push((await p.innerText('body')).slice(-900)); await p.keyboard.press('Escape');
return out.join('\n====\n') + JSON.stringify(await S.problems());
