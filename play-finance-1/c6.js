const p = S.page; const out = [];
const snap = async (l) => { const t = await p.innerText('body'); out.push(l + ' ' + t.replace(/\n+/g, ' ').slice(0, 70) + ' [' + (await p.locator('.t-end, .t-next').allInnerTexts()).join('/').replace(/\n/g, ' ') + ']'); };
await S.play('Pilot Fish', 700, 560); await sleep(2000);
await S.play('Audit', 700, 560); await sleep(1200); await S.shot('c1'); out.push((await S.info()).slice(-330));
await p.keyboard.press('Escape'); await sleep(400);
await p.locator('.t-end').click(); const t0 = Date.now();
for (let i = 0; i < 16; i++) { await sleep(400); await snap(((Date.now() - t0) / 1000).toFixed(1)); await p.mouse.click(1633, 898); }
await sleep(1500); await S.shot('c2');
await p.locator('[aria-label="What happened"]').click(); await sleep(600); out.push((await p.innerText('body')).slice(-700)); await p.keyboard.press('Escape');
return out.join('\n');
